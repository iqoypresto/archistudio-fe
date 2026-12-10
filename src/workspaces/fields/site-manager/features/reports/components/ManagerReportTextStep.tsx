"use client";
import type { UseFormReturn } from "react-hook-form";
import { useFieldArray, useWatch } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/workspaces/fields/site-manager/shell/ManagerSelect";
import type { ManagerReportValues } from "../schemas/manager-report.schema";
interface Props { form: UseFormReturn<ManagerReportValues>; urgent: boolean; maxDate: string; locked: boolean; areas: { id: string; name: string }[]; areaLabel?: string }
export function ManagerReportTextStep({ form, urgent, maxDate, locked, areas, areaLabel }: Props) {
  const values = useWatch({ control: form.control });
  const fields = useFieldArray({ control: form.control, name: "bodyBlocks" });
  return <section className="space-y-4 rounded-xl border bg-surface p-4">
    <h2 className="font-semibold">Keterangan laporan</h2>
    <label className="block space-y-2">Area
      {locked ? <p>{areaLabel ?? "Memeriksa konteks area…"}</p> : <Select value={values.areaId} onValueChange={v => form.setValue("areaId", v ?? "", { shouldDirty: true })}>
        <SelectTrigger className="min-h-11"><SelectValue placeholder="Pilih area">{areas.find(a => a.id === values.areaId)?.name ?? "Pilih area"}</SelectValue></SelectTrigger>
        <SelectContent>{areas.map(a => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}</SelectContent>
      </Select>}
    </label>
    {urgent && <label className="block space-y-2">Tanggal kejadian<Input type="date" max={maxDate} disabled={locked} {...form.register("eventDate")} /></label>}
    {fields.fields.map((field, index) => <div key={field.id} className="space-y-2 border-t pt-3">
      <div className="flex justify-between gap-2"><Select value={values.bodyBlocks?.[index]?.type} onValueChange={v => form.setValue(`bodyBlocks.${index}.type`, v === "bullet" ? "bullet" : "paragraph", { shouldDirty: true })}>
        <SelectTrigger aria-label={`Jenis bagian ${index + 1}`} className="min-h-11"><SelectValue>{values.bodyBlocks?.[index]?.type === "bullet" ? "Poin" : "Paragraf"}</SelectValue></SelectTrigger><SelectContent><SelectItem value="paragraph">Paragraf</SelectItem><SelectItem value="bullet">Poin</SelectItem></SelectContent>
      </Select><Button type="button" variant="outline" disabled={fields.fields.length === 1} onClick={() => fields.remove(index)}>Hapus</Button></div>
      <Textarea aria-label={`Isi bagian ${index + 1}`} rows={5} maxLength={5000} {...form.register(`bodyBlocks.${index}.text`)} />
      {form.formState.errors.bodyBlocks?.[index]?.text && <p role="alert" className="text-destructive">{form.formState.errors.bodyBlocks[index]?.text?.message}</p>}
    </div>)}
    <Button type="button" variant="outline" disabled={fields.fields.length >= 50} onClick={() => fields.append({ type: "bullet", text: "" })}>Tambah bagian</Button>
  </section>;
}
