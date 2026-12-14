"use client";

import { useAuthStore } from "@/core/auth/auth.store";
import { useMeQuery } from "@/core/auth/auth.hooks";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { ManagerAsyncStateView } from "../../../shell/ManagerAsyncStateView";
import { useSiteManagerBootstrapQuery } from "../hooks/use-site-manager-bootstrap";
import { managerIdentity } from "../lib/manager-home-display";

export function ManagerAccount() {
  const user = useAuthStore(state => state.user);
  const profile = useMeQuery();
  const assignments = useSiteManagerBootstrapQuery();
  const identity = profile.data ?? user;
  return <div className="manager-profile-page">
    <Card className="manager-profile-hero"><CardContent>
      <span className="manager-profile-avatar" aria-hidden>{managerIdentity(identity?.name).initials}</span>
      <h2>{identity?.name ?? "Site Manager"}</h2>
      <Badge className="manager-profile-status">{profile.data ? `Site Manager · ${profile.data.isActive ? "Aktif" : "Tidak aktif"}` : "Site Manager"}</Badge>
    </CardContent></Card>
    <Card className="manager-profile-information"><CardContent>
      <h2>Informasi Akun</h2>
      <dl><div><dt>Username</dt><dd>{identity?.username ?? "—"}</dd></div>
        <div><dt>Telepon</dt><dd>{identity?.phone || "Belum diisi"}</dd></div>
        <div><dt>Penugasan</dt><dd className="manager-assignment-value">
          <ManagerAsyncStateView skeleton="control" isLoading={assignments.isLoading} isPlaceholderData={assignments.isPlaceholderData} isFetching={assignments.isFetching} isError={assignments.isError} error={assignments.error} data={assignments.data} onRetry={() => void assignments.refetch()} loadingFallback={<Skeleton className="h-5 w-28" />} emptyTitle="Belum tersedia">
            {data => `${data.summary.projectCount} Project · ${data.summary.areaCount} Area`}
          </ManagerAsyncStateView>
        </dd></div></dl>
    </CardContent></Card>
    <p className="manager-profile-note">Data akun, kata sandi, dan penugasan wilayah kerja dikelola oleh Admin Office.</p>
  </div>;
}
