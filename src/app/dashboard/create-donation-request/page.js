"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import DonationRequestForm from "@/components/dashboard/DonationRequestForm";

/**
 * Create Donation Request (assignment 9) — rebuilt from
 * bloodbridge_create_donation_request/code.html. The form itself lives in
 * the shared DonationRequestForm (edit uses the same three sections).
 *
 * POST /api/v1/donations; status is set to pending by the server, so no
 * status field exists here (assignment §9), and requester id/name/email
 * are never sent — the server derives them from the session.
 */
export default function CreateDonationRequestPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      await apiFetch("/api/v1/donations", { method: "POST", body: values });
      toast.success("Donation request created — it is now pending.");
      router.push("/dashboard/my-donation-requests");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
          Create Donation Request
        </h1>
        <p className="mt-1 font-body text-body-md text-secondary-text">
          New requests are published immediately with Pending status.
        </p>
      </div>

      <DonationRequestForm
        submitLabel="Submit Donation Request"
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
