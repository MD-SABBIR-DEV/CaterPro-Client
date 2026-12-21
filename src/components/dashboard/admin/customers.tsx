"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useDebounce } from "@/hooks/use-debounce";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/booking";
import type { AdminUser, AdminUsersResult, Role } from "@/types";
import {
  ActiveBadge,
  AdminError,
  DetailRow,
  ModalShell,
  PersonCell,
  RoleBadge,
  SearchInput,
  invalidateAdmin,
  selectClass,
  toastAdminError,
} from "./shared";

const ROLES: Role[] = ["customer", "manager", "admin"];

function CustomerDetailsDialog({
  user,
  onClose,
}: {
  user: AdminUser | null;
  onClose: () => void;
}) {
  return (
    <ModalShell
      open={Boolean(user)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={user ? user.name : "User details"}
    >
      {user ? (
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <RoleBadge role={user.role} />
            <ActiveBadge isActive={user.isActive} />
          </div>
          <dl className="mt-4 divide-y divide-border/70">
            <DetailRow label="Email">{user.email}</DetailRow>
            <DetailRow label="Phone">{user.phone ?? "—"}</DetailRow>
            <DetailRow label="Address">{user.address ?? "—"}</DetailRow>
            {user.businessName ? (
              <DetailRow label="Business">{user.businessName}</DetailRow>
            ) : null}
            <DetailRow label="Bookings placed">{user.bookingCount ?? 0}</DetailRow>
            <DetailRow label="Joined">
              {user.createdAt ? formatDateTime(user.createdAt) : "—"}
            </DetailRow>
          </dl>
        </div>
      ) : null}
    </ModalShell>
  );
}

/**
 * Admin customers/users (Step 11): search name/email, role filter,
 * details, role change with confirmation. The signed-in admin's own
 * row is protected in the UI (and again on the server): they can
 * never demote themselves.
 */
export function AdminCustomers() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useCurrentUser();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [detailUser, setDetailUser] = useState<AdminUser | null>(null);
  const [roleDraft, setRoleDraft] = useState<Record<string, Role>>({});
  const [roleTarget, setRoleTarget] = useState<{
    user: AdminUser;
    role: Role;
  } | null>(null);

  const customers = useQuery({
    queryKey: ["admin-customers", debouncedSearch, role, page],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
      if (role) params.set("role", role);
      return api.get<AdminUsersResult>(
        `/admin/customers?${params.toString()}`,
      );
    },
  });

  const changeRole = useMutation({
    mutationFn: (target: { user: AdminUser; role: Role }) =>
      api.patch<AdminUser>(`/admin/customers/${target.user.id}/role`, {
        role: target.role,
      }),
    onSuccess: (updated) => {
      invalidateAdmin(queryClient);
      setRoleTarget(null);
      setRoleDraft((draft) => {
        const next = { ...draft };
        delete next[updated.id];
        return next;
      });
      toast.success(`${updated.name} is now a ${updated.role}.`, {
        description: "They should log in again to see the updated dashboard.",
      });
    },
    onError: (err) => toastAdminError("Could not change this role.", err),
  });

  const columns: Column<AdminUser>[] = [
    {
      key: "user",
      header: "User",
      sortable: true,
      sortValue: (u) => u.name,
      render: (u) => (
        <PersonCell
          person={u}
          fallback="User"
          sub={
            u.id === currentUser?.id ? `${u.email} · You` : u.email
          }
        />
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (u) => <RoleBadge role={u.role} />,
    },
    {
      key: "status",
      header: "Status",
      render: (u) => <ActiveBadge isActive={u.isActive} />,
    },
    {
      key: "bookings",
      header: "Bookings",
      sortable: true,
      sortValue: (u) => u.bookingCount ?? 0,
      render: (u) => u.bookingCount ?? 0,
    },
    {
      key: "joined",
      header: "Joined",
      sortable: true,
      sortValue: (u) => u.createdAt ?? "",
      render: (u) => (u.createdAt ? formatDateTime(u.createdAt) : "—"),
    },
    {
      key: "actions",
      header: "Actions",
      render: (u) => {
        const isSelf = u.id === currentUser?.id;
        const draft = roleDraft[u.id] ?? u.role;
        return (
          <span className="flex flex-wrap items-center justify-end gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDetailUser(u)}
              aria-label={`View details of ${u.name}`}
            >
              <Eye aria-hidden />
              Details
            </Button>
            {isSelf ? (
              <span className="text-xs font-semibold text-charcoal/55">
                You cannot demote yourself
              </span>
            ) : (
              <>
                <select
                  value={draft}
                  onChange={(e) =>
                    setRoleDraft((prev) => ({
                      ...prev,
                      [u.id]: e.target.value as Role,
                    }))
                  }
                  aria-label={`New role for ${u.name}`}
                  className="h-9 rounded-[12px] border border-border bg-white px-3 text-xs font-semibold capitalize text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                >
                  {ROLES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={draft === u.role}
                  onClick={() => setRoleTarget({ user: u, role: draft })}
                >
                  Change Role
                </Button>
              </>
            )}
          </span>
        );
      },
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
          placeholder="Search by name or email…"
          label="Search users"
        />
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by role"
          className={selectClass}
        >
          <option value="">All roles</option>
          <option value="customer">Customers</option>
          <option value="manager">Managers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {customers.isError ? (
        <AdminError
          title="Users unavailable"
          onRetry={() => void customers.refetch()}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={customers.data?.items ?? []}
            rowKey={(u) => u.id}
            loading={customers.isPending}
            emptyTitle={
              debouncedSearch || role
                ? "No users match your filters"
                : "No users yet"
            }
            emptyDescription="Registered customers, managers and admins will appear here."
          />
          <Pagination
            page={page}
            totalPages={customers.data?.totalPages ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <CustomerDetailsDialog
        user={detailUser}
        onClose={() => setDetailUser(null)}
      />
      <ConfirmDialog
        open={Boolean(roleTarget)}
        onOpenChange={(open) => {
          if (!open) setRoleTarget(null);
        }}
        title="Change this user's role?"
        description={`${roleTarget?.user.name ?? ""} (${roleTarget?.user.email ?? ""}) will change from ${roleTarget?.user.role ?? ""} to ${roleTarget?.role ?? ""}. Their dashboard and permissions change immediately.`}
        confirmLabel="Change Role"
        loading={changeRole.isPending}
        onConfirm={() => {
          if (roleTarget) changeRole.mutate(roleTarget);
        }}
      />
    </div>
  );
}
