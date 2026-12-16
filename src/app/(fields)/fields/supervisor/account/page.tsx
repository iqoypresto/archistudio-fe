import type { Metadata } from "next";
import { SupervisorAccountPage } from "@/workspaces/fields/supervisor/features/account/SupervisorAccountPage";

export const metadata: Metadata = { title: "Profil Saya" };

export default function Page() { return <SupervisorAccountPage />; }
