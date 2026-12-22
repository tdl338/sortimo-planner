// T163: a small reader for OpenSCAD's ASCII OFF, the Workshop preview's format. OpenSCAD writes a color per face
// ("3 a b c r g b", 0 to 255) when the generator uses color(); faces with no color() get its default 249 215 44.
// The generator colors parts by an exact RGB (T161, agreed with the planner in T163):
//   dividers + divider label holders [1,0,0]; label shelf, slot card frame, vslot holder [0,1,0]; label text [0,0,1].
// Anything else is the shell (base, walls, lip, scoops).

export const Part = { Shell: 0, Divider: 1, Shelf: 2, Text: 3 } as const;
export type Part = (typeof Part)[keyof typeof Part];
const PARTS: Record<string, Part> = { "255 0 0": Part.Divider, "0 255 0": Part.Shelf, "0 0 255": Part.Text };

export interface OffMesh {
  /** Triangles, not indexed: 9 numbers per triangle. */
  positions: Float32Array;
  /** One Part per triangle. */
  parts: Uint8Array;
  /** False when no face carries a part color: the preview then shows one tint, as for an STL. */
  colored: boolean;
}

export function readOff(data: ArrayBuffer | string): OffMesh {
  const text = typeof data === "string" ? data : new TextDecoder().decode(data);
  // Comments run from # to the end of a line; the rest is whitespace-separated numbers after the "OFF" keyword.
  const lines = text.split("\n");
  let li = 0;
  const next = (): string[] => {
    while (li < lines.length) {
      const l = lines[li++]!.replace(/#.*/, "").trim();
      if (l) return l.split(/\s+/);
    }
    throw new Error("OFF: file ends early");
  };
  let head = next();
  if (!/^C?OFF$/.test(head[0]!)) throw new Error(`OFF: no OFF header (${head[0]})`);
  head = head.length > 1 ? head.slice(1) : next();
  const nv = Number(head[0]), nf = Number(head[1]);
  if (!(nv >= 0 && nf >= 0)) throw new Error("OFF: bad counts");
  const v = new Float64Array(nv * 3);
  for (let i = 0; i < nv; i++) {
    const t = next();
    v[i * 3] = Number(t[0]); v[i * 3 + 1] = Number(t[1]); v[i * 3 + 2] = Number(t[2]);
  }
  const pos: number[] = [], parts: number[] = [];
  let colored = false;
  for (let f = 0; f < nf; f++) {
    const t = next();
    const n = Number(t[0]);
    const part = t.length >= n + 4 ? PARTS[`${t[n + 1]} ${t[n + 2]} ${t[n + 3]}`] ?? Part.Shell : Part.Shell;
    if (part !== Part.Shell) colored = true;
    // A fan from the first corner (OpenSCAD's faces are convex; it writes triangles with manifold).
    const a = Number(t[1]);
    for (let k = 2; k < n; k++) {
      for (const idx of [a, Number(t[k]), Number(t[k + 1])]) pos.push(v[idx * 3]!, v[idx * 3 + 1]!, v[idx * 3 + 2]!);
      parts.push(part);
    }
  }
  return { positions: new Float32Array(pos), parts: new Uint8Array(parts), colored };
}
