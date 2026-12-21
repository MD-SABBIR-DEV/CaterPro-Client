"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  Package,
  UserRound,
  Users,
} from "lucide-react";
import dynamic from "next/dynamic";
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/booking";
import { formatBDT } from "@/lib/utils";
import type { AdminStats } from "@/types";
import { AdminError } from "./shared";

const MonthlyMoneyChart = dynamic(
  () => import("@/components/dashboard/charts").then((m) => m.MonthlyMoneyChart),
  { ssr: false },
);
const StatusPieChart = dynamic(
  () => import("@/components/dashboard/charts").then((m) => m.StatusPieChart),
  { ssr: false },
);
const TopPackagesChart = dynamic(
  () => import("@/components/dashboard/charts").then((m) => m.TopPackagesChart),
  { ssr: false },
);
const BookingsPerManagerChart = dynamic(
  () =>
    import("@/components/dashboard/charts").then(
      (m) => m.BookingsPerManagerChart,
    ),
  { ssr: false },
);

/** Admin overview (Step 11 + Step 13 charts). */
export function AdminOverview() {
  const stats = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => api.get<AdminStats>("/admin/stats"),
  });

  if (stats.isError) {
    return (
      <AdminError
        title="Dashboard unavailable"
        onRetry={() => void stats.refetch()}
      />
    );
  }

  const s = stats.data;
  const cards = [
    {
      label: "Customers",
      value: String(s?.customers ?? 0),
      icon: UserRound,
      hint: "Registered customer accounts",
    },
    {
      label: "Managers",
      value: String(s?.managers ?? 0),
      icon: Users,
      hint: "Catering partners on the platform",
    },
    {
      label: "Packages",
      value: String(s?.packages ?? 0),
      icon: Package,
      hint: "Live packages (published + hidden)",
    },
    {
      label: "Bookings",
      value: String(s?.bookings ?? 0),
      icon: CalendarCheck,
      hint: "All bookings ever placed",
    },
    {
      label: "Completed Events",
      value: String(s?.completedEvents ?? 0),
      icon: CheckCircle2,
      hint: "Events successfully served",
    },
    {
      label: "Awaiting Payment",
      value: formatBDT(s?.completedAwaitingPayment.amount ?? 0),
      icon: BadgeCheck,
      hint: `${s?.completedAwaitingPayment.count ?? 0} completed booking(s) unpaid`,
    },
    {
      label: "Revenue Received",
      value: formatBDT(s?.revenueReceived ?? 0),
      icon: BadgeCheck,
      hint: "Paid transactions received",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} loading={stats.isPending} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <MonthlyMoneyChart
          title="Platform revenue"
          description="Paid transactions, last 12 months"
          data={s?.monthlyRevenue ?? []}
          loading={stats.isPending}
          variant="line"
        />
        <StatusPieChart
          data={s?.bookingStatusDistribution ?? []}
          loading={stats.isPending}
        />
        <TopPackagesChart data={s?.topPackages ?? []} loading={stats.isPending} />
        <BookingsPerManagerChart
          data={s?.bookingsPerManager ?? []}
          loading={stats.isPending}
        />
      </div>

      <section aria-label="Recent platform activity">
        <h2 className="mb-4 font-heading text-2xl font-semibold text-charcoal">
          Recent activity
        </h2>
        {stats.isPending ? (
          <div className="space-y-3" aria-busy>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : !s || s.recentActivity.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No admin activity yet"
            description="Actions you take here — authorizing managers, editing packages, resolving issues, refunds — will appear in this feed."
          />
        ) : (
          <ul className="divide-y divide-border/60 rounded-[12px] bg-white shadow-soft">
            {s.recentActivity.map((item) => (
              <li key={item._id} className="flex gap-4 px-5 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 text-maroon">
                  <Activity className="h-5 w-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-charcoal">
                    {item.summary}
                  </span>
                  <span className="mt-0.5 block text-xs text-charcoal/55">
                    {item.adminName ?? item.adminEmail ?? "Admin"} ·{" "}
                    {formatDateTime(item.createdAt)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
