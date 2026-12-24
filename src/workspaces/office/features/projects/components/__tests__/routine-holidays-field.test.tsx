// @vitest-environment jsdom
import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RoutineHolidaysField } from "../RoutineHolidaysField";

describe("Project routine holidays", () => {
  it("adds and removes days while preserving the existing selection", () => {
    function Form() {
      const [days, setDays] = useState([0]);
      return <><RoutineHolidaysField value={days} onChange={setDays} /><output>{JSON.stringify(days)}</output></>;
    }
    render(<Form />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(7);
    expect(buttons[0]).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(buttons[1]);
    expect(screen.getByRole("status")).toHaveTextContent("[0,1]");
    expect(buttons[1]).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(buttons[0]);
    expect(screen.getByRole("status")).toHaveTextContent("[1]");
    expect(buttons[0]).toHaveAttribute("aria-pressed", "false");
  });

  it("disables every day when project fields are locked", () => {
    const change = vi.fn();
    render(<RoutineHolidaysField value={[]} onChange={change} disabled />);
    for (const button of screen.getAllByRole("button")) {
      expect(button).toBeDisabled();
      fireEvent.click(button);
    }
    expect(change).not.toHaveBeenCalled();
  });
});
