// @vitest-environment jsdom

import type { Dispatch, SetStateAction } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ManagerPhoto } from "@/workspaces/fields/site-manager/features/reports/schemas/manager-report.schema";
import { ManagerReportPhotoStep } from "../ManagerReportPhotoStep";

const mocks = vi.hoisted(() => ({
  prepare: vi.fn(),
  cancel: vi.fn(),
}));

vi.mock("@/workspaces/fields/site-manager/features/reports/hooks/use-manager-photo-preparation", () => ({
  useManagerPhotoPreparation: () => ({ prepare: mocks.prepare, cancel: mocks.cancel }),
}));

vi.mock("../ManagerPhotoPreview", () => ({
  ManagerPhotoPreview: ({ photo }: { photo: ManagerPhoto }) => <div>Preview {photo.name}</div>,
}));

const photoFile = (name = "site.jpg", type = "image/jpeg", size = 20) =>
  new File([new Uint8Array(size)], name, { type });

const photo = (overrides: Partial<ManagerPhoto> = {}): ManagerPhoto => ({
  id: "photo-1",
  name: "site.jpg",
  caption: "",
  file: photoFile(),
  progress: 0,
  ...overrides,
});

function renderStep({
  photos = [],
  uploading = false,
  onChange = vi.fn<Dispatch<SetStateAction<ManagerPhoto[]>>>(),
  onError = vi.fn<(message: string) => void>(),
  onRemove = vi.fn<(item: ManagerPhoto) => void>(),
  onRetry = vi.fn<(item: ManagerPhoto) => void>(),
}: {
  photos?: ManagerPhoto[];
  uploading?: boolean;
  onChange?: Dispatch<SetStateAction<ManagerPhoto[]>>;
  onError?: (message: string) => void;
  onRemove?: (item: ManagerPhoto) => void;
  onRetry?: (item: ManagerPhoto) => void;
} = {}) {
  const view = render(
    <ManagerReportPhotoStep
      photos={photos}
      uploading={uploading}
      onChange={onChange}
      onError={onError}
      onRemove={onRemove}
      onRetry={onRetry}
    />,
  );
  return { ...view, onChange, onError, onRemove, onRetry };
}

describe("ManagerReportPhotoStep", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates selected files and adds valid photos for preparation", () => {
    const onChange = vi.fn<Dispatch<SetStateAction<ManagerPhoto[]>>>();
    const onError = vi.fn<(message: string) => void>();
    renderStep({ onChange, onError });
    const input = screen.getByLabelText("Pilih foto laporan");

    fireEvent.change(input, { target: { files: [photoFile("notes.txt", "text/plain")] } });
    expect(onError).toHaveBeenCalledWith("Foto harus JPG, PNG, WebP dan maksimal 5 MB.");
    expect(screen.queryByText("Keterangan otomatis tampil di detail laporan & PDF.")).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();

    const validFile = photoFile("progress.png", "image/png");
    fireEvent.change(input, { target: { files: [validFile] } });
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange.mock.calls[0]?.[0]).toEqual(expect.any(Function));
    const added = (onChange.mock.calls[0]?.[0] as (current: ManagerPhoto[]) => ManagerPhoto[])([]);
    expect(added).toHaveLength(1);
    expect(added[0]).toMatchObject({ name: "progress.png", file: validFile, caption: "", progress: 0, preparing: true });
    expect(mocks.prepare).toHaveBeenCalledWith(added[0]?.id, validFile);
  });

  it("enforces the 20-photo cap and hides the add control at the cap", () => {
    const onError = vi.fn<(message: string) => void>();
    const photos = Array.from({ length: 20 }, (_, index) => photo({ id: `photo-${index}`, name: `photo-${index}.jpg` }));
    renderStep({ photos, onError });

    expect(screen.getByLabelText("20 dari 20 foto")).toHaveTextContent("20");
    expect(screen.queryByRole("button", { name: /Tambah Foto/ })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Pilih foto laporan"), { target: { files: [photoFile("extra.jpg")] } });
    expect(onError).toHaveBeenCalledWith("Maksimal 20 foto. Hapus foto yang tidak diperlukan.");
    expect(mocks.prepare).not.toHaveBeenCalled();
  });

  it("shows Dokumentasi label, updates caption, hides chips, and cancels preparation before removing a photo", () => {
    const onChange = vi.fn<Dispatch<SetStateAction<ManagerPhoto[]>>>();
    const onRemove = vi.fn<(item: ManagerPhoto) => void>();
    const currentPhoto = photo({ preparing: true });
    const { rerender } = renderStep({ photos: [currentPhoto], onChange, onRemove });

    expect(screen.getByText("Dokumentasi 1")).toBeInTheDocument();
    expect(screen.getByText("Keterangan otomatis tampil di detail laporan & PDF.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Proses" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole("textbox", { name: "Keterangan foto 1 (opsional)" }), {
      target: { value: "Tampak depan bangunan" },
    });
    const updateCaption = onChange.mock.calls[0]?.[0] as (current: ManagerPhoto[]) => ManagerPhoto[];
    expect(updateCaption([currentPhoto])[0]?.caption).toBe("Tampak depan bangunan");

    rerender(
      <ManagerReportPhotoStep
        photos={[photo({ preparing: false })]}
        uploading={false}
        onChange={onChange}
        onError={vi.fn()}
        onRemove={onRemove}
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByText("Siap")).toHaveClass("manager-photo-badge-ready");

    rerender(
      <ManagerReportPhotoStep
        photos={[photo({ storedFileId: "stored-1" })]}
        uploading={false}
        onChange={onChange}
        onError={vi.fn()}
        onRemove={onRemove}
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByText("Terunggah")).toHaveClass("manager-photo-badge-uploaded");

    fireEvent.click(screen.getByRole("button", { name: "Hapus Dokumentasi 1" }));
    expect(mocks.cancel).toHaveBeenCalledWith(currentPhoto.id);
    expect(onRemove).toHaveBeenCalledWith(expect.objectContaining({ id: currentPhoto.id }));
  });

  it("shows upload status and progress while uploading", () => {
    renderStep({ photos: [photo({ progress: 45 })], uploading: true });

    expect(screen.getByText("Mengunggah 45%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Unggah Dokumentasi 1: 45%" })).toBeInTheDocument();
  });

  it("routes preparation retries, upload retries, and valid or invalid reselects", () => {
    const onError = vi.fn<(message: string) => void>();
    const onRetry = vi.fn<(item: ManagerPhoto) => void>();
    const failedPreparation = photo({ error: "Gagal menyiapkan foto.", preparationFailed: true, originalFile: photoFile("original.jpg"), uploadSessionId: "session-1" });
    const failedUpload = photo({ id: "photo-2", error: "Unggahan gagal." });
    const missingFile = photo({ id: "photo-3", name: "cached.webp", file: undefined, storedFileId: undefined, uploadSessionId: "session-3" });
    renderStep({ photos: [failedPreparation, failedUpload, missingFile], onError, onRetry });

    const retryButtons = screen.getAllByRole("button", { name: "Coba lagi" });
    fireEvent.click(retryButtons[0]!);
    expect(mocks.prepare).toHaveBeenCalledWith(failedPreparation.id, failedPreparation.originalFile, "session-1");
    fireEvent.click(retryButtons[1]!);
    expect(onRetry).toHaveBeenCalledWith(failedUpload);

    const reselect = screen.getByLabelText("Pilih ulang foto");
    const preparationCallsBeforeEmptySelection = mocks.prepare.mock.calls.length;
    fireEvent.change(reselect, { target: { files: [] } });
    expect(mocks.prepare).toHaveBeenCalledTimes(preparationCallsBeforeEmptySelection);

    const replacement = photoFile("replacement.webp", "image/webp");
    fireEvent.change(reselect, { target: { files: [replacement] } });
    const updateReselected = mocks.prepare.mock.calls.at(-1);
    expect(updateReselected).toEqual([missingFile.id, replacement, "session-3"]);
    expect(onError).not.toHaveBeenCalled();

    fireEvent.change(reselect, { target: { files: [photoFile("bad.gif", "image/gif")] } });
    expect(onError).toHaveBeenCalledWith("Foto harus JPG, PNG, atau WebP (maks. 5 MB).");
  });
});
