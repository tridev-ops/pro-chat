import MessageForm from "@/ui/MessageForm";
import Messages from "@/ui/messages";
import Link from "next/link";
import { getCurrentUserId, getUserById } from "@/actions/users";
import SocketManager from "@/ui/SocketManager";
import EmojiAvatar from "@/ui/EmojiAvatar";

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

  return (
    <div className="flex flex-col h-screen bg-surface-subtle">
      <SocketManager
        name={socketDisplayName}
        userId={currentUserId ?? undefined}
      />

      <div className="flex flex-1 flex-col min-h-0 bg-surface">
        <div className="shrink-0 flex items-center w-full h-14 bg-surface border-b-2 border-border">
          <Link
            href="/"
            className="cursor-pointer px-4 text-text-secondary hover:text-text-primary transition-colors"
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
            <EmojiAvatar emoji={receiverEmoji || "😀"} size="text-2xl" />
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

          <p className="ml-auto mr-4 text-xs text-text-secondary">
            {receiverEmail || "user@prochat.app"}
          </p>
        </div>

        <Messages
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
      </div>
    </div>
  );
}
