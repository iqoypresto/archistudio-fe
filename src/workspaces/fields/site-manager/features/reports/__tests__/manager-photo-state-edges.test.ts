import { describe, expect, it } from "vitest";
import { managerPhotoState } from "../lib/manager-photo-state";
import type { ManagerPhoto } from "../schemas/manager-report.schema";
const photo = (overrides: Partial<ManagerPhoto> = {}): ManagerPhoto => ({ id: "p", name: "photo.png", caption: "", file: new File(["image"], "photo.png", { type: "image/png" }), progress: 0, ...overrides });
describe("Manager photo readiness precedence", () => {
  it("prioritizes preparation before upload/error display", () => {
    expect(managerPhotoState(photo({ preparing: true, error: "stale", storedFileId: "f" }))).toEqual({ label: "Memproses…", tone: "info" });
  });
  it("rejects an invalid local file before showing upload progress", () => {
    expect(managerPhotoState(photo({ file: new File(["text"], "file.txt", { type: "text/plain" }) }), true)).toEqual({ label: "Format/ukuran salah", tone: "danger" });
  });
  it("distinguishes queued, transferring, ready, and awaiting server confirmation", () => {
    expect(managerPhotoState(photo(), false)).toEqual({ label: "Siap", tone: "success" });
    expect(managerPhotoState(photo(), true).label).toBe("Menunggu…");
    expect(managerPhotoState(photo({ progress: 40 }), true).label).toBe("Mengunggah 40%");
    expect(managerPhotoState(photo({ progress: 100 }), true).label).toBe("Menyimpan…");
  });
});
