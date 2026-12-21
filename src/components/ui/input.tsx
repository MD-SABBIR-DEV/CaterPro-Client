import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

/** Themed text input with label + field-level error (shadcn style). */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div>
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-semibold text-charcoal"
        >
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            "h-11 w-full rounded-[12px] border bg-white px-4 text-sm text-charcoal",
            "placeholder:text-charcoal/70 focus:outline-none focus:ring-2 focus:ring-gold",
            error ? "border-red-400" : "border-border",
            className,
          )}
          {...props}
        />
        {error ? (
          <p role="alert" className="mt-1.5 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";

export { Input };
