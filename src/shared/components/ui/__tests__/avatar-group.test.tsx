// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "../avatar";
describe("Grouped member avatars", () => {
  it("shows member fallbacks, presence badge and the remaining member count", () => {
    const { container } = render(<AvatarGroup aria-label="Project team"><Avatar size="lg"><AvatarImage src="/missing.jpg" alt="Budi" /><AvatarFallback>BD</AvatarFallback><AvatarBadge aria-label="Online" /></Avatar><Avatar><AvatarFallback>AN</AvatarFallback></Avatar><AvatarGroupCount aria-label="3 more members">+3</AvatarGroupCount></AvatarGroup>);
    expect(screen.getByLabelText("Project team")).toHaveAttribute("data-slot", "avatar-group");
    expect(screen.getByText("BD")).toBeVisible();
    expect(screen.getByText("AN")).toBeVisible();
    expect(screen.getByLabelText("Online")).toHaveAttribute("data-slot", "avatar-badge");
    expect(screen.getByLabelText("3 more members")).toHaveTextContent("+3");
    expect(container.querySelector('[data-slot="avatar"]')).toHaveAttribute("data-size", "lg");
  });
});
