"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Hourglass,
  Package,
  Wallet,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { DataTable, type Column } from "@/components/shared/data-table";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatEventDate } from "@/lib/booking";
import { formatBDT } from "@/lib/utils";
import type {
  ManagerBooking,
  ManagerBookingsResult,
  ManagerStats,
} from "@/types";
import { CustomerCell, ManagerError, SameDateWarning } from "./shared";

const pendingColumns: Column<ManagerBooking>[] = [
  {
    key: "customer",
    header: "Customer",
    render: (b) => <CustomerCell customer={b.customer} />,
  },
  {
    key: "package",
    header: "Package",
    render: (b) => (
      <span>
        <span className="block font-semibold text-charcoal">
          {b.packageSnapshot.name}
        </span>
        <span className="block text-xs text-charcoal/55">{b.eventType}</span>
      </span>
    ),
  },
  {
    key: "date",
    header: "Event Date",
    sortable: true,
    sortValue: (b) => b.eventDate,
    render: (b) => (
      <span>
        {formatEventDate(b.eventDate)}
        <span className="block">
          <SameDateWarning count={b.sameDateConfirmedCount} />
        </span>
      </span>
    ),
  },
  {
    key: "guests",
    header: "Guests",
    render: (b) => b.guestCount.toLocaleString("en-IN"),
  },
  {
    key: "total",
    header: "Total",
    render: (b) => (
      <span className="font-semibold text-maroon">
        {formatBDT(b.totalAmount)}
      </span>
    ),
  },
];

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

/** Manager overview (Step 10 + Step 13 charts). */
export function ManagerOverview() {
  const stats = useQuery({
    queryKey: ["manager-stats"],
    queryFn: () => api.get<ManagerStats>("/manager/stats"),
  });
  const pending = useQuery({
    queryKey: ["manager-bookings", "pending", 1, 5],
    queryFn: () =>
      api.get<ManagerBookingsResult>(
        "/manager/bookings?status=pending&page=1&limit=5",
      ),
  });

  if (stats.isError) {
    return (
      <ManagerError
        title="Dashboard unavailable"
        onRetry={() => void stats.refetch()}
      />
    );
  }

  const s = stats.data;
  const cards = [
    {
      label: "Total Packages",
      value: String(s?.totalPackages ?? 0),
      icon: Package,
      hint: "Published and hidden packages",
    },
    {
      label: "Booking Requests",
      value: String(s?.bookingRequests ?? 0),
      icon: ClipboardList,
      hint: "Pending — waiting for your decision",
    },
    {
      label: "Confirmed",
      value: String(s?.confirmed ?? 0),
      icon: CalendarCheck,
      hint: "Accepted, not yet in preparation",
    },
    {
      label: "Completed",
      value: String(s?.completed ?? 0),
      icon: CheckCircle2,
      hint: "Events successfully served",
    },
    {
      label: "Total Revenue",
      value: formatBDT(s?.totalRevenue ?? 0),
      icon: Wallet,
      hint: "Value of accepted bookings",
    },
    {
      label: "Completed Awaiting Payment",
      value: formatBDT(s?.completedAwaitingPayment.amount ?? 0),
      icon: Hourglass,
      hint: `${s?.completedAwaitingPayment.count ?? 0} completed booking(s) unpaid`,
    },
    {
      label: "Revenue Received",
      value: formatBDT(s?.revenueReceived ?? 0),
      icon: BadgeCheck,
      hint: "Paid transactions received",
    },
    {
      label: "Successful Transactions",
      value: String(s?.successfulTransactions ?? 0),
      icon: Clock,
      hint: "Payments completed successfully",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} loading={stats.isPending} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <MonthlyMoneyChart
          title="Monthly revenue"
          description="Paid transactions received, last 12 months"
          data={s?.monthlyRevenue ?? []}
          loading={stats.isPending}
        />
        <StatusPieChart
          data={s?.bookingStatusDistribution ?? []}
          loading={stats.isPending}
        />
        <TopPackagesChart data={s?.topPackages ?? []} loading={stats.isPending} />
      </div>

      <section aria-label="Pending booking requests">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-heading text-2xl font-semibold text-charcoal">
            Pending booking requests
          </h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/manager/bookings">
              Review all bookings
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
        {pending.isError ? (
          <ManagerError
            title="Requests unavailable"
            onRetry={() => void pending.refetch()}
          />
        ) : (
          <DataTable
            columns={pendingColumns}
            rows={pending.data?.items ?? []}
            rowKey={(b) => b._id}
            loading={pending.isPending}
            emptyTitle="No pending requests"
            emptyDescription="New booking requests from customers will appear here for you to accept or reject."
          />
        )}
      </section>
    </div>
  );
}
