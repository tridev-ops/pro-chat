'use client'
import { useCallback, useEffect, useRef, useState } from "react";
import socket from "@/lib/socketClient";

export default function MessageForm({ conversationId, sender, receiverName }: { conversationId?: string; sender?: string; receiverName?: string }) {
    const [form, setForm] = useState({
        conversationId: conversationId || "",
        message: "",
        sender: sender || "",
        receiverName: receiverName || "",
    });
    const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const emitTyping = useCallback((isTyping: boolean) => {
        if (!socket) return;

        socket.emit("typing", {
            conversationId: form.conversationId,
            sender: form.sender,
            receiverName: form.receiverName,
            isTyping,
        });
    }, [form.conversationId, form.receiverName, form.sender]);

    useEffect(() => {
        return () => {
            if (typingTimerRef.current) {
                clearTimeout(typingTimerRef.current);
            }
            emitTyping(false);
        };
    }, [emitTyping]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm((previous) => ({
            ...previous,
            message: e.target.value
        }));

        if (e.target.value.length > 0) {
            emitTyping(true);
            if (typingTimerRef.current) {
                clearTimeout(typingTimerRef.current);
            }
            typingTimerRef.current = setTimeout(() => emitTyping(false), 1000);
        } else {
            if (typingTimerRef.current) {
                clearTimeout(typingTimerRef.current);
                typingTimerRef.current = null;
            }
            emitTyping(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const message = form.message.trim();
        if (!message) return;

        const messageObj = {
            ...form,
            message,
            clientMessageId: `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            createdAt: new Date().toISOString(),
        };

        // Optimistic UI: render immediately before socket/db work.
        window.dispatchEvent(
            new CustomEvent("local:chat-message", {
                detail: messageObj,
            })
        );
        if (typingTimerRef.current) {
            clearTimeout(typingTimerRef.current);
            typingTimerRef.current = null;
        }
        emitTyping(false);
        if (socket) {
            socket.emit('chat message', messageObj);
        }
        setForm({
            ...form,
            message: ""
        });
    }

    return (
        <form onSubmit={handleSubmit} className="flex w-full items-center gap-2 py-3 px-3 sm:px-5 md:px-8 justify-center bg-surface border-t border-border">
            <input type="text" name="message" onChange={handleChange} value={form.message} className="min-w-0 flex-1 border border-border py-3 px-4 bg-surface text-text-primary rounded-full focus-within:outline-none focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2 focus-within:ring-offset-surface"
                placeholder="Enter your message..."
            />
            <button type="submit" className="flex shrink-0 justify-center items-center bg-accent hover:bg-accent-hover text-surface p-3 rounded-full transition-colors" title="Send">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" x2="11" y1="2" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
            </button>
        </form>
    );
}