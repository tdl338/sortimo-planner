// "What's new" (A19): one line per shipped backlog row, newest first, shown on
// About. Add an entry with every deploy.
export interface NewsItem { date: string; id: string; text: string }

export const WHATS_NEW: NewsItem[] = [
  { date: "2026-12-20", id: "WS-06", text: "Workshop bar shows whether the bin is saved and placed, where it fits, and places it in one click." },
  { date: "2026-12-20", id: "WS-01", text: "Workshop draws a live 3D preview of the bin as you change fields, no render needed." },
  { date: "2026-12-20", id: "WS-10", text: "Footprint capped at 8 x 6 cells (one side at most 6); 7 x 7 and 8 x 8 are blocked with a reason." },
  { date: "2026-12-20", id: "WS-09", text: "A bin too big for the print bed now warns in the workshop, the export list and the planner Checks." },
  { date: "2026-12-20", id: "WS-08", text: "Print bed size (X x Y mm) can be set in the workshop and on Export; saved with the project." },
  { date: "2026-12-20", id: "T40", text: "Edges named as you see them: hinge (back), handle (front), left, right. WebKit renders in the background again." },
];
