import type { Metadata } from "next";
import { ManagerEvents } from "@/components/dashboard/manager/events";

export const metadata: Metadata = { title: "Events — CaterPro" };

export default function ManagerEventsPage() {
  return <ManagerEvents />;
}
