"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Booking } from "@/types";

/**
 * Report-issue dialog (extracted from booking-details in Step 9 so the
 * bookings table reuses it). Server only accepts confirmed+ bookings
 * with no open report; the UI shows it under the same rule.
 */
export function ReportIssueDialog({
  booking,
  open,
  onOpenChange,
  onReported,
}: {
  booking: Booking;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReported?: (booking: Booking) => void;
}) {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const report = useMutation({
    mutationFn: (trimmed: string) =>
      api.post<Booking>(`/bookings/${booking._id}/report`, {
        reason: trimmed,
      }),
    onSuccess: (updated) => {
      toast.success("Issue reported.", {
        description: "Our admin team has been notified and will review it.",
      });
      setReason("");
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      void queryClient.invalidateQueries({ queryKey: ["booking", booking._id] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      onReported?.(updated);
    },
    onError: (err) => {
      toast.error("Could not report the issue.", {
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      });
    },
  });

  function submit() {
    const trimmed = reason.trim();
    if (trimmed.length < 10) {
      setError("Please describe the issue in at least 10 characters.");
      return;
    }
    if (trimmed.length > 500) {
      setError("Please keep your report under 500 characters.");
      return;
    }
    setError(null);
    report.mutate(trimmed);
  }

  const submitting = report.isPending;
  const fieldId = `report-reason-${booking._id}`;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-charcoal/60 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[12px] bg-cream p-6 shadow-lift focus:outline-none">
          <Dialog.Title className="font-heading text-2xl font-semibold text-charcoal">
            Report an issue
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-relaxed text-charcoal/75">
            Tell us what went wrong with this booking. Our admin team will
            review it — the catering partner is not notified directly.
          </Dialog.Description>
          <label
            htmlFor={fieldId}
            className="mb-1.5 mt-5 block text-sm font-semibold text-charcoal"
          >
            What happened?
          </label>
          <textarea
            id={fieldId}
            rows={5}
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. The food arrived an hour late and two menu items were missing…"
            aria-invalid={Boolean(error)}
            className={cn(
              "w-full resize-y rounded-[12px] border bg-white px-4 py-3 text-sm leading-relaxed text-charcoal placeholder:text-charcoal/70 focus:outline-none focus:ring-2 focus:ring-gold",
              error ? "border-red-400" : "border-border",
            )}
          />
          {error ? (
            <p role="alert" className="mt-1.5 text-sm text-red-700">
              {error}
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-charcoal/55">
              {reason.trim().length}/500 characters (minimum 10)
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <Dialog.Close asChild>
              <Button variant="outline" disabled={submitting}>
                Cancel
              </Button>
            </Dialog.Close>
            <Button onClick={submit} disabled={submitting}>
              {submitting ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : null}
              Submit Report
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
