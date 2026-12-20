// Hands a file to the browser as a download (T87). Chromium drops a page's downloads past 10 in about a second
// (the 11th of a quick run of row Downloads never arrived), so downloads go out one by one, at most 9 a second.
// The object URL lives on long enough for a slow disk.
const GAP_MS = 120;
let next = 0;

export function saveFile(blob: Blob, name: string): void {
  const now = performance.now();
  const at = Math.max(now, next);
  next = at + GAP_MS;
  const go = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
  };
  if (at <= now) go(); else setTimeout(go, at - now);
}
