import type { Metadata } from "next";
import { LoginFormCard } from "@/shared/components/auth/LoginFormCard";

export const instant = true;

export const metadata: Metadata = {
  title: "Masuk | ArchiStudio Internal Office",
};

export default function LoginPage() {
  return <LoginFormCard />;
}
