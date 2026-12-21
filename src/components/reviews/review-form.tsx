"use client";

/**
 * Step 15 — write-a-review card on the customer booking-details
 * page. Shown only for completed bookings; hides itself behind a
 * thank-you state once the booking has a review (server enforces
 * one review per booking with 409).
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Stars } from "@/components/ui/stars";
import { api, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Booking, Review } from "@/types";

export function ReviewForm({ booking }: { booking: Booking }) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");

  const existing = useQuery({
    queryKey: ["booking-review", booking._id],
    queryFn: () => api.get<Review | null>(`/reviews/booking/${booking._id}`),
    enabled: booking.status === "completed",
  });

  const submit = useMutation({
    mutationFn: () =>
      api.post<Review>("/reviews", {
        bookingId: booking._id,
        rating,
        comment: comment.trim(),
      }),
    onSuccess: (review) => {
      queryClient.setQueryData(["booking-review", booking._id], review);
      void queryClient.invalidateQueries({
        queryKey: ["package-reviews", booking.packageId],
      });
      toast.success("Thank you for your review!", {
        description: "It now appears on the package page.",
      });
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 409) {
        void existing.refetch();
      }
      toast.error("Could not submit your review.", {
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      });
    },
  });

  if (booking.status !== "completed") return null;

  return (
    <section className="rounded-[12px] bg-white p-6 shadow-soft ring-1 ring-border/60 sm:p-8">
      <h3 className="font-heading text-xl font-semibold text-charcoal">
        {existing.data ? "Your review" : "How was your event?"}
      </h3>
      {existing.isPending ? (
        <Skeleton className="mt-4 h-24 w-full" />
      ) : existing.data ? (
        <div className="mt-4">
          <Stars rating={existing.data.rating} />
          <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
            “{existing.data.comment}”
          </p>
          <p className="mt-2 text-xs text-charcoal/55">
            Thank you — your review is live on the package page.
          </p>
        </div>
      ) : (
        <form
          className="mt-4 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (rating >= 1 && comment.trim()) submit.mutate();
          }}
        >
          <div>
            <span id="review-rating-label" className="text-sm font-semibold text-charcoal">
              Your rating
            </span>
            <div
              role="radiogroup"
              aria-labelledby="review-rating-label"
              className="mt-2 flex gap-1"
              onMouseLeave={() => setHover(0)}
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} star${value === 1 ? "" : "s"}`}
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHover(value)}
                  className="rounded-[8px] p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <Star
                    aria-hidden
                    className={cn(
                      "h-8 w-8 transition-colors",
                      (hover || rating) >= value
                        ? "fill-gold text-gold"
                        : "fill-charcoal/10 text-charcoal/25",
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="review-comment" className="text-sm font-semibold text-charcoal">
              Your review
            </label>
            <textarea
              id="review-comment"
              value={comment}
              maxLength={500}
              rows={3}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Food quality, timing, service — what should future customers know?"
              className="mt-2 w-full rounded-[12px] bg-cream px-4 py-3 text-sm text-charcoal outline-none ring-1 ring-border/70 placeholder:text-charcoal/45 focus:ring-2 focus:ring-gold"
            />
            <p className="mt-1 text-right text-xs text-charcoal/70">
              {comment.length}/500
            </p>
          </div>
          <Button
            type="submit"
            variant="gold"
            disabled={submit.isPending || rating < 1 || !comment.trim()}
          >
            {submit.isPending ? "Submitting…" : "Submit review"}
          </Button>
        </form>
      )}
    </section>
  );
}
