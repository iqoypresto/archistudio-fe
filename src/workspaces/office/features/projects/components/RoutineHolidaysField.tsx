"use client";

import { Label } from "@/shared/components/ui/label";
import { DAY_OF_WEEK_OPTIONS } from "@/workspaces/office/features/projects/schemas/project.validation";
import { cn } from "@/shared/lib/cn";

interface RoutineHolidaysFieldProps {
  value: number[];
  onChange: (value: number[]) => void;
}

export function RoutineHolidaysField({ value, onChange }: RoutineHolidaysFieldProps) {
  const toggleDay = (day: number) => {
    const next = value.includes(day) ? value.filter((v) => v !== day) : [...value, day];
    onChange(next);
  };

  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium">Hari Libur Rutin Mingguan</Label>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7 sm:gap-1.5">
        {DAY_OF_WEEK_OPTIONS.map((day) => {
          const isSelected = value?.includes(day.value);
          return (
            <button
              key={day.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggleDay(day.value)}
              className={cn(
                "h-11 rounded-lg border text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9",
                isSelected
                  ? "border-white/25 bg-primary text-text-primary"
                  : "border-border bg-surface-input text-text-secondary hover:text-text-primary",
              )}
            >
              {day.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
