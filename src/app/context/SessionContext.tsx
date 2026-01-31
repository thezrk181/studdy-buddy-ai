"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface SessionContextType {
    sessionId: string;
    fileName: string | null;
    setFileName: (name: string) => void;
    resetSession: () => void;
}

const SessionContext = createContext<SessionContextType | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
    const [sessionId, setSessionId] = useState<string>("");
    const [fileName, setFileName] = useState<string | null>(null);
    const [isInitialized, setIsInitialized] = useState(false);

    useEffect(() => {
        // Initialize session from localStorage or create new one
        const storedSessionId = localStorage.getItem("sessionId");
        const storedFileName = localStorage.getItem("fileName");

        if (storedSessionId) {
            setSessionId(storedSessionId);
            setFileName(storedFileName);
        } else {
            const newSessionId = crypto.randomUUID();
            setSessionId(newSessionId);
            localStorage.setItem("sessionId", newSessionId);
        }
        setIsInitialized(true);
    }, []);

    const updateFileName = (name: string) => {
        setFileName(name);
        localStorage.setItem("fileName", name);
    };

    const resetSession = () => {
        // Clear everything and generate new session
        localStorage.removeItem("sessionId");
        localStorage.removeItem("fileName");
        const newSessionId = crypto.randomUUID();
        setSessionId(newSessionId);
        setFileName(null);
        localStorage.setItem("sessionId", newSessionId);
    };

    // Don't render until initialized to prevent hydration mismatch
    if (!isInitialized) {
        return null;
    }

    return (
        <SessionContext.Provider value={{ sessionId, fileName, setFileName: updateFileName, resetSession }}>
            {children}
        </SessionContext.Provider>
    );
}

export function useSession() {
    const context = useContext(SessionContext);
    if (!context) {
        throw new Error("useSession must be used within a SessionProvider");
    }
    return context;
}
