// @vitest-environment jsdom

import { describe, expect, it, vi } from "vitest";
import { saveBlob } from "../download";

describe("saveBlob", () => {
  it("downloads the blob and releases the temporary URL", () => {
    const objectUrl = "blob:http://localhost/photo";
    const originalCreate = window.URL.createObjectURL;
    const originalRevoke = window.URL.revokeObjectURL;
    const createObjectURL = vi.fn(() => objectUrl);
    const revokeObjectURL = vi.fn();
    Object.defineProperty(window.URL, "createObjectURL", { configurable: true, value: createObjectURL });
    Object.defineProperty(window.URL, "revokeObjectURL", { configurable: true, value: revokeObjectURL });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    const blob = new Blob(["report"], { type: "application/pdf" });

    try {
      saveBlob(blob, "report.pdf");
      expect(createObjectURL).toHaveBeenCalledWith(blob);
      expect(click).toHaveBeenCalledOnce();
      expect(revokeObjectURL).toHaveBeenCalledWith(objectUrl);
      expect(document.querySelector('a[download="report.pdf"]')).toBeNull();
    } finally {
      if (originalCreate) Object.defineProperty(window.URL, "createObjectURL", { configurable: true, value: originalCreate });
      else Reflect.deleteProperty(window.URL, "createObjectURL");
      if (originalRevoke) Object.defineProperty(window.URL, "revokeObjectURL", { configurable: true, value: originalRevoke });
      else Reflect.deleteProperty(window.URL, "revokeObjectURL");
    }
  });
});
