// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useExpenseProof } from "../use-expense-proof";

const mocks = vi.hoisted(() => ({ prepare: vi.fn(), createObjectURL: vi.fn(), revokeObjectURL: vi.fn() }));
vi.mock("@/workspaces/fields/supervisor/features/finance/lib/prepare-expense-proof", () => ({ prepareExpenseProof: mocks.prepare }));

const makeFile = (name: string) => new File([new Uint8Array([1, 2, 3])], name, { type: "image/jpeg" });
beforeEach(() => {
  vi.clearAllMocks();
  mocks.prepare.mockImplementation(async (file: File) => ({ file, originalBytes: file.size }));
  mocks.createObjectURL.mockImplementation((file: File) => `blob:${file.name}`);
  vi.stubGlobal("URL", { createObjectURL: mocks.createObjectURL, revokeObjectURL: mocks.revokeObjectURL });
});
afterEach(() => vi.unstubAllGlobals());

describe("useExpenseProof", () => {
  it("starts empty and ignores an empty selection", async () => {
    const { result } = renderHook(() => useExpenseProof());
    await act(async () => { await result.current.selectFiles([]); });
    expect(result.current.status).toBe("empty");
    expect(result.current.items).toEqual([]);
    expect(mocks.prepare).not.toHaveBeenCalled();
  });

  it("prepares selected images in order, exposes ready proofs, and revokes a removed preview", async () => {
    const { result } = renderHook(() => useExpenseProof());
    const first = makeFile("first.jpg"); const second = makeFile("second.jpg");
    await act(async () => { await result.current.selectFiles([first, second]); });
    expect(result.current.status).toBe("ready");
    expect(result.current.items.map(item => item.name)).toEqual(["first.jpg", "second.jpg"]);
    expect(result.current.items.map(item => item.url)).toEqual(["blob:first.jpg", "blob:second.jpg"]);
    expect(result.current.items.every(item => item.status === "ready" && item.prepared?.file)).toBe(true);
    expect(mocks.prepare).toHaveBeenNthCalledWith(1, first, expect.any(AbortSignal));
    expect(mocks.prepare).toHaveBeenNthCalledWith(2, second, expect.any(AbortSignal));

    const firstId = result.current.items[0]?.id;
    act(() => result.current.remove(firstId!));
    expect(result.current.items.map(item => item.name)).toEqual(["second.jpg"]);
    expect(mocks.revokeObjectURL).toHaveBeenCalledWith("blob:first.jpg");
    expect(result.current.error).toBeNull();
  });

  it("reports a maximum-count error without starting preparations", async () => {
    const { result } = renderHook(() => useExpenseProof());
    const files = Array.from({ length: 11 }, (_, index) => makeFile(`${index}.jpg`));
    await act(async () => { await result.current.selectFiles(files); });
    expect(result.current.items).toEqual([]);
    expect(result.current.error).toContain("Maksimal 10 foto");
    expect(mocks.prepare).not.toHaveBeenCalled();
  });

  it("marks Error and non-Error preparation failures and lets a removal clear the error", async () => {
    mocks.prepare.mockRejectedValueOnce(new Error("Format foto rusak")).mockRejectedValueOnce("decode error");
    const { result } = renderHook(() => useExpenseProof());
    await act(async () => { await result.current.selectFiles([makeFile("bad.jpg"), makeFile("unknown.jpg")]); });
    expect(result.current.status).toBe("failed");
    expect(result.current.items.map(item => item.error)).toEqual(["Format foto rusak", "Foto tidak dapat diproses. Hapus dan pilih ulang."]);
    act(() => result.current.remove(result.current.items[0]!.id));
    expect(result.current.items).toHaveLength(1);
    expect(result.current.error).toBeNull();
  });

  it("aborts in-flight preparation on unmount and revokes ready previews on cleanup", async () => {
    let signal: AbortSignal | undefined;
    let resolvePreparation: ((value: { file: File; originalBytes: number }) => void) | undefined;
    mocks.prepare.mockImplementationOnce((file: File, incoming: AbortSignal) => {
      signal = incoming;
      return new Promise(resolve => { resolvePreparation = resolve; });
    });
    const { result, unmount } = renderHook(() => useExpenseProof());
    const pending = result.current.selectFiles([makeFile("pending.jpg")]);
    await waitFor(() => expect(mocks.prepare).toHaveBeenCalledOnce());
    unmount();
    expect(signal?.aborted).toBe(true);
    resolvePreparation?.({ file: makeFile("pending.jpg"), originalBytes: 3 });
    await act(async () => { await pending; });
    expect(mocks.createObjectURL).not.toHaveBeenCalled();

    mocks.prepare.mockResolvedValueOnce({ file: makeFile("ready.jpg"), originalBytes: 3 });
    const mounted = renderHook(() => useExpenseProof());
    await act(async () => { await mounted.result.current.selectFiles([makeFile("ready.jpg")]); });
    const readyUrl = mounted.result.current.items[0]?.url;
    mounted.unmount();
    expect(mocks.revokeObjectURL).toHaveBeenCalledWith(readyUrl);
  });
});
