import type { Metadata } from "next";
import { MemberContent } from "@/workspaces/office/features/members/components/MemberContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Anggota Tim",
};

export default function MembersPage() {
  return <MemberContent />;
}
