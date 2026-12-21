import type { ReactNode } from "react";
import { Logo } from "@/components/ui/logo";

/** Centered premium card shell shared by /login and /register. */
export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-5 py-16">
      <div className="w-full max-w-md">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-8 rounded-[12px] bg-white p-8 shadow-soft">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-charcoal">
            {title}
          </h1>
          <div className="mt-3 h-px w-16 bg-gold" aria-hidden />
          <p className="mt-3 text-sm text-charcoal/70">{description}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}

export function AuthDivider() {
  return (
    <div className="my-6 flex items-center gap-3" aria-hidden>
      <span className="h-px flex-1 bg-border" />
      <span className="text-xs font-semibold uppercase tracking-widest text-charcoal/70">
        or
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
