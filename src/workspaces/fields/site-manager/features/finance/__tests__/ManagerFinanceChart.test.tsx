// @vitest-environment jsdom

import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ManagerFinanceSummary } from "../api/manager-finance.api";
import { ManagerFinanceChart } from "../ManagerFinanceChart";

const summary = (overrides: Partial<ManagerFinanceSummary> = {}): ManagerFinanceSummary => ({
  projectId: "project-1",
  weekStart: "2026-12-14",
  weekEnd: "2026-12-20",
  totalAmount: "9500",
  transactionCount: 7,
  proofPhotoCount: 9,
  areaBreakdown: [],
  categories: [
    { category: "MEAL", amount: "2500", count: 2, percentage: 26.3 },
    { category: "OTHER", amount: "1000", count: 1, percentage: 10.5 },
    { category: "MATERIAL_SUPPLIES", amount: "0", count: 0, percentage: 0 },
    { category: "LODGING", amount: "1000", count: 1, percentage: 10.5 },
    { category: "TRANSPORT_FUEL", amount: "5000", count: 3, percentage: 52.7 },
  ],
  ...overrides,
});

describe("ManagerFinanceChart", () => {
  it("sorts categories by amount, disables zero values, and supports a custom title", () => {
    render(<ManagerFinanceChart data={summary()} title="Biaya area minggu ini" />);

    expect(screen.getByRole("heading", { name: "Biaya area minggu ini" })).toBeInTheDocument();
    const legend = within(screen.getByRole("list")).getAllByRole("button");
    expect(legend.map(button => button.textContent)).toEqual([
      expect.stringContaining("Transportasi / bensin"),
      expect.stringContaining("Makan"),
      expect.stringContaining("Penginapan"),
      expect.stringContaining("Lainnya"),
      expect.stringContaining("Material / perlengkapan"),
    ]);
    expect(legend[4]).toBeDisabled();

    const diagram = screen.getByLabelText("Diagram pengeluaran per kategori");
    expect(within(diagram).getAllByRole("button")).toHaveLength(4);
    expect(within(diagram).queryByRole("button", { name: /Material \/ perlengkapan/ })).not.toBeInTheDocument();
  });

  it("selects and toggles a category from the legend with the selected total in the center", () => {
    const view = render(<ManagerFinanceChart data={summary()} />);

    const center = view.container.querySelector(".manager-finance-chart-center");
    const mealButton = within(screen.getByRole("list")).getByRole("button", { name: /Makan/ });
    fireEvent.click(mealButton);
    expect(center).toHaveTextContent("Makan");
    expect(center?.querySelector("strong")).toHaveTextContent("2.500");
    expect(center).toHaveTextContent("2 transaksi");

    fireEvent.click(mealButton);
    expect(center).toHaveTextContent("Total pengeluaran");
    expect(center?.querySelector("strong")).toHaveTextContent("9.500");
    expect(center).toHaveTextContent("7 transaksi");
  });

  it("supports SVG slice keyboard and click selection with pressed state", () => {
    render(<ManagerFinanceChart data={summary()} />);
    const diagram = screen.getByLabelText("Diagram pengeluaran per kategori");
    const mealSlice = within(diagram).getByRole("button", { name: /Makan: / });

    fireEvent.keyDown(mealSlice, { key: "ArrowDown" });
    expect(mealSlice).toHaveAttribute("aria-pressed", "false");
    fireEvent.keyDown(mealSlice, { key: "Enter" });
    expect(mealSlice).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("2 transaksi")).toBeInTheDocument();

    fireEvent.click(mealSlice);
    expect(mealSlice).toHaveAttribute("aria-pressed", "false");
    fireEvent.keyDown(mealSlice, { key: " " });
    expect(mealSlice).toHaveAttribute("aria-pressed", "true");
  });

  it("uses an unknown category key as its visible fallback label", () => {
    const futureCategory = "FUTURE_CATEGORY" as ManagerFinanceSummary["categories"][number]["category"];
    const data = summary({
      totalAmount: "400",
      transactionCount: 1,
      categories: [{ category: futureCategory, amount: "400", count: 1, percentage: 100 }],
    });
    render(<ManagerFinanceChart data={data} />);

    expect(within(screen.getByRole("list")).getByRole("button", { name: /FUTURE_CATEGORY/ })).toBeInTheDocument();
    expect(within(screen.getByLabelText("Diagram pengeluaran per kategori")).getByRole("button", { name: /FUTURE_CATEGORY: / })).toBeInTheDocument();
  });

  it("shows the default title and empty-transaction message when every category is zero", () => {
    render(<ManagerFinanceChart data={summary({ totalAmount: "0", transactionCount: 0, categories: [
      { category: "MEAL", amount: "0", count: 0, percentage: 0 },
      { category: "OTHER", amount: "0", count: 0, percentage: 0 },
    ] })} />);

    expect(screen.getByRole("heading", { name: "Pengeluaran per Kategori" })).toBeInTheDocument();
    expect(screen.getByText("Belum ada pengeluaran pada minggu ini.")).toBeInTheDocument();
    expect(screen.getByText("Total pengeluaran")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Makan/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Lainnya/ })).toBeDisabled();
  });
});
