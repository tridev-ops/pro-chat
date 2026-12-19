import MessageForm from "@/ui/MessageForm";
import Messages from "@/ui/messages";
import Link from "next/link";
import {
  fetchUsers,
  getCurrentUserId,
  getUserById,
} from "@/actions/users";
import { fetchMessages } from "@/actions/messages";
import SocketManager from "@/ui/SocketManager";
import EmojiAvatar from "@/ui/EmojiAvatar";
import UserList from "@/ui/UserList";
import { fetchConversations } from "@/actions/conversations";

export default async function ConversationPage({
  searchParams,
}: {
  searchParams: Promise<{
    conversationId?: string;
    receiverName?: string;
    receiverEmoji?: string;
    receiverEmail?: string;
    isOnline?: boolean;
  }>;
}) {
  const { conversationId, receiverName, receiverEmoji, receiverEmail, isOnline } =
    await searchParams;

  const currentUserId = await getCurrentUserId();
  if (!currentUserId) return null;

  const currentUser = await getUserById(currentUserId);
  const socketDisplayName = currentUser?.name ?? currentUserId;
  const [conversationsData, usersData] = await Promise.all([
    fetchConversations(currentUserId),
    fetchUsers(),
  ]);

  if (!conversationId) {
    return (
      <div className="flex h-screen overflow-hidden bg-surface-subtle">
        <SocketManager
          name={socketDisplayName}
          userId={currentUserId}
        />

        <aside className="flex w-full md:w-64 shrink-0 flex-col border-r border-border bg-surface-subtle">
          <UserList
            userId={currentUserId}
            conversations={conversationsData}
            users={usersData}
          />
        </aside>

        <main className="hidden md:flex flex-1 items-center justify-center bg-surface">
          <p className="text-sm text-text-secondary">
            Select a conversation to start chatting
          </p>
        </main>
      </div>
    );
  }

  const initialMessages =
    await fetchMessages(conversationId);

  return (
    <div className="flex h-screen overflow-hidden bg-surface-subtle">
      <SocketManager
        name={socketDisplayName}
        userId={currentUserId ?? undefined}
      />

      <aside className="hidden md:flex w-80 shrink-0 flex-col border-r border-border bg-surface-subtle">
        <UserList
          userId={currentUserId}
          conversations={conversationsData}
          users={usersData}
          activeConversationId={conversationId}
        />
      </aside>

      <main className="flex flex-1 flex-col min-w-0 min-h-0 bg-surface">
        <div className="shrink-0 flex items-center w-full h-14 bg-surface border-b-2 border-border">
          <Link
            href="/"
            className="md:hidden cursor-pointer px-4 text-text-secondary hover:text-text-primary transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
              />
            </svg>
          </Link>

          <div className="relative">
            <EmojiAvatar emoji={receiverEmoji || "😀"} size="text-2xl ml-4" />
            {isOnline && (
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-online border-2 border-surface rounded-full" />
            )}
          </div>

          <div className="flex flex-col ml-4">
            <h1 className="text-center text-lg font-semibold text-text-primary">
              {receiverEmoji && (
                <span className="mr-2">
                  {decodeURIComponent(receiverEmoji)}
                </span>
              )}
              {receiverName || "Conversation"}
            </h1>

            <p className="text-xs text-text-secondary">
              {isOnline ? "Online" : "Offline"}
            </p>
          </div>

          <p className="ml-auto mr-4 text-xs text-text-secondary font-monowwwwww">
            {receiverEmail || "user@prochat.app"}
          </p>
        </div>

        <Messages
          key={conversationId ?? "none"}
          initialMessages={initialMessages}
          conversationId={conversationId}
          currentUserId={currentUserId}
        />
        <div className="shrink-0">
          <MessageForm
            key={conversationId}
            conversationId={conversationId}
            sender={currentUserId}
            receiverName={receiverName}
          />
        </div>
      </main>
    </div>
  );
}
