// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SiteManagerPdfButton } from "../SiteManagerPdfButton";

const mocks = vi.hoisted(() => ({
  pending: false,
  download: vi.fn(),
  hookCalls: [] as unknown[][],
}));

vi.mock("@/shared/hooks/use-site-manager-pdf", () => ({
  useSiteManagerPdf: (...args: unknown[]) => {
    mocks.hookCalls.push(args);
    return { pending: mocks.pending, download: mocks.download };
  },
}));

describe("SiteManagerPdfButton", () => {
  beforeEach(() => {
    mocks.pending = false;
    mocks.download.mockReset();
    mocks.hookCalls = [];
  });

  it("uses the default label and passes the report context to the hook", () => {
    render(<SiteManagerPdfButton reportId="report-1" surface="office" />);

    expect(screen.getByRole("button", { name: "Unduh PDF" })).toBeEnabled();
    expect(mocks.hookCalls).toEqual([["report-1", "office"]]);
  });

  it("shows a custom label and forwards the class name", () => {
    render(<SiteManagerPdfButton reportId="report-2" surface="fields/site-manager" label="PDF" className="pdf-action" />);
    const button = screen.getByRole("button", { name: "PDF" });

    expect(button).toHaveClass("pdf-action");
    expect(mocks.hookCalls).toEqual([["report-2", "fields/site-manager"]]);
  });

  it("shows a preparing label and disables the button while pending", () => {
    mocks.pending = true;
    render(<SiteManagerPdfButton reportId="report-3" surface="office" label="Download report" />);
    const button = screen.getByRole("button", { name: "Menyiapkan PDF…" });

    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(mocks.download).not.toHaveBeenCalled();
  });

  it("forwards a click to the download action", () => {
    render(<SiteManagerPdfButton reportId="report-4" surface="office" />);
    fireEvent.click(screen.getByRole("button", { name: "Unduh PDF" }));

    expect(mocks.download).toHaveBeenCalledOnce();
  });
});
