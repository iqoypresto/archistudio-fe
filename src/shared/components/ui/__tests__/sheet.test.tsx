// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../sheet";

describe("Sheet primitives", () => {
  it.each(["top", "right", "bottom", "left"] as const)("renders a %s sheet with its accessible header and close control", async (side) => {
    render(
      <Sheet defaultOpen>
        <SheetTrigger>Buka detail</SheetTrigger>
        <SheetContent side={side} closeButtonLabel="Tutup detail" closeButtonClassName="custom-close">
          <SheetHeader className="custom-header"><SheetTitle>Detail area</SheetTitle><SheetDescription>Data area aktif</SheetDescription></SheetHeader>
          <div>Konten sheet</div>
          <SheetFooter><SheetClose>Tutup dari footer</SheetClose></SheetFooter>
        </SheetContent>
      </Sheet>,
    );

    const dialog = await screen.findByRole("dialog", { name: "Detail area" });
    expect(dialog).toHaveAttribute("data-side", side);
    expect(screen.getByText("Data area aktif")).toBeInTheDocument();
    expect(screen.getByText("Konten sheet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tutup detail" })).toHaveClass("custom-close");
    fireEvent.click(screen.getByRole("button", { name: "Tutup dari footer" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("supports controlled open state and omits its optional close button", async () => {
    const view = render(
      <Sheet open>
        <SheetContent showCloseButton={false} overlayClassName="custom-overlay">
          <SheetTitle>Read only sheet</SheetTitle>
        </SheetContent>
      </Sheet>,
    );

    expect(await screen.findByRole("dialog", { name: "Read only sheet" })).toBeInTheDocument();
    expect(document.querySelector('[data-slot="sheet-overlay"]')).toHaveClass("custom-overlay");
    expect(screen.queryByRole("button", { name: "Tutup" })).not.toBeInTheDocument();
    view.rerender(<Sheet open={false}><SheetContent><SheetTitle>Read only sheet</SheetTitle></SheetContent></Sheet>);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
