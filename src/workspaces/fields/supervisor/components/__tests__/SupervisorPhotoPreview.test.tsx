// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SupervisorPhotoPreview } from "../SupervisorPhotoPreview";

const mocks = vi.hoisted(() => ({
  remoteResult: {} as Record<string, unknown>,
  calls: [] as unknown[][],
  refetch: vi.fn(),
}));

vi.mock("@/shared/components/files/use-stored-file-url", () => ({
  useStoredFileUrl: (...args: unknown[]) => {
    mocks.calls.push(args);
    return { ...mocks.remoteResult, refetch: mocks.refetch };
  },
}));

describe("SupervisorPhotoPreview", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.calls = [];
    mocks.remoteResult = { src: null, isLoading: false };
  });

  it("shows a local preview and falls back to its pending message after an image error", () => {
    render(
      <SupervisorPhotoPreview
        photo={{ id: "photo-1", previewUrl: "blob:local-photo", pendingMessage: "Foto menunggu penyimpanan." }}
        alt="Foto lokal"
      />,
    );

    const image = screen.getByRole("img", { name: "Foto lokal" });
    expect(image).toHaveAttribute("src", "blob:local-photo");
    expect(mocks.calls[0]).toEqual([null, { enabled: false }]);

    fireEvent.error(image);
    expect(screen.getByRole("status")).toHaveTextContent("Foto menunggu penyimpanan.");
    expect(mocks.calls.at(-1)).toEqual([undefined, { enabled: true }]);
  });

  it("shows a skeleton while a stored file URL is loading", () => {
    mocks.remoteResult = { src: null, isLoading: true };
    const view = render(
      <SupervisorPhotoPreview photo={{ id: "photo-2", contentPath: "/files/photo-2" }} alt="Foto tersimpan" />,
    );

    expect(view.container.querySelector('[data-slot="skeleton"]')).toBeInTheDocument();
    expect(mocks.calls[0]).toEqual(["/files/photo-2", { enabled: true }]);
  });

  it("shows a loaded stored file, falls back on error, and retries its URL", () => {
    mocks.remoteResult = { src: "https://cdn.example.test/photo.jpg", isLoading: false };
    render(
      <SupervisorPhotoPreview photo={{ id: "photo-3", contentPath: "/files/photo-3" }} alt="Foto area" />,
    );

    const image = screen.getByRole("img", { name: "Foto area" });
    expect(image).toHaveAttribute("src", "https://cdn.example.test/photo.jpg");
    fireEvent.error(image);

    expect(screen.getByRole("status")).toHaveTextContent("Foto belum dapat ditampilkan.");
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(mocks.refetch).toHaveBeenCalledOnce();
    expect(screen.getByRole("img", { name: "Foto area" })).toHaveAttribute("src", "https://cdn.example.test/photo.jpg");
  });

  it("shows the default pending message when neither local nor stored content exists", () => {
    render(<SupervisorPhotoPreview photo={{ id: "photo-4" }} alt="Foto belum tersedia" />);

    expect(screen.getByRole("status")).toHaveTextContent("Pratinjau foto belum tersedia.");
    expect(screen.queryByRole("button", { name: "Coba lagi" })).not.toBeInTheDocument();
  });
});
