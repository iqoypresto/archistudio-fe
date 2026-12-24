// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProjectFileCard } from "../ProjectFileCard";
import { canPreviewProjectFile, openProjectFile } from "../project-file.utils";
import type { ProjectFilePreviewItem } from "../project-file.types";

const file: ProjectFilePreviewItem = {
  id: "file-1", fileName: "Rencana.pdf", mimeType: "application/pdf", sizeBytes: 2048,
  uploadedAt: "2026-12-23T08:00:00.000Z", contentPath: "/files/file-1", secondaryLabel: "Dokumen proyek",
};

vi.mock("@/core/api/file.api", () => ({ fileApi: { openContent: vi.fn() } }));
import { fileApi } from "@/core/api/file.api";

describe("project file presentation and preview routing", () => {
  it("shows the name, size, uploaded date, optional label and opens the selected file", () => {
    const onOpen = vi.fn();
    render(<ProjectFileCard file={file} onOpen={onOpen} />);

    expect(screen.getByRole("heading", { name: "Rencana.pdf" })).toBeInTheDocument();
    expect(screen.getByText(/2 KB/)).toBeInTheDocument();
    expect(screen.getByText("Dokumen proyek")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Buka" }));
    expect(onOpen).toHaveBeenCalledWith(file);
  });

  it.each(["application/pdf", "image/jpeg", "image/png", "image/webp"])("can preview %s", (mimeType) => {
    expect(canPreviewProjectFile({ ...file, mimeType })).toBe(true);
  });

  it.each(["image/gif", "application/zip", "text/plain"])("routes %s to the file content viewer", (mimeType) => {
    const item = { ...file, mimeType };
    const openPreview = vi.fn();

    openProjectFile(item, openPreview);

    expect(fileApi.openContent).toHaveBeenCalledWith(item.contentPath);
    expect(openPreview).not.toHaveBeenCalled();
  });

  it("routes supported files to the preview callback", () => {
    const openPreview = vi.fn();

    openProjectFile(file, openPreview);

    expect(openPreview).toHaveBeenCalledWith(file);
    expect(fileApi.openContent).not.toHaveBeenCalled();
  });

  it("uses MIME fallbacks for extension and size when file metadata is absent or empty", () => {
    const { rerender } = render(<ProjectFileCard file={{ ...file, fileName: "Rencana", sizeBytes: 0, uploadedAt: null, secondaryLabel: undefined }} onOpen={vi.fn()} />);
    expect(screen.getByText("PDF")).toBeInTheDocument();
    expect(screen.getByText(/0 KB/)).toBeInTheDocument();
    expect(screen.getByText(/0 KB/)).toHaveTextContent("0 KB · -");
    expect(screen.queryByText("Dokumen proyek")).not.toBeInTheDocument();

    rerender(<ProjectFileCard file={{ ...file, fileName: "Foto", mimeType: "image/png", sizeBytes: 1_572_864, secondaryLabel: undefined }} onOpen={vi.fn()} />);
    expect(screen.getByText("IMG")).toBeInTheDocument();
    expect(screen.getByText(/1,5 MB/)).toBeInTheDocument();

    rerender(<ProjectFileCard file={{ ...file, fileName: "Arsip", mimeType: "application/zip", sizeBytes: Number.NaN, secondaryLabel: undefined }} onOpen={vi.fn()} />);
    expect(screen.getByText("FILE")).toBeInTheDocument();
    expect(screen.getByText(/0 KB/)).toBeInTheDocument();
  });
});
