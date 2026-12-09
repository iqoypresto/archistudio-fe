import type { CreateExpensePayload, ExpenseSubmissionPhase } from "../types/expense.types";
import type { ExpenseFormValues } from "../schemas/expense.schema";

export interface UploadedExpenseProof {
  file: File; date: string; areaId: string; expenseId: string; storedFileId: string;
  sourceFiles?: File[]; photos?: { file: File; storedFileId: string }[];
}

export async function submitExpenseWithProof(options: {
  proof: File; proofs?: File[]; areaId: string; values: ExpenseFormValues; uploaded: UploadedExpenseProof | null;
  signal: AbortSignal; onUploaded: (proof: UploadedExpenseProof) => void;
  onPhase: (phase: ExpenseSubmissionPhase) => void;
  upload: (expenseId: string, file: File, index: number) => Promise<{ storedFileId: string }>;
  save: (payload: CreateExpensePayload) => Promise<unknown>;
}) {
  const { proof, areaId, values, signal } = options;
  const files = options.proofs ?? [proof];
  if (!files.length || files.length > 10 || new Set(files).size !== files.length) throw new Error("Pilih 1 sampai 10 foto bukti yang berbeda.");
  signal.throwIfAborted();
  let receipt = options.uploaded;
  const previous = receipt?.sourceFiles ?? (receipt ? [receipt.file] : []);
  if (!receipt || receipt.date !== values.expenseDate || receipt.areaId !== areaId ||
    previous.length !== files.length || files.some((file, index) => file !== previous[index])) {
    receipt = { file: proof, sourceFiles: files, photos: [], date: values.expenseDate, areaId, expenseId: crypto.randomUUID(), storedFileId: "" };
  }
  let photos = receipt.photos ?? (receipt.storedFileId ? [{ file: receipt.file, storedFileId: receipt.storedFileId }] : []);
  if (photos.length < files.length) options.onPhase("uploading");
  for (const [index, file] of files.entries()) {
    if (photos.some(photo => photo.file === file)) continue;
    const uploaded = await options.upload(receipt.expenseId, file, index);
    signal.throwIfAborted();
    photos = [...photos, { file, storedFileId: uploaded.storedFileId }];
    receipt = { ...receipt, photos, storedFileId: photos[0].storedFileId };
    options.onUploaded(receipt);
  }
  options.onPhase("saving");
  const ids = files.map(file => photos.find(photo => photo.file === file)!.storedFileId);
  await options.save({ ...values, expenseId: receipt.expenseId, amount: Number(values.amount), proofStoredFileId: ids[0], proofStoredFileIds: ids });
  signal.throwIfAborted();
  return receipt;
}
