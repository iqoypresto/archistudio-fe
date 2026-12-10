import { redirect } from "next/navigation";
export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ projectId?: string; page?: string; type?: string }> }) {
 const input = await searchParams; const query = new URLSearchParams({ tab: "history" });
 if (input.projectId && /^[0-9a-f-]{36}$/i.test(input.projectId)) query.set("projectId", input.projectId);
 if (input.page && /^\d+$/.test(input.page)) query.set("page", input.page);
 if (["WEEKLY", "URGENT"].includes(input.type ?? "")) query.set("type", input.type!);
 redirect(`/fields/site-manager/reports?${query}`);
}
