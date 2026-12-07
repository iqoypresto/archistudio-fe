"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { useUsersQuery } from "@/workspaces/office/features/members/hooks/user.hooks";
import type { AreaListItem, AssignSiteManagerPayload } from "@/workspaces/office/features/projects/types/area.types";

interface Values { siteManagerId: string; effectiveStartDate: string }
export function AssignSiteManagerModal({ isOpen, onClose, area, onSubmit, isSubmitting }: { isOpen: boolean; onClose: () => void; area: AreaListItem | null; onSubmit: (areaId: string, payload: AssignSiteManagerPayload) => void; isSubmitting: boolean }) {
  const users = useUsersQuery({ role: "SITE_MANAGER", isActive: true, pageSize: 100 }, { enabled: isOpen });
  const { control, register, handleSubmit, reset, formState: { errors } } = useForm<Values>({ defaultValues: { siteManagerId: "", effectiveStartDate: new Date().toISOString().slice(0, 10) } });
  useEffect(() => { reset({ siteManagerId: "", effectiveStartDate: new Date().toISOString().slice(0, 10) }); }, [area, isOpen, reset]);
  if (!area) return null;
  const current = area.activeSiteManagerAssignment;
  return <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}><DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>{current ? "Ganti Site Manager Area" : "Tugaskan Site Manager"}</DialogTitle><DialogDescription>Penugasan Site Manager dibuat per area. Site Manager dapat mengelola beberapa area.</DialogDescription></DialogHeader>
    {current && <div className="rounded-lg border p-3 text-sm"><p className="font-medium">{current.siteManager.name}</p><p className="text-xs text-muted-foreground">Mulai bertugas {current.startDate.slice(0, 10)}</p></div>}
    <form onSubmit={handleSubmit((value) => onSubmit(area.id, value))} className="space-y-3"><div><Label htmlFor="siteManagerId">Site Manager</Label><Controller name="siteManagerId" control={control} rules={{ required: "Pilih Site Manager." }} render={({ field }) => <Select value={field.value} onValueChange={(value) => field.onChange(value ?? "")}><SelectTrigger id="siteManagerId" className="mt-1 min-h-10"><SelectValue placeholder="Pilih Site Manager" /></SelectTrigger><SelectContent>{(users.data?.data ?? []).filter((user) => user.id !== current?.siteManagerId).map((user) => <SelectItem key={user.id} value={user.id}>{user.name} (@{user.username})</SelectItem>)}</SelectContent></Select>} />{errors.siteManagerId && <p className="mt-1 text-xs text-destructive">{errors.siteManagerId.message}</p>}</div>
      <div><Label htmlFor="effectiveStartDate">Tanggal mulai</Label><Input id="effectiveStartDate" type="date" className="mt-1" {...register("effectiveStartDate", { required: "Tanggal mulai wajib diisi." })} /></div>
      <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Batal</Button><Button type="submit" disabled={isSubmitting || users.isLoading}>{isSubmitting ? "Menyimpan…" : "Simpan Penugasan"}</Button></DialogFooter>
    </form></DialogContent></Dialog>;
}
