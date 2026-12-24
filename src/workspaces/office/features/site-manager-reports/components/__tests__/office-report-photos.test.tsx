// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { OfficeSiteManagerReportPhotos } from "../OfficeSiteManagerReportPhotos";

vi.mock("@/shared/components/files/StoredFileImage", () => ({ StoredFileImage: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));
vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({
  ProjectFilePreviewDialog: ({ file, onClose }: { file: ProjectFilePreviewItem | null; onClose: () => void }) => file && (
    <div role="dialog"><pre>{JSON.stringify(file)}</pre><button onClick={onClose}>Close</button></div>
  ),
}));

describe("Office Site Manager report photos", () => {
  it("describes an empty photo collection", () => {
    render(<OfficeSiteManagerReportPhotos photos={[]} />);
    expect(screen.getByText("Tidak ada foto dokumentasi pada laporan ini.")).toBeVisible();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("uses fallback metadata for an unnamed photo and closes its preview", () => {
    render(<OfficeSiteManagerReportPhotos photos={[{ storedFileId: "a", contentPath: "/a", caption: "", position: 0 }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Buka pratinjau Foto dokumentasi 1" }));
    expect(JSON.parse(screen.getByRole("dialog").querySelector("pre")!.textContent!)).toEqual({
      id: "a", contentPath: "/a", fileName: "Foto dokumentasi 1", mimeType: "image/jpeg", sizeBytes: 0, uploadedAt: null,
    });
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("preserves stored file metadata and captions", () => {
    render(<OfficeSiteManagerReportPhotos photos={[{
      storedFileId: "b", contentPath: "/b", caption: "Struktur", position: 1, uploadedAt: "2026-01-01",
      storedFile: { fileName: "struktur.png", mimeType: "image/png", sizeBytes: 123 },
    }, { storedFileId: "c", contentPath: "/c", caption: "Atap", position: 2 }]} />);
    expect(screen.getByText("Struktur", { selector: "figcaption" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Buka pratinjau Struktur" }));
    expect(screen.getByRole("dialog")).toHaveTextContent('"fileName":"struktur.png"');
    expect(screen.getByRole("dialog")).toHaveTextContent('"sizeBytes":123');
    fireEvent.click(screen.getByRole("button", { name: "Buka pratinjau Atap" }));
    expect(screen.getByRole("dialog")).toHaveTextContent('"fileName":"Atap"');
  });
});
