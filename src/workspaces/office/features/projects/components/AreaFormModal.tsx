"use client";

import { useEffect, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/shared/components/ui/select";
import { getTodayInJakarta } from "@/shared/lib/formatters";
import { useUsersQuery } from "@/workspaces/office/features/members/hooks/user.hooks";
import { areaFormSchema, type AreaFormValues } from "@/workspaces/office/features/projects/schemas/area.validation";
import type { AreaListItem, CreateAreaPayload, UpdateAreaPayload } from "@/workspaces/office/features/projects/types/area.types";

interface AreaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  areaToEdit: AreaListItem | null;
  onSubmitCreate: (data: CreateAreaPayload) => void;
  onSubmitUpdate: (areaId: string, data: UpdateAreaPayload) => void;
  isSubmitting: boolean;
}

export function AreaFormModal({
  isOpen, onClose, areaToEdit, onSubmitCreate, onSubmitUpdate, isSubmitting,
}: AreaFormModalProps) {
  const isEditing = Boolean(areaToEdit);
  const { data: usersData, isLoading } = useUsersQuery(
    { isActive: true, role: "SUPERVISOR", pageSize: 100 },
    { enabled: isOpen && !isEditing },
  );
  const supervisors = useMemo(() => usersData?.data ?? [], [usersData?.data]);

  const {
    register, handleSubmit, reset, control, setError, getValues, setValue, formState: { errors },
  } = useForm<AreaFormValues>({
    resolver: zodResolver(areaFormSchema),
    defaultValues: {
      code: "",
      name: "",
      initialSupervisorId: "",
      startDate: getTodayInJakarta(),
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    if (areaToEdit) {
      reset({ code: areaToEdit.code, name: areaToEdit.name, initialSupervisorId: "", startDate: "" });
    } else {
      reset({
        code: "",
        name: "",
        initialSupervisorId: "",
        startDate: getTodayInJakarta(),
      });
    }
  }, [areaToEdit, reset, isOpen]);

  useEffect(() => {
    if (isOpen && !isEditing && !getValues("initialSupervisorId") && supervisors[0]?.id) {
      setValue("initialSupervisorId", supervisors[0].id);
    }
  }, [isOpen, isEditing, supervisors, getValues, setValue]);

  const onFormSubmit = (data: AreaFormValues) => {
    if (isEditing && areaToEdit) {
      onSubmitUpdate(areaToEdit.id, { code: data.code, name: data.name });
      return;
    }
    if (!data.initialSupervisorId) {
      setError("initialSupervisorId", { message: "Pilih supervisor awal untuk area ini." });
      return;
    }
    if (!data.startDate) {
      setError("startDate", { message: "Pilih tanggal mulai penugasan." });
      return;
    }
    onSubmitCreate({
      code: data.code,
      name: data.name,
      initialSupervisorId: data.initialSupervisorId,
      startDate: data.startDate,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Ubah Data Area" : "Tambah Area Baru"}</DialogTitle>
          <DialogDescription className="text-xs">
            {isEditing
              ? "Perbarui kode atau nama area pada proyek ini."
              : "Tambahkan area proyek beserta penugasan supervisor aktif awal."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="code" className="text-xs font-medium">Kode Area</Label>
              <Input id="code" placeholder="AR-01" className="h-11 text-sm uppercase sm:h-9 sm:text-xs" {...register("code")} />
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
              <div className="space-y-1.5">
                <Label htmlFor="initialSupervisorId" className="text-xs font-medium">Supervisor Aktif</Label>
                <Controller
                  name="initialSupervisorId"
                  control={control}
                  render={({ field }) => {
                    const selected = supervisors.find((s) => s.id === field.value);
                    const placeholderText = isLoading ? "Memuat supervisor..." : "Pilih supervisor aktif";
                    const label = selected
                      ? `${selected.name} (@${selected.username}) · ${selected.jobTitle}`
                      : placeholderText;
                    return (
                      <Select
                        value={field.value ?? ""}
                        disabled={isLoading}
                        onValueChange={(val: string | null) => field.onChange(val ?? "")}
                      >
                        <SelectTrigger id="initialSupervisorId" className="h-11 w-full bg-surface text-sm sm:h-9 sm:text-xs">
                          <SelectValue placeholder={placeholderText}>
                            {label}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent alignItemWithTrigger={false}>
                          {supervisors.map((s) => (
                            <SelectItem key={s.id} value={s.id}>
                              {s.name} (@{s.username}) · {s.jobTitle}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    );
                  }}
                />
                <p className="text-[11px] text-text-muted">
                  Setiap supervisor hanya dapat memegang satu area aktif pada satu waktu.
                </p>
                {errors.initialSupervisorId && (
                  <p className="text-xs text-status-danger-fg">{errors.initialSupervisorId.message}</p>
                )}
              </div>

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
            <Button type="submit" disabled={isSubmitting} className="h-11 sm:h-9">
              {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Tambah Area"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
