// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReportSuccessOverlay } from "../ReportSuccessOverlay";

const shared = vi.hoisted(() => ({ render: vi.fn() }));
vi.mock("@/shared/components/reports/ReportSuccessOverlay", () => ({
  ReportSuccessOverlay: (props: { isVisible: boolean; submittedAt: string | null; timeZone: string; onClose: () => void; className?: string }) => {
    shared.render(props);
    return props.isVisible ? <div data-testid="success-overlay" className={props.className} /> : null;
  },
}));

describe("Supervisor ReportSuccessOverlay wrapper", () => {
  it("forwards success props and adds Supervisor styling", () => {
    const onClose = vi.fn();
    render(<ReportSuccessOverlay isVisible submittedAt="2026-12-23T08:00:00Z" timeZone="Asia/Jakarta" onClose={onClose} />);

    expect(screen.getByTestId("success-overlay")).toHaveClass("supervisor-ui", "spv-success-overlay");
    expect(shared.render).toHaveBeenCalledWith(expect.objectContaining({ isVisible: true, submittedAt: "2026-12-23T08:00:00Z", timeZone: "Asia/Jakarta", onClose }));
  });

  it("forwards hidden state while retaining the same theme class", () => {
    render(<ReportSuccessOverlay isVisible={false} submittedAt={null} timeZone="Asia/Jakarta" onClose={vi.fn()} />);

    expect(screen.queryByTestId("success-overlay")).not.toBeInTheDocument();
    expect(shared.render).toHaveBeenCalledWith(expect.objectContaining({ isVisible: false, className: "supervisor-ui spv-success-overlay" }));
  });
});
