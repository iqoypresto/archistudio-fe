"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { PasswordInput } from "@/shared/components/ui/PasswordInput";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { getRoleLabel } from "@/core/auth/role";
import { memberFormSchema, type MemberFormValues } from "@/workspaces/office/features/members/schemas/user.validation";
import type { CreateUserPayload, UpdateUserPayload, UserListItem } from "@/workspaces/office/features/members/types/user.types";

interface MemberFormModalProps {
  isOpen: boolean;
  actorId?: string;
  canManageMembers: boolean;
  canManagePrivilegedMembers: boolean;
  onClose: () => void;
  userToEdit: UserListItem | null;
  onSubmitCreate: (data: CreateUserPayload) => void;
  onSubmitUpdate: (id: string, data: UpdateUserPayload) => void;
  isSubmitting: boolean;
}

const EMPTY_VALUES: MemberFormValues = {
  name: "", username: "", phone: "", role: "SUPERVISOR", jobTitle: "Supervisor", password: "",
};

function buildDefaults(user: UserListItem | null): MemberFormValues {
  if (!user) return EMPTY_VALUES;
  const role = user.role === "ADMIN" || user.role === "SITE_MANAGER" ? user.role : "SUPERVISOR";
  return { name: user.name, username: user.username, phone: user.phone, role, jobTitle: user.jobTitle, password: "" };
}

export function MemberFormModal({
  isOpen, actorId, canManageMembers, canManagePrivilegedMembers, onClose, userToEdit, onSubmitCreate, onSubmitUpdate, isSubmitting,
}: MemberFormModalProps) {
  const isEditing = Boolean(userToEdit);
  const isTargetOwner = userToEdit?.role === "OWNER";
  const isEditingSelf = Boolean(userToEdit && userToEdit.id === actorId);
  const isRoleLocked = !canManageMembers || !canManagePrivilegedMembers || isTargetOwner || isEditingSelf;
  const { register, handleSubmit, reset, control, setError, clearErrors, formState: { errors } } =
    useForm<MemberFormValues>({ resolver: zodResolver(memberFormSchema), defaultValues: EMPTY_VALUES });

  useEffect(() => {
    reset(buildDefaults(userToEdit));
  }, [userToEdit, reset, isOpen]);

  const onFormSubmit = (data: MemberFormValues) => {
    if (isEditing && userToEdit) {
      onSubmitUpdate(userToEdit.id, {
        name: data.name,
        username: data.username,
        phone: data.phone,
        ...(isTargetOwner || isEditingSelf ? {} : { role: data.role }),
        jobTitle: data.jobTitle,
      });
      return;
    }
    if (!data.password || data.password.length < 6) {
      setError("password", { message: "Kata sandi minimal 6 karakter." });
      return;
    }
    onSubmitCreate({
      name: data.name, username: data.username, phone: data.phone,
      role: data.role, jobTitle: data.jobTitle, password: data.password,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Ubah Data Anggota" : "Tambah Anggota Baru"}</DialogTitle>
          <DialogDescription className="text-xs">
            {isEditing
              ? "Perbarui identitas, peran, atau jabatan paraf anggota tim."
              : "Buat akun internal baru dengan kata sandi manual tanpa pengiriman email."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold tracking-wider text-text-muted uppercase">
              Identitas &amp; Akses Login
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-medium">Nama Lengkap</Label>
              <Input id="name" placeholder="Contoh: Budi Santoso" className="h-9 text-xs" {...register("name")} />
              {errors.name && <p className="text-xs text-status-danger-fg">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="username" className="text-xs font-medium">Username</Label>
                <Input id="username" placeholder="budis" className="h-9 text-xs" {...register("username")} />
                {errors.username && <p className="text-xs text-status-danger-fg">{errors.username.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-xs font-medium">Nomor HP</Label>
                <Input id="phone" placeholder="08123456789" className="h-9 text-xs tabular-nums" {...register("phone")} />
                {errors.phone && <p className="text-xs text-status-danger-fg">{errors.phone.message}</p>}
              </div>
            </div>

            {!isEditing && (
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-medium">Kata Sandi Awal</Label>
                <PasswordInput
                  id="password"
                  placeholder="Minimal 6 karakter"
                  className="h-9 text-xs"
                  {...register("password", { onChange: () => clearErrors("password") })}
                />
                {errors.password && <p className="text-xs text-status-danger-fg">{errors.password.message}</p>}
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-border pt-3.5">
            <p className="text-[11px] font-semibold tracking-wider text-text-muted uppercase">
              Peran &amp; Paraf Laporan
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="role" className="text-xs font-medium">Peran</Label>
                <Controller
                  name="role"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={isTargetOwner ? "OWNER" : field.value}
                      disabled={isRoleLocked}
                      onValueChange={(val: string | null) =>
                        field.onChange(val === "ADMIN" || val === "SITE_MANAGER" ? val : "SUPERVISOR")
                      }
                    >
                      <SelectTrigger id="role" className="h-11 w-full bg-surface text-sm sm:h-9 sm:text-xs">
                        <SelectValue placeholder="Pilih Peran">
                          {isTargetOwner ? getRoleLabel("OWNER") : getRoleLabel(field.value)}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        {isTargetOwner && <SelectItem value="OWNER">Owner</SelectItem>}
                        {canManagePrivilegedMembers && <SelectItem value="ADMIN">Admin</SelectItem>}
                        {canManagePrivilegedMembers && <SelectItem value="SITE_MANAGER">Site Manager</SelectItem>}
                        <SelectItem value="SUPERVISOR">Supervisor</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {isTargetOwner ? (
                  <p className="text-[11px] text-text-muted">Peran akun Owner terkunci dan tidak dapat diturunkan.</p>
                ) : isEditingSelf ? (
                  <p className="text-[11px] text-text-muted">Anda tidak dapat mengubah peran akun Anda sendiri.</p>
                ) : !canManagePrivilegedMembers ? (
                  <p className="text-[11px] text-text-muted">Admin hanya dapat mengelola Supervisor.</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="jobTitle" className="text-xs font-medium">Jabatan Paraf</Label>
                <Input id="jobTitle" placeholder="Supervisor Lapangan" className="h-9 text-xs" {...register("jobTitle")} />
                <p className="text-[11px] text-text-muted">Tampil pada blok paraf laporan &amp; PDF.</p>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} className="h-9">
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting} className="h-9">
              {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Buat Akun"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
