"use client";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/core/auth/auth.store";
import { useLogoutMutation } from "@/core/auth/auth.hooks";
import { Button } from "@/shared/components/ui/button";
export function ManagerAccount() {
  const user = useAuthStore(s => s.user); const logout = useLogoutMutation(); const router = useRouter();
  return <section className="space-y-4 rounded-xl border bg-surface p-4"><h2 className="font-semibold">Akun saya</h2><dl className="space-y-2"><dt>Nama</dt><dd>{user?.name}</dd><dt>Username</dt><dd>{user?.username}</dd><dt>Telepon</dt><dd>{user?.phone || "Belum diisi"}</dd><dt>Jabatan</dt><dd>{user?.jobTitle} · Site Manager</dd></dl><Button variant="destructive" disabled={logout.isPending} onClick={() => logout.mutate(undefined, { onSettled: () => router.replace("/login") })}>Keluar</Button></section>;
}
