// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ManagerReportHub } from "../ManagerReportHub";

const mocks = vi.hoisted(() => ({
  search: "",
  push: vi.fn(),
  obligations: vi.fn(),
  history: vi.fn(),
  refetchObligations: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(mocks.search),
  useRouter: () => ({ push: mocks.push }),
  usePathname: () => "/fields/site-manager/reports",
}));
vi.mock("@/workspaces/fields/site-manager/features/reports/hooks/site-manager-report.hooks", () => ({
  useSiteManagerReportObligationsQuery: mocks.obligations,
  useSiteManagerReportHistoryQuery: mocks.history,
}));

vi.mock("@/shared/components/ui/tabs", async () => {
  const React = await import("react");
  type Context = { value: string; onValueChange: (value: string) => void };
  const TabsContext = React.createContext<Context>({ value: "", onValueChange: () => undefined });
  const Tabs = ({ value, onValueChange, children }: Context & { children: ReactNode }) => (
    <TabsContext.Provider value={{ value, onValueChange }}>{children}</TabsContext.Provider>
  );
  const TabsList = ({ children, ...props }: { children: ReactNode; "aria-label"?: string; className?: string }) => <div role="tablist" {...props}>{children}</div>;
  const TabsTrigger = ({ value, children }: { value: string; children: ReactNode }) => {
    const tabs = React.useContext(TabsContext);
    return <button type="button" role="tab" aria-selected={tabs.value === value} onClick={() => tabs.onValueChange(value)}>{children}</button>;
  };
  const TabsContent = ({ value, children }: { value: string; children: ReactNode }) => {
    const tabs = React.useContext(TabsContext);
    return tabs.value === value ? <div role="tabpanel">{children}</div> : null;
  };
  return { Tabs, TabsList, TabsTrigger, TabsContent };
});

vi.mock("../SiteManagerObligationList", () => ({
  SiteManagerObligationList: ({ filters, onPage, projectFilter }: {
    filters: { projectId?: string; page?: number };
    onPage: (page: number) => void;
    projectFilter: ReactNode;
  }) => (
    <section>
      <output aria-label="Obligation filters">{filters.projectId ?? "all"}|{filters.page}</output>
      {projectFilter}
      <button type="button" onClick={() => onPage(3)}>Go obligation page 3</button>
    </section>
  ),
}));
vi.mock("../SiteManagerReportHistory", () => ({
  SiteManagerReportHistory: ({ filters, currentPage, onPage }: {
    filters: { projectId?: string; type?: string };
    currentPage: number;
    onPage: (page: number) => void;
  }) => (
    <section>
      <output aria-label="History filters">{filters.projectId ?? "all"}|{filters.type ?? "all"}|{currentPage}</output>
      <button type="button" onClick={() => onPage(currentPage + 1)}>Next history page</button>
    </section>
  ),
}));
vi.mock("../ManagerProjectFilterDrawer", () => ({
  ManagerProjectFilterDrawer: ({ projectId, onChange, failed, onRetry, context }: {
    projectId?: string;
    onChange: (id?: string) => void;
    failed: boolean;
    onRetry: () => void;
    context: string;
  }) => (
    <div>
      <output aria-label={`${context} project`}>{projectId ?? "all"}</output>
      <button type="button" onClick={() => onChange("project-2")}>Choose project ({context})</button>
      {failed && <button type="button" onClick={onRetry}>Retry project query</button>}
    </div>
  ),
}));
vi.mock("../ManagerReportTypeFilterDrawer", () => ({
  ManagerReportTypeFilterDrawer: ({ type, onChange }: { type?: string; onChange: (type?: string) => void }) => (
    <div>
      <output aria-label="Report type">{type ?? "all"}</output>
      <button type="button" onClick={() => onChange("WEEKLY")}>Choose weekly reports</button>
      <button type="button" onClick={() => onChange(undefined)}>Clear report type</button>
    </div>
  ),
}));

function lastPushedParams() {
  const url = mocks.push.mock.calls.at(-1)?.[0] as string | undefined;
  return new URLSearchParams(url?.split("?")[1] ?? "");
}

describe("ManagerReportHub", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.search = "";
    mocks.push.mockImplementation((url: string) => { mocks.search = url.split("?")[1] ?? ""; });
    mocks.obligations.mockReturnValue({ data: { projects: [{ id: "project-2", name: "Project Two" }], summary: { totalMissing: 2 } }, isLoading: false, isError: false, refetch: mocks.refetchObligations });
    mocks.history.mockReturnValue({ data: { meta: { totalItems: 4 } }, isLoading: false, isError: false });
  });

  it("defaults to obligations and normalizes an invalid tab and page", () => {
    mocks.search = "tab=unknown&page=0&projectId=project-2&type=INVALID";
    render(<ManagerReportHub />);

    expect(screen.getByRole("tab", { name: "Kewajiban2 kewajiban" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByLabelText("Obligation filters")).toHaveTextContent("project-2|1");
    expect(screen.queryByLabelText("History filters")).not.toBeInTheDocument();
    expect(mocks.history).toHaveBeenCalledWith(1, 1);
  });

  it("opens history from the tab and normalizes unsupported type and negative page", () => {
    mocks.search = "tab=history&type=MONTHLY&page=-3&projectId=project-2";
    render(<ManagerReportHub />);

    expect(screen.getByRole("tab", { name: "Riwayat4 laporan" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByLabelText("History filters")).toHaveTextContent("project-2|all|1");
    expect(screen.getByLabelText("Report type")).toHaveTextContent("all");
    fireEvent.click(screen.getByRole("tab", { name: "Kewajiban2 kewajiban" }));
    expect(lastPushedParams().get("tab")).toBe("obligations");
    expect(lastPushedParams().get("projectId")).toBe("project-2");
    expect(lastPushedParams().has("page")).toBe(false);
  });

  it("applies project and type filters while clearing the current page", () => {
    mocks.search = "tab=history&type=URGENT&page=4&keep=value";
    const view = render(<ManagerReportHub />);
    fireEvent.click(screen.getByRole("button", { name: "Choose project (history)" }));

    expect(lastPushedParams().get("projectId")).toBe("project-2");
    expect(lastPushedParams().has("page")).toBe(false);
    expect(lastPushedParams().get("tab")).toBe("history");
    expect(lastPushedParams().get("type")).toBe("URGENT");
    view.rerender(<ManagerReportHub />);
    fireEvent.click(screen.getByRole("button", { name: "Choose weekly reports" }));
    expect(lastPushedParams().get("type")).toBe("WEEKLY");
    expect(lastPushedParams().get("projectId")).toBe("project-2");
    expect(lastPushedParams().has("page")).toBe(false);
  });

  it("retries a failed project list query", () => {
    mocks.obligations.mockReturnValue({ data: undefined, isLoading: false, isError: true, refetch: mocks.refetchObligations });
    render(<ManagerReportHub />);
    fireEvent.click(screen.getByRole("button", { name: "Retry project query" }));
    expect(mocks.refetchObligations).toHaveBeenCalledOnce();
  });

  it("preserves a valid report type and routes history page changes", () => {
    mocks.search = "tab=history&type=WEEKLY&page=2&projectId=project-2";
    render(<ManagerReportHub />);
    expect(screen.getByLabelText("History filters")).toHaveTextContent("project-2|WEEKLY|2");
    fireEvent.click(screen.getByRole("button", { name: "Next history page" }));
    expect(lastPushedParams().get("page")).toBe("3");
    expect(lastPushedParams().get("type")).toBe("WEEKLY");
    expect(lastPushedParams().get("projectId")).toBe("project-2");
  });
});
