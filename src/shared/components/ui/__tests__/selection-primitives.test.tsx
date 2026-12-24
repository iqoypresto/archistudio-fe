// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../accordion";
import { ButtonGroup, ButtonGroupSeparator } from "../button-group";
import { RadioGroup, RadioGroupItem } from "../radio-group";
describe("Shared selection controls", () => {
  it("expands and collapses an accessible accordion", () => {
    render(<Accordion><AccordionItem value="help"><AccordionTrigger>Help</AccordionTrigger><AccordionContent>Instructions</AccordionContent></AccordionItem></Accordion>);
    const trigger = screen.getByRole("button", { name: "Help" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Instructions")).toBeVisible();
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
  it("groups buttons horizontally by default and supports vertical orientation", () => {
    const { rerender } = render(<ButtonGroup aria-label="Actions"><button>Save</button><ButtonGroupSeparator /><button>Cancel</button></ButtonGroup>);
    expect(screen.getByRole("group", { name: "Actions" })).toHaveAttribute("data-orientation", "horizontal");
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
    rerender(<ButtonGroup orientation="vertical" aria-label="Actions"><button>Save</button><ButtonGroupSeparator orientation="horizontal" /><button>Cancel</button></ButtonGroup>);
    expect(screen.getByRole("group", { name: "Actions" })).toHaveAttribute("data-orientation", "vertical");
  });
  it("selects radio choices and keeps disabled choices unchanged", () => {
    const change = vi.fn();
    render(<RadioGroup defaultValue="a" onValueChange={change} aria-label="Choices"><RadioGroupItem value="a">Choice A</RadioGroupItem><RadioGroupItem value="b">Choice B</RadioGroupItem><RadioGroupItem value="c" disabled>Choice C</RadioGroupItem></RadioGroup>);
    expect(screen.getByRole("radio", { name: "Choice A" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Choice B" }));
    expect(screen.getByRole("radio", { name: "Choice B" })).toBeChecked();
    expect(change).toHaveBeenCalledWith("b", expect.anything());
    fireEvent.click(screen.getByRole("radio", { name: "Choice C" }));
    expect(change).toHaveBeenCalledOnce();
  });
});
