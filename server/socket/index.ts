import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { persistMessage } from "./persist-message.ts";

type User = {
  name: string;
  userId: string;
  socketId: string;
};

type ChatMessage = {
  conversationId: string;
  sender: string;
  message: string;
  receiverName: string;
  clientMessageId?: string;
  createdAt?: string;
};

type TypingEvent = {
  conversationId: string;
  sender: string;
  receiverName: string;
  isTyping: boolean;
};

type ClientToServerEvents = {
  "set user": (user: Pick<User, "name" | "userId">) => void;
  "chat message": (message: ChatMessage) => void;
  "typing": (event: TypingEvent) => void;
};

type ServerToClientEvents = {
  "users-online": (userIds: string[]) => void;
  "chat message": (message: ChatMessage & { senderName: string }) => void;
  "typing": (event: TypingEvent) => void;
};

export function initializeSocketServer(server: HttpServer): void {
  const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
    : ["*"];

  const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"],
    },
  });

  const usersBySocketId = new Map<string, User>();

  const broadcastOnlineUsers = () => {
    const onlineUserIds = [
      ...new Set([...usersBySocketId.values()].map((user) => user.userId)),
    ];
    io.emit("users-online", onlineUserIds);
  };

  io.on("connection", (socket) => {
    socket.on("set user", (user) => {
      for (const [socketId, connectedUser] of usersBySocketId) {
        if (socketId === socket.id || connectedUser.name === user.name) {
          usersBySocketId.delete(socketId);
        }
      }

      usersBySocketId.set(socket.id, { ...user, socketId: socket.id });
      broadcastOnlineUsers();
    });

    socket.on("chat message", (message) => {
      const receiver = [...usersBySocketId.values()].find(
        (user) => user.name === message.receiverName
      );

      if (receiver) {
        io.to(receiver.socketId).emit("chat message", {
          ...message,
          senderName:
            usersBySocketId.get(socket.id)?.name ?? message.sender,
        });
      }

      void persistMessage(message).catch((error: unknown) => {
        console.error("Error saving message:", error);
      });
    });

    socket.on("typing", (event) => {
      const receiver = [...usersBySocketId.values()].find(
        (user) => user.name === event.receiverName
      );

      if (receiver) {
        io.to(receiver.socketId).emit("typing", event);
      }
    });

    socket.on("disconnect", () => {
      if (usersBySocketId.delete(socket.id)) {
        broadcastOnlineUsers();
      }
    });
  });
}
