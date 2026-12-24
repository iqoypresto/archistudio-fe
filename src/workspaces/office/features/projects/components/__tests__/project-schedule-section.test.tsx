// @vitest-environment jsdom
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProjectScheduleSection } from "../ProjectScheduleSection";
import type { ProjectFormValues } from "../../schemas/project.validation";
function Form({ disabled = false, completed = false, errors = {} }: { disabled?: boolean; completed?: boolean; errors?: FieldErrors<ProjectFormValues> }) {
  const form = useForm<ProjectFormValues>({ defaultValues: { status: "BERJALAN", timezone: "Asia/Jakarta", startDate: "2026-01-01", endDate: "", routineHolidays: [0] } });
  const values = useWatch({ control: form.control });
  return <><ProjectScheduleSection register={form.register} control={form.control} errors={errors} isFieldsDisabled={disabled} allowCompletedStatus={completed} /><output>{JSON.stringify(values)}</output></>;
}
async function choose(label: string, optionName: string) {
  fireEvent.click(screen.getByRole("combobox", { name: label }));
  const option = await screen.findByRole("option", { name: optionName });
  fireEvent.pointerDown(option, { pointerType: "mouse" }); fireEvent.click(option);
}
describe("Project operational schedule", () => {
  it("edits dates, timezone, status and weekly holidays", async () => {
    render(<Form completed />);
    fireEvent.change(screen.getByLabelText("Tanggal Mulai"), { target: { value: "2026-02-01" } });
    fireEvent.change(screen.getByLabelText("Target Selesai"), { target: { value: "2026-12-31" } });
    expect(screen.getByRole("status")).toHaveTextContent('"startDate":"2026-02-01"');
    await choose("Status Proyek", "Selesai");
    expect(screen.getByRole("status")).toHaveTextContent('"status":"SELESAI"');
    await choose("Zona Waktu", "WITA — Asia/Makassar (Bali, NTB, NTT, Sulsel, Kalsel, Kaltim)");
    expect(screen.getByRole("status")).toHaveTextContent('"timezone":"Asia/Makassar"');
    fireEvent.click(screen.getByRole("button", { name: "Senin" }));
    expect(screen.getByRole("status")).toHaveTextContent('"routineHolidays":[0,1]');
  });
  it("shows supplied validation errors and locks dates/timezone/holidays", () => {
    render(<Form disabled errors={{ startDate: { type: "validate", message: "Start required" }, endDate: { type: "validate", message: "End invalid" }, status: { type: "validate", message: "Status invalid" } }} />);
    for (const text of ["Start required", "End invalid", "Status invalid"]) expect(screen.getByText(text)).toBeVisible();
    expect(screen.getByLabelText("Tanggal Mulai")).toBeDisabled();
    expect(screen.getByLabelText("Target Selesai")).toBeDisabled();
    expect(screen.getByRole("combobox", { name: "Zona Waktu" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Senin" })).toBeDisabled();
  });
  it("prevents marking a new project complete when completion is not allowed", async () => {
    render(<Form />);
    fireEvent.click(screen.getByRole("combobox", { name: "Status Proyek" }));
    expect(await screen.findByRole("option", { name: "Selesai" })).toHaveAttribute("aria-disabled", "true");
  });
});
