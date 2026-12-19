"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { createConversation } from "@/actions/conversations";
import EmojiAvatar from "@/ui/EmojiAvatar";

export default function User({
    name,
    email,
    emoji,
    conversationId,
    userId,
    currentUserId,
    receiverName,
    isOnline,
    isActive,
}: {
    name: string;
    email: string;
    emoji?: string;
    conversationId?: string;
    userId?: string;
    currentUserId?: string;
    receiverName?: string;
    isOnline?: boolean;
    isActive?: boolean;
}) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const handleClick = () => {
        startTransition(async () => {
            let id = conversationId;

            if (!id && userId) {
                const newId = await createConversation(userId);
                if (newId) {
                    id = newId;
                }
            }

            if (id) {
                const newUrl = `/conversation?conversationId=${id}&senderId=${currentUserId}&receiverName=${receiverName}&receiverEmail=${email}&receiverEmoji=${encodeURIComponent(emoji || "")}&isOnline=${isOnline}`;
                router.push(newUrl);
            }
        });
    };

    return (
        <button
            onClick={handleClick}
            disabled={isPending}
            className={`text-text-primary p-3 w-full border text-left cursor-pointer transition-colors disabled:opacity-50 ${
              isActive
                ? "bg-surface-hover border-border"
                : "bg-surface-subtle border-transparent hover:bg-surface-hover"
            }`}
        >
            <div className="flex items-center gap-3">
              <div className="relative">
                <EmojiAvatar emoji={emoji || "😀"} size="text-2xl" />
                {isOnline && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-online border-2 border-surface rounded-full" />
                )}
              </div>
              <div>
                <div className="font-medium">{name}</div>
                <div className="text-sm text-text-secondary">{email}</div>
              </div>
            </div>
        </button>
    );
}   