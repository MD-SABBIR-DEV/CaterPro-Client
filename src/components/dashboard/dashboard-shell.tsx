"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { LogOut, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  DASHBOARD_NAV,
  ROLE_LABELS,
  isNavItemActive,
} from "@/components/dashboard/nav-config";
import { NotificationsBell } from "@/components/dashboard/notifications-bell";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { clearApiTokenCache } from "@/lib/api";
import { signOut } from "@/lib/auth-client";
import { cn, initials } from "@/lib/utils";
import type { Role } from "@/types";

const SECTION_ROLES: Record<string, Role> = {
  customer: "customer",
  manager: "manager",
  admin: "admin",
};

/**
 * Shared dashboard shell (Step 9): responsive sidebar (mobile drawer),
 * header with profile + notifications bell, role-based nav, and the
 * per-section role guard — /dashboard/customer/* is customer-only,
 * /dashboard/manager/* manager-only, /dashboard/admin/* admin-only.
 * Waits for the session before deciding (no login flash on refresh).
 */
export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/dashboard";
  const router = useRouter();
  const { user, role, isPending, isAuthenticated, profilePath } =
    useCurrentUser();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const section = pathname.split("/")[2];
  const requiredRole = section ? SECTION_ROLES[section] : undefined;
  const allowed =
    isAuthenticated &&
    role !== null &&
    (requiredRole === undefined || role === requiredRole);

  useEffect(() => {
    if (isPending) return;
    if (!isAuthenticated) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
    } else if (!allowed) {
      router.replace("/unauthorized");
    }
  }, [isPending, isAuthenticated, allowed, pathname, router]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  async function handleLogout() {
    clearApiTokenCache();
    await signOut();
    clearApiTokenCache();
    toast.success("Logged out. See you soon!");
    router.push("/");
    router.refresh();
  }

  if (isPending || !allowed || !user || !role) {
    return (
      <div className="mx-auto w-full max-w-[1400px] px-5 py-10 sm:px-8" aria-busy>
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <Skeleton className="hidden h-96 lg:block" />
          <div>
            <Skeleton className="h-10 w-64" />
            <Skeleton className="mt-6 h-40 w-full" />
            <Skeleton className="mt-4 h-40 w-full" />
          </div>
        </div>
      </div>
    );
  }

  const navItems = DASHBOARD_NAV[role];
  const activeItem = navItems.find((item) => isNavItemActive(pathname, item));
  const pageTitle = activeItem?.label ?? "Dashboard";

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-2">
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name ?? "Profile"}
            width={48}
            height={48}
            className="h-12 w-12 rounded-full object-cover ring-2 ring-gold/60"
          />
        ) : (
          <span
            aria-hidden
            className="flex h-12 w-12 items-center justify-center rounded-full bg-maroon font-heading text-base font-semibold text-cream ring-2 ring-gold/60"
          >
            {initials(user.name)}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-charcoal">{user.name}</p>
          <p className="truncate text-xs text-charcoal/70">{user.email}</p>
          <span className="mt-1 inline-block rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-gold-dark">
            {ROLE_LABELS[role]}
          </span>
        </div>
      </div>

      <nav aria-label="Dashboard" className="mt-7 flex flex-col gap-1">
        {navItems.map((item) => {
          const active = isNavItemActive(pathname, item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-[12px] px-4 py-3 text-sm font-semibold transition-colors",
                active
                  ? "bg-maroon text-cream shadow-soft"
                  : "text-charcoal/75 hover:bg-cream hover:text-maroon",
              )}
            >
              <Icon
                className={cn("h-5 w-5 shrink-0", active ? "text-gold" : "text-maroon")}
                aria-hidden
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={() => void handleLogout()}
        className="mt-auto flex items-center gap-3 rounded-[12px] px-4 py-3 text-left text-sm font-semibold text-maroon transition-colors hover:bg-maroon/5"
      >
        <LogOut className="h-5 w-5" aria-hidden />
        Logout
      </button>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 py-8 sm:px-8 lg:py-10">
      <div className="grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Sidebar on lg+ */}
        <aside className="sticky top-32 hidden max-h-[calc(100vh-9rem)] overflow-y-auto rounded-[12px] bg-white p-5 shadow-soft ring-1 ring-border/60 lg:block">
          {sidebar}
        </aside>

        <div className="min-w-0">
          {/* Dashboard header */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
                <Dialog.Trigger asChild>
                  <button
                    type="button"
                    aria-label="Open dashboard menu"
                    className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-white text-maroon shadow-soft ring-1 ring-border/60 transition-colors hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold lg:hidden"
                  >
                    <Menu className="h-6 w-6" aria-hidden />
                  </button>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="fixed inset-0 z-[60] bg-charcoal/50 backdrop-blur-sm" />
                  <Dialog.Content
                    aria-describedby={undefined}
                    className="fixed inset-y-0 left-0 z-[61] flex w-[86%] max-w-xs flex-col bg-cream p-5 shadow-lift focus:outline-none"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <Dialog.Title className="font-heading text-xl font-semibold text-charcoal">
                        Dashboard
                      </Dialog.Title>
                      <Dialog.Close
                        aria-label="Close dashboard menu"
                        className="flex h-10 w-10 items-center justify-center rounded-[12px] text-maroon transition-colors hover:bg-maroon/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        <X className="h-6 w-6" aria-hidden />
                      </Dialog.Close>
                    </div>
                    <div className="min-h-0 flex-1">{sidebar}</div>
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
              <div>
                <p className="eyebrow">{ROLE_LABELS[role]} dashboard</p>
                <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
                  {pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <NotificationsBell />
              <Link
                href={profilePath}
                className="hidden items-center gap-2.5 rounded-[12px] bg-white py-1.5 pl-1.5 pr-4 shadow-soft ring-1 ring-border/60 transition-colors hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:flex"
                aria-label="Your profile"
              >
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name ?? "Profile"}
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-maroon font-heading text-xs font-semibold text-cream"
                  >
                    {initials(user.name)}
                  </span>
                )}
                <span className="max-w-[140px] truncate text-sm font-semibold text-charcoal">
                  {user.name}
                </span>
              </Link>
            </div>
          </div>

          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
