"use client";

import { useState, type FormEvent } from "react";
import { Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import { useAgentNoteMutations, useAgentNotesQuery } from "@/workspaces/office/features/agent-payments/hooks/agent-payment.hooks";
import { formatIdDate } from "@/shared/lib/formatters";
import { agentOwnerNoteSchema } from "@/workspaces/office/features/agent-payments/schemas/agent-payment.validation";
import type { AgentOwnerNoteItem } from "@/workspaces/office/features/agent-payments/types/agent-payment.types";

interface AgentOwnerNotesPanelProps {
  agentId: string;
}

export function AgentOwnerNotesPanel({ agentId }: AgentOwnerNotesPanelProps) {
  const [page, setPage] = useState(1);
  const [newContent, setNewContent] = useState("");
  const [editingNote, setEditingNote] = useState<AgentOwnerNoteItem | null>(null);
  const [editContent, setEditContent] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const notesQuery = useAgentNotesQuery(agentId, { page, pageSize: 10 });
  const { createNote, updateNote, deleteNote } = useAgentNoteMutations(agentId);

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = agentOwnerNoteSchema.safeParse({ content: newContent });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Catatan tidak boleh kosong.");
      return;
    }
    setFormError(null);
    createNote.mutate(parsed.data.content, { onSuccess: () => setNewContent("") });
  };

  const handleSaveEdit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingNote) return;
    const parsed = agentOwnerNoteSchema.safeParse({ content: editContent });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Catatan tidak boleh kosong.");
      return;
    }
    setFormError(null);
    updateNote.mutate(
      { noteId: editingNote.id, content: parsed.data.content },
      { onSuccess: () => { setEditingNote(null); setEditContent(""); } },
    );
  };

  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Catatan Pribadi Owner</h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-text-muted">
            <Lock className="size-3 shrink-0" />
            Hanya terlihat oleh akun Owner Anda dan tidak memengaruhi saldo kontrak.
          </p>
        </div>
      </div>

      <form onSubmit={handleCreate} className="mt-3 space-y-2">
        <Textarea
          rows={2}
          maxLength={2000}
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          placeholder="Tulis catatan rekam jejak pribadi untuk Agent ini..."
          className="text-sm sm:text-xs"
        />
        {formError && <p className="text-xs text-status-danger-fg">{formError}</p>}
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={createNote.isPending || !newContent.trim()} className="h-9 gap-1.5 text-xs">
            <Plus className="size-3.5" /> {createNote.isPending ? "Menyimpan..." : "Tambah Catatan"}
          </Button>
        </div>
      </form>

      <div className="mt-4">
        <AsyncStateView
          isLoading={notesQuery.isLoading}
          isError={notesQuery.isError}
          error={notesQuery.error}
          data={notesQuery.data}
          isEmpty={(res) => res.data.length === 0}
          onRetry={() => notesQuery.refetch()}
          emptyTitle="Belum ada catatan pribadi"
          emptyDescription="Tambahkan catatan pengingat atau kesepakatan internal kapan saja."
        >
          {(res) => (
            <div className="space-y-2.5">
              {res.data.map((note) => (
                <div key={note.id} className="rounded-lg border border-border bg-canvas/40 p-3">
                  {editingNote?.id === note.id ? (
                    <form onSubmit={handleSaveEdit} className="space-y-2">
                      <Textarea
                        rows={2}
                        maxLength={2000}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="text-sm sm:text-xs"
                      />
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setEditingNote(null)} className="h-8 text-xs">
                          Batal
                        </Button>
                        <Button type="submit" size="sm" disabled={updateNote.isPending} className="h-8 text-xs">
                          Simpan
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <p className="whitespace-pre-wrap text-xs leading-relaxed text-text-primary">{note.content}</p>
                      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-text-muted">
                        <span>{formatIdDate(note.updatedAt)}</span>
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Edit catatan"
                            className="size-9 sm:size-8"
                            onClick={() => { setEditingNote(note); setEditContent(note.content); }}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Hapus catatan"
                            className="size-9 sm:size-8"
                            disabled={deleteNote.isPending}
                            onClick={() => deleteNote.mutate(note.id)}
                          >
                            <Trash2 className="size-3.5 text-status-danger-fg" />
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}

              {res.meta.totalPages > 1 && (
                <div className="flex items-center justify-between pt-1 text-xs">
                  <Button type="button" variant="outline" size="sm" disabled={!res.meta.hasPreviousPage} onClick={() => setPage((p) => p - 1)}>
                    Sebelumnya
                  </Button>
                  <span className="text-text-muted">Hal {res.meta.page} / {res.meta.totalPages}</span>
                  <Button type="button" variant="outline" size="sm" disabled={!res.meta.hasNextPage} onClick={() => setPage((p) => p + 1)}>
                    Berikutnya
                  </Button>
                </div>
              )}
            </div>
          )}
        </AsyncStateView>
      </div>
    </section>
  );
}
