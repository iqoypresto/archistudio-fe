import type { AxiosError } from "axios";
/** Binary endpoints still return JSON error envelopes. Decode only small JSON errors, never workbook/photo bytes. */
export async function decodeBinaryApiError(error: AxiosError) {
  const response = error.response;
  if (!response || typeof Blob === "undefined" || !(response.data instanceof Blob) ||
    response.data.size > 65536 || !response.data.type.toLowerCase().includes("json")) return;
  try { const envelope: unknown = JSON.parse(await response.data.text()); response.data = envelope; }
  catch { /* Keep the original Axios error for malformed or unexpected responses. */ }
}
