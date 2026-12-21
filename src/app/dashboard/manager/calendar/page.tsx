import type { Metadata } from "next";
import { ManagerCalendar } from "@/components/dashboard/manager/calendar";

export const metadata: Metadata = { title: "Event Calendar — CaterPro" };

export default function ManagerCalendarPage() {
  return <ManagerCalendar />;
}
