'use server';
import connectDB from "@/lib/db/db";
import User from "@/lib/db/models/userModel";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import type { UserSummary } from "@/lib/types";

export async function getCurrentUserId(): Promise<string | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
        return null;
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
        return decoded.userId.toString();
    } catch (error) {
        console.error("JWT verification failed:", error);
        return null;
    }
}

export async function fetchUsers(): Promise<UserSummary[]> {
    await connectDB();
    const users = await User.find().select('-password').lean();
    return users.map((user) => ({
        _id: user._id.toString(),
        name: user.name,
        email: user.email,
        emoji: user.emoji,
    }));
}

export async function getUserById(id: string): Promise<UserSummary | null> {
    await connectDB();
    const user = await User.findById(id).select('-password').lean();
    if (!user) return null;

    return {
        _id: user._id.toString(),
        name: user.name,
        email: user.email,
        emoji: user.emoji,
    };
}

