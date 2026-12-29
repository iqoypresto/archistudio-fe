// @vitest-environment jsdom
import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ExpenseItem } from "../types/expense.types";
import { ManagerFinanceTransactions } from "../ManagerFinanceTransactions";

vi.mock("@/shared/components/ui/button", () => ({ Button: ({ children, ...props }: { children: ReactNode; [key: string]: unknown }) => <button {...props}>{children}</button> }));
vi.mock("@/shared/components/ui/badge", () => ({ Badge: ({ children }: { children: ReactNode }) => <span>{children}</span> }));
vi.mock("@/shared/components/ui/card", () => ({ Card: ({ children }: { children: ReactNode }) => <div>{children}</div>, CardContent: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock("@/shared/components/files/StoredFileImage", () => ({ StoredFileImage: ({ contentPath, alt }: { contentPath: string; alt: string }) => <span role="img" aria-label={alt} data-content-path={contentPath} /> }));
vi.mock("../ManagerFinanceProofViewer", () => ({
  ManagerFinanceProofViewer: ({ selection, onSelect }: { selection: { transaction: number; photo: number } | null; onSelect: (value: { transaction: number; photo: number } | null) => void }) => (
    <div data-testid="proof-viewer" data-selection={selection ? `${selection.transaction}:${selection.photo}` : "closed"}><button type="button" onClick={() => onSelect(null)}>Clear proof</button></div>
  ),
}));

function item(overrides: Partial<ExpenseItem> = {}): ExpenseItem {
  return {
    id: "expense-1", projectId: "p-1", areaId: "a-1", supervisorId: "s-1", category: "MEAL",
    expenseDate: "2026-12-21", amount: "125000", description: "Makan tim", proofStoredFileId: "proof-old", proofContentPath: "/proof/old.jpg",
    project: { id: "p-1", code: "P-1", name: "Project" }, area: { id: "a-1", code: "A-1", name: "Area Satu" }, supervisor: { id: "s-1", name: "Ayu" },
    ...overrides,
  };
}

describe("ManagerFinanceTransactions", () => {
  it("shows expense details, hides area when requested, and opens proof selection from thumbnails", () => {
    const expenses = [item({ proofPhotos: [
      { storedFileId: "proof-1", sortOrder: 0, contentPath: "/proof/1.jpg" },
      { storedFileId: "proof-2", sortOrder: 1, contentPath: "/proof/2.jpg" },
      { storedFileId: "proof-3", sortOrder: 2, contentPath: "/proof/3.jpg" },
      { storedFileId: "proof-4", sortOrder: 3, contentPath: "/proof/4.jpg" },
    ] })];
    render(<ManagerFinanceTransactions items={expenses} />);
    expect(screen.getByText("Area Satu")).toBeInTheDocument();
    expect(screen.getByText(/Pengirim:/)).toHaveTextContent("Pengirim: Ayu");
    expect(screen.getByText("Makan tim")).toBeInTheDocument();
    expect(screen.getByText("Makan")).toBeInTheDocument();
    expect(screen.getByText("+1")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Pratinjau bukti 3" })).toHaveAttribute("data-content-path", "/proof/3.jpg");
    fireEvent.click(screen.getByRole("button", { name: "Lihat bukti 2 dari 4" }));
    expect(screen.getByTestId("proof-viewer")).toHaveAttribute("data-selection", "0:1");
    fireEvent.click(screen.getByRole("button", { name: "Clear proof" }));
    expect(screen.getByTestId("proof-viewer")).toHaveAttribute("data-selection", "closed");
  });

  it("uses legacy proof fields, hides the area badge, and disables proof action without files", () => {
    const legacy = item({ proofPhotos: [] });
    const noProof = item({ id: "expense-2", category: "UNEXPECTED" as ExpenseItem["category"], proofStoredFileId: "", proofContentPath: "" });
    render(<ManagerFinanceTransactions items={[legacy, noProof]} hideArea />);
    expect(screen.queryByText("Area Satu")).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Pratinjau bukti 1" })).toHaveAttribute("data-content-path", "/proof/old.jpg");
    const proofButtons = screen.getAllByRole("button", { name: /Lihat Bukti/ });
    expect(proofButtons[0]).toBeEnabled();
    expect(proofButtons[1]).toBeDisabled();
    expect(screen.getByText("Belum ada foto")).toBeInTheDocument();
    fireEvent.click(proofButtons[0]!);
    expect(screen.getByTestId("proof-viewer")).toHaveAttribute("data-selection", "0:0");
  });

  it("renders an empty transaction list", () => {
    render(<ManagerFinanceTransactions items={[]} />);
    expect(screen.getByRole("list")).toBeEmptyDOMElement();
    expect(screen.getByTestId("proof-viewer")).toHaveAttribute("data-selection", "closed");
  });
});
