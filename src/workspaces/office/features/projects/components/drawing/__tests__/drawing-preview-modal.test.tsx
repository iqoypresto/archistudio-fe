// @vitest-environment jsdom

import { useState } from "react";
import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DrawingItem } from "@/workspaces/office/features/projects/types/drawing.types";
import { DrawingPreviewModal } from "../DrawingPreviewModal";

const mocks = vi.hoisted(() => ({ openContent: vi.fn(), downloadContent: vi.fn() }));

vi.mock("@/shared/components/ui/dialog", async () => {
  const React = await import("react");
  const DialogContext = React.createContext<{ onOpenChange: (open: boolean) => void }>({ onOpenChange: () => undefined });
  const Dialog = ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => (
    <DialogContext.Provider value={{ onOpenChange }}>{open ? <>{children}</> : null}</DialogContext.Provider>
  );
  const DialogClose = ({ children }: { children: ReactNode }) => {
    const context = React.useContext(DialogContext);
    return <button type="button" aria-label="Tutup pratinjau drawing" onClick={() => context.onOpenChange(false)}>{children}</button>;
  };
  return {
    Dialog,
    DialogContent: ({ children }: { children: ReactNode }) => <div role="dialog">{children}</div>,
    DialogClose,
    DialogDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
    DialogHeader: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    DialogTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
  };
});
vi.mock("@/shared/components/files/StoredFileImage", () => ({
  StoredFileImage: ({ contentPath, alt, variant }: { contentPath: string; alt: string; variant: string }) => <div role="img" aria-label={alt} data-content-path={contentPath} data-variant={variant} />,
}));
vi.mock("@/core/api/file.api", () => ({ fileApi: { openContent: mocks.openContent, downloadContent: mocks.downloadContent } }));

const drawings: DrawingItem[] = [
  { id: "drawing-1", projectId: "project-1", storedFileId: "file-1", fileName: "site-plan.png", mimeType: "image/png", sizeBytes: 1024, uploadedAt: "2026-12-20T00:00:00.000Z", archivedAt: null, contentPath: "/drawings/site-plan.png" },
  { id: "drawing-2", projectId: "project-1", storedFileId: "file-2", fileName: "elevation.png", mimeType: "image/png", sizeBytes: 2048, uploadedAt: "2026-12-21T00:00:00.000Z", archivedAt: null, contentPath: "/drawings/elevation.png" },
];

function PreviewHarness() {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);
  return <DrawingPreviewModal drawings={drawings} activeIndex={activeIndex} onChangeIndex={setActiveIndex} />;
}

describe("DrawingPreviewModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.openContent.mockResolvedValue(undefined);
    mocks.downloadContent.mockResolvedValue(undefined);
  });

  it("shows the selected drawing and wraps navigation by buttons and arrow keys", () => {
    render(<PreviewHarness />);
    expect(screen.getByRole("dialog")).toHaveTextContent("site-plan.png");
    expect(screen.getByRole("img", { name: "site-plan.png" })).toHaveAttribute("data-content-path", "/drawings/site-plan.png");
    expect(screen.getByText("1 / 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Drawing berikutnya" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("elevation.png");
    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(screen.getByRole("dialog")).toHaveTextContent("site-plan.png");
    fireEvent.keyDown(document, { key: "ArrowLeft" });
    expect(screen.getByRole("dialog")).toHaveTextContent("elevation.png");
  });

  it("opens the original and downloads the selected image", async () => {
    render(<PreviewHarness />);
    fireEvent.click(screen.getByRole("button", { name: "Tab Baru" }));
    await waitFor(() => expect(mocks.openContent).toHaveBeenCalledWith("/drawings/site-plan.png"));
    fireEvent.click(screen.getByRole("button", { name: "Unduh" }));
    await waitFor(() => expect(mocks.downloadContent).toHaveBeenCalledWith("/drawings/site-plan.png", "site-plan.png"));
  });

  it("closes the preview and reports a null active index", () => {
    const onChangeIndex = vi.fn();
    render(<DrawingPreviewModal drawings={drawings} activeIndex={1} onChangeIndex={onChangeIndex} />);
    expect(screen.getByRole("dialog")).toHaveTextContent("elevation.png");
    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau drawing" }));
    expect(onChangeIndex).toHaveBeenCalledWith(null);
  });

  it("locks both file actions while a download is pending and restores them afterward", async () => {
    let resolveDownload: () => void = () => undefined;
    mocks.downloadContent.mockReturnValue(new Promise<void>((resolve) => { resolveDownload = resolve; }));
    render(<PreviewHarness />);

    fireEvent.click(screen.getByRole("button", { name: "Unduh" }));
    expect(screen.getByRole("button", { name: "Mengunduh..." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Tab Baru" })).toBeDisabled();
    await waitFor(() => expect(mocks.downloadContent).toHaveBeenCalledWith("/drawings/site-plan.png", "site-plan.png"));

    resolveDownload();
    await waitFor(() => expect(screen.getByRole("button", { name: "Unduh" })).toBeEnabled());
  });
});
