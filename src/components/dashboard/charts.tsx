"use client";

/**
 * Step 13 charts (Recharts). This module is only ever loaded via
 * next/dynamic from the dashboard overviews, so Recharts stays out
 * of the public bundle. Themed maroon/gold/sage; every chart has an
 * honest empty state instead of a blank axis.
 */
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/shared/chart-card";
import { formatBDT } from "@/lib/utils";
import type {
  BookingStatus,
  BookingsPerManager,
  MonthlyPoint,
  StatusSlice,
  TopPackage,
} from "@/types";

const MAROON = "#7A1F2B";
const GOLD = "#E0A526";
const SAGE = "#5E7F6B";

const STATUS_COLORS: Record<BookingStatus, string> = {
  pending: GOLD,
  confirmed: SAGE,
  preparation: "#8FAE9B",
  in_progress: "#B7791F",
  completed: MAROON,
  rejected: "#B3261E",
  cancelled: "#9A8F8A",
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center px-6 text-center">
      <p className="text-sm leading-relaxed text-charcoal/70">{message}</p>
    </div>
  );
}

const axisTick = { fontSize: 12, fill: "rgba(31,27,26,0.65)" };
const shortBDT = (value: number) =>
  value >= 100_000
    ? `৳${Math.round(value / 1000)}k`
    : value >= 1000
      ? `৳${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`
      : `৳${value}`;

/** Monthly paid revenue (manager/admin) or spend (customer), 12 months. */
export function MonthlyMoneyChart({
  title,
  description,
  data,
  loading = false,
  variant = "bar",
}: {
  title: string;
  description?: string;
  data: MonthlyPoint[];
  loading?: boolean;
  variant?: "bar" | "line";
}) {
  const hasData = data.some((d) => d.total > 0);
  const chartData = data.map((d) => ({ ...d, short: d.label.split(" ")[0] }));
  const animate = !prefersReducedMotion();
  return (
    <ChartCard title={title} description={description} loading={loading}>
      {!hasData ? (
        <EmptyChart message="No paid bookings in the last 12 months yet. This chart fills in after the first completed event is paid." />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          {variant === "line" ? (
            <LineChart data={chartData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(31,27,26,0.08)" />
              <XAxis dataKey="short" tick={axisTick} tickLine={false} axisLine={false} />
              <YAxis tick={axisTick} tickLine={false} axisLine={false} tickFormatter={shortBDT} width={56} />
              <Tooltip
                formatter={(value: number) => [formatBDT(value), "Paid"]}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.label ?? ""}
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke={MAROON}
                strokeWidth={2.5}
                dot={{ r: 3, fill: GOLD, stroke: MAROON }}
                isAnimationActive={animate}
              />
            </LineChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(31,27,26,0.08)" vertical={false} />
              <XAxis dataKey="short" tick={axisTick} tickLine={false} axisLine={false} />
              <YAxis tick={axisTick} tickLine={false} axisLine={false} tickFormatter={shortBDT} width={56} />
              <Tooltip
                formatter={(value: number) => [formatBDT(value), "Paid"]}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.label ?? ""}
                cursor={{ fill: "rgba(224,165,38,0.12)" }}
              />
              <Bar dataKey="total" fill={MAROON} radius={[6, 6, 0, 0]} isAnimationActive={animate} />
            </BarChart>
          )}
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

/** Booking status distribution pie (zero slices hidden). */
export function StatusPieChart({
  data,
  loading = false,
}: {
  data: StatusSlice[];
  loading?: boolean;
}) {
  const slices = data
    .filter((d) => d.count > 0)
    .map((d) => ({
      name: STATUS_LABELS[d.status],
      value: d.count,
      fill: STATUS_COLORS[d.status],
    }));
  const animate = !prefersReducedMotion();
  return (
    <ChartCard
      title="Bookings by status"
      description="Where every booking stands right now"
      loading={loading}
    >
      {slices.length === 0 ? (
        <EmptyChart message="No bookings yet — the status breakdown will appear here." />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip formatter={(value: number, name: string) => [`${value} booking(s)`, name]} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              innerRadius="52%"
              outerRadius="78%"
              paddingAngle={2}
              isAnimationActive={animate}
            >
              {slices.map((slice) => (
                <Cell key={slice.name} fill={slice.fill} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

/** Top 5 packages by booking count, horizontal bars. */
export function TopPackagesChart({
  data,
  loading = false,
}: {
  data: TopPackage[];
  loading?: boolean;
}) {
  const chartData = data.map((d) => ({
    name: d.name.length > 26 ? `${d.name.slice(0, 25)}…` : d.name,
    bookings: d.bookings,
    revenue: d.revenue,
  }));
  const animate = !prefersReducedMotion();
  return (
    <ChartCard
      title="Most booked packages"
      description="Top 5 by number of bookings"
      loading={loading}
    >
      {chartData.length === 0 ? (
        <EmptyChart message="No bookings yet — your most booked packages will rank here." />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(31,27,26,0.08)" horizontal={false} />
            <XAxis type="number" allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="name" tick={axisTick} tickLine={false} axisLine={false} width={130} />
            <Tooltip
              formatter={(value: number, name: string) =>
                name === "bookings"
                  ? [`${value} booking(s)`, "Bookings"]
                  : [formatBDT(value), "Booking value"]
              }
              cursor={{ fill: "rgba(224,165,38,0.12)" }}
            />
            <Bar dataKey="bookings" fill={GOLD} radius={[0, 6, 6, 0]} isAnimationActive={animate} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

/** Admin: bookings per catering partner, horizontal bars. */
export function BookingsPerManagerChart({
  data,
  loading = false,
}: {
  data: BookingsPerManager[];
  loading?: boolean;
}) {
  const chartData = data.map((d) => ({
    name: d.name.length > 26 ? `${d.name.slice(0, 25)}…` : d.name,
    bookings: d.bookings,
    completed: d.completed,
  }));
  const animate = !prefersReducedMotion();
  return (
    <ChartCard
      title="Bookings per partner"
      description="Busiest catering partners on the platform"
      loading={loading}
    >
      {chartData.length === 0 ? (
        <EmptyChart message="No partner bookings yet." />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(31,27,26,0.08)" horizontal={false} />
            <XAxis type="number" allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="name" tick={axisTick} tickLine={false} axisLine={false} width={130} />
            <Tooltip cursor={{ fill: "rgba(94,127,107,0.12)" }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="bookings" name="Bookings" fill={SAGE} radius={[0, 6, 6, 0]} isAnimationActive={animate} />
            <Bar dataKey="completed" name="Completed" fill={MAROON} radius={[0, 6, 6, 0]} isAnimationActive={animate} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
