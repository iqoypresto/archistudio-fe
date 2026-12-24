// @vitest-environment jsdom
import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useConstructionPlayer } from "../use-construction-player";
const mocks = vi.hoisted(() => ({ load: vi.fn(), destroy: vi.fn(), play: vi.fn(), listeners: {} as Record<string, () => void> }));
vi.mock("lottie-web", () => ({ default: { loadAnimation: mocks.load } }));
function Player({ reduced = false, done = () => {}, attached = true }: { reduced?: boolean; done?: () => void; attached?: boolean }) {
  const { container, phase } = useConstructionPlayer(reduced, done);
  return <><output>{phase}</output>{attached && <div ref={container} />}</>;
}
describe("Fields construction animation", () => {
  beforeEach(() => {
    mocks.listeners = {};
    mocks.load.mockImplementation(() => ({ destroy: mocks.destroy, goToAndPlay: mocks.play, addEventListener: (name: string, listener: () => void) => { mocks.listeners[name] = listener; } }));
  });
  it("starts when loaded, calls the latest completion callback and destroys on unmount", async () => {
    const first = vi.fn(), latest = vi.fn();
    const view = render(<Player done={first} />);
    await waitFor(() => expect(mocks.load).toHaveBeenCalledOnce());
    act(() => mocks.listeners.DOMLoaded());
    expect(screen.getByRole("status")).toHaveTextContent("playing");
    expect(mocks.play).toHaveBeenCalledWith(0, true);
    view.rerender(<Player done={latest} />);
    act(() => mocks.listeners.complete());
    expect(latest).toHaveBeenCalledOnce();
    expect(first).not.toHaveBeenCalled();
    view.unmount();
    expect(mocks.destroy).toHaveBeenCalledOnce();
    act(() => { mocks.listeners.DOMLoaded(); mocks.listeners.complete(); mocks.listeners.error(); });
    expect(latest).toHaveBeenCalledOnce();
  });
  it.each(["data_failed", "error"])("falls back when animation emits %s", async (event) => {
    const done = vi.fn(); render(<Player done={done} />);
    await waitFor(() => expect(mocks.listeners[event]).toBeDefined());
    act(() => mocks.listeners[event]());
    expect(screen.getByRole("status")).toHaveTextContent("failed");
    expect(done).toHaveBeenCalledOnce();
  });
  it("falls back when the animation loader throws", async () => {
    mocks.load.mockImplementationOnce(() => { throw new Error("unsupported"); });
    const done = vi.fn(); render(<Player done={done} />);
    await waitFor(() => expect(done).toHaveBeenCalledOnce());
    expect(screen.getByRole("status")).toHaveTextContent("failed");
  });
  it("does not start under reduced motion or without a mounted container", async () => {
    const view = render(<Player reduced />);
    expect(mocks.load).not.toHaveBeenCalled();
    view.rerender(<Player attached={false} />);
    await act(async () => { await Promise.resolve(); });
    expect(mocks.load).not.toHaveBeenCalled();
  });
});
