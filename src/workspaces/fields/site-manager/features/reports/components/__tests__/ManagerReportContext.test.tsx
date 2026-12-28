// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ManagerContextArea } from "../../lib/manager-context-options";
import type { ManagerReportValues } from "../../schemas/manager-report.schema";
import { ManagerReportContext } from "../ManagerReportContext";

vi.mock("@/workspaces/fields/site-manager/shell/ManagerSelect", () => ({
  Select: ({ children, disabled, onValueChange }: { children: React.ReactNode; disabled?: boolean; onValueChange?: (value: string | null) => void }) => (
    <div data-testid="select" data-disabled={disabled ? "true" : "false"}>
      <button type="button" aria-label="Pilih nilai" disabled={disabled} onClick={() => onValueChange?.("project-2")}>Pilih</button>
      <button type="button" aria-label="Hapus nilai" disabled={disabled} onClick={() => onValueChange?.(null)}>Hapus</button>
      {children}
    </div>
  ),
  SelectTrigger: ({ children, ...props }: React.HTMLAttributes<HTMLSpanElement>) => <span {...props}>{children}</span>,
  SelectValue: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
  SelectContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectItem: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

const areas: ManagerContextArea[] = [
  { id: "area-1", name: "Area Satu", project: { id: "project-1", name: "Proyek Satu" } },
  { id: "area-2", name: "Area Dua", project: { id: "project-1", name: "Proyek Satu" } },
  { id: "area-3", name: "Area Tiga", project: { id: "project-2", name: "Proyek Dua" } },
];

function Fixture({ initialAreaId = "area-1", showErrors = false, ...props }: {
  urgent: boolean; maxDate: string; locked: boolean; areas?: ManagerContextArea[];
  projectName?: string; areaName?: string; periodLabel?: string | null; hasWeekStart?: boolean;
  initialAreaId?: string; showErrors?: boolean;
}) {
  const form = useForm<ManagerReportValues>({
    defaultValues: { areaId: initialAreaId, eventDate: "2026-12-23", bodyBlocks: [{ type: "paragraph", text: "Laporan" }] },
  });
  useEffect(() => {
    if (!showErrors) return;
    form.setError("areaId", { type: "manual", message: "Pilih area laporan." });
    form.setError("eventDate", { type: "manual", message: "Pilih tanggal kejadian." });
  }, [form, showErrors]);
  return <ManagerReportContext form={form} areas={areas ?? areasData} {...props} />;
}

const areasData = areas;

describe("ManagerReportContext", () => {
  it("shows a compact routine location card with project and area", () => {
    render(<Fixture urgent={false} locked={false} maxDate="2026-12-23" hasWeekStart={false} />);

    expect(screen.getByRole("heading", { name: "Area Satu" })).toBeInTheDocument();
    expect(screen.getByText("Proyek Satu")).toBeInTheDocument();
    expect(screen.queryByText("Laporan ini tidak menggantikan laporan rutin mingguan.")).not.toBeInTheDocument();
  });

  it("uses the provided display labels when supplied", () => {
    render(<Fixture urgent={false} locked={false} maxDate="2026-12-23" projectName="Nama proyek" areaName="Nama area" periodLabel="22–28 Desember" hasWeekStart />);

    expect(screen.getByText("Nama proyek")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Nama area" })).toBeInTheDocument();
  });

  it("shows loading copy when project and area are not available yet", () => {
    render(<Fixture urgent={false} locked={false} maxDate="2026-12-23" initialAreaId="" hasWeekStart />);

    expect(screen.getByText("Memeriksa proyek…")).toBeInTheDocument();
    expect(screen.getByText("Memeriksa area…")).toBeInTheDocument();
  });

  it("shows editable Proyek and Area selectors for an unlocked urgent report", () => {
    render(<Fixture urgent locked={false} maxDate="2026-12-23" initialAreaId="" />);

    expect(screen.getByLabelText("Pilih proyek laporan mendesak")).toBeInTheDocument();
    expect(screen.getByLabelText("Pilih area laporan mendesak")).toBeInTheDocument();
    expect(screen.getByLabelText("Tanggal kejadian laporan mendesak")).toHaveAttribute("max", "2026-12-23");
    expect(screen.getByText("Pilih proyek dulu")).toBeInTheDocument();
    expect(screen.getByText("Laporan ini tidak menggantikan laporan rutin mingguan.")).toBeInTheDocument();
    expect(screen.getAllByText("Proyek Satu").length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole("button", { name: "Pilih nilai" })[0]!);
    expect(screen.getByText("Area Tiga")).toBeInTheDocument();
    const selectors = screen.getAllByRole("button", { name: "Pilih nilai" });
    fireEvent.click(selectors[1]!);
    fireEvent.click(screen.getAllByRole("button", { name: "Hapus nilai" })[1]!);
    fireEvent.click(screen.getAllByRole("button", { name: "Hapus nilai" })[0]!);
  });

  it("shows locked urgent context values and disables its incident date", () => {
    render(<Fixture urgent locked maxDate="2026-12-23" projectName="Proyek darurat" areaName="Area darurat" />);

    expect(screen.queryByTestId("select")).not.toBeInTheDocument();
    expect(screen.getByText("Proyek darurat")).toBeInTheDocument();
    expect(screen.getByText("Area darurat")).toBeInTheDocument();
    expect(screen.getByLabelText("Tanggal kejadian laporan mendesak")).toBeDisabled();
  });

  it("shows area and incident date validation errors", async () => {
    render(<Fixture urgent locked={false} maxDate="2026-12-23" showErrors />);

    await waitFor(() => expect(screen.getAllByRole("alert")).toHaveLength(2));
    expect(screen.getByText("Pilih area laporan.")).toBeInTheDocument();
    expect(screen.getByText("Pilih tanggal kejadian.")).toBeInTheDocument();
  });
});
