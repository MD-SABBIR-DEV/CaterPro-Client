import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  dark = false,
  className,
}: {
  dark?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="CaterPro home"
      className={cn("inline-flex items-center gap-2.5", className)}
    >
      <svg
        viewBox="0 0 40 40"
        className="h-9 w-9 shrink-0"
        role="img"
        aria-hidden
      >
        <circle cx="20" cy="20" r="19" fill="#7A1F2B" />
        <path
          d="M11 26a9 9 0 0 1 18 0"
          fill="none"
          stroke="#E0A526"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <line
          x1="8"
          y1="29"
          x2="32"
          y2="29"
          stroke="#FBF6EE"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="20" cy="14.5" r="1.8" fill="#E0A526" />
      </svg>
      <span
        className={cn(
          "font-heading text-2xl font-semibold tracking-tight",
          dark ? "text-cream" : "text-charcoal",
        )}
      >
        Cater<span className="text-gold-dark">Pro</span>
      </span>
    </Link>
  );
}
