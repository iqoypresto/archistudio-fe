"use client";

import { Info } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";

export interface AreaStaffOption {
  id: string;
  name: string;
}

interface AreaStaffSelectFieldProps {
  id: string;
  label: string;
  placeholder: string;
  loadingLabel: string;
  value: string;
  onChange: (value: string) => void;
  items: AreaStaffOption[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  disabled?: boolean;
  loadErrorMessage: string;
  emptyMessage: string;
  infoText?: string;
  errorMessage?: string;
}

export function FieldInfoPopover({
  label,
  text,
}: {
  label: string;
  text: string;
}) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            aria-label={`Informasi ${label}`}
            className="inline-flex size-5 items-center justify-center rounded-full text-text-muted transition-colors outline-none hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <Info className="size-3.5" aria-hidden="true" />
          </button>
        }
      />
      <PopoverContent>{text}</PopoverContent>
    </Popover>
  );
}

export function AreaStaffSelectField({
  id,
  label,
  placeholder,
  loadingLabel,
  value,
  onChange,
  items,
  isLoading,
  isError,
  onRetry,
  disabled = false,
  loadErrorMessage,
  emptyMessage,
  infoText,
  errorMessage,
}: AreaStaffSelectFieldProps) {
  const selected = items.find((item) => item.id === value);
  const placeholderText = isLoading ? loadingLabel : placeholder;
  const displayLabel = selected ? selected.name : placeholderText;

  const labelId = `${id}-label`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1">
        <span
          id={labelId}
          className="text-xs font-medium leading-none text-text-primary select-none"
        >
          {label}
        </span>
        {infoText && <FieldInfoPopover label={label} text={infoText} />}
      </div>
      <Select
        value={value}
        disabled={disabled || isLoading || isError}
        onValueChange={(val: string | null) => onChange(val ?? "")}
      >
        <SelectTrigger
          id={id}
          aria-labelledby={labelId}
          className="h-11 w-full bg-surface text-sm sm:h-9 sm:text-xs"
        >
          <SelectValue placeholder={placeholderText}>{displayLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {items.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              {item.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isError && (
        <div className="flex items-center justify-between gap-2 text-xs text-status-danger-fg">
          <span>{loadErrorMessage}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="h-8 shrink-0 text-xs"
          >
            Coba Lagi
          </Button>
        </div>
      )}
      {!isLoading && !isError && items.length === 0 && (
        <p className="text-xs text-status-warning-fg">{emptyMessage}</p>
      )}
      {errorMessage && (
        <p className="text-xs text-status-danger-fg">{errorMessage}</p>
      )}
    </div>
  );
}
