"use client";

import type { QueryClient } from "@tanstack/react-query";
import { AlertTriangle, Search } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { cn, initials } from "@/lib/utils";
import type { AdminPerson, Role } from "@/types";

// Reuse the manager dashboard's modal/menu/error primitives (Step 10)
// so admin pages look and behave identically.
export {
  DetailRow,
  GroupedMenu,
  ManagerError as AdminError,
  ModalShell,
  selectClass,
} from "@/components/dashboard/manager/shared";

export const ADMIN_KEYS = [
  ["admin-stats"],
  ["admin-managers"],
  ["admin-manager"],
  ["admin-customers"],
  ["admin-packages"],
  ["admin-package"],
  ["admin-categories"],
  ["admin-bookings"],
  ["admin-booking"],
  ["admin-transactions"],
  ["admin-transaction"],
  ["notifications"],
] as const;

/** Invalidate every admin query after a mutation. */
export function invalidateAdmin(queryClient: QueryClient) {
  for (const key of ADMIN_KEYS) {
    void queryClient.invalidateQueries({ queryKey: [...key] });
  }
}

export function toastAdminError(title: string, err: unknown) {
  toast.error(title, {
    description:
      err instanceof ApiError
        ? err.message
        : "Something went wrong. Please try again.",
  });
}

export const labelClass = "mb-1.5 block text-sm font-semibold text-charcoal";
export const textareaClass =
  "w-full resize-y rounded-[12px] border border-border bg-white px-4 py-3 text-sm leading-relaxed text-charcoal placeholder:text-charcoal/70 focus:outline-none focus:ring-2 focus:ring-gold";

export function SearchInput({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}) {
  return (
    <div className="relative min-w-52 flex-1">
      <Search
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-11 w-full rounded-[12px] border border-border bg-white pl-11 pr-4 text-sm text-charcoal placeholder:text-charcoal/70 focus:outline-none focus:ring-2 focus:ring-gold"
      />
    </div>
  );
}

const roleStyles: Record<Role, string> = {
  customer: "bg-charcoal/10 text-charcoal/70",
  manager: "bg-maroon/10 text-maroon",
  admin: "bg-gold/25 text-gold-dark",
};

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize",
        roleStyles[role],
      )}
    >
      {role}
    </span>
  );
}

export function ActiveBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        isActive ? "bg-sage/15 text-sage" : "bg-red-100 text-red-800",
      )}
    >
      {isActive ? "Active" : "Deactivated"}
    </span>
  );
}

/** Open reported-issue badge for booking rows. */
export function ReportedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800">
      <AlertTriangle className="h-3 w-3" aria-hidden />
      Issue reported
    </span>
  );
}

export function PersonCell({
  person,
  fallback,
  sub,
}: {
  person: AdminPerson | null | undefined;
  fallback: string;
  sub?: string | null;
}) {
  const name = person?.name ?? fallback;
  return (
    <span className="flex items-center gap-2.5">
      {person?.image ? (
        <Image
          src={person.image}
          alt={name}
          width={36}
          height={36}
          className="h-9 w-9 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span
          aria-hidden
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-maroon/10 text-xs font-bold text-maroon"
        >
          {initials(name)}
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate font-semibold text-charcoal">{name}</span>
        <span className="block truncate text-xs text-charcoal/55">
          {sub ?? person?.email ?? person?.phone ?? ""}
        </span>
      </span>
    </span>
  );
}
