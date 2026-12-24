// @vitest-environment jsdom

import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StoredFileImage } from "../StoredFileImage";

const { useStoredFileUrl, getPreviewFallbackStoredFile } = vi.hoisted(() => ({
  useStoredFileUrl: vi.fn(),
  getPreviewFallbackStoredFile: vi.fn(),
}));

vi.mock("@/shared/components/files/use-stored-file-url", () => ({ useStoredFileUrl }));
vi.mock("@/core/api/file-cache", () => ({ getPreviewFallbackStoredFile }));

beforeEach(() => {
  useStoredFileUrl.mockReturnValue({ src: null, isLoading: true, isError: false, refetch: vi.fn() });
  getPreviewFallbackStoredFile.mockReturnValue(null);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("StoredFileImage", () => {
  it("renders the loaded image with alt text, variant, and class", () => {
    useStoredFileUrl.mockReturnValue({ src: "blob:report-preview", isLoading: false, isError: false, refetch: vi.fn() });
    render(
      <StoredFileImage
        contentPath="/files/report.png"
        alt="Foto laporan"
        variant="thumb"
        eager
        className="report-photo"
      />,
    );

    expect(screen.getByRole("img", { name: "Foto laporan" })).toHaveAttribute("src", "blob:report-preview");
    expect(screen.getByRole("img", { name: "Foto laporan" })).toHaveClass("report-photo");
    expect(useStoredFileUrl).toHaveBeenCalledWith("/files/report.png", { variant: "thumb", enabled: true });
  });

  it("shows a loading placeholder until a non-eager image enters the viewport", async () => {
    let notifyIntersection: ((isIntersecting: boolean) => void) | undefined;
    class TestIntersectionObserver {
      constructor(callback: IntersectionObserverCallback) {
        notifyIntersection = (isIntersecting) => callback(
          [{ isIntersecting } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        );
      }
      observe = vi.fn();
      disconnect = vi.fn();
    }
    vi.stubGlobal("IntersectionObserver", TestIntersectionObserver);

    render(<StoredFileImage contentPath="/files/lazy.jpg" alt="Foto tertunda" fallbackClassName="image-frame" />);

    const placeholder = screen.getByLabelText("Foto tertunda");
    expect(placeholder).toHaveAttribute("aria-busy", "true");
    expect(placeholder).toHaveClass("image-frame");
    expect(useStoredFileUrl).toHaveBeenLastCalledWith("/files/lazy.jpg", { variant: "full", enabled: false });

    await act(async () => notifyIntersection?.(false));
    expect(useStoredFileUrl).toHaveBeenLastCalledWith("/files/lazy.jpg", { variant: "full", enabled: false });

    await act(async () => notifyIntersection?.(true));
    await waitFor(() => expect(useStoredFileUrl).toHaveBeenLastCalledWith(
      "/files/lazy.jpg",
      { variant: "full", enabled: true },
    ));
  });

  it("loads immediately when a cached preview exists", () => {
    getPreviewFallbackStoredFile.mockReturnValue({ objectUrl: "blob:cached-preview" });
    useStoredFileUrl.mockReturnValue({ src: "blob:cached-preview", isLoading: false, isError: false, refetch: vi.fn() });
    render(<StoredFileImage contentPath="/files/cached.jpg" alt="Foto tersimpan" />);

    expect(screen.getByRole("img", { name: "Foto tersimpan" })).toHaveAttribute("src", "blob:cached-preview");
    expect(useStoredFileUrl).toHaveBeenCalledWith("/files/cached.jpg", { variant: "full", enabled: true });
  });

  it("renders the image fallback when there is no path or loaded source", () => {
    render(<StoredFileImage contentPath={null} alt="Pratinjau tidak tersedia" className="empty-preview" />);

    expect(screen.getByLabelText("Pratinjau tidak tersedia")).toHaveClass("empty-preview");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(useStoredFileUrl).toHaveBeenCalledWith(null, { variant: "full", enabled: false });
  });

  it("falls back to a placeholder after the file request fails", () => {
    useStoredFileUrl.mockReturnValue({ src: null, isLoading: false, isError: true, refetch: vi.fn() });
    render(<StoredFileImage contentPath="/files/missing.png" alt="File gagal" />);

    expect(screen.getByLabelText("File gagal")).toBeInTheDocument();
    expect(screen.queryByLabelText("File gagal")).not.toHaveAttribute("aria-busy", "true");
  });
});
