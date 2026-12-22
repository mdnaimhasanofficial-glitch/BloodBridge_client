"use client";

import { useState } from "react";

import { apiFetch } from "@/lib/api";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * "Need Urgent Coordination?" contact section — real POST /api/v1/contact.
 * Success shows the export's status line; failures show the server's
 * safe-to-display message (rate-limit 429 included).
 */
export default function ContactSection() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: "success" | "error", text }

  const updateField = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      await apiFetch("/api/v1/contact", {
        method: "POST",
        body: form,
        auth: false,
      });
      setFeedback({
        type: "success",
        text: "Message received. Our coordinator will reach out shortly.",
      });
      setForm({ name: "", email: "", message: "" });
    } catch (error) {
      setFeedback({ type: "error", text: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-outline-strong bg-surface px-gutter-md py-3 font-body text-body-md text-on-surface placeholder:text-secondary-text focus:border-primary focus:ring-1 focus:ring-primary";

  return (
    <section id="contact" className="py-section-sm lg:py-section-lg">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-gutter-xl px-gutter-md sm:px-gutter-lg lg:grid-cols-12 lg:px-gutter-xl">
        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          <h2 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            Need Urgent Coordination?
          </h2>
          <p className="max-w-prose font-body text-body-md text-secondary-text">
            Our hospital liaison desk is available around the clock to assist
            families, clinics, and volunteer donors.
          </p>

          <div className="flex flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg">
            <div className="flex items-start gap-gutter-md">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-tertiary-container text-tertiary">
                <MaterialIcon name="call" />
              </span>
              <div>
                <p className="font-label text-label-md text-secondary-text">
                  24/7 Emergency Helpline
                </p>
                <p className="font-headline text-title-md tabular-nums text-on-surface">
                  +880 1616-711677
                </p>
              </div>
            </div>

            <div className="flex items-start gap-gutter-md border-t border-outline pt-gutter-sm">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-container text-primary">
                <MaterialIcon name="support_agent" />
              </span>
              <div>
                <p className="font-label text-label-md text-secondary-text">
                  Coordinator Support
                </p>
                <p className="font-body text-body-md text-on-surface">
                  mdnaimhasan.official@gmail.com
                </p>
                <p className="mt-0.5 font-body text-body-sm text-secondary-text">
                  Messages are sent directly to our coordinator
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:p-gutter-xl"
          >
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">
                  Name <span className="text-danger">*</span>
                </span>
                <input
                  type="text"
                  required
                  placeholder="Naim Hasan"
                  value={form.name}
                  onChange={updateField("name")}
                  className={inputClass}
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">
                  Email <span className="text-danger">*</span>
                </span>
                <input
                  type="email"
                  required
                  placeholder="naim@example.org"
                  value={form.email}
                  onChange={updateField("email")}
                  className={inputClass}
                />
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Message <span className="text-danger">*</span>
              </span>
              <textarea
                rows={4}
                required
                placeholder="Share hospital name, required blood group, or inquiry details..."
                value={form.message}
                onChange={updateField("message")}
                className={inputClass}
              />
            </label>

            <div className="flex flex-col justify-between gap-gutter-md pt-gutter-xs sm:flex-row sm:items-center">
              <p
                role="status"
                className={`font-body text-body-sm ${
                  feedback?.type === "success" ? "text-success" : "text-danger"
                }`}
              >
                {feedback?.text}
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary shadow-sm transition-opacity duration-state-change ease-state-change hover:opacity-95 disabled:pointer-events-none disabled:opacity-50 sm:ml-auto"
              >
                <span>{submitting ? "Sending…" : "Send Message"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
