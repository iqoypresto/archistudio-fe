import assert from "node:assert/strict";
import { describe, it } from "vitest";
import { assertPreparedExpenseProof, prepareExpenseProof } from "../lib/prepare-expense-proof";
import { MAX_UPLOAD_IMAGE_BYTES, SUPERVISOR_IMAGE_OPTIONS } from "../../../lib/prepare-supervisor-image";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { ApiError } from "@/core/api/api-error";
import { isExpenseSaveUncertain } from "../lib/expense-save-outcome";

describe("Persiapan bukti pengeluaran sebelum unggah", () => {
  it("worker lokal identik dengan dependency terpasang sehingga tidak memerlukan CDN", () => {
    const require = createRequire(import.meta.url);
    assert.deepEqual(readFileSync(new URL("../../../../../../../public/vendor/browser-image-compression.js", import.meta.url)),
      readFileSync(require.resolve("browser-image-compression")));
  });
  it("membedakan penolakan simpan dengan respons simpan yang belum pasti", () => {
    assert.equal(isExpenseSaveUncertain(true, new ApiError("NETWORK_ERROR", "Terputus", 0)), true);
    assert.equal(isExpenseSaveUncertain(true, new ApiError("UNKNOWN_ERROR", "Server", 500)), true);
    assert.equal(isExpenseSaveUncertain(true, new ApiError("VALIDATION_ERROR", "Ditolak", 422)), false);
    assert.equal(isExpenseSaveUncertain(false, new ApiError("NETWORK_ERROR", "Unggah terputus", 0)), false);
  });
  it("menggunakan target kompresi laporan harian dan mengirim hasil kompresi", async () => {
    assert.deepEqual(SUPERVISOR_IMAGE_OPTIONS, { maxSizeMB: 0.8, maxWidthOrHeight: 1600, useWebWorker: true, libURL: "/vendor/browser-image-compression.js" });
    const source = new File([new Uint8Array(6 * 1024 * 1024)], "nota.jpg", { type: "image/jpeg" });
    const compressed = new File(["compressed-image"], "nota.jpg", { type: "image/jpeg" });
    const signal = new AbortController().signal;
    const ready = await prepareExpenseProof(source, signal, async (file, type, passedSignal) => {
      assert.equal(file, source); assert.equal(type, "image/jpeg"); assert.equal(passedSignal, signal);
      return compressed;
    });
    assert.equal(ready.file, compressed); assert.equal(ready.originalBytes, source.size);
  });
  it("menolak format tidak didukung dan berkas kosong sebelum menjalankan kompresi", async () => {
    let calls = 0;
    const compress = async (file: File) => { calls++; return file; };
    for (const file of [new File(["gif"], "nota.gif", { type: "image/gif" }), new File([], "nota.png", { type: "image/png" })]) {
      await assert.rejects(() => prepareExpenseProof(file, new AbortController().signal, compress));
    }
    assert.equal(calls, 0);
  });
  it("gagal decode/kompresi tidak menghasilkan bukti siap", async () => {
    await assert.rejects(() => prepareExpenseProof(new File(["broken"], "nota.png", { type: "image/png" }),
      new AbortController().signal, async () => { throw new Error("Foto rusak"); }), /Foto rusak/);
  });
  it("menolak hasil kosong, terlalu besar, atau berubah ke format yang tidak diizinkan BE", () => {
    assert.throws(() => assertPreparedExpenseProof({ type: "image/jpeg", size: 0 }));
    assert.throws(() => assertPreparedExpenseProof({ type: "image/jpeg", size: MAX_UPLOAD_IMAGE_BYTES + 1 }));
    assert.throws(() => assertPreparedExpenseProof({ type: "image/webp", size: 100 }));
    assert.doesNotThrow(() => assertPreparedExpenseProof({ type: "image/png", size: MAX_UPLOAD_IMAGE_BYTES }));
  });
  it("menerima HEIC/HEIF hingga 5 MiB tanpa kompresi browser dan menolak yang melebihi 5 MiB", async () => {
    let calls = 0;
    const compress = async (file: File) => { calls++; return file; };
    const heic = new File([new Uint8Array(1024)], "nota.heic", { type: "application/octet-stream" });
    const ready = await prepareExpenseProof(heic, new AbortController().signal, compress);
    assert.equal(ready.file.type, "image/heic");
    assert.equal(ready.originalBytes, heic.size);
    const heif = new File([new Uint8Array(1024)], "nota.heif", { type: "image/heif" });
    const readyHeif = await prepareExpenseProof(heif, new AbortController().signal, compress);
    assert.equal(readyHeif.file.type, "image/heif");
    assert.equal(calls, 0);
    const tooLarge = new File([new Uint8Array(MAX_UPLOAD_IMAGE_BYTES + 1)], "besar.heic", { type: "image/heic" });
    await assert.rejects(() => prepareExpenseProof(tooLarge, new AbortController().signal, compress), /5 MiB/);
  });
  it("hasil kompresi yang terlambat setelah penggantian foto tidak boleh siap", async () => {
    const controller = new AbortController();
    const file = new File(["png"], "nota.png", { type: "image/png" });
    await assert.rejects(() => prepareExpenseProof(file, controller.signal, async () => {
      controller.abort(); return file;
    }), { name: "AbortError" });
  });
});
