/** Files the browser saves: spreadsheets (CSV) and a full copy of the data (JSON). Browser only. */
import type { FocusSession } from "./types";
import { AREA_LABEL } from "./utils";

function download(filename: string, type: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000); // Safari still needs it for a moment
}

function csvCell(v: string | number) {
  // Text starting with = + - @ would run as a formula in a spreadsheet, so it gets a leading apostrophe.
  const s = typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function downloadCsv(filename: string, header: string[], rows: (string | number)[][]) {
  download(filename, "text/csv", [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\n"));
}

export function downloadSessions(filename: string, sessions: FocusSession[]) {
  downloadCsv(
    filename,
    ["date", "start", "title", "area", "minutes"],
    sessions.map((s) => [s.date, s.start, s.title, AREA_LABEL[s.area], s.minutes]),
  );
}

export function downloadJson(filename: string, data: unknown) {
  download(filename, "application/json", JSON.stringify(data, null, 2));
}
