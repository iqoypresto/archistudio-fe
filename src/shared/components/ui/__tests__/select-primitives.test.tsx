// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "../select";

describe("select primitives", () => {
  it("renders grouped options, separator, placeholder and selected value", async () => {
    const onValueChange = vi.fn();
    render(
      <Select onValueChange={onValueChange}>
        <SelectTrigger aria-label="Status"><SelectValue placeholder="Pilih status" /></SelectTrigger>
        <SelectContent align="start" side="top" sideOffset={8} alignOffset={2}>
          <SelectGroup>
            <SelectLabel>Status project</SelectLabel>
            <SelectItem value="active">Aktif</SelectItem>
            <SelectSeparator />
            <SelectItem value="archived">Arsip</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>,
    );

    expect(screen.getByRole("combobox", { name: "Status" })).toHaveTextContent("Pilih status");
    fireEvent.click(screen.getByRole("combobox", { name: "Status" }));
    expect(await screen.findByRole("group", { name: "Status project" })).toBeInTheDocument();
    const archived = screen.getByRole("option", { name: "Arsip" });
    fireEvent.pointerDown(archived, { pointerType: "mouse" });
    fireEvent.click(archived);
    expect(onValueChange).toHaveBeenCalledWith("archived", expect.anything());
  });

  it("renders an empty select with placeholder and a disabled trigger", () => {
    render(
      <Select disabled>
        <SelectTrigger aria-label="Area"><SelectValue placeholder="Pilih area" /></SelectTrigger>
        <SelectContent><SelectItem value="north">Utara</SelectItem></SelectContent>
      </Select>,
    );

    expect(screen.getByRole("combobox", { name: "Area" })).toBeDisabled();
    expect(screen.getByText("Pilih area")).toBeInTheDocument();
  });
});
