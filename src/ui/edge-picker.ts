// GU-04: label-edge picture picker. Four cards (hinge / handle / left / right), each a small
// top view of a bin with the label bar on that edge. Plain radios inside, so forms read it as before.
import { EDGE_LABEL, type Edge } from "../model/bin.ts";
import { halfStripSides } from "../model/layout.ts";
import type { Project } from "../model/project.ts";

const EDGES: Edge[] = ["back", "front", "left", "right"];
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

// Top view: hinge (back) at the top, handle (front) at the bottom, as in the plan.
function mini(e: Edge): string {
  const W = 44, H = 34, x = 4, y = 4, w = W - 8, h = H - 8, t = 6;
  const bar = { back: [x, y, w, t], front: [x, y + h - t, w, t], left: [x, y, t, h], right: [x + w - t, y, t, h] }[e];
  return `<svg class="ep-mini" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="ep-body"/>` +
    `<rect x="${bar[0]}" y="${bar[1]}" width="${bar[2]}" height="${bar[3]}" rx="2" class="ep-bar"/></svg>`;
}

export function edgePickerHtml(name: string, current: Edge, o: { disabled?: boolean; rotated?: string } = {}): string {
  const cards = EDGES.map((e) => `<label class="ep-card" data-edge="${e}"><input type="radio" name="${name}" value="${e}"${current === e ? " checked" : ""}${o.disabled ? " disabled" : ""}>` +
    `${mini(e)}<span>${cap(EDGE_LABEL[e])}</span></label>`).join("");
  const note = o.rotated ? `<p class="ep-rotated" role="note"><b>Rotated to fit.</b> ${o.rotated} The label edge is your choice, separate from the rotation.</p>` : "";
  return `${note}<div class="edge-picker" role="radiogroup" aria-label="Label edge">${cards}</div>`;
}

/** PL-02: the "Rotated to fit" text when a copy of this bin sits turned in a 120's half column, else "". */
export function rotatedNote(p: Project, binId: string, foot: { footprintX: number; footprintY: number }): string {
  for (const c of p.cases) {
    if (c.kind !== "120") continue;
    const q = c.placements.find((q) => q.ref?.id === binId && halfStripSides(foot, q.rot).includes("left"));
    if (q) return `The 120's half column is on the left, so this bin is turned ${q.rot}°.`;
  }
  return "";
}
