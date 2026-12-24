// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "../input-group";

describe("InputGroup primitives", () => {
  it("renders an input, hint text, and start/end addons", () => {
    render(
      <InputGroup aria-label="Harga">
        <InputGroupAddon align="inline-start"><InputGroupText>Rp</InputGroupText></InputGroupAddon>
        <InputGroupInput aria-label="Nominal" className="custom-input" />
        <InputGroupAddon align="inline-end"><InputGroupText>per item</InputGroupText></InputGroupAddon>
      </InputGroup>,
    );

    expect(screen.getByRole("group", { name: "Harga" })).toHaveAttribute("data-slot", "input-group");
    expect(screen.getByLabelText("Nominal")).toHaveClass("custom-input");
    expect(screen.getAllByRole("group")).toHaveLength(3);
    expect(screen.getByText("Rp")).toBeInTheDocument();
    expect(screen.getByText("per item")).toBeInTheDocument();
  });

  it("focuses the grouped input when its addon is clicked, but preserves button actions", () => {
    const onClick = vi.fn();
    render(
      <InputGroup>
        <InputGroupAddon><span>Prefix</span></InputGroupAddon>
        <InputGroupInput aria-label="Search" />
        <InputGroupAddon align="inline-end"><InputGroupButton onClick={onClick}>Clear</InputGroupButton></InputGroupAddon>
      </InputGroup>,
    );

    const input = screen.getByLabelText("Search");
    fireEvent.click(screen.getByText("Prefix"));
    expect(input).toHaveFocus();
    const clear = screen.getByRole("button", { name: "Clear" });
    fireEvent.click(clear);
    expect(onClick).toHaveBeenCalledOnce();
    expect(input).toHaveFocus();
  });

  it("supports all button size variants and custom submit types", () => {
    render(
      <InputGroup>
        <InputGroupButton>Default</InputGroupButton>
        <InputGroupButton size="sm" variant="outline">Small</InputGroupButton>
        <InputGroupButton size="icon-xs" aria-label="Compact" />
        <InputGroupButton size="icon-sm" type="submit" aria-label="Submit" />
      </InputGroup>,
    );

    expect(screen.getByRole("button", { name: "Default" })).toHaveAttribute("data-size", "xs");
    expect(screen.getByRole("button", { name: "Small" })).toHaveAttribute("data-size", "sm");
    expect(screen.getByRole("button", { name: "Compact" })).toHaveAttribute("data-size", "icon-xs");
    expect(screen.getByRole("button", { name: "Submit" })).toHaveAttribute("type", "submit");
  });

  it("renders a textarea control and safely ignores an addon with no input sibling", () => {
    const onClick = vi.fn();
    render(
      <>
        <InputGroup><InputGroupTextarea aria-label="Catatan" /></InputGroup>
        <InputGroupAddon onClick={onClick}><span>Tanpa input</span></InputGroupAddon>
      </>,
    );

    expect(screen.getByRole("textbox", { name: "Catatan" })).toHaveAttribute("data-slot", "input-group-control");
    fireEvent.click(screen.getByText("Tanpa input"));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
