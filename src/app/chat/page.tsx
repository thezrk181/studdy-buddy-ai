"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "../context/SessionContext";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
}

export default function ChatPage() {
    const router = useRouter();
    const { sessionId, fileName, resetSession } = useSession();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        // Check if we have a valid session with a file
        if (!fileName) {
            // No file uploaded, redirect to upload
            router.push("/");
            return;
        }

        // Welcome message
        setMessages([
            {
                id: crypto.randomUUID(),
                role: "assistant",
                content: `Hi! I've analyzed your document "${fileName}". Ask me anything about it!`,
                timestamp: new Date(),
            },
        ]);
        setIsReady(true);
    }, [fileName, router]);

    useEffect(() => {
        // Scroll to bottom on new messages
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim() || isLoading) return;

        const userMessage: Message = {
            id: crypto.randomUUID(),
            role: "user",
            content: inputValue.trim(),
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInputValue("");
        setIsLoading(true);

        // Reset textarea height
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }

        try {
            const response = await fetch("/api/n8n/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    chatInput: userMessage.content,
                    sessionId: sessionId,
                }),
            });

            const data = await response.json();

            const assistantMessage: Message = {
                id: crypto.randomUUID(),
                role: "assistant",
                content: data.output || data.response || data.message || "I received your message but couldn't generate a response.",
                timestamp: new Date(),
            };

            setMessages((prev) => [...prev, assistantMessage]);
        } catch (error) {
            const errorMessage: Message = {
                id: crypto.randomUUID(),
                role: "assistant",
                content: "Sorry, I encountered an error. Please try again.",
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInputValue(e.target.value);
        // Auto-resize textarea
        e.target.style.height = "auto";
        e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
    };

    const handleNewChat = () => {
        // Hard reset: clear messages, generate new session, redirect to upload
        setMessages([]);
        resetSession();
        router.push("/");
    };

    if (!isReady) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background flex flex-col page-transition">
            {/* Header */}
            <header className="bg-surface border-b border-bubble-ai-border px-4 py-3 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <span className="text-2xl">📚</span>
                    <div>
                        <h1 className="font-semibold text-text-main">Study Buddy</h1>
                        <p className="text-sm text-text-muted truncate max-w-[200px] sm:max-w-none">
                            {fileName}
                        </p>
                    </div>
                </div>
                <button
                    onClick={handleNewChat}
                    className="px-4 py-2 text-sm font-medium text-primary hover:bg-primary-lighter rounded-lg transition-colors"
                >
                    + New Chat
                </button>
            </header>

            {/* Messages Area */}
            <main className="flex-1 overflow-y-auto p-4">
                <div className="max-w-3xl mx-auto space-y-4">
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={`max-w-[80%] sm:max-w-[70%] rounded-2xl px-4 py-3 ${message.role === "user"
                                        ? "bg-bubble-user-bg text-bubble-user-text"
                                        : "bg-bubble-ai-bg text-bubble-ai-text border border-bubble-ai-border"
                                    }`}
                            >
                                <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                                <p
                                    className={`text-xs mt-2 ${message.role === "user" ? "text-white/70" : "text-text-muted"
                                        }`}
                                >
                                    {message.timestamp.toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </p>
                            </div>
                        </div>
                    ))}

                    {/* Typing Indicator */}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-bubble-ai-bg text-bubble-ai-text border border-bubble-ai-border rounded-2xl px-4 py-3">
                                <div className="flex gap-1">
                                    <span className="typing-dot w-2 h-2 bg-text-muted rounded-full" />
                                    <span className="typing-dot w-2 h-2 bg-text-muted rounded-full" />
                                    <span className="typing-dot w-2 h-2 bg-text-muted rounded-full" />
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>
            </main>

            {/* Input Area */}
            <div className="bg-surface border-t border-bubble-ai-border p-4 sticky bottom-0">
                <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
                    <div className="flex items-end gap-3 bg-background rounded-2xl border border-bubble-ai-border p-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                        <textarea
                            ref={textareaRef}
                            value={inputValue}
                            onChange={handleTextareaChange}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask me anything about your document..."
                            disabled={isLoading}
                            rows={1}
                            className="flex-1 bg-transparent px-3 py-2 text-text-main placeholder:text-text-muted resize-none focus:outline-none disabled:opacity-50"
                            style={{ maxHeight: "150px" }}
                        />
                        <button
                            type="submit"
                            disabled={!inputValue.trim() || isLoading}
                            className="p-3 bg-primary text-white rounded-xl hover:bg-primary-light disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95"
                        >
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                                />
                            </svg>
                        </button>
                    </div>
                    <p className="text-center text-text-muted text-xs mt-2">
                        Press Enter to send, Shift+Enter for new line
                    </p>
                </form>
            </div>
        </div>
    );
}
