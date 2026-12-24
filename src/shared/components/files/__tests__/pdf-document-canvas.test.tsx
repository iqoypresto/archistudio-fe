// @vitest-environment jsdom

import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectFilePreviewItem } from "../project-file.types";
import { PdfDocumentCanvas } from "../PdfDocumentCanvas";

const mocks = vi.hoisted(() => ({
  getContent: vi.fn(),
  getDocument: vi.fn(),
  getPage: vi.fn(),
  getViewport: vi.fn(),
  render: vi.fn(),
  cancelRender: vi.fn(),
  destroyDocument: vi.fn(),
}));

vi.mock("@/core/api/file.api", () => ({ fileApi: { getContent: mocks.getContent } }));
vi.mock("pdfjs-dist", () => ({
  GlobalWorkerOptions: { workerSrc: "", rendererSrc: "" },
  getDocument: mocks.getDocument,
}));

const file: ProjectFilePreviewItem = {
  id: "file-1",
  fileName: "laporan.pdf",
  mimeType: "application/pdf",
  sizeBytes: 1024,
  uploadedAt: null,
  contentPath: "/files/laporan.pdf",
  blob: new Blob([new Uint8Array([1, 2, 3])], { type: "application/pdf" }),
};
const originalDevicePixelRatio = window.devicePixelRatio;
const originalClientWidth = Object.getOwnPropertyDescriptor(HTMLDivElement.prototype, "clientWidth");
const originalClientHeight = Object.getOwnPropertyDescriptor(HTMLDivElement.prototype, "clientHeight");

function setupDocument() {
  mocks.getViewport.mockImplementation(({ scale }: { scale: number }) => ({ width: 600 * scale, height: 800 * scale }));
  mocks.render.mockReturnValue({ promise: Promise.resolve(), cancel: mocks.cancelRender });
  mocks.getPage.mockResolvedValue({ getViewport: mocks.getViewport, render: mocks.render });
  mocks.getDocument.mockReturnValue({
    promise: Promise.resolve({ numPages: 5, getPage: mocks.getPage }),
    destroy: mocks.destroyDocument,
  });
}

describe("PdfDocumentCanvas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setupDocument();
    mocks.getContent.mockResolvedValue(file.blob);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Object.defineProperty(window, "devicePixelRatio", { configurable: true, value: originalDevicePixelRatio });
    if (originalClientWidth) Object.defineProperty(HTMLDivElement.prototype, "clientWidth", originalClientWidth);
    else Reflect.deleteProperty(HTMLDivElement.prototype, "clientWidth");
    if (originalClientHeight) Object.defineProperty(HTMLDivElement.prototype, "clientHeight", originalClientHeight);
    else Reflect.deleteProperty(HTMLDivElement.prototype, "clientHeight");
  });

  it("shows a loading state until the PDF document resolves, then reports page info and renders", async () => {
    let resolveDocument: (document: { numPages: number; getPage: typeof mocks.getPage }) => void = () => undefined;
    mocks.getDocument.mockReturnValue({
      promise: new Promise((resolve) => { resolveDocument = resolve; }),
      destroy: mocks.destroyDocument,
    });
    const onPageInfo = vi.fn();
    const view = render(<PdfDocumentCanvas file={file} pageNumber={2} zoom={1} fitRevision={0} onPageInfo={onPageInfo} />);

    expect(screen.getByText("Memuat dokumen…")).toBeInTheDocument();
    expect(view.container.firstElementChild).toHaveAttribute("aria-busy", "true");
    await waitFor(() => expect(mocks.getDocument).toHaveBeenCalledOnce());
    resolveDocument({ numPages: 5, getPage: mocks.getPage });

    const canvas = await screen.findByLabelText("laporan.pdf, halaman 2");
    await waitFor(() => expect(canvas).toHaveClass("block"));
    expect(screen.queryByText("Memuat dokumen…")).not.toBeInTheDocument();
    expect(view.container.firstElementChild).toHaveAttribute("aria-busy", "false");
    expect(onPageInfo).toHaveBeenCalledWith(1, 5);
    expect(mocks.getPage).toHaveBeenCalledWith(2);
    expect(mocks.render).toHaveBeenCalledOnce();
  });

  it("loads remote PDF bytes through fileApi when no preloaded blob is supplied", async () => {
    const remoteFile = { ...file, blob: undefined };
    render(<PdfDocumentCanvas file={remoteFile} pageNumber={1} zoom={1} fitRevision={0} onPageInfo={vi.fn()} />);

    await waitFor(() => expect(mocks.getContent).toHaveBeenCalledWith(remoteFile.contentPath));
    await waitFor(() => expect(screen.getByLabelText("laporan.pdf, halaman 1")).toHaveClass("block"));
    expect(mocks.getDocument).toHaveBeenCalledWith({ data: expect.any(Uint8Array) });
  });

  it("shows a load error when remote PDF content cannot be fetched", async () => {
    const remoteFile = { ...file, blob: undefined };
    mocks.getContent.mockRejectedValue(new Error("offline"));
    const view = render(<PdfDocumentCanvas file={remoteFile} pageNumber={1} zoom={1} fitRevision={0} onPageInfo={vi.fn()} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Pratinjau PDF tidak dapat dimuat.");
    expect(mocks.getDocument).not.toHaveBeenCalled();
    expect(view.container.querySelector("canvas")).toHaveClass("hidden");
  });

  it("shows the load error and hides the canvas when PDF parsing fails", async () => {
    mocks.getDocument.mockReturnValue({ promise: Promise.reject(new Error("bad PDF")), destroy: mocks.destroyDocument });
    const onPageInfo = vi.fn();
    const view = render(<PdfDocumentCanvas file={file} pageNumber={1} zoom={1} fitRevision={0} onPageInfo={onPageInfo} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Pratinjau PDF tidak dapat dimuat.");
    expect(view.container.querySelector("canvas")).toHaveClass("hidden");
    expect(view.container.firstElementChild).toHaveAttribute("aria-busy", "false");
    expect(onPageInfo).not.toHaveBeenCalled();
  });

  it("shows a page render error after a valid document has loaded", async () => {
    mocks.getPage.mockRejectedValue(new Error("page missing"));
    const onPageInfo = vi.fn();
    const view = render(<PdfDocumentCanvas file={file} pageNumber={4} zoom={1} fitRevision={0} onPageInfo={onPageInfo} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Halaman PDF ini tidak dapat dirender.");
    expect(view.container.querySelector("canvas")).toHaveClass("hidden");
    expect(onPageInfo).toHaveBeenCalledWith(1, 5);
    expect(mocks.getPage).toHaveBeenCalledWith(4);
  });

  it("shows a render error when the canvas render task rejects", async () => {
    let rejectRender: (reason: Error) => void = () => undefined;
    mocks.render.mockReturnValue({ promise: new Promise<void>((_resolve, reject) => { rejectRender = reject; }), cancel: mocks.cancelRender });
    const view = render(<PdfDocumentCanvas file={file} pageNumber={1} zoom={1} fitRevision={0} onPageInfo={vi.fn()} />);

    await waitFor(() => expect(mocks.render).toHaveBeenCalledOnce());
    await act(async () => rejectRender(new Error("canvas unavailable")));
    expect(await screen.findByRole("alert")).toHaveTextContent("Halaman PDF ini tidak dapat dirender.");
    expect(view.container.querySelector("canvas")).toHaveClass("hidden");
  });

  it("uses the device pixel ratio when rendering a high-density canvas", async () => {
    Object.defineProperty(window, "devicePixelRatio", { configurable: true, value: 2 });
    Object.defineProperty(HTMLDivElement.prototype, "clientWidth", { configurable: true, value: 632 });
    Object.defineProperty(HTMLDivElement.prototype, "clientHeight", { configurable: true, value: 832 });
    const view = render(<PdfDocumentCanvas file={file} pageNumber={1} zoom={1} fitRevision={0} onPageInfo={vi.fn()} />);

    await waitFor(() => expect(mocks.render).toHaveBeenCalledOnce());
    const canvas = view.container.querySelector("canvas");
    expect(canvas).toHaveProperty("width", 1200);
    expect(canvas).toHaveProperty("height", 1600);
    expect(mocks.render).toHaveBeenCalledWith(expect.objectContaining({ transform: [2, 0, 0, 2, 0, 0] }));
  });

  it("rerenders the selected page when controls change and cancels superseded render tasks", async () => {
    const onPageInfo = vi.fn();
    const view = render(<PdfDocumentCanvas file={file} pageNumber={1} zoom={1} fitRevision={0} onPageInfo={onPageInfo} />);
    await waitFor(() => expect(mocks.render).toHaveBeenCalledOnce());

    view.rerender(<PdfDocumentCanvas file={file} pageNumber={3} zoom={1.5} fitRevision={1} onPageInfo={onPageInfo} />);
    await waitFor(() => expect(mocks.getPage).toHaveBeenLastCalledWith(3));
    await waitFor(() => expect(mocks.render).toHaveBeenCalledTimes(2));
    expect(mocks.getViewport).toHaveBeenCalledWith({ scale: expect.any(Number) });
    expect(mocks.cancelRender).toHaveBeenCalledOnce();
    expect(screen.getByLabelText("laporan.pdf, halaman 3")).toHaveClass("block");
  });

  it("destroys a pending PDF task when the canvas unmounts", async () => {
    let resolveDocument: (document: { numPages: number; getPage: typeof mocks.getPage }) => void = () => undefined;
    mocks.getDocument.mockReturnValue({
      promise: new Promise((resolve) => { resolveDocument = resolve; }),
      destroy: mocks.destroyDocument,
    });
    const onPageInfo = vi.fn();
    const view = render(<PdfDocumentCanvas file={file} pageNumber={1} zoom={1} fitRevision={0} onPageInfo={onPageInfo} />);
    await waitFor(() => expect(mocks.getDocument).toHaveBeenCalledOnce());

    view.unmount();
    expect(mocks.destroyDocument).toHaveBeenCalledOnce();
    resolveDocument({ numPages: 5, getPage: mocks.getPage });
    await act(async () => Promise.resolve());
    expect(onPageInfo).not.toHaveBeenCalled();
  });
});
