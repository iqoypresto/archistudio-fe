

export interface SiteManagerReportListItem {
  id: string;
  type: "WEEKLY" | "URGENT";
  routineWeekStart: string | null;
  bodyBlocks: Array<{ type: "paragraph" | "bullet"; text: string }>;
  submittedAt: string;
  area: { id: string; code: string; name: string; project: { id: string; code: string; name: string } };
  author?: { id: string; name: string };
  photos?: Array<{ storedFileId: string; contentPath: string; caption: string; position: number }>;
}
