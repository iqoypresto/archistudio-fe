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
  it("renders one paragraph and does not show a remove control for the only block", () => {
    render(<TestForm blocks={[paragraph()]} />);

    expect(screen.getByRole("heading", { name: "Isi Laporan" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Isi bagian 1" })).toHaveValue("Pekerjaan berjalan sesuai rencana.");
    expect(screen.getByText("Paragraf")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hapus bagian 1" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tambah Poin" })).toBeEnabled();
  });

  it("appends a bullet and registers edited text", () => {
    render(<TestForm blocks={[paragraph()]} />);

    fireEvent.click(screen.getByRole("button", { name: "Tambah Poin" }));
    expect(screen.getByRole("textbox", { name: "Isi bagian 2" })).toHaveValue("");
    expect(screen.getByText("Poin")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Isi bagian 2" }), { target: { value: "Pengecatan selesai." } });

    expect(screen.getByTestId("body-blocks")).toHaveTextContent(JSON.stringify([
      paragraph(),
      { type: "bullet", text: "Pengecatan selesai." },
    ]));
    expect(screen.getAllByRole("button", { name: /^Hapus bagian/ })).toHaveLength(2);
  });

  it("changes a block to bullet and removes the selected block", async () => {
    render(<TestForm blocks={[paragraph("Pertama."), { type: "bullet", text: "Kedua." }]} />);

    fireEvent.click(screen.getByRole("combobox", { name: "Jenis bagian 1" }));
    const bulletOption = await screen.findByRole("option", { name: "Poin" });
    fireEvent.pointerDown(bulletOption, { pointerType: "mouse" });
    fireEvent.click(bulletOption);
    expect(screen.getByTestId("body-blocks")).toHaveTextContent(JSON.stringify([
      { type: "bullet", text: "Pertama." },
      { type: "bullet", text: "Kedua." },
    ]));

    fireEvent.click(screen.getByRole("button", { name: "Hapus bagian 1" }));
    expect(screen.queryByRole("textbox", { name: "Isi bagian 2" })).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Isi bagian 1" })).toHaveValue("Kedua.");
  });

  it("changes a bullet back to a paragraph", async () => {
    render(<TestForm blocks={[{ type: "bullet", text: "Catatan lapangan." }]} />);
    fireEvent.click(screen.getByRole("combobox", { name: "Jenis bagian 1" }));
    const paragraphOption = await screen.findByRole("option", { name: "Paragraf" });
    fireEvent.pointerDown(paragraphOption, { pointerType: "mouse" });
    fireEvent.click(paragraphOption);
    expect(screen.getByTestId("body-blocks")).toHaveTextContent(JSON.stringify([{ type: "paragraph", text: "Catatan lapangan." }]));
  });

  it("shows field and list validation messages", () => {
    render(<TestForm blocks={[paragraph()]} />);

    fireEvent.click(screen.getByRole("button", { name: "Tampilkan error teks" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Teks wajib diisi.");
    fireEvent.click(screen.getByRole("button", { name: "Tampilkan error daftar" }));
    expect(screen.getByText("Tambahkan minimal satu bagian.")).toBeInTheDocument();
  });

  it("disables adding beyond the 50-block limit", () => {
    const blocks = Array.from({ length: 50 }, (_, index) => paragraph(`Bagian ${index + 1}`));
    render(<TestForm blocks={blocks} />);

    expect(screen.getByRole("button", { name: "Tambah Poin" })).toBeDisabled();
    expect(screen.getAllByRole("button", { name: /^Hapus bagian/ })).toHaveLength(50);
  });
});
