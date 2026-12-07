"use client";

import { ChevronLeft, ChevronRight, Phone, Plus, Search } from "lucide-react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { cn } from "@/shared/lib/cn";
import { formatRupiahBigInt } from "@/shared/lib/formatters";
import {
  getAgentStatusLabel,
  getAgentStatusTone,
} from "@/workspaces/office/features/agent-payments/schemas/agent-payment.validation";
import type { PaginationMeta } from "@/core/types/api.types";
import type { AgentContractStatus, AgentListItem } from "@/workspaces/office/features/agent-payments/types/agent-payment.types";

interface AgentListPanelProps {
  search: string;
  statusFilter: AgentContractStatus | "ALL";
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: AgentContractStatus | "ALL") => void;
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

export function AgentListPanel({
  search,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  agents,
  meta,
  activeAgentId,
  isLoading,
  isError,
  error,
  onRetry,
  onSelectAgent,
  onPageChange,
  onAddAgent,
  className,
}: AgentListPanelProps) {
  const totalCount = meta?.totalItems ?? agents?.length ?? 0;

  return (
    <section className={cn("overflow-hidden rounded-xl border border-border bg-surface lg:col-span-4", className)}>
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
        <h2 className="text-sm font-semibold text-text-primary">Daftar Agent</h2>
        <span className="text-xs text-text-muted">{totalCount} orang</span>
      </div>

      <div className="space-y-2.5 border-b border-border p-3.5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
          <Input
            type="text"
            maxLength={100}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama atau HP agent..."
            className="h-11 pl-8 lg:h-9 lg:text-xs"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(val: string | null) =>
            onStatusFilterChange((val as AgentContractStatus | "ALL") ?? "ALL")
          }
        >
          <SelectTrigger aria-label="Filter status kontrak Agent" className="h-11 text-xs lg:h-9">
            <SelectValue placeholder="Semua Status">
              {statusFilter === "ALL" ? "Semua Status" : getAgentStatusLabel(statusFilter)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectItem value="ALL">Semua Status</SelectItem>
            <SelectItem value="UNPAID">Belum Dibayar</SelectItem>
            <SelectItem value="PARTIALLY_PAID">Sebagian Dibayar</SelectItem>
            <SelectItem value="PAID">Lunas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <AsyncStateView
        isLoading={isLoading}
        isError={isError}
        error={error}
        data={agents}
        isEmpty={(list) => list.length === 0}
        onRetry={onRetry}
        emptyTitle="Belum ada data Agent"
        emptyDescription={
          search || statusFilter !== "ALL"
            ? "Tidak ada Agent yang cocok dengan pencarian atau filter status."
            : "Tambahkan Agent beserta nilai kontraknya untuk mulai mencatat pembayaran cicilan."
        }
        emptyAction={
          !search && statusFilter === "ALL" ? (
            <Button type="button" size="sm" onClick={onAddAgent} className="h-9 gap-1.5 text-xs">
              <Plus className="size-3.5" /> Tambah Agent
            </Button>
          ) : undefined
        }
      >
        {(list) => (
          <>
            <ul className="divide-y divide-border/70">
              {list.map((agent) => {
                const isSelected = agent.id === activeAgentId;
                return (
                  <li key={agent.id}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onSelectAgent(agent.id)}
                      className={cn(
                        "w-full space-y-1.5 px-4 py-3.5 text-left transition-colors hover:bg-surface-active/60",
                        isSelected && "bg-surface-active/70",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-text-primary">{agent.name}</p>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-text-muted">
                            <Phone className="size-3 shrink-0" />
                            <span>{agent.phone}</span>
                          </p>
                        </div>
                        <StatusIndicator tone={getAgentStatusTone(agent.contractStatus)} className="shrink-0 text-[11px]">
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
              <div className="flex items-center justify-between border-t border-border px-3.5 py-2.5 text-xs">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasPreviousPage}
                  onClick={() => onPageChange(meta.page - 1)}
                  className="h-9 gap-1 px-2.5 text-xs"
                >
                  <ChevronLeft className="size-3.5" /> Sebelumnya
                </Button>
                <span className="text-text-muted">
                  Hal {meta.page} / {meta.totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!meta.hasNextPage}
                  onClick={() => onPageChange(meta.page + 1)}
                  className="h-9 gap-1 px-2.5 text-xs"
                >
                  Berikutnya <ChevronRight className="size-3.5" />
                </Button>
              </div>
            )}
          </>
        )}
      </AsyncStateView>
    </section>
  );
}
