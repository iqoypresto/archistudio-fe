// @vitest-environment jsdom

import { useState } from "react";
import type { ReactNode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupervisorPhoto } from "../SupervisorPhotoPreview";
import { SupervisorPhotoViewer } from "../SupervisorPhotoViewer";

vi.mock("@/shared/components/ui/dialog", async () => {
  const React = await import("react");
  const DialogContext = React.createContext<{ onOpenChange: (open: boolean) => void }>({ onOpenChange: () => undefined });
  return {
    Dialog: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => open ? (
      <DialogContext.Provider value={{ onOpenChange }}>{children}</DialogContext.Provider>
    ) : null,
    DialogClose: ({ children }: { children: ReactNode }) => {
      const dialog = React.useContext(DialogContext);
      return <button type="button" aria-label="Tutup pratinjau foto" onClick={() => dialog.onOpenChange(false)}>{children}</button>;
    },
    DialogDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
    DialogHeader: ({ children }: { children: ReactNode }) => <header>{children}</header>,
    DialogTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
  };
});
vi.mock("../SupervisorDialog", () => ({
  SupervisorDialogContent: ({ children, className }: { children: ReactNode; className?: string }) => <section role="dialog" className={className}>{children}</section>,
}));
vi.mock("../SupervisorPhotoPreview", () => ({
  SupervisorPhotoPreview: ({ photo, alt }: { photo: SupervisorPhoto; alt: string }) => <div role="img" aria-label={alt} data-photo-id={photo.id} />,
}));

const photos: SupervisorPhoto[] = [
  { id: "photo-1", contentPath: "/files/one.jpg", caption: "First photo" },
  { id: "photo-2", contentPath: "/files/two.jpg", caption: "  " },
  { id: "photo-3", contentPath: "/files/three.jpg", caption: "Third photo" },
];

function ViewerHarness({ initialIndex = 0, appearance, footer }: { initialIndex?: number | null; appearance?: "light" | "dark"; footer?: ReactNode }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(initialIndex);
  return (
    <>
      <output aria-label="Active photo index">{activeIndex ?? "closed"}</output>
      <SupervisorPhotoViewer photos={photos} activeIndex={activeIndex} onIndexChange={setActiveIndex} appearance={appearance} footer={footer} />
    </>
  );
}

describe("SupervisorPhotoViewer", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("renders no dialog when there is no active photo", () => {
    render(<ViewerHarness initialIndex={null} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("shows the active photo, caption or fallback alt, and optional footer", () => {
    const view = render(<ViewerHarness footer={<span>Proof details</span>} />);
    expect(screen.getByRole("dialog")).toHaveTextContent("Pratinjau Foto");
    expect(screen.getByRole("img", { name: "First photo" })).toHaveAttribute("data-photo-id", "photo-1");
    expect(screen.getByText("1 dari 3 foto")).toBeInTheDocument();
    expect(screen.getByText("First photo")).toBeInTheDocument();
    expect(screen.getByText("Proof details")).toBeInTheDocument();

    view.unmount();
    render(<ViewerHarness initialIndex={1} />);
    expect(screen.getByRole("img", { name: "Foto 2" })).toHaveAttribute("data-photo-id", "photo-2");
    expect(screen.queryByText("Proof details")).not.toBeInTheDocument();
  });

  it("closes through the close control and reports a null index", () => {
    render(<ViewerHarness />);
    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau foto" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Active photo index")).toHaveTextContent("closed");
  });

  it("wraps previous and next buttons at both ends", () => {
    render(<ViewerHarness />);
    fireEvent.click(screen.getByRole("button", { name: "Foto sebelumnya" }));
    expect(screen.getByRole("img", { name: "Third photo" })).toBeInTheDocument();
    expect(screen.getByText("3 dari 3 foto")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Foto berikutnya" }));
    expect(screen.getByRole("img", { name: "First photo" })).toBeInTheDocument();
    expect(screen.getByText("1 dari 3 foto")).toBeInTheDocument();
  });

  it("wraps on keyboard arrows and ignores unrelated keys", () => {
    render(<ViewerHarness initialIndex={1} />);
    act(() => fireEvent.keyDown(document, { key: "ArrowRight" }));
    expect(screen.getByRole("img", { name: "Third photo" })).toBeInTheDocument();
    act(() => fireEvent.keyDown(document, { key: "ArrowRight" }));
    expect(screen.getByRole("img", { name: "First photo" })).toBeInTheDocument();
    act(() => fireEvent.keyDown(document, { key: "ArrowLeft" }));
    expect(screen.getByRole("img", { name: "Third photo" })).toBeInTheDocument();
    act(() => fireEvent.keyDown(document, { key: "Escape" }));
    expect(screen.getByRole("img", { name: "Third photo" })).toBeInTheDocument();
  });

  it("applies the dark appearance class", () => {
    render(<ViewerHarness appearance="dark" />);
    expect(screen.getByRole("dialog")).toHaveClass("spv-expense-viewer");
  });
});
