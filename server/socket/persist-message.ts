import connectDb from "../../app/lib/db/db.ts";
import Conversation from "../../app/lib/db/models/conversationModel.ts";
import Message from "../../app/lib/db/models/messageModel.ts";
import type { Types } from "mongoose";

type MessageToPersist = {
  conversationId: string;
  sender: string;
  message: string;
};

export async function persistMessage({
  conversationId,
  sender,
  message,
}: MessageToPersist): Promise<void> {
  if (!conversationId || !sender || !message) {
    return;
  }

  await connectDb();

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    return;
  }

  const receiverId = conversation.participants.find(
    (participant: Types.ObjectId) => participant.toString() !== sender
  );
  if (!receiverId) {
    return;
  }

  const newMessage = await Message.create({
    sender,
    receiver: receiverId.toString(),
    message,
  });

  await Conversation.findByIdAndUpdate(conversationId, {
    $push: { messages: newMessage._id },
  });
}
