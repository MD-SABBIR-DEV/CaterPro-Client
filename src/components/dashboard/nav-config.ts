import {
  ArrowLeftRight,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  CalendarDays,
  CreditCard,
  Heart,
  LayoutDashboard,
  Package,
  Shapes,
  UserRound,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/types";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Overview items match only their exact path, others match prefixes. */
  exact?: boolean;
}

/**
 * Role-based dashboard navigation (Step 9). Customer pages exist now;
 * manager (Step 10) and admin (Step 11) items are defined here so the
 * shared shell works for every role without changes later — their
 * pages land in those steps.
 */
export const DASHBOARD_NAV: Record<Role, DashboardNavItem[]> = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard, exact: true },
    { label: "Explore Packages", href: "/dashboard/customer/packages", icon: UtensilsCrossed },
    { label: "My Bookings", href: "/dashboard/customer/bookings", icon: CalendarCheck },
    { label: "Wishlist", href: "/dashboard/customer/wishlist", icon: Heart },
    { label: "Profile", href: "/dashboard/customer/profile", icon: UserRound },
  ],
  manager: [
    { label: "Overview", href: "/dashboard/manager", icon: LayoutDashboard, exact: true },
    { label: "My Packages", href: "/dashboard/manager/packages", icon: Package },
    { label: "Booking Requests", href: "/dashboard/manager/bookings", icon: ClipboardList },
    { label: "Events", href: "/dashboard/manager/events", icon: CalendarClock },
    { label: "Calendar", href: "/dashboard/manager/calendar", icon: CalendarDays },
    { label: "Payments", href: "/dashboard/manager/payments", icon: CreditCard },
    { label: "Profile", href: "/dashboard/manager/profile", icon: UserRound },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, exact: true },
    { label: "Managers", href: "/dashboard/admin/managers", icon: Users },
    { label: "Customers", href: "/dashboard/admin/customers", icon: UserRound },
    { label: "Packages", href: "/dashboard/admin/packages", icon: Package },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Shapes },
    { label: "Bookings", href: "/dashboard/admin/bookings", icon: CalendarCheck },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: ArrowLeftRight },
  ],
};

export const ROLE_LABELS: Record<Role, string> = {
  customer: "Customer",
  manager: "Catering Partner",
  admin: "Admin",
};

export function isNavItemActive(
  pathname: string,
  item: DashboardNavItem,
): boolean {
  return item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);
}
