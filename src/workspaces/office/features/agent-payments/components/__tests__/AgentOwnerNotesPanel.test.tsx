// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AgentOwnerNoteItem } from "@/workspaces/office/features/agent-payments/types/agent-payment.types";
import { AgentOwnerNotesPanel } from "../AgentOwnerNotesPanel";

const mocks = vi.hoisted(() => ({
  query: {} as Record<string, unknown>,
  queryCalls: [] as Array<{ agentId: string; page: number }>,
  refetch: vi.fn(),
  create: vi.fn((_: string, options?: { onSuccess?: () => void }) => options?.onSuccess?.()),
  update: vi.fn((_: { noteId: string; content: string }, options?: { onSuccess?: () => void }) => options?.onSuccess?.()),
  remove: vi.fn((_: string, options?: { onSuccess?: () => void; onSettled?: () => void }) => {
    options?.onSuccess?.();
    options?.onSettled?.();
  }),
}));

vi.mock("@/workspaces/office/features/agent-payments/hooks/agent-payment.hooks", () => ({
  useAgentNotesQuery: (agentId: string, params: { page: number }) => {
    mocks.queryCalls.push({ agentId, page: params.page });
    return { ...mocks.query, refetch: mocks.refetch };
  },
  useAgentNoteMutations: () => ({
    createNote: { isPending: false, mutate: mocks.create },
    updateNote: { isPending: false, mutate: mocks.update },
    deleteNote: { isPending: false, mutate: mocks.remove },
  }),
}));

const note: AgentOwnerNoteItem = {
  id: "note-1",
  agentId: "agent-1",
  ownerId: "owner-1",
  content: "Kontrak dibahas dengan tim lapangan.",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-02T00:00:00.000Z",
};

function page(data: AgentOwnerNoteItem[], currentPage = 1, totalPages = 1) {
  return {
    success: true,
    message: "ok",
    data,
    meta: {
      page: currentPage,
      pageSize: 10,
      totalItems: data.length,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    },
  };
}

beforeEach(() => {
  mocks.query = { isLoading: false, isError: false, data: page([]) };
  mocks.queryCalls = [];
  mocks.refetch.mockReset();
  mocks.create.mockClear();
  mocks.update.mockClear();
  mocks.remove.mockClear();
});

describe("AgentOwnerNotesPanel", () => {
  it("shows empty and error states with retry while retaining the new-note form", () => {
    mocks.query = { isLoading: true, isError: false };
    const { rerender } = render(<AgentOwnerNotesPanel agentId="agent-1" />);
    expect(screen.getByLabelText("Tambah catatan pribadi Owner untuk Agent")).toBeInTheDocument();
    expect(screen.getByLabelText("Memuat data")).toHaveAttribute("aria-busy", "true");

    mocks.query = { isLoading: false, isError: false, data: page([]) };
    rerender(<AgentOwnerNotesPanel agentId="agent-1" />);
    expect(screen.getByText("Belum ada catatan pribadi")).toBeInTheDocument();

    mocks.query = { isLoading: false, isError: true, error: new Error("Catatan gagal dimuat") };
    rerender(<AgentOwnerNotesPanel agentId="agent-1" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Catatan gagal dimuat");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(mocks.refetch).toHaveBeenCalledOnce();
  });

  it("requires nonblank input, creates a trimmed note, and clears on success", () => {
    render(<AgentOwnerNotesPanel payeeType="FREELANCE" agentId="freelance-1" />);
    const input = screen.getByLabelText("Tambah catatan pribadi Owner untuk Freelance");
    const submit = screen.getByRole("button", { name: "Tambah Catatan" });
    expect(submit).toBeDisabled();

    fireEvent.change(input, { target: { value: "  Kesepakatan termin berikutnya  " } });
    expect(submit).toBeEnabled();
    fireEvent.click(submit);

    expect(mocks.create).toHaveBeenCalledExactlyOnceWith("Kesepakatan termin berikutnya", expect.objectContaining({ onSuccess: expect.any(Function) }));
    expect(input).toHaveValue("");
    expect(mocks.queryCalls[0]).toEqual({ agentId: "freelance-1", page: 1 });
  });

  it("validates edits, clears validation on change, and closes after a successful update", () => {
    mocks.query = { isLoading: false, isError: false, data: page([note]) };
    render(<AgentOwnerNotesPanel agentId="agent-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Edit catatan" }));
    const edit = screen.getByLabelText("Edit catatan pribadi Owner");
    fireEvent.change(edit, { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(screen.getByText("Isi catatan pribadi tidak boleh kosong.")).toBeInTheDocument();

    fireEvent.change(edit, { target: { value: "Catatan terbaru" } });
    expect(screen.queryByText("Isi catatan pribadi tidak boleh kosong.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith(
      { noteId: "note-1", content: "Catatan terbaru" },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(screen.queryByLabelText("Edit catatan pribadi Owner")).not.toBeInTheDocument();
  });

  it("confirms deletion and moves back a page when deleting its final note", () => {
    mocks.query = { isLoading: false, isError: false, data: page([note], 2, 2) };
    render(<AgentOwnerNotesPanel agentId="agent-1" />);
    expect(screen.getByText("Hal 2 / 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Hapus catatan" }));
    expect(screen.getByText("Hapus?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(screen.queryByText("Hapus?")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Hapus catatan" }));
    fireEvent.click(screen.getByRole("button", { name: "Ya, Hapus" }));
    expect(mocks.remove).toHaveBeenCalledWith("note-1", expect.objectContaining({ onSuccess: expect.any(Function), onSettled: expect.any(Function) }));
    expect(mocks.queryCalls.at(-1)).toEqual({ agentId: "agent-1", page: 1 });
  });

  it("advances to the next page when additional notes exist", () => {
    mocks.query = { isLoading: false, isError: false, data: page([note], 1, 2) };
    render(<AgentOwnerNotesPanel agentId="agent-1" />);
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Berikutnya" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(mocks.queryCalls.at(-1)).toEqual({ agentId: "agent-1", page: 2 });
  });
});
