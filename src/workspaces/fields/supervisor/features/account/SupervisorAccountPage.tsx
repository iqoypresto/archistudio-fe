"use client";
import { UserRound } from "lucide-react";
import { useAuthStore } from "@/core/auth/auth.store";
import { SupervisorAsyncStateView } from "../../components/SupervisorAsyncStateView";
import { useSupervisorHomeQuery } from "../home/hooks/use-supervisor-home";
import { supervisorDateLabel } from "../../lib/supervisor-date";

export function SupervisorAccountPage() {
  const user = useAuthStore(state => state.user);
  const home = useSupervisorHomeQuery();
  return <div className="spv-profile-page space-y-6">
    <section className="spv-profile-hero"><span className="spv-account-avatar" aria-hidden="true"><UserRound /></span>
      <h2>{user?.name ?? "Supervisor"}</h2><p>{user?.jobTitle?.trim() || "Supervisor"}</p>
    </section>
    <section className="spv-profile-information"><h2>Informasi Akun</h2><dl>
      <ProfileField label="Nama" value={user?.name} /><ProfileField label="Username" value={user?.username} />
      <ProfileField label="Nomor telepon" value={user?.phone} /><ProfileField label="Jabatan" value={user?.jobTitle} />
    </dl></section>
    <section className="spv-profile-information"><h2>Penugasan Aktif</h2>
      <SupervisorAsyncStateView isLoading={home.isLoading} isFetching={home.isFetching} isError={home.isError} error={home.error}
        data={home.data} onRetry={() => void home.refetch()} skeleton="assignment">
        {data => data.reportTasks.length ? <div>{data.reportTasks.map(area => <dl key={area.areaId} className="spv-profile-assignment">
          <ProfileField label="Project" value={area.projectName} /><ProfileField label="Area" value={`${area.areaCode} · ${area.areaName}`} />
          <ProfileField label="Mulai penugasan" value={supervisorDateLabel(area.assignmentStartDate)} />
        </dl>)}</div> : <p className="spv-text-body">Belum ada penugasan aktif. Hubungi Admin Office untuk informasi penugasan.</p>}
      </SupervisorAsyncStateView>
    </section>
    <p className="spv-text-label text-text-secondary">Untuk perubahan data akun atau penugasan, hubungi Admin Office.</p>
  </div>;
}

function ProfileField({ label, value }: { label: string; value?: string }) {
  return <div className="spv-profile-field"><dt>{label}</dt><dd>{value?.trim() || "Belum tersedia"}</dd></div>;
}
