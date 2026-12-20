'use server'
import connectDb from "@/lib/db/db";
import Conversation from "@/lib/db/models/conversationModel";
import Message from "@/lib/db/models/messageModel";
import { ActionResponse } from "@/actions/auth";
import { revalidatePath } from "next/cache";
import type { Types } from "mongoose";
import type { SerializableMessage } from "@/lib/types";

type PopulatedMessage = {
  _id: Types.ObjectId;
  sender: string;
  message: string;
  createdAt: Date;
};

export async function fetchMessages(conversationId: string): Promise<SerializableMessage[]> {
    await connectDb();

    try {
        const conversation = await Conversation.findById(conversationId).populate<{
            messages: PopulatedMessage[];
        }>({
            path: 'messages',
            model: Message
        }).lean();

        return (conversation?.messages ?? []).map((message) => ({
            _id: message._id.toString(),
            sender: message.sender,
            message: message.message,
            createdAt: message.createdAt.toISOString(),
        }));
    } catch (error) {
        console.error("Error fetching messages:", error);
        return [];
    }
}

export async function sendMessage(form: {conversationId: string; message: string; sender: string}): Promise<ActionResponse> {
  const conversationId = form.conversationId;
  const messageText = form.message;
  const senderId = form.sender;

  await connectDb();

  try {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return { success: false, error: "Conversation not found" };
    }

    const receiverId = conversation.participants.find(
      (participant) => participant.toString() !== senderId,
    );

    if (!receiverId) {
      return { success: false, error: "Receiver not found" };
    }

    const newMessage = await Message.create({
      sender: senderId,
      receiver: receiverId.toString(),
      message: messageText,
    });

    await Conversation.findByIdAndUpdate(conversationId, {
      $push: { messages: newMessage._id }
    });

    revalidatePath("/conversation");

    return { success: true, message: "Message sent successfully" };
  } catch (error) {
    console.error("Error sending message:", error);
    return { success: false, error: "Failed to send message" };
  }
}