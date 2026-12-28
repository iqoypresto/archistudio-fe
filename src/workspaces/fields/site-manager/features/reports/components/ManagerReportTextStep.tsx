"use client";
import { useRef, useState, type KeyboardEvent } from "react";
import type { UseFormReturn } from "react-hook-form";
import { ListPlus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Textarea } from "@/shared/components/ui/textarea";
import type { ManagerReportValues } from "../schemas/manager-report.schema";
import { blocksToReportText, parseReportTextToBlocks } from "../lib/manager-report-text";

export function ManagerReportTextStep({ form, urgent = false }: { form: UseFormReturn<ManagerReportValues>; urgent?: boolean }) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(() => blocksToReportText(form.getValues("bodyBlocks")));

  function updateText(next: string) {
    setText(next);
    form.setValue("bodyBlocks", parseReportTextToBlocks(next), {
      shouldDirty: true,
      shouldValidate: form.formState.isSubmitted,
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) return;
    const target = event.currentTarget;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    const lineStart = text.lastIndexOf("\n", start - 1) + 1;
    const currentLine = text.slice(lineStart, start);

    if (/^\s*[-*•]\s*$/.test(currentLine)) {
      event.preventDefault();
      const next = text.slice(0, lineStart) + text.slice(end);
      updateText(next);
      requestAnimationFrame(() => target.setSelectionRange(lineStart, lineStart));
      return;
    }
    if (/^\s*[-*•]\s+.+/.test(currentLine)) {
      event.preventDefault();
      const insert = "\n- ";
      const next = text.slice(0, start) + insert + text.slice(end);
      const caret = start + insert.length;
      updateText(next);
      requestAnimationFrame(() => target.setSelectionRange(caret, caret));
    }
  }

  function insertBullet() {
    const prefix = !text.trim() ? "- " : text.endsWith("\n") ? "- " : "\n- ";
    const next = `${text}${prefix}`;
    updateText(next);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(next.length, next.length);
    });
  }

  const blockErrors = form.formState.errors.bodyBlocks;
  const firstItemError = Array.isArray(blockErrors)
    ? blockErrors.find(item => item?.text?.message)?.text?.message
    : undefined;
  const errorMessage = firstItemError ?? blockErrors?.message;

  return (
    <Card className="manager-report-section">
      <CardContent>
        <div className="manager-report-text-heading">
          <div>
            <h2>Isi Laporan</h2>
            <p className="manager-report-helper">Awali baris dengan &quot;- &quot; untuk membuat poin.</p>
          </div>
          <Button type="button" variant="outline" size="sm" className="manager-insert-bullet-btn" onClick={insertBullet}>
            <ListPlus aria-hidden />Poin
          </Button>
        </div>
        <Textarea
          ref={inputRef}
          aria-label="Isi laporan"
          placeholder={urgent
            ? "Contoh: Pipa utama di dapur bocor sejak pagi.\n- Area kerja sementara dihentikan\n- Menunggu teknisi plumbing"
            : "Contoh: Progres minggu ini berjalan lancar.\n- Plafon area dapur selesai 80%\n- Keramik dinding menunggu kiriman"}
          rows={6}
          maxLength={50000}
          value={text}
          onChange={e => updateText(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
      </CardContent>
    </Card>
  );
}
