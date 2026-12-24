// @vitest-environment jsdom

import type { ComponentProps } from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ManagerPhoto } from "@/workspaces/fields/site-manager/features/reports/schemas/manager-report.schema";
import { ManagerPhotoPreview } from "../ManagerPhotoPreview";

vi.mock("next/image", () => ({
  default: ({ src, alt, width, height, className }: ComponentProps<"img"> & { src: string }) =>
    // Test double for the optimized image component.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={width} height={height} className={className} />,
}));

vi.mock("@/shared/components/files/StoredFileImage", () => ({
  StoredFileImage: ({ contentPath, variant, alt }: { contentPath: string; variant: string; alt: string }) => (
    // Test double for the stored-file image component.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={contentPath} data-variant={variant} alt={alt} />
  ),
}));

const photo = (overrides: Partial<ManagerPhoto> = {}): ManagerPhoto => ({
  id: "photo-1",
  name: "progress.jpg",
  caption: "",
  progress: 0,
  ...overrides,
});

const createDescriptor = Object.getOwnPropertyDescriptor(URL, "createObjectURL");
const revokeDescriptor = Object.getOwnPropertyDescriptor(URL, "revokeObjectURL");
let createObjectUrlMock: ReturnType<typeof vi.fn>;
let revokeObjectUrlMock: ReturnType<typeof vi.fn>;
let cancelAnimationFrameMock: ReturnType<typeof vi.fn>;
let animationCallback: FrameRequestCallback | undefined;

describe("ManagerPhotoPreview", () => {
  beforeEach(() => {
    animationCallback = undefined;
    createObjectUrlMock = vi.fn(() => "blob:manager-photo-preview");
    revokeObjectUrlMock = vi.fn();
    cancelAnimationFrameMock = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectUrlMock });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeObjectUrlMock });
    vi.stubGlobal("requestAnimationFrame", vi.fn((callback: FrameRequestCallback) => {
      animationCallback = callback;
      return 24;
    }));
    vi.stubGlobal("cancelAnimationFrame", cancelAnimationFrameMock);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    if (createDescriptor) Object.defineProperty(URL, "createObjectURL", createDescriptor);
    else Reflect.deleteProperty(URL, "createObjectURL");
    if (revokeDescriptor) Object.defineProperty(URL, "revokeObjectURL", revokeDescriptor);
    else Reflect.deleteProperty(URL, "revokeObjectURL");
  });

  it("renders nothing when no local or stored file is available", () => {
    const view = render(<ManagerPhotoPreview photo={photo()} />);

    expect(view.container.firstChild).toBeNull();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(createObjectUrlMock).not.toHaveBeenCalled();
  });

  it("renders a stored file thumbnail directly", () => {
    render(<ManagerPhotoPreview photo={photo({ storedFileId: "stored-42", caption: "Bukti area" })} />);

    const image = screen.getByRole("img", { name: "Bukti area" });
    expect(image).toHaveAttribute("src", "/files/stored-42/content");
    expect(image).toHaveAttribute("data-variant", "thumb");
    expect(createObjectUrlMock).not.toHaveBeenCalled();
  });

  it("shows a local file preview after the animation frame and revokes its blob URL on cleanup", () => {
    const file = new File(["image bytes"], "progress.jpg", { type: "image/jpeg" });
    const view = render(<ManagerPhotoPreview photo={photo({ file, caption: "Bangunan sisi timur" })} />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(createObjectUrlMock).toHaveBeenCalledWith(file);
    expect(animationCallback).toBeTypeOf("function");
    act(() => animationCallback?.(0));

    const image = screen.getByRole("img", { name: "Bangunan sisi timur" });
    expect(image).toHaveAttribute("src", "blob:manager-photo-preview");
    expect(image).toHaveAttribute("width", "600");
    view.unmount();
    expect(cancelAnimationFrameMock).toHaveBeenCalledWith(24);
    expect(revokeObjectUrlMock).toHaveBeenCalledWith("blob:manager-photo-preview");
  });
});
