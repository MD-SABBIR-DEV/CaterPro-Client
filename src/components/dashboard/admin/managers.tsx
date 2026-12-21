"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Loader2, Power, UserPlus, UserCheck } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DataTable, type Column } from "@/components/shared/data-table";
import { ImageUpload } from "@/components/shared/image-upload";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { useDebounce } from "@/hooks/use-debounce";
import { api } from "@/lib/api";
import { formatEventDate } from "@/lib/booking";
import { formatBDT } from "@/lib/utils";
import type {
  AdminManagerDetail,
  AdminUser,
  AdminUsersResult,
} from "@/types";
import {
  ActiveBadge,
  AdminError,
  DetailRow,
  ModalShell,
  PersonCell,
  SearchInput,
  invalidateAdmin,
  labelClass,
  textareaClass,
  toastAdminError,
} from "./shared";

const authorizeSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(200),
});
type AuthorizeValues = z.infer<typeof authorizeSchema>;

const optionalHttps = (label: string) =>
  z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || (v.startsWith("https://") && URL.canParse(v)),
      `${label} must be a valid https link.`,
    );

// Mirrors POST /api/admin/create-manager (client route, Step 3).
const createManagerSchema = z.object({
  name: z.string().trim().min(2, "Please enter the manager's name.").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  password: z
    .string()
    .regex(
      /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
      "Password must be at least 8 characters with a letter and a number.",
    ),
  phone: z.string().trim().max(20),
  businessName: z
    .string()
    .trim()
    .min(2, "Please enter the business name.")
    .max(120),
  businessDescription: z.string().trim().max(1000),
  businessImage: optionalHttps("Business image"),
  businessPhone: z.string().trim().max(20),
  businessAddress: z.string().trim().max(300),
});
type CreateManagerValues = z.infer<typeof createManagerSchema>;

function AuthorizeDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AuthorizeValues>({
    resolver: zodResolver(authorizeSchema),
    defaultValues: { email: "" },
  });

  const authorize = useMutation({
    mutationFn: (values: AuthorizeValues) =>
      api.post<AdminUser>("/admin/managers/authorize", {
        email: values.email.trim().toLowerCase(),
      }),
    onSuccess: (manager) => {
      invalidateAdmin(queryClient);
      reset();
      onClose();
      toast.success(`${manager.name} is now a manager.`, {
        description: "They can open the manager dashboard right away.",
      });
    },
    onError: (err) => toastAdminError("Could not authorize this manager.", err),
  });

  return (
    <ModalShell
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title="Authorize a manager"
    >
      <p className="text-sm leading-relaxed text-charcoal/70">
        Promote an existing CaterPro account to catering partner. The person
        must already be registered with this email.
      </p>
      <form
        className="mt-5 space-y-4"
        onSubmit={handleSubmit((values) => authorize.mutate(values))}
      >
        <Input
          label="Manager email"
          type="email"
          placeholder="manager@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <div className="flex justify-end gap-3 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={authorize.isPending}>
            {authorize.isPending ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : null}
            Authorize Manager
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}

function CreateManagerDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateManagerValues>({
    resolver: zodResolver(createManagerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      businessName: "",
      businessDescription: "",
      businessImage: "",
      businessPhone: "",
      businessAddress: "",
    },
  });

  const create = useMutation({
    mutationFn: async (values: CreateManagerValues) => {
      const body: Record<string, string> = {
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        businessName: values.businessName.trim(),
      };
      const optional: [string, string][] = [
        ["phone", values.phone],
        ["businessDescription", values.businessDescription],
        ["businessImage", values.businessImage],
        ["businessPhone", values.businessPhone],
        ["businessAddress", values.businessAddress],
      ];
      for (const [key, value] of optional) {
        if (value.trim()) body[key] = value.trim();
      }
      const res = await fetch("/api/admin/create-manager", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!res.ok) {
        throw new Error(payload?.message ?? "Could not create manager.");
      }
      return payload;
    },
    onSuccess: () => {
      invalidateAdmin(queryClient);
      reset();
      onClose();
      toast.success("Manager account created.", {
        description: "Share the login email and password with the manager.",
      });
    },
    onError: (err) =>
      toast.error("Could not create this manager.", {
        description:
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
      }),
  });

  return (
    <ModalShell
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title="Create manager account"
    >
      <p className="text-sm leading-relaxed text-charcoal/70">
        Creates a brand-new catering partner account. Your own admin session
        stays signed in.
      </p>
      <form
        className="mt-5 space-y-4"
        onSubmit={handleSubmit((values) => create.mutate(values))}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Manager name"
            placeholder="Arif Rahman"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            label="Email"
            type="email"
            placeholder="manager@example.com"
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            label="Temporary password"
            type="password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <Input
            label="Phone (optional)"
            placeholder="01711000001"
            error={errors.phone?.message}
            {...register("phone")}
          />
        </div>
        <Input
          label="Business name"
          placeholder="Royal Bengal Catering"
          error={errors.businessName?.message}
          {...register("businessName")}
        />
        <div>
          <label htmlFor="create-manager-desc" className={labelClass}>
            Business description (optional)
          </label>
          <textarea
            id="create-manager-desc"
            rows={3}
            className={textareaClass}
            {...register("businessDescription")}
          />
        </div>
        <div>
          <span className={labelClass}>Business image (optional)</span>
          <Controller
            control={control}
            name="businessImage"
            render={({ field }) => (
              <ImageUpload
                value={field.value || undefined}
                onChange={field.onChange}
                label="Upload business image"
              />
            )}
          />
          {errors.businessImage ? (
            <p role="alert" className="mt-1.5 text-sm text-red-700">
              {errors.businessImage.message}
            </p>
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Business phone (optional)"
            error={errors.businessPhone?.message}
            {...register("businessPhone")}
          />
          <Input
            label="Business address (optional)"
            error={errors.businessAddress?.message}
            {...register("businessAddress")}
          />
        </div>
        <div className="flex justify-end gap-3 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : null}
            Create Manager
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}

function ManagerDetailsDialog({
  managerId,
  onClose,
}: {
  managerId: string | null;
  onClose: () => void;
}) {
  const detail = useQuery({
    queryKey: ["admin-manager", managerId],
    queryFn: () => api.get<AdminManagerDetail>(`/admin/managers/${managerId}`),
    enabled: Boolean(managerId),
  });
  const manager = detail.data;

  return (
    <ModalShell
      open={Boolean(managerId)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={manager ? manager.name : "Manager details"}
    >
      {detail.isPending ? (
        <div aria-busy>
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="mt-4 h-40 w-full" />
          <Skeleton className="mt-4 h-24 w-full" />
        </div>
      ) : detail.isError || !manager ? (
        <AdminError
          title="Manager unavailable"
          onRetry={() => void detail.refetch()}
        />
      ) : (
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <ActiveBadge isActive={manager.isActive} />
            <span className="text-sm text-charcoal/65">{manager.email}</span>
          </div>
          <dl className="mt-4 divide-y divide-border/70">
            <DetailRow label="Business">
              {manager.businessName ?? "—"}
            </DetailRow>
            <DetailRow label="Business phone">
              {manager.businessPhone ?? manager.phone ?? "—"}
            </DetailRow>
            <DetailRow label="Business address">
              {manager.businessAddress ?? "—"}
            </DetailRow>
            <DetailRow label="Packages">{manager.packageCount}</DetailRow>
            <DetailRow label="Bookings">{manager.bookingCount}</DetailRow>
            <DetailRow label="Completed">
              {manager.bookingCounts.completed}
            </DetailRow>
            <DetailRow label="Revenue received">
              <span className="font-bold text-maroon">
                {formatBDT(manager.revenueReceived)}
              </span>
            </DetailRow>
          </dl>
          {manager.businessDescription ? (
            <p className="mt-3 text-sm leading-relaxed text-charcoal/70">
              {manager.businessDescription}
            </p>
          ) : null}

          <h3 className="mt-6 font-heading text-xl font-semibold text-charcoal">
            Packages
          </h3>
          {manager.packages.length === 0 ? (
            <p className="mt-2 text-sm text-charcoal/70">
              This manager has no packages yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {manager.packages.map((pkg) => (
                <li
                  key={pkg._id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-white px-4 py-3 shadow-soft"
                >
                  <span>
                    <span className="block text-sm font-semibold text-charcoal">
                      {pkg.name}
                    </span>
                    <span className="block text-xs text-charcoal/55">
                      {pkg.categoryName ?? "Uncategorised"} ·{" "}
                      {pkg.visibility === "published" ? "Published" : "Hidden"}
                      {pkg.featured ? " · Featured" : ""}
                    </span>
                  </span>
                  <span className="text-sm font-semibold text-maroon">
                    {formatBDT(pkg.pricePerPerson)}/person
                  </span>
                </li>
              ))}
            </ul>
          )}

          <h3 className="mt-6 font-heading text-xl font-semibold text-charcoal">
            Recent bookings
          </h3>
          {manager.bookings.length === 0 ? (
            <p className="mt-2 text-sm text-charcoal/70">
              No bookings for this manager yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {manager.bookings.map((booking) => (
                <li
                  key={booking._id}
                  className="rounded-[12px] bg-white px-4 py-3 shadow-soft"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-charcoal">
                      {booking.packageSnapshot.name}
                    </span>
                    <span className="flex flex-wrap gap-1.5">
                      <BookingStatusBadge status={booking.status} />
                      <PaymentStatusBadge
                        status={booking.paymentStatus}
                        bookingStatus={booking.status}
                      />
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-charcoal/55">
                    {booking.customer?.name ?? "Customer"} ·{" "}
                    {formatEventDate(booking.eventDate)} ·{" "}
                    {booking.guestCount.toLocaleString("en-IN")} guests ·{" "}
                    {formatBDT(booking.totalAmount)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </ModalShell>
  );
}

/** Admin managers (Step 11): list, authorize, create, details, status. */
export function AdminManagers() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [page, setPage] = useState(1);
  const [authorizeOpen, setAuthorizeOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<AdminUser | null>(null);

  const managers = useQuery({
    queryKey: ["admin-managers", debouncedSearch, page],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
      return api.get<AdminUsersResult>(`/admin/managers?${params.toString()}`);
    },
  });

  const setStatus = useMutation({
    mutationFn: (manager: AdminUser) =>
      api.patch<AdminUser>(`/admin/managers/${manager.id}/status`, {
        isActive: !manager.isActive,
      }),
    onSuccess: (manager) => {
      invalidateAdmin(queryClient);
      setStatusTarget(null);
      toast.success(
        manager.isActive
          ? `${manager.name} has been activated.`
          : `${manager.name} has been deactivated.`,
      );
    },
    onError: (err) => toastAdminError("Could not change manager status.", err),
  });

  const columns: Column<AdminUser>[] = [
    {
      key: "manager",
      header: "Manager",
      sortable: true,
      sortValue: (m) => m.name,
      render: (m) => (
        <PersonCell
          person={m}
          fallback="Manager"
          sub={m.businessName ?? m.email}
        />
      ),
    },
    {
      key: "contact",
      header: "Contact",
      render: (m) => (
        <span>
          <span className="block text-sm text-charcoal">{m.email}</span>
          <span className="block text-xs text-charcoal/55">
            {m.businessPhone ?? m.phone ?? ""}
          </span>
        </span>
      ),
    },
    {
      key: "packages",
      header: "Packages",
      sortable: true,
      sortValue: (m) => m.packageCount ?? 0,
      render: (m) => m.packageCount ?? 0,
    },
    {
      key: "bookings",
      header: "Bookings",
      sortable: true,
      sortValue: (m) => m.bookingCount ?? 0,
      render: (m) => m.bookingCount ?? 0,
    },
    {
      key: "status",
      header: "Status",
      render: (m) => <ActiveBadge isActive={m.isActive} />,
    },
    {
      key: "actions",
      header: "Actions",
      render: (m) => (
        <span className="flex flex-wrap justify-end gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDetailId(m.id)}
            aria-label={`View details of ${m.name}`}
          >
            <Eye aria-hidden />
            Details
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setStatusTarget(m)}
            aria-label={`${m.isActive ? "Deactivate" : "Activate"} ${m.name}`}
            className={m.isActive ? "text-red-800 hover:bg-red-50" : undefined}
          >
            <Power aria-hidden />
            {m.isActive ? "Deactivate" : "Activate"}
          </Button>
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search managers by name, email or business…"
          label="Search managers"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => setAuthorizeOpen(true)}
        >
          <UserCheck aria-hidden />
          Authorize by Email
        </Button>
        <Button type="button" variant="gold" onClick={() => setCreateOpen(true)}>
          <UserPlus aria-hidden />
          Create Manager
        </Button>
      </div>

      {managers.isError ? (
        <AdminError
          title="Managers unavailable"
          onRetry={() => void managers.refetch()}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={managers.data?.items ?? []}
            rowKey={(m) => m.id}
            loading={managers.isPending}
            emptyTitle={
              debouncedSearch ? "No managers match your search" : "No managers yet"
            }
            emptyDescription="Authorize an existing account by email, or create a new manager account."
          />
          <Pagination
            page={page}
            totalPages={managers.data?.totalPages ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <AuthorizeDialog
        open={authorizeOpen}
        onClose={() => setAuthorizeOpen(false)}
      />
      <CreateManagerDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
      <ManagerDetailsDialog
        managerId={detailId}
        onClose={() => setDetailId(null)}
      />
      <ConfirmDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        title={
          statusTarget?.isActive
            ? "Deactivate this manager?"
            : "Activate this manager?"
        }
        description={
          statusTarget?.isActive
            ? `${statusTarget.name} will no longer be able to log in or manage bookings. Their packages and booking history stay saved.`
            : `${statusTarget?.name ?? ""} will be able to log in and manage their catering business again.`
        }
        confirmLabel={statusTarget?.isActive ? "Deactivate" : "Activate"}
        destructive={Boolean(statusTarget?.isActive)}
        loading={setStatus.isPending}
        onConfirm={() => {
          if (statusTarget) setStatus.mutate(statusTarget);
        }}
      />
    </div>
  );
}
