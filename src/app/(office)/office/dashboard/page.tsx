import type { Metadata } from "next";
import { DashboardContent } from "@/workspaces/office/features/dashboard/components/DashboardContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return <DashboardContent />;
}
