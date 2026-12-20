"use client";
import { useState, useEffect, useCallback } from "react";
import Search from "./Search";
import User from "./User";
import { logout } from "@/actions/auth";
import { fetchUsers } from "@/actions/users";
import { fetchConversations } from "@/actions/conversations";
import Title from "./Title";
import type { ConversationSummary, UserSummary } from "@/lib/types";

export default function UserList({
  userId,
  conversations: initialConversations,
  users: initialUsers,
  activeConversationId,
}: {
  userId: string;
  conversations: ConversationSummary[];
  users: UserSummary[];
  activeConversationId?: string;
}) {
  const [query, setQuery] = useState("");
  const [conversations, setConversations] =
    useState<ConversationSummary[]>(initialConversations);
  const [users, setUsers] = useState<UserSummary[]>(initialUsers);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

  const refresh = useCallback(async () => {
    const [freshUsers, freshConvs] = await Promise.all([
      fetchUsers().catch(() => null),
      fetchConversations(userId).catch(() => null),
    ]);
    if (freshUsers) setUsers(freshUsers);
    if (freshConvs) setConversations(freshConvs);
  }, [userId]);

  useEffect(() => {
    const handler = (e: Event) => {
      setOnlineUsers(new Set((e as CustomEvent<string[]>).detail));
    };
    window.addEventListener("online-users", handler);
    return () => window.removeEventListener("online-users", handler);
  }, []);

  useEffect(() => {
    const interval = setInterval(refresh, 10000);
    return () => clearInterval(interval);
  }, [refresh]);

  const q = query.toLowerCase();

  const conversationUserIds = new Set(
    conversations.flatMap((conversation) =>
      conversation.participants.map((participant) => participant._id),
    ),
  );

  const filteredConversations = conversations.filter((conversation) =>
    conversation.participants.some(
      (participant) =>
        participant._id !== userId && participant.name.toLowerCase().includes(q),
    ),
  );

  const filteredUsers = q
    ? users.filter(
        (user) =>
          user._id !== userId &&
          !conversationUserIds.has(user._id) &&
          user.name.toLowerCase().includes(q),
      )
    : [];

  return (
    <>
      <div className="flex flex-col px-4 py-3 bg-surface-subtle shrink-0">
        <div className="flex w-full items-center justify-between border-b border-border pb-3">
          <Title compact />

          <form action={logout} className="ml-2">
            <button
              className="p-2 text-text-secondary border border-border rounded-full hover:bg-surface-hover hover:text-text-primary transition-colors"
              title="Logout"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" x2="9" y1="12" y2="12" />
              </svg>
            </button>
          </form>
        </div>

        <div className="mt-3 w-full">
          <Search value={query} onChange={setQuery} />
        </div>
      </div>

      <div className="flex-1 bg-surface-subtle p-3 sm:p-4 flex flex-col gap-4 sm:gap-6 overflow-y-auto">
        <h2 className="text-md font-semibold ml-2 text-text-secondary">
          Conversations
        </h2>
        <div className="flex flex-col gap-1">
          {filteredConversations.length === 0 ? (
            <p className="text-text-secondary text-sm">
              No conversations found
            </p>
          ) : (
            filteredConversations.map((conversation) =>
              conversation.participants
                .filter((participant) => participant._id !== userId)
                .map((participant) => (
                  <User
                    key={participant._id}
                    name={participant.name}
                    email={participant.email}
                    emoji={participant.emoji}
                    conversationId={conversation._id}
                    currentUserId={userId}
                    receiverName={participant.name}
                    isOnline={onlineUsers.has(participant._id)}
                    isActive={conversation._id === activeConversationId}
                  />
                )),
            )
          )}
        </div>

        {q && (
          <>
            <h2 className="text-md font-semibold ml-2 text-text-secondary">
              Users
            </h2>
            <div className="flex flex-col gap-2">
              {filteredUsers.length === 0 ? (
                <p className="text-text-secondary text-sm">
                  No users match your search
                </p>
              ) : (
                filteredUsers.map((user) => (
                  <User
                    key={user._id}
                    name={user.name}
                    email={user.email}
                    emoji={user.emoji}
                    userId={user._id}
                    currentUserId={userId}
                    receiverName={user.name}
                    isOnline={onlineUsers.has(user._id)}
                  />
                ))
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
