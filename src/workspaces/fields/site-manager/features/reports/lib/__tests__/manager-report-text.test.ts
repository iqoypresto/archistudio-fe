import { describe, expect, it } from "vitest";
import { blocksToReportText, formatUrgentHeaderDate, parseReportTextToBlocks } from "../manager-report-text";

describe("manager-report-text", () => {
  it("parses paragraphs and bullet lines prefixed with -, *, or •", () => {
    const input = [
      "Progres minggu ini lancar:",
      "- Plafon selesai 80%",
      "• Keramik menunggu kiriman",
      "* Cat dinding area kasir",
      "",
      "Kendala di lapangan selesai ditangani.",
    ].join("\n");

    expect(parseReportTextToBlocks(input)).toEqual([
      { type: "paragraph", text: "Progres minggu ini lancar:" },
      { type: "bullet", text: "Plafon selesai 80%" },
      { type: "bullet", text: "Keramik menunggu kiriman" },
      { type: "bullet", text: "Cat dinding area kasir" },
      { type: "paragraph", text: "Kendala di lapangan selesai ditangani." },
    ]);
  });

  it("ignores empty bullet lines and returns one empty paragraph when blank", () => {
    expect(parseReportTextToBlocks("- \n   \n• ")).toEqual([{ type: "paragraph", text: "" }]);
    expect(parseReportTextToBlocks("")).toEqual([{ type: "paragraph", text: "" }]);
  });

  it("serializes existing bodyBlocks back to editable text", () => {
    expect(blocksToReportText([
      { type: "paragraph", text: "Kondisi baik." },
      { type: "bullet", text: "Poin 1" },
      { type: "bullet", text: "Poin 2" },
      { type: "paragraph", text: "Penutup." },
    ])).toBe("Kondisi baik.\n\n- Poin 1\n- Poin 2\n\nPenutup.");
    expect(blocksToReportText([])).toBe("");
  });

  it("formats ISO urgent dates into Indonesian short labels", () => {
    expect(formatUrgentHeaderDate("2026-12-29")).toMatch(/29 Des 2026/);
    expect(formatUrgentHeaderDate("")).toBe("Pilih tanggal kejadian");
    expect(formatUrgentHeaderDate("not-a-date")).toBe("not-a-date");
  });
});
