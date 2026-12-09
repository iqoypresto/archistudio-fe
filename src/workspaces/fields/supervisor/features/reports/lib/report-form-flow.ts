import { defineStepper } from "@stepperize/react/headless";
import { MAX_REPORT_PHOTOS } from "../schemas/photo-queue.schema";

export const flow = defineStepper([{ id: "details", title: "Keterangan" }, { id: "photos", title: "Foto" }, { id: "confirmation", title: "Konfirmasi" }]);
export const STEP_IDS = ["details", "photos", "confirmation"] as const;
export const isReadyLocally = (items: Array<{ status: string }>) =>
  items.length > 0 && items.length <= MAX_REPORT_PHOTOS && items.every((item) => item.status === "local" || item.status === "uploaded");
