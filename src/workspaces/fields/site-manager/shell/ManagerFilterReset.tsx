"use client";
import { RotateCcw } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

export function ManagerFilterReset({ disabled, onClick, label = "Reset Filter" }: {
  disabled: boolean;
  onClick: () => void;
  label?: string;
}) {
  return <Button type="button" variant="outline" className="manager-filter-reset"
    disabled={disabled} onClick={onClick} aria-label={label} title={label}>
    <RotateCcw aria-hidden />{label}
  </Button>;
}
