"use client";
import { useEffect } from "react";
import socket from "@/lib/socketClient";
import { toast } from "sonner";
import {
  requestNotificationPermission,
  showDesktopNotification,
} from "@/notification/notifications";


export default function SocketManager({
  name,
  userId,
  conversationId,
}: {
  name: string;
  userId?: string;
  conversationId?: string;
}) {
  useEffect(() => {
    if (!name) return;

    const s = socket;
    if (!s) return;

    const onConnect = () => {
      s.emit("set user", { name, userId });
    };

    const onOnlineUsers = (userIds: string[]) => {
      window.dispatchEvent(
        new CustomEvent("online-users", { detail: userIds })
      );
    };

    s.on("connect", onConnect);
    s.on("users-online", onOnlineUsers);

    if (s.connected) {
      onConnect();
    }

    // notification permission request on initial load
    if (!socket) return;

    requestNotificationPermission();

    const handleMessage = (payload: {
      conversationId?: string;
      message?: string;
      sender?: string;
      senderName?: string;
      clientMessageId?: string;
      createdAt?: string;
    }) => {
      const senderName = String(payload.senderName ?? payload.sender ?? "");
      const message = String(payload.message ?? "");
      const isActiveConversation =
        Boolean(conversationId) &&
        payload.conversationId === conversationId;

      if (isActiveConversation) {
        window.dispatchEvent(
          new CustomEvent("local:chat-message", { detail: payload })
        );
        return;
      }

      toast.info(`New message from ${senderName}: ${message}`);
      showDesktopNotification(`Message from ${senderName}`, message);
    };

    socket.on("chat message", handleMessage);

    return () => {
      s.off("chat message", handleMessage);
      s.off("connect", onConnect);
      s.off("users-online", onOnlineUsers);
    };
  }, [name, userId, conversationId]);

  return null;
}
