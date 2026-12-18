"use client";

import { useEffect, useRef, useState } from "react";

import { apiFetch } from "@/lib/api";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * Floating "BloodBridge Assistant" widget — homepage only (design gap G4).
 * The export is suggestion-driven (4 question buttons, no text input), so
 * each suggestion is sent to the real POST /api/v1/chatbot and the AI reply
 * is appended — no hardcoded answers.
 */
const SUGGESTIONS = [
  "Who can donate blood?",
  "How should I prepare for blood donation?",
  "What happens during donation?",
  "What should I do after donating blood?",
];

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [replies, setReplies] = useState([]); // { text, kind: "reply" | "error" }
  const [asking, setAsking] = useState(false);
  const messagesRef = useRef(null);

  // Keep the newest message in view (design behavior).
  useEffect(() => {
    const box = messagesRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [replies, asking]);

  const ask = async (question) => {
    if (asking) return;
    setAsking(true);
    try {
      const { data } = await apiFetch("/api/v1/chatbot", {
        method: "POST",
        body: { message: question },
        auth: false,
      });
      setReplies((current) => [
        ...current,
        { text: data?.reply || "No answer received. Please try again.", kind: "reply" },
      ]);
    } catch (error) {
      setReplies((current) => [...current, { text: error.message, kind: "error" }]);
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-gutter-sm">
      {/* Chat panel */}
      <div
        hidden={!open}
        className="flex max-h-[70vh] w-[340px] flex-col overflow-hidden rounded-card border border-outline bg-surface shadow-xl sm:w-[370px]"
      >
        <div className="flex items-center justify-between gap-gutter-sm bg-primary px-gutter-md py-3.5 text-on-primary">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-primary">
              <MaterialIcon name="smart_toy" className="text-title-md" />
            </div>
            <div>
              <p className="font-headline text-label-lg leading-tight">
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
            onClick={() => setOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-surface/15"
          >
            <MaterialIcon name="close" className="text-title-md" />
          </button>
        </div>

        <div
          ref={messagesRef}
          className="flex max-h-72 flex-col gap-gutter-sm overflow-y-auto bg-surface-ivory p-gutter-md"
        >
          <div className="rounded-lg border border-outline bg-surface p-3 text-body-sm text-on-surface">
            Hello! I am the BloodBridge Assistant. Ask me about eligibility,
            preparation, or what to expect during your donation.
          </div>

          {replies.map((entry, index) => (
            <div
              key={index}
              className={`rounded-lg p-3 text-body-sm ${
                entry.kind === "error"
                  ? "bg-danger-container text-on-danger-container"
                  : "bg-tertiary-container text-on-tertiary-container"
              }`}
            >
              {entry.text}
            </div>
          ))}

          {asking && (
            <div className="flex items-center gap-2 rounded-lg border border-outline bg-surface p-3 text-body-sm text-secondary-text">
              <MaterialIcon name="progress_activity" className="animate-spin text-body-md" />
              <span>Thinking…</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5 pt-1">
            <p className="font-label text-label-md text-secondary-text">
              Suggested questions:
            </p>
            {SUGGESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                disabled={asking}
                onClick={() => ask(question)}
                className="rounded-lg border border-outline bg-surface px-3 py-2 text-left text-body-sm text-primary transition-colors duration-state-change ease-state-change hover:bg-primary-container disabled:opacity-50"
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-outline bg-surface px-gutter-md py-2">
          <p className="font-body text-label-md text-secondary-text">
            For personal medical advice, please consult a qualified healthcare
            professional.
          </p>
        </div>
      </div>

      {/* Toggle button */}
      <button
        type="button"
        aria-label="Open BloodBridge Assistant"
        onClick={() => setOpen((current) => !current)}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-gutter-md py-3 text-on-primary shadow-lg transition-opacity duration-state-change ease-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <MaterialIcon name={open ? "close" : "chat"} className="text-title-md" />
        <span className="font-label text-label-lg">BloodBridge Assistant</span>
      </button>
    </div>
  );
}
