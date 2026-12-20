import MessageForm from "@/ui/MessageForm";
import Messages from "@/ui/Messages";
import Link from "next/link";
import {
  fetchUsers,
  getCurrentUserId,
  getUserById,
} from "@/actions/users";
import { fetchMessages } from "@/actions/messages";
import SocketManager from "@/ui/SocketManager";
import ConversationIdentity from "@/ui/ConversationIdentity";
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
  }>;
}) {
  const { conversationId, receiverName, receiverEmoji, receiverEmail } =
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
          conversationId={undefined}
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
  const activeConversation = conversationsData.find(
    (conversation) => conversation._id === conversationId,
  );
  const receiver = activeConversation?.participants.find(
    (participant) => participant._id !== currentUserId,
  );
  const receiverId = receiver?._id;

  return (
    <div className="flex h-screen overflow-hidden bg-surface-subtle">
      <SocketManager
        name={socketDisplayName}
        userId={currentUserId ?? undefined}
        conversationId={conversationId}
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

          <ConversationIdentity
            receiverId={receiverId}
            receiverName={receiverName}
            receiverEmoji={receiverEmoji}
          />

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

        {/* <div className="h-12 w-12 p-4 my-4 mx-12 bg-surface-subtle rounded-lg float-left">
          <TypingIndicator />
        </div> */}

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
