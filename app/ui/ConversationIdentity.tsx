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
    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
      <div className="relative shrink-0">
        <EmojiAvatar emoji={receiverEmoji || "😀"} size="text-2xl" />
        {isOnline && (
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-online border-2 border-surface rounded-full" />
        )}
      </div>

      <div className="flex min-w-0 flex-col">
        <h1 className="truncate text-base sm:text-lg font-semibold text-text-primary">
          {receiverName || "Conversation"}
        </h1>
        <p className="text-xs text-text-secondary">
          {isOnline ? "Online" : "Offline"}
        </p>
      </div>
    </div>
  );
}
