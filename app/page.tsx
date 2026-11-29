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
    <div className="flex flex-1 flex-col bg-surface-subtle h-screen text-text-primary">
      <UserList userId={userId as string} conversations={conversationsData} users={usersData} />
      <SocketManager name={name} userId={userId as string} />
    </div>
  );
}
