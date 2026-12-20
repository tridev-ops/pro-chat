"use server";
import Conversation from "@/lib/db/models/conversationModel";
import connectDB from "@/lib/db/db";
import { getCurrentUserId } from "@/actions/users";
import { revalidatePath } from "next/cache";
import type { Types } from "mongoose";
import type { ConversationSummary, UserSummary } from "@/lib/types";

type PopulatedParticipant = Omit<UserSummary, "_id"> & {
  _id: Types.ObjectId;
};

export async function createConversation(receiverId: string): Promise<string | null> {
  const senderId = await getCurrentUserId();
  if (!senderId) return null;

  await connectDB();

  try {
    // Check if conversation already exists
    const existing = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] }
    });

    if (existing) {
      return existing._id.toString();
    }

    const newConversation = await Conversation.create({
      participants: [senderId, receiverId],
      messages: [],
    });

    revalidatePath("/users");
    return newConversation._id.toString();
  } catch (error) {
    console.error("Error creating conversation:", error);
    return null;
  }
}

export async function fetchConversations(
  userId: string,
): Promise<ConversationSummary[]> {
  await connectDB();

  try {
    const conversations = await Conversation.find({
      participants: userId
    }).populate<{ participants: PopulatedParticipant[] }>({
      path: "participants",
      select: "name email emoji",
    }).lean();

    return conversations.map((conversation) => ({
      _id: conversation._id.toString(),
      participants: conversation.participants.map((participant) => ({
        _id: participant._id.toString(),
        name: participant.name,
        email: participant.email,
        emoji: participant.emoji,
      })),
    }));
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return [];
  }
}