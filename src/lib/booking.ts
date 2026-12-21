import type { BookingStatus } from "@/types";

/** "YYYY-MM-DD" for a Date in Asia/Dhaka (server compares the same way). */
export function dhakaDateString(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Earliest bookable date: tomorrow in Asia/Dhaka ("YYYY-MM-DD"). */
export function earliestEventDate(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return dhakaDateString(tomorrow);
}

/** True when "YYYY-MM-DD" is strictly after today in Asia/Dhaka. */
export function isFutureDhakaDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && value > dhakaDateString(new Date());
}

/** Friendly event date, e.g. "Friday, 15 January 2027" (Dhaka calendar). */
export function formatEventDate(iso: string): string {
  const datePart = iso.slice(0, 10);
  const parsed = new Date(`${datePart}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export function formatDateTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(parsed);
}

/** Forward-only event workflow shown in the timeline stepper. */
export const BOOKING_WORKFLOW: { status: BookingStatus; label: string }[] = [
  { status: "pending", label: "Pending" },
  { status: "confirmed", label: "Confirmed" },
  { status: "preparation", label: "Preparation" },
  { status: "in_progress", label: "In Progress" },
  { status: "completed", label: "Completed" },
];

/** Statuses where the customer may report an issue (server enforces too). */
export const REPORTABLE_STATUSES: BookingStatus[] = [
  "confirmed",
  "preparation",
  "in_progress",
  "completed",
];
