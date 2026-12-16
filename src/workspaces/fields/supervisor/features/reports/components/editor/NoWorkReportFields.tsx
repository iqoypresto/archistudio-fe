import { useWatch, type UseFormReturn } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import {
  NO_WORK_REASONS,
  type ReportFormValues,
} from "@/workspaces/fields/supervisor/features/reports/schemas/report.schema";
import { cn } from "@/shared/lib/cn";

export function NoWorkReportFields({
  form,
  disabled,
}: {
  form: UseFormReturn<ReportFormValues>;
  disabled?: boolean;
}) {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = form;
  const currentReason = useWatch({ control, name: "noWorkReason" }) ?? "";

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="spv-text-body font-semibold text-text-primary">
          Alasan Tidak Ada Pekerjaan
        </Label>
        <div className="grid grid-cols-2 gap-3">
          {NO_WORK_REASONS.map((reason) => {
            const active =
              reason === "Lainnya"
                ? currentReason.length > 0 &&
                  !NO_WORK_REASONS.slice(0, 3).includes(
                    currentReason as (typeof NO_WORK_REASONS)[number]
                  )
                : currentReason === reason;
            return (
              <Button
                key={reason}
                type="button"
                disabled={disabled}
                variant="outline"
                aria-pressed={active}
                onClick={() =>
                  setValue("noWorkReason", reason === "Lainnya" ? "" : reason, {
                    shouldValidate: true,
                  })
                }
                className={cn(
                  "h-auto spv-touch spv-radius-control px-3 py-2 spv-text-body font-medium transition-colors",
                  active
                    ? "border-[var(--spv-project-border)] bg-primary-soft font-semibold text-primary shadow-2xs"
                    : "border-border bg-surface-input text-text-secondary hover:bg-surface-active/60"
                )}
              >
                {reason}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="noWorkReason" className="spv-text-body font-semibold text-text-primary">
          Keterangan Alasan
        </Label>
        <Textarea
          id="noWorkReason"
          rows={3}
          disabled={disabled}
          placeholder="Jelaskan kondisi lapangan (wajib disertai minimal 1 foto bukti)"
          className="w-full spv-radius-control border-border bg-surface-input p-3 spv-text-body text-text-primary focus-visible:ring-ring"
          {...register("noWorkReason")}
        />
        {errors.noWorkReason && (
          <p className="spv-text-label font-medium text-status-danger-fg">
            {errors.noWorkReason.message}
          </p>
        )}
      </div>

    </div>
  );
}
