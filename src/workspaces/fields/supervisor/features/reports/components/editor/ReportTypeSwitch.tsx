import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
import type { ReportType } from "../../types/report.types";
export function ReportTypeSwitch({ value, disabled, onChange }: {
  value: ReportType; disabled: boolean; onChange: (value: ReportType) => void;
}) {
  return <RadioGroup aria-label="Jenis laporan" name="reportType" value={value} disabled={disabled}
    onValueChange={next => { if (next === "WORK" || next === "NO_WORK") onChange(next); }} className="grid grid-cols-2 gap-2.5">
    <RadioGroupItem value="WORK" className="flex min-h-14 items-center justify-center font-semibold">Ada Pekerjaan</RadioGroupItem>
    <RadioGroupItem value="NO_WORK" className="flex min-h-14 items-center justify-center font-semibold">Tidak Ada Pekerjaan</RadioGroupItem>
  </RadioGroup>;
}
