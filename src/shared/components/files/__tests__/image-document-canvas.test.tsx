// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ImageDocumentCanvas } from "../ImageDocumentCanvas";
import type { ProjectFilePreviewItem } from "../project-file.types";
const state = vi.hoisted(() => ({ src: null as string | null, isLoading: false, isError: false, refetch: vi.fn(), hook: vi.fn() }));
vi.mock("../use-stored-file-url", () => ({ useStoredFileUrl: (...args: unknown[]) => { state.hook(...args); return state; } }));
const file: ProjectFilePreviewItem = { id: "f", contentPath: "/f", fileName: "photo.png", mimeType: "image/png", sizeBytes: 3, uploadedAt: null };
describe("Image document viewer", () => {
  beforeEach(() => { state.src = null; state.isLoading = false; state.isError = false; });
  it("renders loading, failure with optional retry, and a scaled stored image", () => {
    state.isLoading = true;
    const { rerender } = render(<ImageDocumentCanvas file={file} zoom={1} />);
    expect(screen.getByText("Memuat gambar…")).toBeVisible();
    state.isLoading = false; state.isError = true;
    rerender(<ImageDocumentCanvas file={file} zoom={1} />);
    expect(screen.getByRole("alert")).toBeVisible();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(<ImageDocumentCanvas file={file} zoom={1} showRetry />);
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(state.refetch).toHaveBeenCalledOnce();
    state.isError = false;
    rerender(<ImageDocumentCanvas file={file} zoom={1} />);
    expect(screen.getByRole("alert")).toBeVisible();
    state.src = "blob:stored";
    rerender(<ImageDocumentCanvas file={file} zoom={1.5} />);
    expect(screen.getByRole("img", { name: "photo.png" })).toHaveAttribute("src", "blob:stored");
    expect(screen.getByRole("img")).toHaveStyle({ maxWidth: "150%", maxHeight: "150%" });
  });
  it("creates local blob URLs, disables fetching and releases the URL on cleanup", () => {
    const create = vi.fn(() => "blob:local"), revoke = vi.fn();
    vi.stubGlobal("URL", class extends URL { static createObjectURL = create; static revokeObjectURL = revoke; });
    let callback: FrameRequestCallback = () => {};
    const cancel = vi.fn();
    vi.stubGlobal("requestAnimationFrame", vi.fn((cb: FrameRequestCallback) => { callback = cb; return 5; }));
    vi.stubGlobal("cancelAnimationFrame", cancel);
    const blob = new Blob(["png"], { type: "image/png" });
    const view = render(<ImageDocumentCanvas file={{ ...file, blob }} zoom={1} />);
    expect(screen.getByText("Memuat gambar…")).toBeVisible();
    expect(state.hook).toHaveBeenCalledWith("/f", { enabled: false });
    act(() => callback(0));
    expect(screen.getByRole("img")).toHaveAttribute("src", "blob:local");
    view.unmount();
    expect(cancel).toHaveBeenCalledWith(5);
    expect(revoke).toHaveBeenCalledWith("blob:local");
    vi.unstubAllGlobals();
  });
});
