"use client";

import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, Eye, Hourglass, Wallet } from "lucide-react";
import { useState } from "react";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { api } from "@/lib/api";
import { formatDateTime, formatEventDate } from "@/lib/booking";
import { formatBDT } from "@/lib/utils";
import type {
  ManagerBooking,
  ManagerPaymentsResult,
  ManagerTransaction,
  TransactionStatus,
} from "@/types";
import {
  CustomerCell,
  DetailRow,
  ManagerError,
  ModalShell,
  selectClass,
} from "./shared";

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "", label: "All transactions" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

function TransactionBadge({ status }: { status: TransactionStatus }) {
  return (
    <PaymentStatusBadge
      status={status === "paid" ? "paid" : status}
    />
  );
}

function TransactionDetailDialog({
  transactionId,
  onClose,
}: {
  transactionId: string | null;
  onClose: () => void;
}) {
  const detail = useQuery({
    queryKey: ["manager-payment", transactionId],
    queryFn: () =>
      api.get<ManagerTransaction>(`/manager/payments/${transactionId}`),
    enabled: Boolean(transactionId),
  });
  const tx = detail.data;

  return (
    <ModalShell
      open={Boolean(transactionId)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Transaction details"
    >
      {detail.isPending ? (
        <div aria-busy>
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="mt-4 h-40 w-full" />
        </div>
      ) : detail.isError || !tx ? (
        <ManagerError
          title="Transaction unavailable"
          onRetry={() => void detail.refetch()}
        />
      ) : (
        <div>
          <CustomerCell customer={tx.customer} />
          <dl className="mt-4 divide-y divide-border/70">
            <DetailRow label="Transaction ID">
              <span className="break-all font-mono text-xs">{tx.tranId}</span>
            </DetailRow>
            <DetailRow label="Package">{tx.packageName ?? "—"}</DetailRow>
            <DetailRow label="Event date">
              {tx.eventDate ? formatEventDate(tx.eventDate) : "—"}
            </DetailRow>
            <DetailRow label="Amount">
              <span className="font-bold text-maroon">
                {formatBDT(tx.amount)}
              </span>
            </DetailRow>
            <DetailRow label="Method">{tx.method ?? "—"}</DetailRow>
            <DetailRow label="Status">
              <TransactionBadge status={tx.status} />
            </DetailRow>
            <DetailRow label="Date">{formatDateTime(tx.createdAt)}</DetailRow>
          </dl>
          <p className="mt-3 text-xs text-charcoal/55">
            Payments are confirmed by the payment gateway on the server.
            They cannot be marked paid manually.
          </p>
        </div>
      )}
    </ModalShell>
  );
}

const awaitingColumns: Column<ManagerBooking>[] = [
  {
    key: "customer",
    header: "Customer",
    render: (b) => <CustomerCell customer={b.customer} />,
  },
  {
    key: "package",
    header: "Package",
    render: (b) => (
      <span className="font-semibold text-charcoal">
        {b.packageSnapshot.name}
      </span>
    ),
  },
  {
    key: "date",
    header: "Event Date",
    sortable: true,
    sortValue: (b) => b.eventDate,
    render: (b) => formatEventDate(b.eventDate),
  },
  {
    key: "amount",
    header: "Amount Due",
    sortable: true,
    sortValue: (b) => b.totalAmount,
    render: (b) => (
      <span className="font-semibold text-maroon">
        {formatBDT(b.totalAmount)}
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (b) => (
      <span className="flex flex-wrap gap-1.5">
        <BookingStatusBadge status={b.status} />
        <PaymentStatusBadge
          status={b.paymentStatus}
          bookingStatus={b.status}
        />
      </span>
    ),
  },
];

/**
 * Manager payments (Step 10): revenue cards, transactions table with
 * detail modal, completed bookings awaiting payment. Read-only.
 */
export function ManagerPayments() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);

  const payments = useQuery({
    queryKey: ["manager-payments", status, page],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (status) params.set("status", status);
      return api.get<ManagerPaymentsResult>(
        `/manager/payments?${params.toString()}`,
      );
    },
  });

  const summary = payments.data?.summary;
  const cards = [
    {
      label: "Total Revenue Received",
      value: formatBDT(summary?.revenueReceived ?? 0),
      icon: Wallet,
      hint: "Paid transactions received",
    },
    {
      label: "Pending Payments",
      value: formatBDT(summary?.pendingPayments ?? 0),
      icon: Hourglass,
      hint: `${summary?.completedAwaitingPayment.count ?? 0} completed booking(s) awaiting payment`,
    },
    {
      label: "Successful Transactions",
      value: String(summary?.successfulTransactions ?? 0),
      icon: BadgeCheck,
      hint: "Payments completed successfully",
    },
  ];

  const columns: Column<ManagerTransaction>[] = [
    {
      key: "customer",
      header: "Customer",
      render: (tx) => <CustomerCell customer={tx.customer} />,
    },
    {
      key: "package",
      header: "Package",
      render: (tx) => (
        <span>
          <span className="block font-semibold text-charcoal">
            {tx.packageName ?? "—"}
          </span>
          <span className="block text-xs text-charcoal/55">
            {tx.eventDate ? formatEventDate(tx.eventDate) : ""}
          </span>
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      sortable: true,
      sortValue: (tx) => tx.amount,
      render: (tx) => (
        <span className="font-semibold text-maroon">
          {formatBDT(tx.amount)}
        </span>
      ),
    },
    {
      key: "method",
      header: "Method",
      render: (tx) => tx.method ?? "—",
    },
    {
      key: "status",
      header: "Transaction Status",
      render: (tx) => <TransactionBadge status={tx.status} />,
    },
    {
      key: "date",
      header: "Date",
      sortable: true,
      sortValue: (tx) => tx.createdAt,
      render: (tx) => formatDateTime(tx.createdAt),
    },
    {
      key: "actions",
      header: "Actions",
      render: (tx) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setDetailId(tx._id)}
          aria-label={`View transaction ${tx.tranId}`}
        >
          <Eye aria-hidden />
          View
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <section aria-label="Payment and revenue overview">
        <h2 className="mb-4 font-heading text-2xl font-semibold text-charcoal">
          Payment &amp; Revenue Overview
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {cards.map((card) => (
            <StatCard key={card.label} {...card} loading={payments.isPending} />
          ))}
        </div>
      </section>

      {payments.isError ? (
        <ManagerError
          title="Payments unavailable"
          onRetry={() => void payments.refetch()}
        />
      ) : (
        <>
          <section aria-label="Transactions">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-2xl font-semibold text-charcoal">
                Transactions
              </h2>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter transactions by status"
                className={selectClass}
              >
                {STATUS_FILTERS.map((filter) => (
                  <option key={filter.value} value={filter.value}>
                    {filter.label}
                  </option>
                ))}
              </select>
            </div>
            <DataTable
              columns={columns}
              rows={payments.data?.items ?? []}
              rowKey={(tx) => tx._id}
              loading={payments.isPending}
              emptyTitle="No transactions yet"
              emptyDescription="When customers pay for completed events, the transactions will appear here."
            />
            <div className="mt-4">
              <Pagination
                page={page}
                totalPages={payments.data?.totalPages ?? 0}
                onPageChange={setPage}
              />
            </div>
          </section>

          <section aria-label="Completed bookings awaiting payment">
            <h2 className="mb-4 font-heading text-2xl font-semibold text-charcoal">
              Completed — awaiting payment
            </h2>
            <DataTable
              columns={awaitingColumns}
              rows={payments.data?.awaitingPayment ?? []}
              rowKey={(b) => b._id}
              loading={payments.isPending}
              emptyTitle="Nothing awaiting payment"
              emptyDescription="Every completed event has been paid for. Well done!"
            />
          </section>
        </>
      )}

      <TransactionDetailDialog
        transactionId={detailId}
        onClose={() => setDetailId(null)}
      />
    </div>
  );
}
