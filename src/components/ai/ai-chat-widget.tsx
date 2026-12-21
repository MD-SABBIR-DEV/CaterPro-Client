"use client";

/**
 * Step 14 — floating AI assistant (dynamic-imported by the loader).
 * Works for guests and signed-in users; the API attaches identity
 * when a token exists. Recommendation cards come from the server's
 * structured `packages` summaries, never from parsing model text.
 */
import { MessageCircle, RotateCcw, Send, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { cn, formatBDT } from "@/lib/utils";
import type { AiChatResult, AiPackageSummary } from "@/types";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  packages?: AiPackageSummary[];
}

const SUGGESTED_PROMPTS = [
  "Birthday party for 80 guests, 40,000 BDT budget",
  "Wedding package for 300 guests — what do you recommend?",
  "How does payment work? Do I pay in advance?",
];

const GREETING: ChatMessage = {
  role: "assistant",
  content:
    "Assalamu alaikum! Tell me your event type, guest count and budget, and I will recommend real CaterPro packages with exact totals.",
};

/** Linkify only /packages/<id> paths; everything else stays plain text. */
function ReplyText({ text }: { text: string }) {
  const parts = text.split(/(\/packages\/[A-Za-z0-9_-]+)/g);
  return (
    <p className="whitespace-pre-line text-sm leading-relaxed">
      {parts.map((part, i) =>
        /^\/packages\/[A-Za-z0-9_-]+$/.test(part) ? (
          <Link
            key={i}
            href={part}
            className="font-bold text-maroon underline decoration-gold decoration-2 underline-offset-2"
          >
            View package
          </Link>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </p>
  );
}

function RecommendationCard({ pkg }: { pkg: AiPackageSummary }) {
  return (
    <Link
      href={`/packages/${pkg.id}`}
      className="flex items-center gap-3 rounded-[12px] bg-white p-2.5 ring-1 ring-border/70 transition-shadow hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      {pkg.image ? (
        <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-[8px]">
          <Image src={pkg.image} alt="" fill sizes="64px" className="object-cover" />
        </span>
      ) : (
        <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-[8px] bg-gold/15 text-maroon">
          <Sparkles className="h-5 w-5" aria-hidden />
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate text-sm font-bold text-charcoal">
          {pkg.name}
        </span>
        <span className="block text-xs text-charcoal/65">
          {formatBDT(pkg.pricePerPerson)} / person · min {pkg.minGuests} guests
        </span>
      </span>
    </Link>
  );
}

export function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, sending, open]);

  async function send(text: string) {
    const content = text.trim().slice(0, 500);
    if (!content || sending) return;
    const next: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setError(null);
    setSending(true);
    try {
      const result = await api.post<AiChatResult>("/ai/chat", {
        // Server caps at 16 messages and uses the last 8.
        messages: next
          .slice(-16)
          .map(({ role, content: c }) => ({ role, content: c.slice(0, 500) })),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.reply,
          packages: result.packages,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 429
          ? "Too many messages — please wait a minute and try again."
          : "The assistant could not reply just now. Please try again.",
      );
    } finally {
      setSending(false);
    }
  }

  const lastUserText = [...messages]
    .reverse()
    .find((m) => m.role === "user")?.content;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        className="fixed bottom-24 right-4 z-[70] flex h-14 w-14 items-center justify-center rounded-full bg-maroon text-cream shadow-lift ring-2 ring-gold/60 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold motion-safe:active:scale-95 lg:bottom-6 lg:right-6"
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden />
        ) : (
          <MessageCircle className="h-6 w-6" aria-hidden />
        )}
      </button>

      {open ? (
        <section
          role="dialog"
          aria-label="CaterPro AI assistant"
          className="fixed inset-x-3 bottom-3 top-16 z-[70] flex flex-col overflow-hidden rounded-[12px] bg-cream shadow-lift ring-1 ring-gold/50 sm:inset-x-auto sm:bottom-24 sm:right-6 sm:top-auto sm:h-[560px] sm:max-h-[calc(100dvh-8rem)] sm:w-[400px] lg:bottom-24"
        >
          <header className="flex items-center gap-3 bg-maroon px-5 py-4 text-cream">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/20">
              <Sparkles className="h-5 w-5 text-gold" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-lg font-semibold leading-tight">
                CaterPro Assistant
              </span>
              <span className="block text-xs text-cream/75">
                Package advice with exact totals
              </span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </header>

          <div
            ref={listRef}
            aria-live="polite"
            className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
          >
            {messages.map((message, i) => (
              <div
                key={i}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[88%] rounded-[12px] px-4 py-3 shadow-soft",
                    message.role === "user"
                      ? "bg-maroon text-cream"
                      : "bg-white text-charcoal ring-1 ring-border/60",
                  )}
                >
                  {message.role === "assistant" ? (
                    <ReplyText text={message.content} />
                  ) : (
                    <p className="whitespace-pre-line text-sm leading-relaxed">
                      {message.content}
                    </p>
                  )}
                  {message.packages && message.packages.length > 0 ? (
                    <div className="mt-3 space-y-2">
                      {message.packages.map((pkg) => (
                        <RecommendationCard key={pkg.id} pkg={pkg} />
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}

            {messages.length === 1 && !sending ? (
              <div className="space-y-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void send(prompt)}
                    className="block w-full rounded-[12px] bg-white px-4 py-2.5 text-left text-sm font-medium text-maroon ring-1 ring-gold/50 transition-colors hover:bg-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : null}

            {sending ? (
              <div className="flex justify-start" aria-label="Assistant is typing">
                <div className="flex items-center gap-1.5 rounded-[12px] bg-white px-4 py-3.5 ring-1 ring-border/60">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      aria-hidden
                      className="h-2 w-2 rounded-full bg-maroon/60 motion-safe:animate-bounce"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {error ? (
              <div
                role="alert"
                className="rounded-[12px] bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200"
              >
                <p>{error}</p>
                {lastUserText ? (
                  <button
                    type="button"
                    onClick={() => {
                      // Drop the failed user turn, then resend it.
                      setMessages((prev) => prev.slice(0, -1));
                      void send(lastUserText);
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 font-bold text-maroon hover:underline"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden />
                    Retry
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          <form
            className="flex items-center gap-2 border-t border-border/70 bg-white px-3 py-3"
            onSubmit={(event) => {
              event.preventDefault();
              void send(input);
            }}
          >
            <label htmlFor="ai-chat-input" className="sr-only">
              Ask about catering packages
            </label>
            <input
              id="ai-chat-input"
              ref={inputRef}
              value={input}
              maxLength={500}
              onChange={(event) => setInput(event.target.value)}
              placeholder="e.g. Wedding, 200 guests, 1,50,000 BDT"
              className="h-11 min-w-0 flex-1 rounded-[12px] bg-cream px-4 text-sm text-charcoal outline-none ring-1 ring-border/70 placeholder:text-charcoal/45 focus:ring-2 focus:ring-gold"
            />
            <button
              type="submit"
              disabled={sending || input.trim().length === 0}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-maroon text-cream transition-opacity disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <Send className="h-5 w-5" aria-hidden />
            </button>
          </form>
        </section>
      ) : null}
    </>
  );
}
