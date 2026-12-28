export type ReportBodyBlock = { type: "paragraph" | "bullet"; text: string };

const BULLET_LINE_RE = /^\s*[-*•]\s+(.*)$/;
const EMPTY_BULLET_RE = /^\s*[-*•]\s*$/;
const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

export function blocksToReportText(blocks: ReportBodyBlock[] | undefined): string {
  if (!blocks?.length) return "";
  let output = "";
  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i]!;
    const line = block.type === "bullet" ? `- ${block.text}` : block.text;
    if (i === 0) {
      output = line;
      continue;
    }
    const prev = blocks[i - 1]!;
    output += prev.type === "bullet" && block.type === "bullet" ? `\n${line}` : `\n\n${line}`;
  }
  return output;
}

export function parseReportTextToBlocks(raw: string): ReportBodyBlock[] {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReportBodyBlock[] = [];
  let paragraphLines: string[] = [];

  const flushParagraph = () => {
    const text = paragraphLines.join("\n").trim();
    if (text) blocks.push({ type: "paragraph", text });
    paragraphLines = [];
  };

  for (const line of lines) {
    if (!line.trim()) {
      flushParagraph();
      continue;
    }
    if (EMPTY_BULLET_RE.test(line)) {
      flushParagraph();
      continue;
    }
    const bulletMatch = line.match(BULLET_LINE_RE);
    if (bulletMatch) {
      flushParagraph();
      const text = bulletMatch[1]?.trim() ?? "";
      if (text) blocks.push({ type: "bullet", text });
      continue;
    }
    paragraphLines.push(line);
  }
  flushParagraph();

  return blocks.length ? blocks : [{ type: "paragraph", text: "" }];
}

export function formatUrgentHeaderDate(isoDate?: string): string {
  if (!isoDate) return "Pilih tanggal kejadian";
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(isoDate) ? new Date(`${isoDate}T00:00:00+07:00`) : new Date(isoDate);
  return Number.isNaN(parsed.getTime()) ? isoDate : shortDateFormatter.format(parsed);
}
