"use client";

import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

const emailSchema = z.string().trim().email("Enter a valid email address.");

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Enter a valid email address.");
      return;
    }
    setError(null);
    setEmail("");
    toast.success("You're on the list!", {
      description: "Seasonal menus and offers will land in your inbox.",
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label
        htmlFor="newsletter-email"
        className="text-sm font-semibold text-cream"
      >
        Seasonal menus, first
      </label>
      <p className="mt-1 text-sm text-cream/65">
        One thoughtful email a month. No spam, ever.
      </p>
      <div className="mt-3 flex overflow-hidden rounded-[12px] border border-cream/25 bg-white/5 focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/60">
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          aria-invalid={Boolean(error)}
          className="h-11 min-w-0 flex-1 bg-transparent px-4 text-sm text-cream placeholder:text-cream/40 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Subscribe"
          className="flex items-center gap-2 bg-gold px-4 text-sm font-bold text-charcoal transition-colors hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream"
        >
          <Send className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Subscribe</span>
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-gold-light">
          {error}
        </p>
      ) : null}
    </form>
  );
}
