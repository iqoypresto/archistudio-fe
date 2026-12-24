// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { SupervisorFilePreview } from "../SupervisorFilePreview";

const mocks = vi.hoisted(() => ({ photoViewer: vi.fn(), documentDialog: vi.fn() }));

vi.mock("../SupervisorPhotoViewer", () => ({
  SupervisorPhotoViewer: (props: Record<string, unknown>) => {
    mocks.photoViewer(props);
    return <div data-testid="photo-viewer" />;
  },
}));
vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({
  ProjectFilePreviewDialog: (props: Record<string, unknown>) => {
    mocks.documentDialog(props);
    return <div data-testid="document-dialog" />;
  },
}));

const makeFile = (mimeType: string): ProjectFilePreviewItem => ({
  id: "file-1", fileName: "Gambar utama", mimeType, sizeBytes: 12, uploadedAt: null, contentPath: "/files/file-1/content",
});

describe("SupervisorFilePreview", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders nothing when no file is selected", () => {
    const onClose = vi.fn();

    expect(render(<SupervisorFilePreview file={null} onClose={onClose} />).container).toBeEmptyDOMElement();
    expect(mocks.photoViewer).not.toHaveBeenCalled();
    expect(mocks.documentDialog).not.toHaveBeenCalled();
  });

  it("opens an image in the supervisor photo viewer", () => {
    const file = makeFile("image/png");
    const onClose = vi.fn();

    render(<SupervisorFilePreview file={file} onClose={onClose} />);

    expect(screen.getByTestId("photo-viewer")).toBeInTheDocument();
    expect(mocks.photoViewer).toHaveBeenCalledWith({
      photos: [{ id: file.id, contentPath: file.contentPath, caption: file.fileName }],
      activeIndex: 0,
      onIndexChange: onClose,
    });
    expect(mocks.documentDialog).not.toHaveBeenCalled();
  });

  it("opens other files in the shared file preview dialog", () => {
    const file = makeFile("application/pdf");
    const onClose = vi.fn();

    render(<SupervisorFilePreview file={file} onClose={onClose} />);

    expect(screen.getByTestId("document-dialog")).toBeInTheDocument();
    expect(mocks.documentDialog).toHaveBeenCalledWith({ file, onClose });
    expect(mocks.photoViewer).not.toHaveBeenCalled();
  });
});
