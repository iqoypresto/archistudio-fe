"use client";

import { useEffect, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { getTodayInJakarta } from "@/shared/lib/formatters";
import { useUsersQuery } from "@/workspaces/office/features/members/hooks/user.hooks";
import { areaFormSchema, type AreaFormValues } from "@/workspaces/office/features/projects/schemas/area.validation";
import type { AreaListItem, CreateAreaPayload, UpdateAreaPayload } from "@/workspaces/office/features/projects/types/area.types";
import { AreaStaffSelectField } from "./AreaStaffSelectField";

interface AreaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  areaToEdit: AreaListItem | null;
  onSubmitCreate: (data: CreateAreaPayload) => void;
  onSubmitUpdate: (areaId: string, data: UpdateAreaPayload) => void;
  isSubmitting: boolean;
}

const defaultCreateValues = (): AreaFormValues => ({
  code: "", name: "", initialSiteManagerId: "", initialSupervisorId: "", startDate: getTodayInJakarta(),
});

export function AreaFormModal({
  isOpen, onClose, areaToEdit, onSubmitCreate, onSubmitUpdate, isSubmitting,
}: AreaFormModalProps) {
  const isEditing = Boolean(areaToEdit);
  const enabled = isOpen && !isEditing;

  const {
    register, handleSubmit, reset, control, setError, setValue, formState: { errors },
  } = useForm<AreaFormValues>({
    resolver: zodResolver(areaFormSchema),
    defaultValues: defaultCreateValues(),
  });
  const watchedStartDate = useWatch({ control, name: "startDate" });
  const watchedSupervisorId = useWatch({ control, name: "initialSupervisorId" });

  const siteManagersQuery = useUsersQuery({ isActive: true, role: "SITE_MANAGER", pageSize: 100 }, { enabled });
  const supervisorsQuery = useUsersQuery(
    { isActive: true, role: "SUPERVISOR", unassignedOnly: true, ...(watchedStartDate ? { availableFrom: watchedStartDate } : {}), pageSize: 100 },
    { enabled },
  );
  const siteManagers = useMemo(() => siteManagersQuery.data?.data ?? [], [siteManagersQuery.data?.data]);
  const supervisors = useMemo(() => supervisorsQuery.data?.data ?? [], [supervisorsQuery.data?.data]);

  useEffect(() => {
    if (!enabled || supervisorsQuery.isLoading || supervisorsQuery.isError || !watchedSupervisorId) return;
    if (!supervisors.some((s) => s.id === watchedSupervisorId)) setValue("initialSupervisorId", "");
  }, [enabled, supervisors, supervisorsQuery.isLoading, supervisorsQuery.isError, watchedSupervisorId, setValue]);

  useEffect(() => {
    if (!isOpen) return;
    reset(
      areaToEdit
        ? { code: areaToEdit.code, name: areaToEdit.name, initialSiteManagerId: "", initialSupervisorId: "", startDate: "" }
        : defaultCreateValues(),
    );
  }, [areaToEdit, reset, isOpen]);

  const onFormSubmit = (data: AreaFormValues) => {
    if (isEditing && areaToEdit) {
      onSubmitUpdate(areaToEdit.id, { code: data.code, name: data.name });
      return;
    }
    if (!data.initialSiteManagerId) setError("initialSiteManagerId", { message: "Pilih Site Manager awal untuk area ini." });
    if (!data.initialSupervisorId) setError("initialSupervisorId", { message: "Pilih supervisor awal untuk area ini." });
    if (!data.startDate) setError("startDate", { message: "Pilih tanggal mulai penugasan." });
    if (!data.initialSiteManagerId || !data.initialSupervisorId || !data.startDate) return;

    onSubmitCreate({
      code: data.code,
      name: data.name,
      initialSiteManagerId: data.initialSiteManagerId,
      initialSupervisorId: data.initialSupervisorId,
      startDate: data.startDate,
    });
  };

  const isStaffUnavailable =
    !isEditing &&
    (siteManagersQuery.isLoading || supervisorsQuery.isLoading || siteManagersQuery.isError || supervisorsQuery.isError);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Ubah Data Area" : "Tambah Area Baru"}</DialogTitle>
          <DialogDescription className="text-xs">
            {isEditing
              ? "Perbarui kode atau nama area pada project ini."
              : "Tambahkan area project beserta penugasan Site Manager dan Supervisor aktif awal."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="code" className="text-xs font-medium">Kode Area</Label>
              <Input id="code" placeholder="Contoh: AR-01" className="h-11 text-sm uppercase sm:h-9 sm:text-xs" {...register("code")} />
              {errors.code && <p className="text-xs text-status-danger-fg">{errors.code.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-medium">Nama Area</Label>
              <Input id="name" placeholder="Area Kolam Renang" className="h-11 text-sm sm:h-9 sm:text-xs" {...register("name")} />
              {errors.name && <p className="text-xs text-status-danger-fg">{errors.name.message}</p>}
            </div>
          </div>

          {!isEditing && (
            <>
              <Controller
                name="initialSiteManagerId"
                control={control}
                render={({ field }) => (
                  <AreaStaffSelectField
                    id="initialSiteManagerId"
                    label="Site Manager"
                    placeholder="Pilih Site Manager"
                    loadingLabel="Memuat Site Manager..."
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    items={siteManagers}
                    isLoading={siteManagersQuery.isLoading}
                    isError={siteManagersQuery.isError}
                    onRetry={() => siteManagersQuery.refetch()}
                    disabled={isSubmitting}
                    loadErrorMessage="Gagal memuat daftar Site Manager."
                    emptyMessage="Belum ada Site Manager aktif yang tersedia."
                    infoText="Site Manager dapat mengelola beberapa area sekaligus."
                    errorMessage={errors.initialSiteManagerId?.message}
                  />
                )}
              />

              <Controller
                name="initialSupervisorId"
                control={control}
                render={({ field }) => (
                  <AreaStaffSelectField
                    id="initialSupervisorId"
                    label="Supervisor Aktif"
                    placeholder="Pilih supervisor aktif"
                    loadingLabel="Memuat supervisor..."
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    items={supervisors}
                    isLoading={supervisorsQuery.isLoading}
                    isError={supervisorsQuery.isError}
                    onRetry={() => supervisorsQuery.refetch()}
                    disabled={isSubmitting}
                    loadErrorMessage="Gagal memuat daftar supervisor."
                    emptyMessage="Semua supervisor aktif sudah ditugaskan ke area lain."
                    infoText="Setiap supervisor hanya dapat memegang satu area aktif pada satu waktu."
                    errorMessage={errors.initialSupervisorId?.message}
                  />
                )}
              />

              <div className="space-y-1.5">
                <Label htmlFor="startDate" className="text-xs font-medium">Tanggal Mulai Penugasan</Label>
                <Input id="startDate" type="date" className="h-11 text-sm tabular-nums sm:h-9 sm:text-xs" {...register("startDate")} />
                {errors.startDate && <p className="text-xs text-status-danger-fg">{errors.startDate.message}</p>}
              </div>
            </>
          )}

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} className="h-11 sm:h-9">
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting || isStaffUnavailable} className="h-11 sm:h-9">
              {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Tambah Area"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
