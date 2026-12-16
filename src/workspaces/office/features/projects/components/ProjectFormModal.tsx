"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { getTodayInJakarta } from "@/shared/lib/formatters";
import { projectFormSchema, type ProjectFormValues } from "@/workspaces/office/features/projects/schemas/project.validation";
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
  return {
    code: "", name: "", location: "", clientName: "",
    startDate: getTodayInJakarta(), endDate: "",
    status: "PERSIAPAN", timezone: "Asia/Jakarta", routineHolidays: [0],
  };
}

export function ProjectFormModal({
  isOpen, onClose, projectToEdit, onSubmitCreate, onSubmitUpdate, isSubmitting,
}: ProjectFormModalProps) {
  const isEditing = Boolean(projectToEdit);
  const { register, handleSubmit, reset, control, formState: { errors } } =
    useForm<ProjectFormValues>({ resolver: zodResolver(projectFormSchema), defaultValues: createDefaultValues() });

  useEffect(() => {
    if (projectToEdit) {
      reset({
        code: projectToEdit.code, name: projectToEdit.name, location: projectToEdit.location,
        clientName: projectToEdit.clientName, startDate: projectToEdit.startDate?.slice(0, 10) ?? "",
        endDate: projectToEdit.endDate?.slice(0, 10) ?? "",
        status: projectToEdit.status === "BERJALAN" ? "BERJALAN" : "PERSIAPAN",
        timezone: projectToEdit.timezone, routineHolidays: projectToEdit.routineHolidays ?? [0],
      });
    } else {
      reset(createDefaultValues());
    }
  }, [projectToEdit, reset, isOpen]);

  const onFormSubmit = (data: ProjectFormValues) => {
    const payload = {
      ...data,
      endDate: data.endDate?.trim() ? data.endDate : null,
    };
    if (isEditing && projectToEdit) onSubmitUpdate(projectToEdit.id, payload);
    else onSubmitCreate(payload);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Ubah Data Project" : "Tambah Project Baru"}</DialogTitle>
          <DialogDescription className="text-xs">
            Atur identitas proyek, penanggung jawab, jadwal pelaksanaan, zona waktu, dan hari libur rutin.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold tracking-wider text-text-muted uppercase">Identitas Proyek</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="code" className="text-xs font-medium">Kode Project</Label>
                <Input id="code" placeholder="PRJ-01" className="h-9 text-xs uppercase" {...register("code")} />
                {errors.code && <p className="text-xs text-status-danger-fg">{errors.code.message}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="name" className="text-xs font-medium">Nama Project</Label>
                <Input id="name" placeholder="Villa Ubud Bali" className="h-9 text-xs" {...register("name")} />
                {errors.name && <p className="text-xs text-status-danger-fg">{errors.name.message}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="clientName" className="text-xs font-medium">Nama Klien</Label>
                <Input id="clientName" placeholder="PT Graha Indah" className="h-9 text-xs" {...register("clientName")} />
                {errors.clientName && <p className="text-xs text-status-danger-fg">{errors.clientName.message}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="location" className="text-xs font-medium">Lokasi Proyek</Label>
                <Input id="location" placeholder="Ubud, Gianyar, Bali" className="h-9 text-xs" {...register("location")} />
                {errors.location && <p className="text-xs text-status-danger-fg">{errors.location.message}</p>}
              </div>
            </div>

          </div>

          <ProjectScheduleSection register={register} control={control} errors={errors} />

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} className="h-9">
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting} className="h-9">
              {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Buat Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
