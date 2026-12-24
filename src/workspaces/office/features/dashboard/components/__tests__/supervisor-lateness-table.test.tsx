// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SupervisorLatenessTable } from "../SupervisorLatenessTable";
import type { SupervisorLatenessItem } from "../../types/dashboard.types";
const base: SupervisorLatenessItem = { supervisorId: "s", supervisorName: "Budi", supervisorUsername: "budi", totalReports: 10, onTimeCount: 8, lateCount: 2, onTimePercentage: 80 };
describe("Supervisor discipline table", () => {
  it("explains empty results", () => {
    render(<SupervisorLatenessTable items={[]} />);
    expect(screen.getByText("Belum ada data kedisiplinan supervisor pada periode dan filter ini.")).toBeVisible();
  });
  it("shows all tiers and clamps progress bars without altering recorded percentages", () => {
    render(<SupervisorLatenessTable items={[
      { ...base, disciplineTier: "GOOD", onTimePercentage: 120, supervisorRole: "SITE_MANAGER" },
      { ...base, supervisorId: "s2", supervisorName: "Andi", disciplineTier: "FAIR", onTimePercentage: 70 },
      { ...base, supervisorId: "s3", supervisorName: "Cici", disciplineTier: "LOW", onTimePercentage: -10 },
    ]} summary={{ avgRate: 60, totalSubmitted: 30, needsAttentionCount: 1 }} />);
    for (const label of ["Disiplin", "Cukup", "Perlu Perhatian"]) expect(screen.getAllByText(label)).toHaveLength(2);
    expect(screen.getAllByRole("progressbar", { name: "Tingkat ketepatan Budi sebesar 100%" })).toHaveLength(2);
    expect(screen.getAllByRole("progressbar", { name: "Tingkat ketepatan Cici sebesar 0%" })).toHaveLength(2);
    expect(screen.getAllByText("120%")).toHaveLength(2);
    expect(screen.getByText("30 laporan")).toBeVisible();
    expect(screen.getByText("1 supervisor")).toBeVisible();
  });
  it("defaults missing summary and unknown discipline tiers", () => {
    render(<SupervisorLatenessTable items={[base]} />);
    expect(screen.getByText("0 laporan")).toBeVisible();
    expect(screen.getByText("0 supervisor")).toBeVisible();
    expect(screen.getAllByText("Perlu Perhatian")).toHaveLength(2);
  });
});
