"use client";
import { ProjectFilePreviewDialog } from "@/shared/components/files/ProjectFilePreviewDialog";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { SupervisorPhotoViewer } from "./SupervisorPhotoViewer";

export function SupervisorFilePreview({ file, onClose }: { file: ProjectFilePreviewItem | null; onClose: () => void }) {
  if (!file) return null;
  if (file.mimeType.startsWith("image/")) return <SupervisorPhotoViewer photos={[{ id: file.id, contentPath: file.contentPath, caption: file.fileName }]}
    activeIndex={0} onIndexChange={onClose} />;
  return <ProjectFilePreviewDialog file={file} onClose={onClose} />;
}
