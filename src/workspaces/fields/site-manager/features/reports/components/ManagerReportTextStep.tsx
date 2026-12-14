"use client";
import type { UseFormReturn } from "react-hook-form";
import { useFieldArray, useWatch } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/workspaces/fields/site-manager/shell/ManagerSelect";
import type { ManagerReportValues } from "../schemas/manager-report.schema";
export function ManagerReportTextStep({ form }: { form: UseFormReturn<ManagerReportValues> }) {
  const values = useWatch({ control: form.control });
  const fields = useFieldArray({ control: form.control, name: "bodyBlocks" });
  return <Card className="manager-report-section"><CardContent>
    <h2>Isi Laporan</h2>
    {fields.fields.map((field, index) => <div key={field.id} className="manager-report-block">
      <div className="manager-report-block-toolbar"><Select value={values.bodyBlocks?.[index]?.type} onValueChange={v => form.setValue(`bodyBlocks.${index}.type`, v === "bullet" ? "bullet" : "paragraph", { shouldDirty: true })}>
        <SelectTrigger aria-label={`Jenis bagian ${index + 1}`}><SelectValue>{values.bodyBlocks?.[index]?.type === "bullet" ? "Poin" : "Paragraf"}</SelectValue></SelectTrigger><SelectContent><SelectItem value="paragraph">Paragraf</SelectItem><SelectItem value="bullet">Poin</SelectItem></SelectContent>
      </Select>{fields.fields.length > 1 && <Button type="button" variant="ghost" size="icon" aria-label={`Hapus bagian ${index + 1}`} onClick={() => fields.remove(index)}><Trash2 aria-hidden /></Button>}</div>
      <Textarea aria-label={`Isi bagian ${index + 1}`} placeholder="Tulis penjelasan kondisi lapangan secara jelas…" rows={4} maxLength={5000} {...form.register(`bodyBlocks.${index}.text`)} />
      {form.formState.errors.bodyBlocks?.[index]?.text && <p role="alert" className="text-destructive">{form.formState.errors.bodyBlocks[index]?.text?.message}</p>}
    </div>)}
    {form.formState.errors.bodyBlocks?.message && <p role="alert" className="text-destructive">{form.formState.errors.bodyBlocks.message}</p>}
    <Button type="button" variant="outline" className="manager-add-report-block" disabled={fields.fields.length >= 50} onClick={() => fields.append({ type: "bullet", text: "" })}><Plus aria-hidden />Tambah Poin</Button>
  </CardContent></Card>;
}
