export type Role = "customer" | "manager" | "admin";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "preparation"
  | "in_progress"
  | "completed"
  | "rejected"
  | "cancelled";

export type PaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export type FoodCategory =
  | "Appetizer"
  | "Main Course"
  | "Dessert"
  | "Beverage"
  | "Side";

/** Card shape from GET /api/packages and /api/packages/featured (Step 4). */
export interface PackageSummary {
  _id: string;
  id?: string;
  name: string;
  description: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  categoryId?: string;
  categoryName?: string;
  categorySlug?: string;
  featured?: boolean;
  menuCount?: number;
  sampleMenuItems?: string[];
  createdAt?: string;
}

export interface MenuItem {
  _id: string;
  name: string;
  description: string;
  foodCategory: FoodCategory;
  image?: string;
}

/** GET /api/categories item. */
export interface Category {
  _id: string;
  id?: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
  packageCount?: number;
}

/** Business info embedded in GET /api/packages/:id (never email/personal). */
export interface ManagerBusiness {
  name?: string;
  image?: string;
  businessName?: string;
  businessDescription?: string;
  businessImage?: string;
  businessPhone?: string;
  businessAddress?: string;
}

/** GET /api/packages/:id payload. */
export interface PackageDetail {
  _id: string;
  id?: string;
  name: string;
  description: string;
  image: string;
  images?: string[];
  pricePerPerson: number;
  minGuests: number;
  menuItems: MenuItem[];
  additionalInfo?: string;
  featured?: boolean;
  categoryId?: string;
  category?: { name: string; slug: string } | null;
  categoryName?: string;
  manager?: ManagerBusiness | null;
  createdAt?: string;
}

/** GET /api/reviews/latest item. */
export interface LatestReview {
  _id: string;
  id?: string;
  rating: number;
  comment: string;
  createdAt?: string;
  packageId: string;
  packageName?: string;
  customer?: { name?: string; image?: string } | null;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

/** Fixed event-type enum — must match server EVENT_TYPES (Step 8). */
export const EVENT_TYPES = [
  "Wedding",
  "Corporate",
  "Birthday Party",
  "Outdoor Event",
  "Family Gathering",
  "Other",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export interface BookingTimelineEntry {
  status: BookingStatus;
  at: string;
}

export interface BookingIssue {
  reported: boolean;
  reason: string;
  adminNote: string;
  resolved: boolean;
}

/** GET /api/bookings/:id and POST /api/bookings payload (Step 8). */
export interface Booking {
  _id: string;
  id?: string;
  customerId: string;
  managerId: string;
  packageId: string;
  packageSnapshot: {
    name: string;
    pricePerPerson: number;
    image?: string | null;
    menuItems?: MenuItem[];
  };
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  specialInstructions: string;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  timeline: BookingTimelineEntry[];
  issue: BookingIssue;
  createdAt?: string;
  updatedAt?: string | null;
}

/** GET /api/bookings/my payload (menu snapshot omitted in lists). */
export interface MyBookingsResult {
  items: Booking[];
  total: number;
  page: number;
  totalPages: number;
}

/** GET /api/customer/stats payload (Step 9). */
export interface CustomerStats {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  totalPaid: number;
  recentBookings: Booking[];
  bookingStatusDistribution: StatusSlice[];
  monthlySpend: MonthlyPoint[];
  monthlyRevenue: MonthlyPoint[];
}

/** GET /api/notifications item (Step 9). */
export interface NotificationItem {
  _id: string;
  id?: string;
  userId: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationsResult {
  items: NotificationItem[];
  total: number;
  page: number;
  totalPages: number;
  unreadCount: number;
}

export type TransactionStatus = "pending" | "paid" | "failed" | "refunded";

/** GET /api/payments/my item (Step 9; rows arrive with Step 12). */
export interface Transaction {
  _id: string;
  id?: string;
  tranId: string;
  bookingId: string;
  packageName?: string | null;
  eventDate?: string | null;
  amount: number;
  method?: string | null;
  status: TransactionStatus;
  gatewayRef?: string | null;
  currency?: string;
  paidAt?: string | null;
  createdAt: string;
}

/** POST /api/payments/init payload (Step 12). */
export interface PaymentInitResult {
  gatewayUrl: string;
  tranId: string;
  bookingId: string;
  amount: number;
  currency: string;
}

/** GET /api/payments/status/:tranId payload (Step 12 result pages). */
export interface PaymentStatusResult {
  tranId: string;
  bookingId: string;
  amount: number;
  currency: string;
  method: string | null;
  status: TransactionStatus;
  gatewayRef: string | null;
  createdAt: string;
  paidAt: string | null;
  bookingStatus: BookingStatus | null;
  bookingPaymentStatus: PaymentStatus | null;
}

export interface PaymentsResult {
  items: Transaction[];
  total: number;
  page: number;
  totalPages: number;
}

/** GET/PATCH /api/me payload. */
export interface MeProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  phone: string | null;
  address: string | null;
  isActive: boolean;
  businessName?: string | null;
  businessDescription?: string | null;
  businessImage?: string | null;
  businessPhone?: string | null;
  businessAddress?: string | null;
}

/** GET /api/manager/stats payload (Step 10). */
export interface ManagerStats {
  totalPackages: number;
  bookingRequests: number;
  confirmed: number;
  completed: number;
  /** Sum of totalAmount over accepted bookings (confirmed..completed). */
  totalRevenue: number;
  completedAwaitingPayment: { count: number; amount: number };
  pendingPayments: number;
  revenueReceived: number;
  successfulTransactions: number;
  monthlyRevenue: MonthlyPoint[];
  bookingStatusDistribution: StatusSlice[];
  topPackages: TopPackage[];
}

export type PackageVisibility = "published" | "hidden";

/** GET /api/manager/packages list item (menu summarised, Step 10). */
export interface ManagerPackageSummary {
  _id: string;
  id?: string;
  managerId: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName?: string | null;
  image: string;
  images: string[];
  pricePerPerson: number;
  minGuests: number;
  menuCount: number;
  sampleMenuItems: string[];
  additionalInfo: string;
  visibility: PackageVisibility;
  featured: boolean;
  isDeleted: boolean;
  createdAt?: string;
  updatedAt?: string | null;
}

/** GET/POST/PATCH /api/manager/packages/:id payload (full menu). */
export interface ManagerPackage extends Omit<
  ManagerPackageSummary,
  "menuCount" | "sampleMenuItems"
> {
  menuItems: MenuItem[];
}

export interface ManagerPackagesResult {
  items: ManagerPackageSummary[];
  total: number;
  page: number;
  totalPages: number;
}

export interface BookingCustomer {
  name?: string;
  image?: string | null;
  phone?: string | null;
}

/** Manager booking/event row (Step 10): customer join + date warning. */
export interface ManagerBooking extends Booking {
  customer: BookingCustomer | null;
  sameDateConfirmedCount: number;
  hasSameDateConflict: boolean;
}

export interface ManagerBookingsResult {
  items: ManagerBooking[];
  total: number;
  page: number;
  totalPages: number;
  tab?: string;
}

/** GET /api/manager/payments item + detail (Step 10). */
export interface ManagerTransaction extends Transaction {
  customerId: string;
  managerId: string;
  customer: BookingCustomer | null;
}

export interface ManagerPaymentsResult {
  items: ManagerTransaction[];
  total: number;
  page: number;
  totalPages: number;
  summary: {
    totalRevenue: number;
    revenueReceived: number;
    pendingPayments: number;
    successfulTransactions: number;
    completedAwaitingPayment: { count: number; amount: number };
  };
  awaitingPayment: ManagerBooking[];
}

/** PATCH /api/manager/profile payload (Step 10). */
export interface ManagerProfile extends MeProfile {
  businessName: string | null;
  businessDescription: string | null;
  businessImage: string | null;
  businessPhone: string | null;
  businessAddress: string | null;
}

/** GET /api/admin/stats recent-activity item (Step 11). */
export interface AdminActivity {
  _id: string;
  id?: string;
  adminId: string | null;
  adminName: string | null;
  adminEmail: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  meta: Record<string, unknown>;
  summary: string;
  createdAt: string;
}

/** GET /api/admin/stats payload (Step 11). */
export interface AdminStats {
  customers: number;
  managers: number;
  packages: number;
  bookings: number;
  completedEvents: number;
  revenueReceived: number;
  recentActivity: AdminActivity[];
  monthlyRevenue: MonthlyPoint[];
  bookingStatusDistribution: StatusSlice[];
  topPackages: TopPackage[];
  bookingsPerManager: BookingsPerManager[];
  completedAwaitingPayment: { count: number; amount: number };
}

/** Admin user row (managers/customers lists, Step 11). */
export interface AdminUser extends MeProfile {
  createdAt?: string | null;
  packageCount?: number;
  bookingCount?: number;
}

export interface AdminUsersResult {
  items: AdminUser[];
  total: number;
  page: number;
  totalPages: number;
}

/** Person join embedded in admin booking/transaction rows. */
export interface AdminPerson {
  name?: string;
  email?: string;
  image?: string | null;
  phone?: string | null;
  businessName?: string | null;
}

/** Admin package row/detail (Step 11): manager join + category. */
export interface AdminPackageSummary extends ManagerPackageSummary {
  manager: AdminPerson | null;
}

export interface AdminPackage extends ManagerPackage {
  manager: AdminPerson | null;
}

export interface AdminPackagesResult {
  items: AdminPackageSummary[];
  total: number;
  page: number;
  totalPages: number;
}

/** GET /api/admin/managers/:id payload (Step 11). */
export interface AdminManagerDetail extends AdminUser {
  packageCount: number;
  bookingCount: number;
  packages: AdminPackageSummary[];
  bookings: AdminBooking[];
  bookingCounts: Record<BookingStatus, number>;
  revenueReceived: number;
  successfulTransactions: number;
}

/** Admin category row (Step 11 CRUD). */
export interface AdminCategory {
  _id: string;
  id?: string;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  icon: string | null;
  packageCount: number;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface AdminCategoriesResult {
  items: AdminCategory[];
  total: number;
  page: number;
  totalPages: number;
}

/** Admin booking row/detail (Step 11): customer + manager joins. */
export interface AdminBooking extends Booking {
  customer: AdminPerson | null;
  manager: AdminPerson | null;
}

export interface AdminBookingsResult {
  items: AdminBooking[];
  total: number;
  page: number;
  totalPages: number;
}

/** Admin transaction row/detail (Step 11). */
export interface AdminTransaction extends Transaction {
  customerId: string;
  managerId: string;
  customer: AdminPerson | null;
  manager: AdminPerson | null;
  refundedAt?: string | null;
}

/** GET /api/admin/transactions payload (Step 11). */
export interface AdminTransactionsResult {
  items: AdminTransaction[];
  total: number;
  page: number;
  totalPages: number;
  totalRevenue: number;
  successfulTransactions: number;
  pendingPayments: { count: number; amount: number };
  completedPendingPayments: AdminBooking[];
}

/** PATCH /api/admin/transactions/:id/refund payload (Step 11). */
export interface AdminRefundResult {
  transaction: AdminTransaction;
  bookingId: string;
  bookingPaymentStatus: PaymentStatus | null;
  gatewayRefund: "manual";
  note: string;
}

/** Step 13 chart shapes shared by the three stats endpoints. */
export interface MonthlyPoint {
  month: string; // YYYY-MM (UTC)
  label: string; // e.g. "Dec 2026"
  total: number;
  count: number;
}

export interface StatusSlice {
  status: BookingStatus;
  count: number;
}

export interface TopPackage {
  packageId: string;
  name: string;
  image: string | null;
  pricePerPerson: number | null;
  bookings: number;
  revenue: number;
}

export interface BookingsPerManager {
  managerId: string;
  name: string;
  image: string | null;
  bookings: number;
  completed: number;
  revenue: number;
}

/** Step 15 review shapes. */
export interface Review {
  _id: string;
  id?: string;
  bookingId: string;
  packageId: string;
  customerId: string;
  rating: number;
  comment: string;
  customer?: { name?: string | null; image?: string | null } | null;
  createdAt?: string;
}

export interface PackageReviewsResult {
  items: Review[];
  total: number;
  page: number;
  totalPages: number;
  averageRating: number | null;
}

/** Step 14 AI chat response. */
export interface AiPackageSummary {
  id: string;
  name: string;
  pricePerPerson: number;
  minGuests: number;
  image: string | null;
  category: string | null;
}

export interface AiChatResult {
  reply: string;
  packageIds: string[];
  packages: AiPackageSummary[];
}

/** Step 15 optional wishlist shapes. */
export interface WishlistItem {
  packageId: string;
  createdAt: string;
  package: PackageSummary;
}

export interface WishlistResult {
  items: WishlistItem[];
  packageIds: string[];
  total: number;
}
