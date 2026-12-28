"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { getTodayInJakarta } from "@/shared/lib/formatters";
import { useAuthStore } from "@/core/auth/auth.store";
import {
  buildCreateProjectPayload,
  buildUpdateProjectPayload,
  canSelectCompletedStatus,
  projectFormSchema,
  type ProjectFormValues,
} from "@/workspaces/office/features/projects/schemas/project.validation";
import type { CreateProjectPayload, ProjectListItem, UpdateProjectPayload } from "@/workspaces/office/features/projects/types/project.types";
import { ProjectScheduleSection } from "./ProjectScheduleSection";

interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectToEdit: ProjectListItem | null;
  onSubmitCreate: (data: CreateProjectPayload) => void;
  onSubmitUpdate: (id: string, data: UpdateProjectPayload) => void;
  isSubmitting: boolean;
}

function createDefaultValues(): ProjectFormValues {
  const today = getTodayInJakarta();
  return {
    code: "", name: "", location: "", clientName: "",
    startDate: today, operationalStartDate: today, endDate: "",
    status: "PERSIAPAN", timezone: "Asia/Jakarta", routineHolidays: [0],
  };
}

export function ProjectFormModal({
  isOpen, onClose, projectToEdit, onSubmitCreate, onSubmitUpdate, isSubmitting,
}: ProjectFormModalProps) {
  const role = useAuthStore((state) => state.user?.role);
  const isEditing = Boolean(projectToEdit);
  const isCompletedEdit = projectToEdit?.status === "SELESAI";
  const allowCompletedStatus = isEditing && canSelectCompletedStatus(role);

  const { register, handleSubmit, reset, control, formState: { errors } } =
    useForm<ProjectFormValues>({ resolver: zodResolver(projectFormSchema), defaultValues: createDefaultValues() });
  const watchedStatus = useWatch({ control, name: "status" });

  useEffect(() => {
    if (projectToEdit) {
      reset({
        code: projectToEdit.code, name: projectToEdit.name, location: projectToEdit.location,
        clientName: projectToEdit.clientName, startDate: projectToEdit.startDate?.slice(0, 10) ?? "",
        operationalStartDate: projectToEdit.operationalStartDate?.slice(0, 10) ?? getTodayInJakarta(),
        endDate: projectToEdit.endDate?.slice(0, 10) ?? "",
        status: projectToEdit.status,
        timezone: projectToEdit.timezone, routineHolidays: projectToEdit.routineHolidays ?? [0],
      });
    } else {
      reset(createDefaultValues());
    }
  }, [projectToEdit, reset, isOpen]);

  const isLockedUnchanged = Boolean(isCompletedEdit && watchedStatus === "SELESAI");
  const isActivatingFromPreparing = Boolean(
    isEditing && projectToEdit?.status === "PERSIAPAN" && watchedStatus === "BERJALAN",
  );

  const onFormSubmit = (data: ProjectFormValues) => {
    if (isEditing && projectToEdit) {
      if (isCompletedEdit && data.status === "SELESAI") return;
      onSubmitUpdate(projectToEdit.id, buildUpdateProjectPayload(projectToEdit, data));
      return;
    }
    onSubmitCreate(buildCreateProjectPayload(data));
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Project" : "Tambah Project Baru"}</DialogTitle>
          <DialogDescription className="text-xs">
            Atur identitas proyek, status, jadwal pelaksanaan, zona waktu, dan hari libur rutin.
          </DialogDescription>
        </DialogHeader>

        {isCompletedEdit && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-lg border border-border bg-canvas/60 px-3 py-2.5 text-xs text-text-secondary"
          >
            <Info className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
            <span>
              Proyek berstatus Selesai bersifat baca saja. Ubah status ke Persiapan atau Berjalan lalu simpan untuk membuka kunci pengeditan.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-text-muted">Identitas Proyek</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="code" className="text-xs font-medium">Kode Project</Label>
                <Input id="code" disabled={isCompletedEdit} placeholder="PRJ-01" className="h-11 uppercase sm:h-9 sm:text-xs" {...register("code")} />
                {errors.code && <p className="text-xs text-status-danger-fg">{errors.code.message}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="name" className="text-xs font-medium">Nama Project</Label>
                <Input id="name" disabled={isCompletedEdit} placeholder="Villa Ubud Bali" className="h-11 sm:h-9 sm:text-xs" {...register("name")} />
                {errors.name && <p className="text-xs text-status-danger-fg">{errors.name.message}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="clientName" className="text-xs font-medium">Nama Klien</Label>
                <Input id="clientName" disabled={isCompletedEdit} placeholder="PT Graha Indah" className="h-11 sm:h-9 sm:text-xs" {...register("clientName")} />
                {errors.clientName && <p className="text-xs text-status-danger-fg">{errors.clientName.message}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="location" className="text-xs font-medium">Lokasi Proyek</Label>
                <Input id="location" disabled={isCompletedEdit} placeholder="Ubud, Gianyar, Bali" className="h-11 sm:h-9 sm:text-xs" {...register("location")} />
                {errors.location && <p className="text-xs text-status-danger-fg">{errors.location.message}</p>}
              </div>
            </div>
          </div>

          <ProjectScheduleSection
            register={register}
            control={control}
            errors={errors}
            allowCompletedStatus={allowCompletedStatus}
            isFieldsDisabled={isCompletedEdit}
            showOperationalStartDate={isActivatingFromPreparing}
          />

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} className="h-11 sm:h-9">
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting || isLockedUnchanged} className="h-11 sm:h-9">
              {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Buat Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
