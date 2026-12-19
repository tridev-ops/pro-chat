import UserList from "@/ui/UserList";
import { fetchUsers, getCurrentUserId, getUserById } from "@/actions/users";
import { fetchConversations } from "@/actions/conversations";
import { redirect } from "next/navigation";
import SocketManager from "@/ui/SocketManager";

export default async function UsersPage() {
  const userId = await getCurrentUserId();

  if (!userId) {
    redirect("/auth/login");
  }

  const conversationsData = await fetchConversations(userId as string);
  const usersData = await fetchUsers();
  const user = await getUserById(userId as string);
  const name = user?.name || "Anonymous";

  return (
    <div className="flex h-screen overflow-hidden bg-surface-subtle text-text-primary">
      <aside className="flex w-full md:w-64 shrink-0 flex-col border-r border-border bg-surface-subtle">
        <UserList
          userId={userId as string}
          conversations={conversationsData}
          users={usersData}
        />
      </aside>

      <main className="hidden md:flex flex-1 items-center justify-center bg-surface">
        <div className="flex flex-col items-center text-center text-text-secondary">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mb-4 opacity-50"
          >
            <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
          </svg>
          <p className="text-sm">Select a conversation to start chatting</p>
        </div>
      </main>

      <SocketManager name={name} userId={userId as string} />
    </div>
  );
}
