// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ModalContextStrip, ModalNoteBox } from "../ModalContextStrip";
import { PageHeader } from "../PageHeader";
import { PasswordInput } from "../PasswordInput";
import { SegmentedControl } from "../SegmentedControl";
import { StatusBadge } from "../StatusBadge";
import { StatusIndicator } from "../StatusIndicator";

describe("PasswordInput", () => {
  it("toggles the input type and accessible action label", () => {
    render(<PasswordInput aria-label="Password" defaultValue="secret" />);

    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Lihat kata sandi" }));

    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Sembunyikan kata sandi" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Sembunyikan kata sandi" }));
    expect(input).toHaveAttribute("type", "password");
  });

  it("uses the caller-provided toggle label", () => {
    render(<PasswordInput aria-label="PIN" toggleLabel="PIN" />);
    expect(screen.getByRole("button", { name: "Lihat PIN" })).toBeInTheDocument();
  });
});

describe("SegmentedControl", () => {
  const options = [
    { value: "week", label: "Minggu", count: 4 },
    { value: "month", label: "Bulan" },
  ] as const;

  it("announces the selected option and reports a selection change", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        options={options}
        value="week"
        onChange={onChange}
        ariaLabel="Rentang waktu"
        fullWidth
      />,
    );

    const group = screen.getByRole("radiogroup", { name: "Rentang waktu" });
    expect(group).toHaveClass("grid", "w-full");
    expect(screen.getByRole("radio", { name: /Minggu\s*4/ })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Bulan" })).toHaveAttribute("aria-checked", "false");

    fireEvent.click(screen.getByRole("radio", { name: "Bulan" }));
    expect(onChange).toHaveBeenCalledWith("month");
  });

  it("disables all options when the control is disabled", () => {
    const onChange = vi.fn();
    render(<SegmentedControl options={options} value="week" onChange={onChange} disabled />);

    const monthOption = screen.getByRole("radio", { name: "Bulan" });
    expect(monthOption).toBeDisabled();
    fireEvent.click(monthOption);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("status components", () => {
  it.each([
    ["success", "border-status-success-fg/20"],
    ["warning", "border-status-warning-fg/20"],
    ["danger", "border-status-danger-fg/20"],
    ["info", "border-status-info-fg/20"],
    ["muted", "border-status-muted-fg/20"],
  ] as const)("renders the %s badge tone", (tone, toneClass) => {
    render(<StatusBadge tone={tone}>Disetujui</StatusBadge>);
    expect(screen.getByText("Disetujui")).toHaveClass(toneClass);
  });

  it("renders an accessible text label with a decorative status dot", () => {
    render(<StatusIndicator tone="warning">Menunggu</StatusIndicator>);

    const label = screen.getByText("Menunggu").parentElement;
    expect(label).toHaveClass("text-status-warning-fg");
    expect(label?.querySelector('[aria-hidden="true"]')).toHaveClass("bg-status-warning-fg");
  });

  it("can keep neutral text while showing the requested status tone", () => {
    render(<StatusIndicator tone="danger" accentText={false}>Gagal</StatusIndicator>);
    expect(screen.getByText("Gagal").parentElement).toHaveClass("text-text-primary");
  });
});

describe("modal context primitives", () => {
  it("omits optional context rows when they are not provided", () => {
    render(<ModalContextStrip title="Proyek A" />);

    expect(screen.getByText("Proyek A")).toBeInTheDocument();
    expect(screen.queryByText("Konteks tambahan")).not.toBeInTheDocument();
  });

  it("renders kicker, title, and metadata when provided", () => {
    render(<ModalContextStrip kicker="PROYEK" title="Gedung Utama" meta="Jakarta" />);

    expect(screen.getByText("PROYEK")).toBeInTheDocument();
    expect(screen.getByText("Gedung Utama")).toBeInTheDocument();
    expect(screen.getByText("Jakarta")).toBeInTheDocument();
  });

  it("uses neutral and danger note styles", () => {
    const { rerender } = render(<ModalNoteBox>Catatan biasa</ModalNoteBox>);
    expect(screen.getByText("Catatan biasa")).toHaveClass("bg-canvas/70");

    rerender(<ModalNoteBox tone="danger">Aksi ini permanen</ModalNoteBox>);
    expect(screen.getByText("Aksi ini permanen")).toHaveClass("bg-status-danger-bg");
  });
});

describe("PageHeader", () => {
  it("renders the heading, optional kicker, suffix, and action", () => {
    render(
      <PageHeader
        title="Laporan"
        kicker="OPERASIONAL"
        titleSuffix={<span>Beta</span>}
        action={<button type="button">Buat laporan</button>}
      />,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Laporan" })).toBeInTheDocument();
    expect(screen.getByText("OPERASIONAL")).toBeInTheDocument();
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Buat laporan" })).toBeInTheDocument();
  });

  it("hides the title while retaining a kicker or action, and disappears without either", () => {
    const { container, rerender } = render(<PageHeader title="Tersembunyi" hideTitle />);
    expect(screen.queryByText("Tersembunyi")).not.toBeInTheDocument();
    expect(container).toBeEmptyDOMElement();

    rerender(<PageHeader title="Tersembunyi" hideTitle kicker="RINGKASAN" />);
    expect(screen.getByText("RINGKASAN")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();

    rerender(<PageHeader title="Tersembunyi" hideTitle action={<button>Tambah</button>} />);
    expect(screen.getByRole("button", { name: "Tambah" })).toBeInTheDocument();
  });
});
