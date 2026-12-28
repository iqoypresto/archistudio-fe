"use client";

import { useEffect, useRef, useState } from "react";
import { isHeicExpenseProof, prepareExpenseProof, type PreparedExpenseProof } from "../lib/prepare-expense-proof";

export const MAX_EXPENSE_PHOTOS = 10;
export type ExpenseProofItem = { id: string; name: string; status: "preparing" | "ready" | "failed";
  prepared: PreparedExpenseProof | null; error: string | null; url: string | null };

export function useExpenseProof() {
  const [items, setItems] = useState<ExpenseProofItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const current = useRef<ExpenseProofItem[]>([]);
  const controllers = useRef(new Map<string, AbortController>());
  const preparationQueue = useRef(Promise.resolve());
  function update(change: (rows: ExpenseProofItem[]) => ExpenseProofItem[]) {
    current.current = change(current.current); setItems(current.current);
  }
  useEffect(() => () => {
    for (const controller of controllers.current.values()) controller.abort();
    controllers.current.clear();
    for (const item of current.current) if (item.url) URL.revokeObjectURL(item.url);
  }, []);
  async function selectFiles(files: File[]) {
    if (!files.length) return;
    if (current.current.length + files.length > MAX_EXPENSE_PHOTOS) {
      setError("Maksimal 10 foto bukti per pengeluaran. Hapus foto sebelum menambahkan yang lain."); return;
    }
    setError(null);
    const additions = files.map(file => ({ file, id: crypto.randomUUID(), controller: new AbortController() }));
    for (const item of additions) controllers.current.set(item.id, item.controller);
    update(rows => [...rows, ...additions.map(({ file, id }): ExpenseProofItem => ({
      id, name: file.name, status: "preparing", prepared: null, error: null, url: null,
    }))]);
    preparationQueue.current = preparationQueue.current.then(async () => {
      for (const { id, file, controller } of additions) {
      if (controller.signal.aborted) continue;
      try {
        const prepared = await prepareExpenseProof(file, controller.signal);
        if (controller.signal.aborted) continue;
        const url = isHeicExpenseProof(prepared.file.type) ? null : URL.createObjectURL(prepared.file);
        update(rows => rows.map(item => item.id === id ? { ...item, status: "ready", prepared, url } : item));
      } catch (failure) {
        if (controller.signal.aborted) continue;
        update(rows => rows.map(item => item.id === id ? { ...item, status: "failed",
          error: failure instanceof Error ? failure.message : "Foto tidak dapat diproses. Hapus dan pilih ulang." } : item));
      } finally { controllers.current.delete(id); }
      }
    });
    await preparationQueue.current;
  }
  function remove(id: string) {
    controllers.current.get(id)?.abort(); controllers.current.delete(id);
    const item = current.current.find(row => row.id === id);
    if (item?.url) URL.revokeObjectURL(item.url);
    update(rows => rows.filter(row => row.id !== id)); setError(null);
  }
  const status = !items.length ? "empty" : items.some(item => item.status === "preparing") ? "preparing"
    : items.every(item => item.status === "ready") ? "ready" : "failed";
  return { items, status, error, selectFiles, remove };
}
