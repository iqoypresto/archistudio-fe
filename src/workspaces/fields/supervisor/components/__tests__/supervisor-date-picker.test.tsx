// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SupervisorDatePicker } from "../SupervisorDatePicker";

describe("SupervisorDatePicker", () => {
  it("opens the calendar, navigates months, and reports a selected date", () => {
    const onChange = vi.fn();
    render(<SupervisorDatePicker id="report-date" label="Tanggal laporan" value="2025-08-09" onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Tanggal laporan: 09/08/2025" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tanggal laporan" })).toBeInTheDocument();
    expect(screen.getByText("Agustus 2025")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Bulan berikutnya" }));
    expect(screen.getByText("September 2025")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Bulan sebelumnya" }));
    expect(screen.getByText("Agustus 2025")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "10/08/2025" }));
    expect(onChange).toHaveBeenCalledWith("2025-08-10");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("disables dates outside the allowed range and clears when configured", () => {
    const onChange = vi.fn();
    render(<SupervisorDatePicker value="2025-08-09" onChange={onChange} label="Tanggal" min="2025-08-08" max="2025-08-10" clearable />);
    fireEvent.click(screen.getByRole("button", { name: "Tanggal: 09/08/2025" }));

    expect(screen.getByRole("button", { name: "07/08/2025" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "08/08/2025" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "11/08/2025" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Hapus tanggal" }));
    expect(onChange).toHaveBeenCalledWith("");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows invalid and disabled trigger state without opening the calendar", () => {
    const { rerender } = render(<SupervisorDatePicker value="" onChange={vi.fn()} label="Tanggal" invalid />);
    expect(screen.getByRole("button", { name: "Tanggal: DD/MM/YYYY" })).toHaveAttribute("aria-invalid", "true");

    rerender(<SupervisorDatePicker value="" onChange={vi.fn()} label="Tanggal" disabled />);
    fireEvent.click(screen.getByRole("button", { name: "Tanggal: DD/MM/YYYY" }));
    expect(screen.getByRole("button", { name: "Tanggal: DD/MM/YYYY" })).toBeDisabled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
