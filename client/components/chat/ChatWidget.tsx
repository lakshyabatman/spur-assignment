'use client';

import { useEffect, useMemo, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Loader2, MessageCircle, Send, X } from "lucide-react";
import { ChatMessage, useChatSession } from "./useChatSession";

type ChatWidgetProps = {
  initialSessionId?: string;
  title?: string;
  subtitle?: string;
};

const SUGGESTED_QUESTIONS = [
  "What's your shipping policy?",
  "How do returns work?",
  "When can I talk to support?",
];

export default function ChatWidget({
  initialSessionId,
  title = "Ask Spar Pro Support",
  subtitle = "Fast answers from your AI teammate",
}: ChatWidgetProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const { messages, sendMessage, isSending, error, clearError } =
    useChatSession({
      initialSessionId,
    });
  const messageListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = messageListRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, isSending]);

  const sortedMessages = useMemo(
    () =>
      [...messages].sort((a, b) =>
        new Date(a.createdAt) > new Date(b.createdAt) ? 1 : -1,
      ),
    [messages],
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!draft.trim()) return;
    await sendMessage(draft.trim());
    setDraft("");
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-accent to-accent-strong px-4 py-3 font-semibold text-slate-950 shadow-glow transition hover:-translate-y-[1px] hover:shadow-[0_16px_38px_rgba(124,58,237,0.45)] focus:outline-none"
        aria-label="Open chat"
      >
        <MessageCircle size={22} />
        <span className="tracking-wide">Chat</span>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" />
        <Dialog.Content className="fixed bottom-24 right-6 z-[60] grid w-[min(420px,calc(100vw-32px))] max-h-[min(640px,calc(100vh-140px))] grid-rows-[auto,1fr,auto,auto,auto] gap-2 rounded-2xl border border-white/10 bg-gradient-to-br from-surface to-[#0f172a] p-3 shadow-[0_28px_60px_rgba(0,0,0,0.45)]">
          <header className="flex items-center justify-between gap-3 rounded-xl px-3 py-2">
            <div>
              <p className="m-0 text-sm font-semibold text-white">{title}</p>
              <p className="m-0 text-xs text-slate-400">{subtitle}</p>
            </div>
            <Dialog.Close
              className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 text-slate-200 transition hover:bg-white/15 focus:outline-none"
              aria-label="Close chat"
            >
              <X size={18} />
            </Dialog.Close>
          </header>

          <div
            className="flex flex-col gap-3 overflow-y-auto rounded-xl border border-white/10 bg-white/5 px-2 py-3"
            ref={messageListRef}
          >
            {sortedMessages.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-400">
                <p>Ask about shipping, returns, or anything about the store.</p>
              </div>
            ) : (
              sortedMessages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))
            )}
            {isSending && (
              <div className="grid grid-cols-[auto,1fr] items-start gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-xs text-slate-200">
                  AI
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-slate-100">
                  <div className="flex gap-1">
                    <span className="h-[6px] w-[6px] animate-pulseDot rounded-full bg-purple-200" />
                    <span className="h-[6px] w-[6px] animate-pulseDot rounded-full bg-purple-200 [animation-delay:100ms]" />
                    <span className="h-[6px] w-[6px] animate-pulseDot rounded-full bg-purple-200 [animation-delay:200ms]" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-red-300/30 bg-red-500/10 px-3 py-2 text-xs text-rose-100">
              <span>{error}</span>
              <button
                className="grid h-8 w-8 place-items-center rounded-lg bg-white/5 text-slate-200 transition hover:bg-white/15"
                onClick={clearError}
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2 px-1">
            {SUGGESTED_QUESTIONS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-100 transition hover:border-white/30 hover:-translate-y-[1px] focus:outline-none disabled:opacity-60"
                onClick={() => sendMessage(prompt)}
                disabled={isSending}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            className="grid grid-cols-[1fr_auto] items-center gap-2 px-1 pb-1"
            onSubmit={handleSubmit}
          >
            <input
              className="h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-slate-100 outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/25 disabled:opacity-60"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask a question..."
              disabled={isSending}
            />
            <button
              className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent-strong text-slate-950 shadow-glow transition hover:shadow-[0_8px_24px_rgba(124,58,237,0.45)] disabled:opacity-60 disabled:shadow-none"
              type="submit"
              disabled={!draft.trim() || isSending}
            >
              {isSending ? (
                <Loader2 className="animate-spin text-slate-900" size={18} />
              ) : (
                <Send size={18} />
              )}
            </button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.sender === "user";
  return (
    <div className="grid grid-cols-[auto,1fr] items-start gap-3">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-xs text-slate-200">
        {isUser ? "You" : "AI"}
      </div>
      <div
        className={`rounded-2xl border px-4 py-3 text-sm ${
          isUser
            ? "border-transparent bg-gradient-to-br from-accent to-accent-strong text-slate-950"
            : "border-white/10 bg-white/10 text-slate-100"
        }`}
      >
        <p className="mb-2 whitespace-pre-wrap break-words">{message.text}</p>
        <span className="text-xs text-slate-400">
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}
