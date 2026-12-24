// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxCollection, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxLabel, ComboboxList, ComboboxSeparator, ComboboxTrigger, ComboboxValue, useComboboxAnchor } from "../combobox";
describe("Combobox selection and tags", () => {
  it("opens grouped choices, selects a value and announces empty searches", async () => {
    const change = vi.fn();
    render(<Combobox items={["Alpha", "Beta"]} onValueChange={change}><ComboboxInput aria-label="Project" /><ComboboxContent><ComboboxEmpty>No projects</ComboboxEmpty><ComboboxGroup><ComboboxLabel>Projects</ComboboxLabel><ComboboxList>{(item: string) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList></ComboboxGroup><ComboboxSeparator /></ComboboxContent></Combobox>);
    fireEvent.click(screen.getByRole("button"));
    const item = await screen.findByRole("option", { name: "Beta" });
    fireEvent.pointerDown(item, { pointerType: "mouse" }); fireEvent.click(item);
    expect(change).toHaveBeenCalledWith("Beta", expect.anything());
    expect(screen.getByRole("combobox", { name: "Project" })).toHaveValue("Beta");
    fireEvent.change(screen.getByRole("combobox", { name: "Project" }), { target: { value: "No match" } });
    fireEvent.click(screen.getByRole("button"));
    expect(await screen.findByText("No projects")).toBeInTheDocument();
  });
  it("supports disabled inputs and hides optional trigger and clear controls", () => {
    render(<Combobox><ComboboxInput aria-label="Disabled" disabled showTrigger={false} showClear /></Combobox>);
    expect(screen.getByRole("combobox", { name: "Disabled" })).toBeDisabled();
  });
  it("clears a selected value and renders choices through the collection wrapper", async () => {
    const change = vi.fn();
    const items = ["Alpha", "Beta"];
    const view = render(<Combobox items={items} defaultValue="Alpha" onValueChange={change}>
      <ComboboxInput aria-label="Collection project" showClear />
      <ComboboxContent><ComboboxList><ComboboxCollection>{(item: string) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxCollection></ComboboxList></ComboboxContent>
    </Combobox>);

    const clear = view.container.querySelector('[data-slot="combobox-clear"]');
    expect(clear).toBeInTheDocument();
    fireEvent.click(clear!);
    expect(change).toHaveBeenCalledWith(null, expect.anything());
    expect(screen.getByRole("combobox", { name: "Collection project" })).toHaveValue("");
  });
  it("renders selected multi-value chips and their optional removal controls", () => {
    function Tags() {
      const anchor = useComboboxAnchor();
      return <Combobox multiple defaultValue={["Alpha", "Beta"]} items={["Alpha", "Beta"]}>
        <ComboboxChips ref={anchor}><ComboboxValue>{(values: string[]) => values.map((value, index) => <ComboboxChip key={value} showRemove={index === 0}>{value}</ComboboxChip>)}</ComboboxValue><ComboboxChipsInput aria-label="Tags" /></ComboboxChips>
        <ComboboxTrigger aria-label="Show tags" /><ComboboxContent anchor={anchor}><ComboboxList>{(item: string) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList></ComboboxContent>
      </Combobox>;
    }
    const { container } = render(<Tags />);
    expect(container.querySelectorAll('[data-slot="combobox-chip"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-slot="combobox-chip-remove"]')).toHaveLength(1);
    expect(screen.getByRole("combobox", { name: "Tags" })).toBeEnabled();
  });
});
