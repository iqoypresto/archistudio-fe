import type { Metadata } from "next";
import { SupervisorHomeContent } from "@/workspaces/fields/supervisor/features/home/components/SupervisorHomeContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Home | ArchiStudio Lapangan",
};

export default function SupervisorHomePage() {
  return <SupervisorHomeContent />;
}
