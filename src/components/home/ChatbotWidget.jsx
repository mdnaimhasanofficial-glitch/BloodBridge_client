"use client";

import { useEffect, useRef, useState } from "react";

import { apiFetch } from "@/lib/api";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * Floating "BloodBridge Assistant" widget — homepage only (design gap G4).
 * Every question is sent to the real POST /api/v1/chatbot; answers are never
 * hardcoded or fabricated. Conversations stay in component memory only
 * (no conversation history is documented or stored server-side).
 */
const SUGGESTIONS = [
  "Who can donate blood?",
  "How should I prepare for blood donation?",
  "What happens during donation?",
  "What should I do after donating blood?",
];

const MAX_MESSAGE_LENGTH = 500;

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]); // { id, role: "user" | "assistant" | "error", text, question? }
  const [input, setInput] = useState("");
  const [asking, setAsking] = useState(false);
  const messagesRef = useRef(null);
  const inputRef = useRef(null);
  const toggleRef = useRef(null);
  const inFlightRef = useRef(false);
  const nextIdRef = useRef(0);

  // Keep the newest message in view and focus the composer when opened.
  useEffect(() => {
    const box = messagesRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, asking, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const closePanel = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  const sendQuestion = async (
    rawQuestion,
    { addUserMessage = true, retryId = null } = {}
  ) => {
    const question = rawQuestion.trim();
    if (!question || inFlightRef.current) return;

    // Synchronous lock blocks rapid double-clicks / double-Enter before state updates.
    inFlightRef.current = true;
    setAsking(true);

    if (retryId) {
      setMessages((current) => current.filter((entry) => entry.id !== retryId));
    }
    if (addUserMessage) {
      nextIdRef.current += 1;
      const userEntry = {
        id: `msg-${nextIdRef.current}`,
        role: "user",
        text: question,
      };
      setMessages((current) => [...current, userEntry]);
    }

    try {
      const { data } = await apiFetch("/api/v1/chatbot", {
        method: "POST",
        body: { message: question },
        auth: false, // public endpoint (ROLE_PERMISSION_MATRIX.md)
      });
      const reply = typeof data?.reply === "string" ? data.reply.trim() : "";
      if (!reply) throw new Error("No answer received. Please try again.");

      nextIdRef.current += 1;
      const replyEntry = {
        id: `msg-${nextIdRef.current}`,
        role: "assistant",
        text: reply,
      };
      setMessages((current) => [...current, replyEntry]);
    } catch (error) {
      nextIdRef.current += 1;
      const errorEntry = {
        id: `msg-${nextIdRef.current}`,
        role: "error",
        text: error?.message || "Something went wrong. Please try again.",
        question,
      };
      setMessages((current) => [...current, errorEntry]);
    } finally {
      inFlightRef.current = false;
      setAsking(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const question = input.trim();
    if (!question || inFlightRef.current) return;
    setInput("");
    void sendQuestion(question);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-gutter-sm sm:bottom-5 sm:right-5">
      {/* Chat panel */}
      <div
        id="chatbot-panel"
        role="dialog"
        aria-modal="false"
        aria-labelledby="chatbot-title"
        hidden={!open}
        onKeyDown={(event) => {
          if (event.key === "Escape") closePanel();
        }}
        className="flex max-h-[calc(100vh-6rem)] w-[340px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-card border border-outline bg-surface shadow-xl sm:w-[370px] sm:max-w-[calc(100vw-2.5rem)]"
      >
        <div className="flex items-center justify-between gap-gutter-sm bg-primary px-gutter-md py-3.5 text-on-primary">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-primary">
              <MaterialIcon name="smart_toy" className="text-title-md" />
            </div>
            <div>
              <p id="chatbot-title" className="font-headline text-label-lg leading-tight">
                BloodBridge Assistant
              </p>
              <p className="font-body text-label-md text-primary-container">
                Donation Guide
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close assistant"
            onClick={closePanel}
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-state-change ease-state-change hover:bg-surface/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface"
          >
            <MaterialIcon name="close" className="text-title-md" />
          </button>
        </div>

        <div
          ref={messagesRef}
          role="log"
          aria-live="polite"
          aria-relevant="additions text"
          aria-busy={asking}
          className="flex max-h-72 flex-col gap-gutter-sm overflow-y-auto bg-surface-ivory p-gutter-md"
        >
          <div className="max-w-[90%] self-start rounded-lg border border-outline bg-surface p-3 text-body-sm text-on-surface">
            Hello! I am the BloodBridge Assistant. Ask me about eligibility,
            preparation, or what to expect during your donation.
          </div>

          {messages.map((entry) => {
            if (entry.role === "user") {
              return (
                <div
                  key={entry.id}
                  className="max-w-[85%] self-end rounded-lg bg-primary px-3 py-2.5 text-body-sm text-on-primary"
                >
                  <span className="sr-only">You asked: </span>
                  <span className="whitespace-pre-wrap break-words">{entry.text}</span>
                </div>
              );
            }

            if (entry.role === "error") {
              return (
                <div
                  key={entry.id}
                  role="alert"
                  className="max-w-[90%] self-start rounded-lg bg-danger-container px-3 py-2.5 text-body-sm text-on-danger-container"
                >
                  <span className="sr-only">Error: </span>
                  <span className="whitespace-pre-wrap break-words">{entry.text}</span>
                  {entry.question && (
                    <button
                      type="button"
                      disabled={asking}
                      onClick={() =>
                        void sendQuestion(entry.question, {
                          addUserMessage: false,
                          retryId: entry.id,
                        })
                      }
                      className="mt-2 inline-flex items-center gap-1 font-label text-label-md underline underline-offset-2 transition-opacity duration-state-change ease-state-change hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <MaterialIcon name="refresh" className="text-body-md" />
                      Try again
                    </button>
                  )}
                </div>
              );
            }

            return (
              <div
                key={entry.id}
                className="max-w-[90%] self-start whitespace-pre-wrap break-words rounded-lg bg-tertiary-container px-3 py-2.5 text-body-sm text-on-tertiary-container"
              >
                <span className="sr-only">Assistant: </span>
                {entry.text}
              </div>
            );
          })}

          {asking && (
            <div
              role="status"
              className="flex items-center gap-2 self-start rounded-lg border border-outline bg-surface p-3 text-body-sm text-secondary-text"
            >
              <MaterialIcon name="progress_activity" className="animate-spin text-body-md" />
              <span>Thinking…</span>
            </div>
          )}

          {messages.length === 0 && !asking && (
            <div className="flex flex-col gap-1.5 pt-1">
              <p className="font-label text-label-md text-secondary-text">
                Suggested questions:
              </p>
              {SUGGESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  disabled={asking}
                  onClick={() => void sendQuestion(question)}
                  className="rounded-lg border border-outline bg-surface px-3 py-2 text-left text-body-sm text-primary transition-colors duration-state-change ease-state-change hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {question}
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex items-center gap-gutter-sm border-t border-outline bg-surface px-gutter-md py-3"
        >
          <label htmlFor="chatbot-message" className="sr-only">
            Ask a blood donation question
          </label>
          <input
            id="chatbot-message"
            ref={inputRef}
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about blood donation…"
            maxLength={MAX_MESSAGE_LENGTH}
            autoComplete="off"
            disabled={asking}
            className="min-w-0 flex-1 rounded-lg border border-outline-strong bg-surface-container px-3 py-2.5 font-body text-body-sm text-on-surface placeholder:text-secondary-text focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={asking || !input.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 py-2.5 font-label text-label-md text-on-primary transition-opacity duration-state-change ease-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <MaterialIcon
              name={asking ? "progress_activity" : "send"}
              className={`text-body-md ${asking ? "animate-spin" : ""}`}
            />
            <span>Send</span>
          </button>
        </form>

        <div className="border-t border-outline bg-surface px-gutter-md py-2">
          <p className="font-body text-label-md text-secondary-text">
            For personal medical advice, please consult a qualified healthcare
            professional.
          </p>
        </div>
      </div>

      {/* Toggle button */}
      <button
        ref={toggleRef}
        type="button"
        aria-controls="chatbot-panel"
        aria-expanded={open}
        aria-label={open ? "Close BloodBridge Assistant" : "Open BloodBridge Assistant"}
        onClick={() => {
          if (open) closePanel();
          else setOpen(true);
        }}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-gutter-md py-3 text-on-primary shadow-lg transition-opacity duration-state-change ease-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <MaterialIcon name={open ? "close" : "chat"} className="text-title-md" />
        <span className="font-label text-label-lg">BloodBridge Assistant</span>
      </button>
    </div>
  );
}
