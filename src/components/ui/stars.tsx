import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Read-only 1–5 star rating (gold filled, muted empty). */
export function Stars({
  rating,
  className,
}: {
  rating: number;
  className?: string;
}) {
  const rounded = Math.round(Math.min(Math.max(rating, 0), 5));
  return (
    <span
      role="img"
      aria-label={`Rated ${rating} out of 5`}
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          aria-hidden
          className={cn(
            "h-4 w-4",
            i < rounded
              ? "fill-gold text-gold"
              : "fill-charcoal/10 text-charcoal/20",
          )}
        />
      ))}
    </span>
  );
}
