"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";

type Role = "user" | "assistant" | "system";

type ChatMessage = {
  id: string;
  role: Role;
  content: string;
  error?: boolean;
};

const starterMessages: ChatMessage[] = [
  {
    id: "intro-assistant",
    role: "assistant",
    content:
      "Hi, I’m Chatify – your AI teammate. Ask me to brainstorm ideas, draft content, debug code, or explain complex topics."
  }
];

const quickPrompts = [
  "Summarize the latest AI trends in simple terms.",
  "Draft a friendly welcome email for new customers.",
  "Help me plan a weekend itinerary in Tokyo.",
  "Explain recursion like I’m five years old."
];

function createId() {
  return Math.random().toString(36).slice(2, 9);
}

export default function Page() {
  const [messages, setMessages] = useState<ChatMessage[]>(starterMessages);
  const [pendingInput, setPendingInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const conversation = useMemo(
    () => messages.filter((message) => message.role !== "system"),
    [messages]
  );

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: "smooth"
    });
  }, [conversation, isThinking]);

  function resetError() {
    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  async function sendMessage(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    resetError();
    const trimmed = pendingInput.trim();
    if (!trimmed || isThinking) {
      return;
    }

    const userMessage: ChatMessage = {
      id: `user-${createId()}`,
      role: "user",
      content: trimmed
    };

    const optimisticAssistant: ChatMessage = {
      id: `assistant-${createId()}`,
      role: "assistant",
      content: "…",
      error: false
    };

    setMessages((prev) => [...prev, userMessage, optimisticAssistant]);
    setPendingInput("");
    setIsThinking(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(({ role, content }) => ({
            role,
            content
          }))
        })
      });

      if (!res.ok) {
        const detail = await safeParseError(res);
        throw new Error(detail ?? "Chatify had trouble responding. Try again.");
      }

      const data = (await res.json()) as { message: { content: string } };
      const content = data.message?.content ?? "I wasn't able to craft a response just now.";

      setMessages((prev) =>
        prev.map((entry) =>
          entry.id === optimisticAssistant.id
            ? {
                ...entry,
                content,
                error: false
              }
            : entry
        )
      );
    } catch (error) {
      setMessages((prev) =>
        prev.map((entry) =>
          entry.id === optimisticAssistant.id
            ? {
                ...entry,
                content:
                  "I ran into an issue connecting to my intelligence core. Please try again shortly.",
                error: true
              }
            : entry
        )
      );
      setErrorMessage(error instanceof Error ? error.message : "Unexpected error occurred.");
    } finally {
      setIsThinking(false);
      inputRef.current?.focus();
    }
  }

  function handleQuickPrompt(prompt: string) {
    setPendingInput(prompt);
    inputRef.current?.focus();
  }

  function handleKeydown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  return (
    <main className="page">
      <div className="page__sidebar">
        <header className="sidebar__header">
          <div className="sidebar__logo">⚡️</div>
          <div>
            <h1>Chatify</h1>
            <p>Your relentlessly helpful AI co-pilot.</p>
          </div>
        </header>

        <section className="sidebar__section">
          <h2>Try asking…</h2>
          <ul>
            {quickPrompts.map((prompt) => (
              <li key={prompt}>
                <button type="button" onClick={() => handleQuickPrompt(prompt)}>
                  {prompt}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="sidebar__section sidebar__footnote">
          <h2>Pro tips</h2>
          <ol>
            <li>Shift + Enter adds a newline.</li>
            <li>Ask Chatify to iterate on its own ideas.</li>
            <li>Share context for more tailored answers.</li>
          </ol>
        </section>
      </div>

      <div className="page__chat">
        <div className="chat__header">
          <div>
            <h2>Interactive Thread</h2>
            <p>Chatify adapts to your tone, keeps context, and delivers actionable responses.</p>
          </div>
          <div className={clsx("status", isThinking && "status--active")}>
            <span className="status__dot" />
            {isThinking ? "Thinking" : "Ready"}
          </div>
        </div>

        <div className="chat__messages" ref={scrollRef}>
          {conversation.map((message) => (
            <article
              key={message.id}
              className={clsx("message", `message--${message.role}`, message.error && "message--error")}
            >
              <div className="message__avatar">{message.role === "assistant" ? "🤖" : "🙂"}</div>
              <div className="message__bubble">
                {message.content.split("\n").map((line, index) => (
                  <p key={index}>{line}</p>
                ))}
              </div>
            </article>
          ))}
          {conversation.length === 0 && !isThinking && (
            <div className="chat__empty">
              <h3>Ask Chatify anything</h3>
              <p>Product ideas, study guides, marketing plans, code debugging — we can do it together.</p>
            </div>
          )}
        </div>

        <form className="chat__composer" onSubmit={sendMessage}>
          <label htmlFor="chat-input" className="sr-only">
            Ask Chatify
          </label>
          <textarea
            id="chat-input"
            ref={inputRef}
            placeholder="Ask Chatify to craft, plan, debug, or explain…"
            value={pendingInput}
            onChange={(event) => {
              resetError();
              setPendingInput(event.target.value);
            }}
            onKeyDown={handleKeydown}
            rows={3}
            spellCheck="false"
            disabled={isThinking}
          />
          <button type="submit" disabled={isThinking || pendingInput.trim().length === 0}>
            {isThinking ? "Sending…" : "Send"}
          </button>
        </form>

        {errorMessage && (
          <div className="chat__error">
            <strong>We hit a snag:</strong> {errorMessage}
          </div>
        )}
      </div>
    </main>
  );
}

async function safeParseError(res: Response): Promise<string | null> {
  try {
    const payload = (await res.json()) as { error?: string };
    return payload.error ?? null;
  } catch {
    return null;
  }
}
