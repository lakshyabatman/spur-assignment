import { useEffect, useRef, useState } from "react";
import axios, { AxiosError } from "axios";

export type ChatMessage = {
  id: string;
  sender: "user" | "system";
  text: string;
  createdAt: string;
};

type UseChatSessionOptions = {
  initialSessionId?: string;
  apiBaseUrl?: string;
};

const SESSION_KEY = "spur-chat-session-id";
const defaultApiBase =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/chat";

export function useChatSession({
  initialSessionId,
  apiBaseUrl = defaultApiBase,
}: UseChatSessionOptions) {
  const [sessionId, setSessionId] = useState<string | undefined>(
    initialSessionId,
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const cached =
      typeof window !== "undefined"
        ? window.localStorage.getItem(SESSION_KEY)
        : null;
    const resolvedSession = initialSessionId || cached || undefined;
    if (resolvedSession) {
      setSessionId(resolvedSession);
      void fetchHistory(resolvedSession);
    }
  }, [initialSessionId]);

  useEffect(() => {
    if (!sessionId || typeof window === "undefined") return;
    window.localStorage.setItem(SESSION_KEY, sessionId);
  }, [sessionId]);

  async function fetchHistory(targetId: string) {
    try {
      const response = await axios.get(`${apiBaseUrl}/session/${targetId}`);
      const history = response.data?.messages ?? [];
      setMessages(history);
    } catch (err) {
      if (err instanceof AxiosError && err.response?.status === 404) {
        console.warn("Session not found on server, clearing cached session id");
        clearSession();
      } else {
        console.error("Failed to fetch history", err);
      }
    }
  }

  async function sendMessage(text: string) {
    if (!text.trim()) return;
    setIsSending(true);
    setError(null);
    try {
      const response = await axios.post(`${apiBaseUrl}/message`, {
        message: text,
        sessionId,
      });
      setSessionId(response.data?.sessionId);
      setMessages(response.data?.messages ?? []);
    } catch (err) {
      console.error("Send failed", err);
      setError(
        "Unable to send message right now. Please check your connection and try again.",
      );
    } finally {
      setIsSending(false);
    }
  }

  return {
    messages,
    sessionId,
    isSending,
    error,
    sendMessage,
    clearError: () => setError(null),
    clearSession,
  };

  function clearSession() {
    setSessionId(undefined);
    setMessages([]);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(SESSION_KEY);
    }
  }
}
