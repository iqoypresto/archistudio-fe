import type { Metadata } from "next";
import { LoginFormCard } from "@/shared/components/auth/LoginFormCard";

// The guest auth guard intentionally renders the session view before this segment.
export const instant = false;

export const metadata: Metadata = {
  title: "Masuk | ArchiStudio Internal Office",
};

export default function LoginPage() {
  return <LoginFormCard />;
}
