"use client";

import { Phone, Plus, Search } from "lucide-react";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ServerPagination } from "@/components/ui/ServerPagination";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { cn } from "@/lib/utils";
import {
  formatRupiahBigInt,
  getAgentStatusLabel,
  getAgentStatusTone,
} from "@/lib/validation/agent-payment.validation";
import type { PaginationMeta } from "@/types/api";
import type { AgentContractStatus, AgentListItem } from "@/types/api/agent-payment.types";

export type AgentSortOption = "remaining:desc" | "createdAt:desc" | "name:asc";

const SORT_LABELS: Record<AgentSortOption, string> = {
  "remaining:desc": "Sisa Terbesar",
  "createdAt:desc": "Terbaru",
  "name:asc": "Nama (A-Z)",
};

interface AgentListPanelProps {
  search: string;
  statusFilter: AgentContractStatus | "ALL";
  sortOption: AgentSortOption;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: AgentContractStatus | "ALL") => void;
  onSortOptionChange: (value: AgentSortOption) => void;
  onResetFilters: () => void;
  agents?: AgentListItem[];
  meta?: PaginationMeta;
  activeAgentId: string | null;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  onSelectAgent: (id: string) => void;
  onPageChange: (page: number) => void;
  onAddAgent: () => void;
  className?: string;
}

export function AgentListPanel(props: AgentListPanelProps) {
  const {
    search, statusFilter, sortOption, onSearchChange, onStatusFilterChange,
    onSortOptionChange, onResetFilters, agents, meta, activeAgentId,
    isLoading, isError, error, onRetry, onSelectAgent, onPageChange, onAddAgent, className,
  } = props;
  const totalCount = meta?.totalItems ?? agents?.length ?? 0;
  const hasFilter = Boolean(search.trim() || statusFilter !== "ALL");

  return (
    <section className={cn("overflow-hidden rounded-xl border border-border bg-surface lg:sticky lg:top-16 lg:col-span-4 lg:flex lg:max-h-[calc(100dvh-5rem)] lg:flex-col", className)}>
      <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3.5">
        <h2 className="text-sm font-semibold text-text-primary">Daftar Agent</h2>
        <span className="text-xs text-text-muted">{totalCount} orang</span>
      </div>

      <div className="shrink-0 space-y-2.5 border-b border-border p-3.5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
          <Input
            type="text"
            maxLength={100}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama atau HP agent…"
            className="h-11 pl-8 lg:h-9 lg:text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Select value={statusFilter} onValueChange={(val: string | null) => onStatusFilterChange((val as AgentContractStatus | "ALL") ?? "ALL")}>
            <SelectTrigger aria-label="Filter status kontrak Agent" className="h-11 text-xs lg:h-9">
              <SelectValue placeholder="Semua Status">{statusFilter === "ALL" ? "Semua Status" : getAgentStatusLabel(statusFilter)}</SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectItem value="ALL">Semua Status</SelectItem>
              <SelectItem value="UNPAID">Belum Dibayar</SelectItem>
              <SelectItem value="PARTIALLY_PAID">Sebagian Dibayar</SelectItem>
              <SelectItem value="PAID">Lunas</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortOption} onValueChange={(val: string | null) => onSortOptionChange((val as AgentSortOption) ?? "remaining:desc")}>
            <SelectTrigger aria-label="Urutan daftar Agent" className="h-11 text-xs lg:h-9">
              <SelectValue>{SORT_LABELS[sortOption]}</SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectItem value="remaining:desc">Sisa Terbesar</SelectItem>
              <SelectItem value="createdAt:desc">Terbaru</SelectItem>
              <SelectItem value="name:asc">Nama (A-Z)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <AsyncStateView
          bare
          isLoading={isLoading}
          isError={isError}
          error={error}
          data={agents}
          isEmpty={(list) => list.length === 0}
          onRetry={onRetry}
          emptyTitle="Belum ada data Agent"
          emptyDescription={
            hasFilter
              ? "Tidak ada Agent yang cocok dengan pencarian atau filter status."
              : "Tambahkan Agent beserta nilai kontraknya untuk mulai mencatat pembayaran cicilan."
          }
          emptyAction={
            hasFilter ? (
              <Button type="button" variant="outline" size="sm" onClick={onResetFilters} className="h-9 text-xs">
                Reset Filter
              </Button>
            ) : (
              <Button type="button" size="sm" onClick={onAddAgent} className="h-9 gap-1.5 text-xs">
                <Plus className="size-3.5" /> Tambah Agent
              </Button>
            )
          }
        >
          {(list) => (
            <>
              <ul className="divide-y divide-border/70 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
                {list.map((agent) => {
                  const isSelected = agent.id === activeAgentId;
                  return (
                    <li key={agent.id}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelectAgent(agent.id)}
                        className={cn(
                          "relative w-full space-y-1.5 px-4 py-3.5 text-left transition-colors hover:bg-surface-active/60",
                          isSelected && "bg-surface-active/70",
                        )}
                      >
                        {isSelected && (
                          <span aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-0.5 bg-primary" />
                        )}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-text-primary">{agent.name}</p>
                            <p className="mt-0.5 flex items-center gap-1 text-xs text-text-muted">
                              <Phone className="size-3 shrink-0" />
                              <span>{agent.phone}</span>
                            </p>
                          </div>
                          <StatusIndicator tone={getAgentStatusTone(agent.contractStatus)} className="shrink-0 text-xs">
                            {getAgentStatusLabel(agent.contractStatus)}
                          </StatusIndicator>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-text-secondary">
                            Kontrak: <strong className="text-text-primary">{formatRupiahBigInt(agent.contractAmount)}</strong>
                          </span>
                          <span className="text-text-muted">
                            Sisa: <strong className="text-text-primary">{formatRupiahBigInt(agent.remaining)}</strong>
                          </span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {meta && meta.totalPages > 1 && (
                <div className="shrink-0 border-t border-border bg-surface px-3 py-2">
                  <ServerPagination meta={meta} onPageChange={onPageChange} />
                </div>
              )}
            </>
          )}
        </AsyncStateView>
      </div>
    </section>
  );
}
