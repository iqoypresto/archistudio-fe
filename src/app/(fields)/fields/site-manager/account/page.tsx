import type { Metadata } from "next";
import { ManagerAccount } from "@/workspaces/fields/site-manager/features/home/components/ManagerAccount";

export const metadata: Metadata = { title: "Profil Saya" };

export default function Page() { return <ManagerAccount />; }
