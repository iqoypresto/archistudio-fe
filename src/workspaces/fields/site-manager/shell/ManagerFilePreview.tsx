"use client";
import { ProjectFilePreviewDialog } from "@/shared/components/files/ProjectFilePreviewDialog";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { useManagerOverlayBack } from "./use-manager-overlay-back";
export function ManagerFilePreview({ file, onClose }: { file: ProjectFilePreviewItem | null; onClose: () => void }) {
  useManagerOverlayBack(Boolean(file), onClose);
  return <ProjectFilePreviewDialog file={file} onClose={onClose} showImageRetry />;
}
