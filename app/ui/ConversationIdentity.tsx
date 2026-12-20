"use client";

import { useEffect, useState } from "react";
import EmojiAvatar from "@/ui/EmojiAvatar";

export default function ConversationIdentity({
  receiverId,
  receiverName,
  receiverEmoji,
}: {
  receiverId?: string;
  receiverName?: string;
  receiverEmoji?: string;
}) {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    const handleOnlineUsers = (event: Event) => {
      const onlineUserIds = (event as CustomEvent<string[]>).detail;
      setIsOnline(Boolean(receiverId && onlineUserIds.includes(receiverId)));
    };

    window.addEventListener("online-users", handleOnlineUsers);
    return () => window.removeEventListener("online-users", handleOnlineUsers);
  }, [receiverId]);

  return (
    <>
      <div className="relative">
        <EmojiAvatar emoji={receiverEmoji || "😀"} size="text-2xl ml-4" />
        {isOnline && (
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-online border-2 border-surface rounded-full" />
        )}
      </div>

      <div className="flex flex-col ml-4">
        <h1 className="text-center text-lg font-semibold text-text-primary">
          {receiverEmoji && (
            <span className="mr-2">{decodeURIComponent(receiverEmoji)}</span>
          )}
          {receiverName || "Conversation"}
        </h1>
        <p className="text-xs text-text-secondary">
          {isOnline ? "Online" : "Offline"}
        </p>
      </div>
    </>
  );
}
