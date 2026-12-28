// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { useForm, useWatch } from "react-hook-form";
import { describe, expect, it } from "vitest";
import type { ManagerReportValues } from "../../schemas/manager-report.schema";
import { ManagerReportTextStep } from "../ManagerReportTextStep";

type BodyBlock = ManagerReportValues["bodyBlocks"][number];

function TestForm({ blocks }: { blocks: BodyBlock[] }) {
  const form = useForm<ManagerReportValues>({
    defaultValues: { areaId: "area-1", eventDate: "2026-01-01", bodyBlocks: blocks },
  });
  const values = useWatch({ control: form.control, name: "bodyBlocks" });

  return (
    <>
      <ManagerReportTextStep form={form} />
      <output data-testid="body-blocks">{JSON.stringify(values)}</output>
      <button type="button" onClick={() => form.setError("bodyBlocks.0.text", { type: "manual", message: "Teks wajib diisi." })}>
        Tampilkan error teks
      </button>
      <button type="button" onClick={() => form.setError("bodyBlocks", { type: "manual", message: "Tambahkan minimal satu bagian." })}>
        Tampilkan error daftar
      </button>
    </>
  );
}

const paragraph = (text = "Pekerjaan berjalan sesuai rencana."): BodyBlock => ({ type: "paragraph", text });

describe("ManagerReportTextStep", () => {
  it("renders a single smart textarea prefilled from bodyBlocks", () => {
    render(<TestForm blocks={[paragraph(), { type: "bullet", text: "Pengecatan selesai." }]} />);

    expect(screen.getByRole("heading", { name: "Isi Laporan" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Isi laporan" })).toHaveValue("Pekerjaan berjalan sesuai rencana.\n\n- Pengecatan selesai.");
    expect(screen.getByText(/Awali baris dengan "- "/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Poin" })).toBeEnabled();
  });

  it("detects dash-prefixed lines as bullet blocks automatically", () => {
    render(<TestForm blocks={[paragraph("")]} />);

    const textbox = screen.getByRole("textbox", { name: "Isi laporan" });
    fireEvent.change(textbox, { target: { value: "Ringkasan:\n- Pekerjaan listrik selesai\n- Menunggu lampu" } });

    expect(screen.getByTestId("body-blocks")).toHaveTextContent(JSON.stringify([
      { type: "paragraph", text: "Ringkasan:" },
      { type: "bullet", text: "Pekerjaan listrik selesai" },
      { type: "bullet", text: "Menunggu lampu" },
    ]));
  });

  it("appends a bullet prefix via the Poin button", () => {
    render(<TestForm blocks={[paragraph("Catatan awal.")]} />);

    fireEvent.click(screen.getByRole("button", { name: "Poin" }));
    expect(screen.getByRole("textbox", { name: "Isi laporan" })).toHaveValue("Catatan awal.\n- ");
  });

  it("continues bullet lines on Enter and exits on an empty bullet line", () => {
    render(<TestForm blocks={[{ type: "bullet", text: "Satu" }]} />);
    const textbox = screen.getByRole("textbox", { name: "Isi laporan" }) as HTMLTextAreaElement;
    textbox.setSelectionRange(6, 6);
    fireEvent.keyDown(textbox, { key: "Enter" });
    expect(textbox).toHaveValue("- Satu\n- ");

    textbox.setSelectionRange(9, 9);
    fireEvent.keyDown(textbox, { key: "Enter" });
    expect(textbox).toHaveValue("- Satu\n");
  });

  it("shows field and list validation messages", () => {
    render(<TestForm blocks={[paragraph()]} />);

    fireEvent.click(screen.getByRole("button", { name: "Tampilkan error teks" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Teks wajib diisi.");
    fireEvent.click(screen.getByRole("button", { name: "Tampilkan error daftar" }));
    expect(screen.getByText("Tambahkan minimal satu bagian.")).toBeInTheDocument();
  });
});
