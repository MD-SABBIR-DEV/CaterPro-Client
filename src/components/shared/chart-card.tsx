import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Titled card for Recharts. Pages dynamic-import the chart itself and pass it
 * as children; this wrapper only fixes the height so ResponsiveContainer works.
 */
export function ChartCard({
  title,
  description,
  children,
  loading = false,
  height = 320,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  loading?: boolean;
  height?: number;
  className?: string;
}) {
  return (
    <section className={cn("rounded-[12px] bg-white p-5 shadow-soft", className)}>
      <h3 className="font-heading text-xl font-semibold text-charcoal">
        {title}
      </h3>
      {description ? (
        <p className="mt-1 text-sm text-charcoal/65">{description}</p>
      ) : null}
      <div className="mt-4 w-full" style={{ height }}>
        {loading ? <Skeleton className="h-full w-full" /> : children}
      </div>
    </section>
  );
}
