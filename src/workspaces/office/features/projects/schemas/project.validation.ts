import type { UserRole } from "@/core/types/auth.types";
import type {
  ActiveProjectStatus,
  CreateProjectPayload,
  ProjectStatus,
  UpdateProjectPayload,
} from "@/workspaces/office/features/projects/types/project.types";
import { z } from "zod";

const projectCodeRegex = /^[a-zA-Z0-9_-]+$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const TIMEZONE_OPTIONS = [
  { value: "Asia/Jakarta", label: "WIB — Asia/Jakarta (Jakarta, Sumatera, Jawa, Kalbar, Kalteng)" },
  { value: "Asia/Makassar", label: "WITA — Asia/Makassar (Bali, NTB, NTT, Sulsel, Kalsel, Kaltim)" },
  { value: "Asia/Jayapura", label: "WIT — Asia/Jayapura (Maluku, Papua)" },
] as const;

export const DAY_OF_WEEK_OPTIONS = [
  { value: 0, label: "Minggu" },
  { value: 1, label: "Senin" },
  { value: 2, label: "Selasa" },
  { value: 3, label: "Rabu" },
  { value: 4, label: "Kamis" },
  { value: 5, label: "Jumat" },
  { value: 6, label: "Sabtu" },
] as const;

export const PROJECT_STATUS_OPTIONS: readonly { value: ProjectStatus; label: string }[] = [
  { value: "PERSIAPAN", label: "Persiapan" },
  { value: "BERJALAN", label: "Berjalan" },
  { value: "SELESAI", label: "Selesai" },
] as const;

export const projectFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(2, "Kode project minimal 2 karakter.")
      .max(20, "Kode project maksimal 20 karakter.")
      .regex(projectCodeRegex, "Kode hanya boleh huruf, angka, strip, atau underscore.")
      .transform((val) => val.toUpperCase()),
    name: z.string().trim().min(1, "Nama project wajib diisi.").max(100),
    location: z.string().trim().min(1, "Lokasi project wajib diisi.").max(200),
    clientName: z.string().trim().min(1, "Nama client wajib diisi.").max(100),
    startDate: z.string().regex(dateRegex, "Pilih tanggal mulai (YYYY-MM-DD)."),
    operationalStartDate: z
      .string()
      .optional()
      .refine((val) => !val || dateRegex.test(val), "Format tanggal mulai berjalan harus YYYY-MM-DD."),
    endDate: z
      .string()
      .optional()
      .refine((val) => !val || dateRegex.test(val), "Format tanggal selesai harus YYYY-MM-DD."),
    status: z.enum(["PERSIAPAN", "BERJALAN", "SELESAI"]),
    timezone: z.string().min(1, "Pilih zona waktu project."),
    routineHolidays: z.array(z.number().int().min(0).max(6)),
  })
  .refine(
    (data) => !data.endDate || data.endDate.trim() === "" || data.endDate >= data.startDate,
    {
      message: "Tanggal selesai project tidak boleh lebih awal dari tanggal mulai.",
      path: ["endDate"],
    },
  );

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

export function isProjectCompleted(project?: { status?: ProjectStatus } | null): boolean {
  return project?.status === "SELESAI";
}

export function canSelectCompletedStatus(role?: UserRole | null): boolean {
  return role === "OWNER";
}

export function canEditProjectByRole(
  role?: UserRole | null,
  project?: { status?: ProjectStatus } | null,
): boolean {
  if (!project) return false;
  if (role === "OWNER") return true;
  if (role === "ADMIN") return !isProjectCompleted(project);
  return false;
}

export function buildCreateProjectPayload(
  data: ProjectFormValues,
): CreateProjectPayload {
  const status: ActiveProjectStatus = data.status === "BERJALAN" ? "BERJALAN" : "PERSIAPAN";
  const { operationalStartDate: _ignored, ...fields } = data;
  return {
    ...fields,
    status,
    endDate: data.endDate?.trim() ? data.endDate : null,
  };
}

export function buildUpdateProjectPayload(
  projectToEdit: { status: ProjectStatus },
  data: ProjectFormValues,
): UpdateProjectPayload {
  if (projectToEdit.status === "SELESAI" && data.status !== "SELESAI") {
    return { status: data.status };
  }
  const { operationalStartDate, ...fields } = data;
  const isActivating = projectToEdit.status === "PERSIAPAN" && data.status === "BERJALAN";
  return {
    ...fields,
    ...(isActivating && operationalStartDate?.trim() ? { operationalStartDate: operationalStartDate.trim() } : {}),
    endDate: data.endDate?.trim() ? data.endDate : null,
  };
}
