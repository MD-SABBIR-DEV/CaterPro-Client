"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Eye, Hourglass, Undo2, Wallet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { api } from "@/lib/api";
import { formatDateTime, formatEventDate } from "@/lib/booking";
import { cn, formatBDT } from "@/lib/utils";
import type {
  AdminBooking,
  AdminRefundResult,
  AdminTransaction,
  AdminTransactionsResult,
} from "@/types";
import {
  AdminError,
  DetailRow,
  ModalShell,
  PersonCell,
  invalidateAdmin,
  toastAdminError,
} from "./shared";

const STATUS_TABS: { value: string; label: string }[] = [
  { value: "", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

function TransactionDetailDialog({
  transactionId,
  onClose,
}: {
  transactionId: string | null;
  onClose: () => void;
}) {
  const detail = useQuery({
    queryKey: ["admin-transaction", transactionId],
    queryFn: () =>
      api.get<AdminTransaction>(`/admin/transactions/${transactionId}`),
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
        <AdminError
          title="Transaction unavailable"
          onRetry={() => void detail.refetch()}
        />
      ) : (
        <div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-charcoal/70">
                Customer
              </p>
              <PersonCell person={tx.customer} fallback="Customer" />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-charcoal/70">
                Manager
              </p>
              <PersonCell
                person={tx.manager}
                fallback="Manager"
                sub={tx.manager?.businessName ?? tx.manager?.email}
              />
            </div>
          </div>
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
              <PaymentStatusBadge status={tx.status} />
            </DetailRow>
            <DetailRow label="Date">{formatDateTime(tx.createdAt)}</DetailRow>
            {tx.refundedAt ? (
              <DetailRow label="Refunded">
                {formatDateTime(tx.refundedAt)}
              </DetailRow>
            ) : null}
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-charcoal/55">
            Payments are confirmed by the payment gateway on the server.
            Refunding here records the refund in CaterPro — the actual
            SSLCommerz gateway refund is manual/sandbox.
          </p>
        </div>
      )}
    </ModalShell>
  );
}

const pendingColumns: Column<AdminBooking>[] = [
  {
    key: "customer",
    header: "Customer",
    render: (b) => <PersonCell person={b.customer} fallback="Customer" />,
  },
  {
    key: "manager",
    header: "Manager",
    render: (b) => (
      <PersonCell
        person={b.manager}
        fallback="Manager"
        sub={b.manager?.businessName ?? b.manager?.email}
      />
    ),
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
 * Admin transactions (Step 11): status filter tabs, detail modal,
 * total revenue, completed bookings with pending payments, and
 * refund (paid only) with an honest manual-gateway note.
 */
export function AdminTransactions() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [refundTarget, setRefundTarget] = useState<AdminTransaction | null>(
    null,
  );

  const transactions = useQuery({
    queryKey: ["admin-transactions", status, page],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (status) params.set("status", status);
      return api.get<AdminTransactionsResult>(
        `/admin/transactions?${params.toString()}`,
      );
    },
  });

  const refund = useMutation({
    mutationFn: (tx: AdminTransaction) =>
      api.patch<AdminRefundResult>(`/admin/transactions/${tx._id}/refund`, {}),
    onSuccess: (result) => {
      invalidateAdmin(queryClient);
      setRefundTarget(null);
      toast.success("Transaction marked refunded.", {
        description: result.note,
      });
    },
    onError: (err) =>
      toastAdminError("Could not refund this transaction.", err),
  });

  const data = transactions.data;
  const cards = [
    {
      label: "Total Revenue",
      value: formatBDT(data?.totalRevenue ?? 0),
      icon: Wallet,
      hint: "Paid transactions received",
    },
    {
      label: "Successful Transactions",
      value: String(data?.successfulTransactions ?? 0),
      icon: BadgeCheck,
      hint: "Payments completed successfully",
    },
    {
      label: "Pending Payments",
      value: formatBDT(data?.pendingPayments.amount ?? 0),
      icon: Hourglass,
      hint: `${data?.pendingPayments.count ?? 0} completed booking(s) awaiting payment`,
    },
  ];

  const columns: Column<AdminTransaction>[] = [
    {
      key: "customer",
      header: "Customer",
      render: (tx) => <PersonCell person={tx.customer} fallback="Customer" />,
    },
    {
      key: "manager",
      header: "Manager",
      render: (tx) => (
        <PersonCell
          person={tx.manager}
          fallback="Manager"
          sub={tx.manager?.businessName ?? tx.manager?.email}
        />
      ),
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
      header: "Status",
      render: (tx) => <PaymentStatusBadge status={tx.status} />,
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
        <span className="flex flex-wrap justify-end gap-1.5">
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
          {tx.status === "paid" ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setRefundTarget(tx)}
              aria-label={`Refund transaction ${tx.tranId}`}
              className="text-red-800 hover:bg-red-50"
            >
              <Undo2 aria-hidden />
              Refund
            </Button>
          ) : null}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <StatCard
            key={card.label}
            {...card}
            loading={transactions.isPending}
          />
        ))}
      </div>

      {transactions.isError ? (
        <AdminError
          title="Transactions unavailable"
          onRetry={() => void transactions.refetch()}
        />
      ) : (
        <>
          <section aria-label="Transactions">
            <div
              className="mb-4 flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filter transactions by status"
            >
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={status === tab.value}
                  onClick={() => {
                    setStatus(tab.value);
                    setPage(1);
                  }}
                  className={cn(
                    "h-10 rounded-[12px] px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                    status === tab.value
                      ? "bg-maroon text-cream shadow-soft"
                      : "bg-white text-charcoal/70 shadow-soft hover:text-maroon",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <DataTable
              columns={columns}
              rows={data?.items ?? []}
              rowKey={(tx) => tx._id}
              loading={transactions.isPending}
              emptyTitle={
                status
                  ? `No ${status} transactions`
                  : "No transactions yet"
              }
              emptyDescription="When customers pay for completed events, the transactions will appear here."
            />
            <div className="mt-4">
              <Pagination
                page={page}
                totalPages={data?.totalPages ?? 0}
                onPageChange={setPage}
              />
            </div>
          </section>

          <section aria-label="Completed bookings with pending payments">
            <h2 className="mb-4 font-heading text-2xl font-semibold text-charcoal">
              Completed — pending payments
            </h2>
            <DataTable
              columns={pendingColumns}
              rows={data?.completedPendingPayments ?? []}
              rowKey={(b) => b._id}
              loading={transactions.isPending}
              emptyTitle="Nothing awaiting payment"
              emptyDescription="Every completed event has been paid for."
            />
          </section>
        </>
      )}

      <TransactionDetailDialog
        transactionId={detailId}
        onClose={() => setDetailId(null)}
      />
      <ConfirmDialog
        open={Boolean(refundTarget)}
        onOpenChange={(open) => {
          if (!open) setRefundTarget(null);
        }}
        title="Refund this transaction?"
        description={`${formatBDT(refundTarget?.amount ?? 0)} (transaction ${refundTarget?.tranId ?? ""}) will be marked refunded in CaterPro, the booking payment status becomes refunded, and the customer and manager are notified. The actual SSLCommerz gateway refund is manual/sandbox — complete it in the gateway panel.`}
        confirmLabel="Mark Refunded"
        destructive
        loading={refund.isPending}
        onConfirm={() => {
          if (refundTarget) refund.mutate(refundTarget);
        }}
      />
    </div>
  );
}
