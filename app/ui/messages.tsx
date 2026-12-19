"use client";

import React, { useEffect, useRef, useState } from "react";
import Message from "./message";
import { getDate } from "@/lib/extractTimestamp";

export type SerializableMessage = {
  _id: string;
  sender: string;
  message: string;
  createdAt: string;
};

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
  const bottomRef = useRef<HTMLDivElement>(null);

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
  }, [messages]);

  let lastDate = "";

  return (
    <div className="flex flex-1 flex-col p-8 min-h-0 overflow-y-auto">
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
                <p className="text-center my-4 text-sm text-text-secondary">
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
      <div ref={bottomRef} />
    </div>
  );
}
