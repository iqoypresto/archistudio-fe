import { Cloud, CloudRain, Sun } from "lucide-react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import type { ReportFormValues } from "@/workspaces/fields/supervisor/features/reports/schemas/report.schema";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
import type { WeatherType } from "@/workspaces/fields/supervisor/features/reports/types/report.types";

const WEATHER_OPTIONS: Array<{
  value: WeatherType;
  label: string;
  icon: typeof Sun;
}> = [
  { value: "CERAH", label: "Cerah", icon: Sun },
  { value: "BERAWAN", label: "Berawan", icon: Cloud },
  { value: "HUJAN", label: "Hujan", icon: CloudRain },
];

export function WorkReportFields({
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
  const selectedWeather = useWatch({ control, name: "weather" });
  const progressText = useWatch({ control, name: "progressText" }) ?? "";

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label id="weather-label" className="spv-text-body font-semibold">Cuaca Lapangan</Label>
        <RadioGroup aria-labelledby="weather-label" name="weather" value={selectedWeather} disabled={disabled}
          onValueChange={value => { if (value === "CERAH" || value === "BERAWAN" || value === "HUJAN") setValue("weather", value, { shouldValidate: true }); }} className="grid grid-cols-3 gap-3">
          {WEATHER_OPTIONS.map(option => <RadioGroupItem key={option.value} value={option.value} className="flex min-h-20 flex-col items-center justify-center gap-1 spv-text-label font-semibold">
            <option.icon className="size-5" /><span>{option.label}</span>
          </RadioGroupItem>)}
        </RadioGroup>
        {errors.weather && (
          <p className="spv-text-label font-medium text-status-danger-fg">
            {errors.weather.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="workerCount" className="spv-text-body font-semibold text-text-primary">
          Jumlah Pekerja Hadir
        </Label>
        <Input
          id="workerCount"
          type="number"
          inputMode="numeric"
          min={0}
          disabled={disabled}
          className="spv-touch tabular-nums spv-text-body tabular-nums"
          {...register("workerCount", { valueAsNumber: true })}
        />
        {errors.workerCount && (
          <p className="spv-text-label font-medium text-status-danger-fg">
            {errors.workerCount.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="progressText" className="spv-text-body font-semibold text-text-primary">
          Uraian pekerjaan hari ini
        </Label>
        <Textarea
          id="progressText"
          rows={3}
          maxLength={500}
          disabled={disabled}
          placeholder="Contoh: Pengecoran sloof zona barat selesai 80%"
          className="w-full spv-radius-control border-border bg-surface-input p-3 spv-text-body text-text-primary focus-visible:ring-ring"
          {...register("progressText")}
        />
        <p className="text-right spv-text-label tabular-nums text-text-secondary">{progressText.length}/500</p>
        {errors.progressText && (
          <p className="spv-text-label font-medium text-status-danger-fg">
            {errors.progressText.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="obstaclesText" className="spv-text-body font-semibold text-text-primary">
          Hambatan / Kendala
        </Label>
        <Textarea
          id="obstaclesText"
          rows={2}
          disabled={disabled}
          placeholder="Tulis kendala atau 'Tidak ada'"
          className="w-full spv-radius-control border-border bg-surface-input p-3 spv-text-body text-text-primary focus-visible:ring-ring"
          {...register("obstaclesText")}
        />
        {errors.obstaclesText && (
          <p className="spv-text-label font-medium text-status-danger-fg">
            {errors.obstaclesText.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="tomorrowPlanText" className="spv-text-body font-semibold text-text-primary">
          Rencana Pekerjaan Besok
        </Label>
        <Textarea
          id="tomorrowPlanText"
          rows={2}
          disabled={disabled}
          placeholder="Contoh: Lanjut pemasangan bekisting kolom lantai 1"
          className="w-full spv-radius-control border-border bg-surface-input p-3 spv-text-body text-text-primary focus-visible:ring-ring"
          {...register("tomorrowPlanText")}
        />
        {errors.tomorrowPlanText && (
          <p className="spv-text-label font-medium text-status-danger-fg">
            {errors.tomorrowPlanText.message}
          </p>
        )}
      </div>

    </div>
  );
}
