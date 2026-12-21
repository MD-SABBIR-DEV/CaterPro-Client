import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  dark?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  dark = false,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        align === "center" && "mx-auto text-center",
        "max-w-2xl",
        className,
      )}
    >
      <p className="eyebrow">{eyebrow}</p>
      <h2
        className={cn(
          "mt-3 font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-5xl",
          dark ? "text-cream" : "text-charcoal",
        )}
      >
        {title}
      </h2>
      <div className={cn("hairline mt-6", align === "center" && "mx-auto")} />
      {description ? (
        <p
          className={cn(
            "mt-6 text-base leading-relaxed",
            dark ? "text-cream/80" : "text-charcoal/75",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
