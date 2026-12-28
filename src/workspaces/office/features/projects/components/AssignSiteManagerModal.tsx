"use client";

import { useEffect, useMemo } from "react";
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
import { formatIdDate, getTodayInJakarta } from "@/shared/lib/formatters";
import { useUsersQuery } from "@/workspaces/office/features/members/hooks/user.hooks";
import type { AreaListItem, AssignSiteManagerPayload } from "@/workspaces/office/features/projects/types/area.types";
import { FieldInfoPopover } from "./AreaStaffSelectField";

interface AssignSiteManagerFormValues {
  siteManagerId: string;
  effectiveStartDate: string;
}

interface AssignSiteManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  area: AreaListItem | null;
  onSubmit: (areaId: string, payload: AssignSiteManagerPayload) => void;
  isSubmitting: boolean;
}

export function AssignSiteManagerModal({
  isOpen, onClose, area, onSubmit, isSubmitting,
}: AssignSiteManagerModalProps) {
  const users = useUsersQuery(
    { role: "SITE_MANAGER", isActive: true, pageSize: 100 },
    { enabled: isOpen },
  );
  const current = area?.activeSiteManagerAssignment ?? null;
  const candidates = useMemo(
    () => (users.data?.data ?? []).filter((user) => user.id !== current?.siteManagerId),
    [users.data?.data, current?.siteManagerId],
  );

  const { control, register, handleSubmit, reset, formState: { errors } } =
    useForm<AssignSiteManagerFormValues>({
      defaultValues: {
        siteManagerId: "",
        effectiveStartDate: getTodayInJakarta(),
      },
    });

  useEffect(() => {
    if (!isOpen) return;
    reset({ siteManagerId: "", effectiveStartDate: getTodayInJakarta() });
  }, [area, isOpen, reset]);

  if (!area) return null;

  const isEmptyCandidates = !users.isLoading && !users.isError && candidates.length === 0;
  const placeholderText = users.isLoading ? "Memuat Site Manager..." : "Pilih Site Manager";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {current ? "Ganti Site Manager Area" : "Tugaskan Site Manager"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Penugasan Site Manager dibuat per area.
          </DialogDescription>
        </DialogHeader>

        {current && (
          <div className="rounded-lg border border-border bg-surface-input/40 p-3 text-sm">
            <p className="font-medium text-text-primary">{current.siteManager.name}</p>
            <p className="mt-0.5 text-xs text-text-muted">
              Mulai bertugas {formatIdDate(current.startDate)}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit((value) => onSubmit(area.id, value))} className="space-y-3.5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1">
              <span id="siteManagerId-label" className="text-xs font-medium leading-none text-text-primary select-none">
                Site Manager
              </span>
              <FieldInfoPopover
                label="Site Manager"
                text="Site Manager dapat mengelola beberapa area sekaligus."
              />
            </div>
            {users.isError ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface-input/40 px-3 py-2.5 text-xs">
                <span className="text-status-danger-fg">Gagal memuat daftar Site Manager.</span>
                <Button type="button" variant="outline" size="sm" onClick={() => users.refetch()} className="h-8 shrink-0 text-xs">
                  Coba Lagi
                </Button>
              </div>
            ) : isEmptyCandidates ? (
              <p className="rounded-lg border border-border bg-surface-input/40 px-3 py-2.5 text-xs text-text-muted">
                Tidak ada kandidat Site Manager aktif lain yang tersedia untuk ditugaskan.
              </p>
            ) : (
              <Controller
                name="siteManagerId"
                control={control}
                rules={{ required: "Pilih Site Manager." }}
                render={({ field }) => {
                  const selected = candidates.find((user) => user.id === field.value);
                  const selectedLabel = selected ? selected.name : undefined;
                  return (
                    <Select
                      value={field.value}
                      disabled={users.isLoading || isSubmitting}
                      onValueChange={(value) => field.onChange(value ?? "")}
                    >
                      <SelectTrigger id="siteManagerId" aria-labelledby="siteManagerId-label" className="h-11 w-full bg-surface text-sm sm:h-9 sm:text-xs">
                        <SelectValue placeholder={placeholderText}>
                          {selectedLabel ?? placeholderText}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        {candidates.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                }}
              />
            )}
            {errors.siteManagerId && (
              <p className="text-xs text-status-danger-fg">{errors.siteManagerId.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="effectiveStartDate" className="text-xs font-medium">
              Tanggal Mulai
            </Label>
            <Input
              id="effectiveStartDate"
              type="date"
              className="h-11 tabular-nums sm:h-9 sm:text-xs"
              {...register("effectiveStartDate", { required: "Tanggal mulai wajib diisi." })}
            />
            {errors.effectiveStartDate && (
              <p className="text-xs text-status-danger-fg">
                {errors.effectiveStartDate.message}
              </p>
            )}
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} className="h-11 sm:h-9">
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || users.isLoading || users.isError || isEmptyCandidates}
              className="h-11 sm:h-9"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Penugasan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
