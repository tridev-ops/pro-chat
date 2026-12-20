"use client";

import React, { useEffect, useRef, useState } from "react";
import Message from "./Message";
import { getDate } from "@/lib/extractTimestamp";
import type { SerializableMessage } from "@/lib/types";
import TypingIndicator from "./TypingIndicator";
import socket from "@/lib/socketClient";

type LocalMessageDetail = {
  conversationId?: string;
  message?: string;
  sender?: string;
  createdAt?: string;
  clientMessageId?: string;
};

function normalizeMessage(message: unknown): SerializableMessage {
  const row = message as Record<string, unknown>;
  const createdAt = row.createdAt;
  let created = new Date().toISOString();

  if (typeof createdAt === "string") {
    const parsed = new Date(createdAt);
    created = Number.isNaN(parsed.getTime())
      ? created
      : parsed.toISOString();
  } else if (createdAt instanceof Date) {
    created = Number.isNaN(createdAt.getTime())
      ? created
      : createdAt.toISOString();
  }

  return {
    _id: String(
      row._id ?? `fallback-${Math.random().toString(36).slice(2, 9)}`
    ),
    sender: String(row.sender),
    message: String(row.message),
    createdAt: created,
  };
}

export default function Messages({
  initialMessages,
  conversationId,
  currentUserId,
}: {
  initialMessages: SerializableMessage[];
  conversationId?: string;
  currentUserId?: string;
}) {
  const [messages, setMessages] = useState<SerializableMessage[]>(() =>
    initialMessages.map(normalizeMessage)
  );
  const [isReceiverTyping, setIsReceiverTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!socket || !conversationId) return;
    const s = socket;

    const handleTyping = (event: {
      conversationId: string;
      sender: string;
      isTyping: boolean;
    }) => {
      if (
        event.conversationId !== conversationId ||
        event.sender === currentUserId
      ) {
        return;
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }

      setIsReceiverTyping(event.isTyping);

      if (event.isTyping) {
        typingTimeoutRef.current = setTimeout(() => {
          setIsReceiverTyping(false);
        }, 1500);
      }
    };

    s.on("typing", handleTyping);

    return () => {
      s.off("typing", handleTyping);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [conversationId, currentUserId]);

  useEffect(() => {
    if (!conversationId) return;

    const localHandler = (event: Event) => {
      const payload = (event as CustomEvent<LocalMessageDetail>).detail;
      if (!payload || payload.conversationId !== conversationId) return;

      setMessages((previous) => [
        ...previous,
        {
          _id:
            payload.clientMessageId ??
            `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          sender: String(payload.sender ?? ""),
          message: String(payload.message ?? ""),
          createdAt: String(payload.createdAt ?? new Date().toISOString()),
        },
      ]);
    };

    window.addEventListener("local:chat-message", localHandler);
    return () =>
      window.removeEventListener("local:chat-message", localHandler);
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isReceiverTyping]);

  let lastDate = "";

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-y-auto px-3 py-4 sm:px-4 md:px-6 lg:p-8">
      {messages.length === 0 ? (
        <div className="flex flex-1 flex-col h-20 items-center justify-center">
          <p className="text-text-secondary">No messages found</p>
        </div>
      ) : (
        messages.map((message) => {
          const currentDate = getDate(message.createdAt);
          const showHeader = currentDate !== lastDate;
          lastDate = currentDate;

          return (
            <React.Fragment key={message._id}>
              {showHeader && (
                <p className="text-center my-3 sm:my-4 text-sm text-text-secondary">
                  {currentDate}
                </p>
              )}
              <Message
                message={message.message}
                sender={
                  message.sender === currentUserId ? "me" : "other"
                }
                timeStamp={message.createdAt}
              />
            </React.Fragment>
          );
        })
      )}

      {isReceiverTyping && (
        <div className="h-12 w-12 p-4 mx-1 my-2 sm:mx-2 md:mx-4 bg-surface-subtle rounded-lg self-start">
          <TypingIndicator />
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
