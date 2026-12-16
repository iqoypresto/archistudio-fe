import type { Metadata } from "next";
import { SiteManagerHomeContent } from "@/workspaces/fields/site-manager/features/home/components/SiteManagerHomeContent";

export const metadata: Metadata = {
  title: "Home",
};

export default function SiteManagerHomePage() {
  return <SiteManagerHomeContent />;
}
