// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FieldsEntryLayer } from "../FieldsEntryLayer";
import { armFieldsEntry, finishFieldsEntry, useFieldsEntryStore } from "@/core/auth/fields-entry.store";
const state = vi.hoisted(() => ({ user: { id: "u", role: "SUPERVISOR" } as { id: string; role: string } | null }));
vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: (select: (v: unknown) => unknown) => select({ user: state.user }) }));
vi.mock("../FieldsEntrySplash", () => ({ FieldsEntrySplash: ({ onFinish }: { onFinish: () => void }) => <button onClick={onFinish}>Finish entry</button> }));
describe("Fields entry content layer", () => {
  beforeEach(() => { finishFieldsEntry(); state.user = { id: "u", role: "SUPERVISOR" }; });
  it("shows content normally when no matching entry exists", () => {
    const { container, rerender } = render(<FieldsEntryLayer><p>Workspace</p></FieldsEntryLayer>);
    expect(screen.getByText("Workspace")).toBeVisible();
    expect(container.querySelector("[inert]")).toBeNull();
    act(() => armFieldsEntry("SITE_MANAGER", "other"));
    state.user = null;
    rerender(<FieldsEntryLayer><p>Workspace</p></FieldsEntryLayer>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
  it("blocks matching content until the splash finishes", () => {
    armFieldsEntry("SUPERVISOR", "u");
    const { container } = render(<FieldsEntryLayer><p>Workspace</p></FieldsEntryLayer>);
    expect(container.querySelector("[inert]")).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(screen.getByRole("button", { name: "Finish entry" }));
    expect(useFieldsEntryStore.getState().pending).toBeNull();
    expect(container.querySelector("[inert]")).toBeNull();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
