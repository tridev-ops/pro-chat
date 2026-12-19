'use server'
import connectDb from "@/lib/db/db";
import Conversation from "@/lib/db/models/conversationModel";
import Message from "@/lib/db/models/messageModel";
import { ActionResponse } from "@/actions/auth";
import { revalidatePath } from "next/cache";
import { serializeData } from "@/lib/serialize";

export type SerializableMessage = {
  _id: string;
  sender: string;
  message: string;
  createdAt: string;
};

export async function fetchMessages(conversationId: string): Promise<SerializableMessage[]> {
    await connectDb();

    try {
        const conversation = await Conversation.findById(conversationId).populate({
            path: 'messages',
            model: Message
        }).lean();

        return serializeData<SerializableMessage[]>(conversation ? conversation.messages : []);
    } catch (error) {
        console.error("Error fetching messages:", error);
        return [];
    }
}

export async function sendMessage(form: {conversationId: string; message: string; sender: string}): Promise<ActionResponse> {
  const conversationId = form.conversationId;
  const messageText = form.message;
  const senderId = form.sender;

  if (!conversationId || !messageText || !senderId) {
    return { success: false, error: "All fields are required" };
  }

  await connectDb();

  try {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return { success: false, error: "Conversation not found" };
    }

    const receiverId = conversation.participants.find((p: string) => p !== senderId);

    if (!receiverId) {
      return { success: false, error: "Receiver not found" };
    }

    const newMessage = await Message.create({
      sender: senderId,
      receiver: receiverId,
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