// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useManagerDraft } from "../../hooks/use-manager-draft";
import { ManagerReportTextStep } from "../ManagerReportTextStep";
import type { ManagerDraft } from "../../lib/manager-report-draft";
import type { ManagerReportValues } from "../../schemas/manager-report.schema";

const mocks = vi.hoisted(() => ({ read: vi.fn(), save: vi.fn(), status: vi.fn() }));
vi.mock("@/core/auth/auth-lifecycle", () => ({ getAuthGeneration: () => 1 }));
vi.mock("../../lib/manager-report-draft", () => ({
  readManagerDraft: mocks.read, saveManagerDraft: mocks.save, clearManagerDraft: vi.fn(),
}));
vi.mock("../../api/manager-session.api", () => ({ managerSessionApi: { status: mocks.status } }));

function DraftEditor() {
  const form = useForm<ManagerReportValues>({ defaultValues: {
    areaId: "area-1", eventDate: "2026-12-28", bodyBlocks: [{ type: "paragraph", text: "" }],
  } });
  const draft = useManagerDraft("saved-draft", form);
  if (!draft.ready) return <p role="status">Memulihkan draf</p>;
  return <ManagerReportTextStep form={form} />;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.status.mockResolvedValue({ status: "OPEN", reportId: null, files: [] });
});

describe("draft hydration with the real report editor", () => {
  it.each([false, true])("restores text and preserves it when edited (upload session: %s)", async sessionStarted => {
    const saved: ManagerDraft = {
      reportId: "report-1", sessionStarted, step: 0, photos: [],
      values: { areaId: "area-1", eventDate: "2026-12-28", bodyBlocks: [
        { type: "paragraph", text: "Plafon selesai 80%." },
        { type: "bullet", text: "Menunggu material." },
      ] },
    };
    mocks.read.mockReturnValue(saved);
    render(<DraftEditor />);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(mocks.save).not.toHaveBeenCalled();
    const editor = await screen.findByRole("textbox", { name: "Isi laporan" });
    expect(editor).toHaveValue("Plafon selesai 80%.\n\n- Menunggu material.");
    const edited = "Plafon selesai 80%.\n\n- Menunggu material.\n- Teknisi datang besok.";
    fireEvent.change(editor, { target: { value: edited } });
    expect(editor).toHaveValue(edited);
    await waitFor(() => expect(mocks.save).toHaveBeenLastCalledWith("saved-draft", expect.objectContaining({
      values: expect.objectContaining({ bodyBlocks: [
        ...saved.values.bodyBlocks, { type: "bullet", text: "Teknisi datang besok." },
      ] }),
    })));
    expect(mocks.status).toHaveBeenCalledTimes(sessionStarted ? 1 : 0);
  });

  it("keeps the editor unavailable until an active upload session is reconciled", async () => {
    let resolveStatus!: (value: { status: string; reportId: null; files: [] }) => void;
    mocks.read.mockReturnValue({ reportId: "report-1", sessionStarted: true, step: 0, photos: [],
      values: { areaId: "area-1", eventDate: "2026-12-28", bodyBlocks: [{ type: "paragraph", text: "Draf lama" }] },
    });
    mocks.status.mockReturnValue(new Promise(resolve => { resolveStatus = resolve; }));
    render(<DraftEditor />);
    await waitFor(() => expect(mocks.status).toHaveBeenCalledOnce());
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(mocks.save).not.toHaveBeenCalled();
    await act(async () => resolveStatus({ status: "OPEN", reportId: null, files: [] }));
    expect(await screen.findByRole("textbox", { name: "Isi laporan" })).toHaveValue("Draf lama");
  });
});
