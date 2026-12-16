"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import type { ProjectFilterParams } from "@/workspaces/office/features/projects/types/project.types";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";

type ProjectSortPreset = "createdAt_desc" | "name_asc" | "code_asc" | "startDate_desc";

const SORT_LABELS: Record<ProjectSortPreset, string> = {
  createdAt_desc: "Terbaru ditambahkan",
  name_asc: "Nama A–Z",
  code_asc: "Kode A–Z",
  startDate_desc: "Tanggal mulai terbaru",
};

interface ProjectFiltersProps {
  filters: ProjectFilterParams;
  onFilterChange: (updates: Partial<ProjectFilterParams>) => void;
  onReset: () => void;
}

export function ProjectFilters({ filters, onFilterChange, onReset }: ProjectFiltersProps) {
  const [searchInput, setSearchInput] = useState(filters.search ?? "");
  const debouncedSearch = useDebouncedValue(searchInput);
  const lastSyncedSearchRef = useRef((filters.search ?? "").trim());

  useEffect(() => {
    const normalizedInput = searchInput.trim();
    const normalizedDebounced = debouncedSearch.trim();
    if (normalizedInput !== normalizedDebounced) return;
    if (normalizedDebounced === lastSyncedSearchRef.current) return;
    lastSyncedSearchRef.current = normalizedDebounced;
    onFilterChange({ search: normalizedDebounced || undefined, page: 1 });
  }, [searchInput, debouncedSearch, onFilterChange]);

  const handleReset = () => {
    lastSyncedSearchRef.current = "";
    setSearchInput("");
    onReset();
  };

  const hasActiveFilters = Boolean(searchInput.trim() || filters.search || filters.status);
  const sortPreset: ProjectSortPreset =
    filters.sortBy === "name"
      ? "name_asc"
      : filters.sortBy === "code"
        ? "code_asc"
        : filters.sortBy === "startDate"
          ? "startDate_desc"
          : "createdAt_desc";

  const handleSortChange = (val: string | null) => {
    if (val === "name_asc") {
      onFilterChange({ sortBy: "name", sortOrder: "asc", page: 1 });
    } else if (val === "code_asc") {
      onFilterChange({ sortBy: "code", sortOrder: "asc", page: 1 });
    } else if (val === "startDate_desc") {
      onFilterChange({ sortBy: "startDate", sortOrder: "desc", page: 1 });
    } else {
      onFilterChange({ sortBy: "createdAt", sortOrder: "desc", page: 1 });
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
        <Input
          aria-label="Cari proyek"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Cari kode, nama proyek, klien, atau lokasi..."
          className="h-11 pl-8 sm:h-9 sm:text-xs"
        />
      </div>

      <div className="flex w-full items-center gap-2 sm:w-auto">
        <div className="min-w-0 flex-1 sm:w-48 sm:flex-none">
          <Select value={sortPreset} onValueChange={handleSortChange}>
            <SelectTrigger aria-label="Urutkan proyek" className="h-11 bg-surface text-sm sm:h-9 sm:text-xs">
              <SelectValue>{SORT_LABELS[sortPreset]}</SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectItem value="createdAt_desc">Terbaru ditambahkan</SelectItem>
              <SelectItem value="name_asc">Nama A–Z</SelectItem>
              <SelectItem value="code_asc">Kode A–Z</SelectItem>
              <SelectItem value="startDate_desc">Tanggal mulai terbaru</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            className="h-11 shrink-0 gap-1.5 px-3 text-xs text-text-secondary sm:h-9"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}
