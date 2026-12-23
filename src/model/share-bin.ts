// T142 (A35, Q50): the share link as compact bytes, on top of the Lane O packing (O-02).
// File and autosave stay JSON; only the link uses this. No backwards compatibility (Q47).
//
// Layout (all integers are unsigned LEB128 varints unless said otherwise):
//   format byte (FORMAT, FORMAT_NAMED or FORMAT_LABELS)
//   name: str · bedX, bedY: num
//   types: count, then each { name: str, tint: opt str, versions: count, each { n, day, note: opt str, spec } }
//   cases: count, then each { kind: str, name: opt str (FORMAT 4 and 5), lidSpots: opt list of (case index + 1, 0 = empty),
//          placements: count, each { head = rot/90 | loose << 2, x: num, y: num,
//                                    linked: type index, version (T192: a ref; the layout is unchanged from FORMAT 3) · loose: name: opt str, tint: opt str, spec } }
//   spec = mask of the fields that differ from DEFAULT_BIN (bit i = SPEC_KEYS[i]), then each set non-boolean
//          field as a tagged value (a set boolean is simply the opposite of its default)
//          FORMAT 5 only, after that: labels (0 = no list, else count + 1, then each { head = face | kind << 2 |
//          compartment << 4, [col, row], text: opt str }) and cullenectWidth (0 = Auto, else 1 and num)
//   num  = zigzag varint of value × 20, low bit 0; or low bit 1 and a float64 for anything finer than 0.05
//   str  = byte length + UTF-8
//   day  = days since 1970-01-01 (createdAt is kept to the day, O-02)
import { DEFAULT_BIN, type BinSpec } from "./bin.ts";
import { LABEL_KINDS, labelList } from "./labels.ts";
import { SCHEMA_VERSION, designBin, type CaseInstance, type LibraryBin, type Placement, type Project, type Rot } from "./project.ts";
import type { CaseKind } from "./cases.ts";

export const FORMAT = 3;
/** T264: FORMAT 4 adds a case name (opt str) after each case's kind. It is written only when a case has a name, so every other link stays byte for byte as before. */
export const FORMAT_NAMED = 4;
/** T248: FORMAT 5 is FORMAT 4 plus each spec's labels list. It is written only when a bin has one, so every other link stays as before. */
export const FORMAT_LABELS = 5;
const FACE_CODES = ["back", "front", "left", "right"] as const;
/** Field order is DEFAULT_BIN's; add new fields at its end. */
const SPEC_KEYS = Object.keys(DEFAULT_BIN) as (keyof BinSpec)[];
const DAY = 86_400_000;

class Out {
  private b: number[] = [];
  byte(n: number) { this.b.push(n & 255); }
  uint(n: number) {
    if (!Number.isSafeInteger(n) || n < 0) throw new Error(`bad uint ${n}`);
    while (n >= 128) { this.byte((n % 128) | 128); n = Math.floor(n / 128); }
    this.byte(n);
  }
  num(v: number) {
    const t = Math.round(v * 20);
    if (Number.isSafeInteger(t) && Math.abs(t) < 2 ** 40 && Math.abs(t - v * 20) < 1e-9) this.uint((t < 0 ? -t * 2 - 1 : t * 2) * 2);
    else { this.uint(1); const f = new DataView(new ArrayBuffer(8)); f.setFloat64(0, v); for (let i = 0; i < 8; i++) this.byte(f.getUint8(i)); }
  }
  str(s: string) { const u = new TextEncoder().encode(s); this.uint(u.length); for (const c of u) this.byte(c); }
  opt(s: string | undefined) { if (s === undefined) this.uint(0); else { this.uint(1); this.str(s); } }
  /** A tagged value: 0 false, 1 true, 2 num, 3 str, 4 array, 5 null. */
  val(v: unknown) {
    if (v === false || v === true) this.uint(v ? 1 : 0);
    else if (typeof v === "number") { this.uint(2); this.num(v); }
    else if (typeof v === "string") { this.uint(3); this.str(v); }
    else if (Array.isArray(v)) { this.uint(4); this.uint(v.length); for (const x of v) this.val(x); }
    else if (v === null) this.uint(5);
    else throw new Error("bad value");
  }
  bytes() { return Uint8Array.from(this.b); }
}

class In {
  private i = 0;
  private b: Uint8Array;
  constructor(b: Uint8Array) { this.b = b; }
  byte() { if (this.i >= this.b.length) throw new Error("cut off"); return this.b[this.i++]!; }
  uint() {
    let n = 0, m = 1;
    for (;;) { const c = this.byte(); n += (c & 127) * m; if (c < 128) return n; m *= 128; if (m > 2 ** 49) throw new Error("bad uint"); }
  }
  num() {
    const z = this.uint();
    if (z === 1) { const f = new DataView(new ArrayBuffer(8)); for (let i = 0; i < 8; i++) f.setUint8(i, this.byte()); return f.getFloat64(0); }
    if (z % 2) throw new Error("bad num");
    const h = z / 2;
    return (h % 2 ? -(h + 1) / 2 : h / 2) / 20;
  }
  str() {
    const n = this.uint();
    if (this.i + n > this.b.length) throw new Error("cut off");
    const s = new TextDecoder("utf-8", { fatal: true }).decode(this.b.subarray(this.i, this.i + n));
    this.i += n;
    return s;
  }
  opt() { return this.uint() ? this.str() : undefined; }
  val(depth = 0): unknown {
    switch (this.uint()) {
      case 0: return false;
      case 1: return true;
      case 2: return this.num();
      case 3: return this.str();
      case 4: { if (depth > 4) throw new Error("too deep"); const n = this.uint(); return Array.from({ length: n }, () => this.val(depth + 1)); }
      case 5: return null;
      default: throw new Error("bad value");
    }
  }
  done() { return this.i === this.b.length; }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function writeLabels(o: Out, s: BinSpec) {
  if (s.labels === undefined) o.uint(0);
  else {
    const list = labelList(s.labels);
    o.uint(list.length + 1);
    for (const e of list) {
      o.uint(FACE_CODES.indexOf(e.face) + LABEL_KINDS.indexOf(e.kind) * 4 + (e.col === undefined ? 0 : 16));
      if (e.col !== undefined) { o.uint(e.col); o.uint(e.row!); }
      o.opt(e.text);
    }
  }
  if (s.cullenectWidth) { o.uint(1); o.num(s.cullenectWidth); } else o.uint(0);
}

function readLabels(r: In): Partial<BinSpec> {
  const out: Partial<BinSpec> = {}, n = r.uint();
  if (n) out.labels = labelList(Array.from({ length: n - 1 }, () => {
    const head = r.uint();
    if (head > 31) throw new Error("bad label");
    const cell = head >= 16 ? { col: r.uint(), row: r.uint() } : {};
    return { ...cell, face: FACE_CODES[head % 4], kind: LABEL_KINDS[Math.floor(head / 4) % 4], text: r.opt() };
  }));
  if (r.uint()) out.cullenectWidth = r.num();
  return out;
}

function writeSpec(o: Out, s: BinSpec, listed: boolean) {
  let mask = 0;
  SPEC_KEYS.forEach((k, i) => { if (s[k] !== undefined && !same(s[k], DEFAULT_BIN[k])) mask += 2 ** i; });
  o.uint(mask);
  SPEC_KEYS.forEach((k, i) => { if (Math.floor(mask / 2 ** i) % 2 && typeof DEFAULT_BIN[k] !== "boolean") o.val(s[k]); });
  if (listed) writeLabels(o, s);
}

function readSpec(r: In, listed: boolean): BinSpec {
  const mask = r.uint(), s: Record<string, unknown> = {};
  if (mask >= 2 ** SPEC_KEYS.length) throw new Error("bad spec");
  SPEC_KEYS.forEach((k, i) => {
    if (!(Math.floor(mask / 2 ** i) % 2)) return;
    const d = DEFAULT_BIN[k];
    s[k] = typeof d === "boolean" ? !d : r.val();
  });
  return { ...DEFAULT_BIN, ...s, ...(listed ? readLabels(r) : {}) } as BinSpec;
}

/** The project as link bytes (before deflate). */
export function toShareBytes(p: Project): Uint8Array {
  const o = new Out();
  const types = new Map(p.library.map((b, i) => [b.id, i]));
  const cases = new Map(p.cases.map((c, i) => [c.id, i]));
  const specs = [...p.library.flatMap((b) => b.versions.map((v) => v.bin.spec)), ...p.cases.flatMap((c) => c.placements.flatMap((q) => (q.bin ? [q.bin.spec] : [])))];
  const listed = specs.some((x) => x.labels !== undefined);
  const named = listed || p.cases.some((c) => !!c.name?.trim());
  o.byte(listed ? FORMAT_LABELS : named ? FORMAT_NAMED : FORMAT);
  o.str(p.name); o.num(p.settings.bedX); o.num(p.settings.bedY);
  o.uint(p.library.length);
  for (const b of p.library) {
    const d = designBin(b); // the design's name and tint are written once, from its latest version
    o.str(d.name); o.opt(d.tint);
    o.uint(b.versions.length);
    for (const v of b.versions) {
      o.uint(v.n);
      const t = Date.parse(v.createdAt.slice(0, 10));
      o.uint(Number.isFinite(t) && t >= 0 ? Math.floor(t / DAY) : 0);
      o.opt(v.note); writeSpec(o, v.bin.spec, listed);
    }
  }
  o.uint(p.cases.length);
  for (const c of p.cases) {
    o.str(c.kind);
    if (named) o.opt(c.name?.trim() || undefined);
    if (!c.lidSpots) o.uint(0);
    else { o.uint(1); o.uint(c.lidSpots.length); for (const s of c.lidSpots) o.uint(s === null ? 0 : (cases.get(s) ?? -1) + 1); }
    o.uint(c.placements.length);
    for (const q of c.placements) {
      o.uint(q.rot / 90 + (q.bin ? 4 : 0));
      o.num(q.x); o.num(q.y);
      if (q.bin) { o.opt(q.bin.name || undefined); o.opt(q.bin.tint); writeSpec(o, q.bin.spec, listed); }
      else { const t = types.get(q.ref.id); if (t === undefined) throw new Error("a placed bin whose type is missing"); o.uint(t); o.uint(q.ref.version); }
    }
  }
  return o.bytes();
}

/** Link bytes -> a project document for migrate() and the shape check. Throws on anything malformed. */
export function fromShareBytes(u8: Uint8Array): Project {
  const r = new In(u8);
  const format = r.byte();
  if (format !== FORMAT && format !== FORMAT_NAMED && format !== FORMAT_LABELS) throw new Error("unknown link format");
  const listed = format === FORMAT_LABELS;
  const name = r.str(), bedX = r.num(), bedY = r.num();
  const library: LibraryBin[] = Array.from({ length: r.uint() }, (_, i) => {
    const b: LibraryBin = { id: String(i), versions: [] };
    const name = r.str(), tint = r.opt();
    b.versions = Array.from({ length: r.uint() }, () => {
      const n = r.uint(), createdAt = new Date(r.uint() * DAY).toISOString().slice(0, 10), note = r.opt();
      return { n, ...(note !== undefined ? { note } : {}), createdAt, bin: { spec: readSpec(r, listed), name, ...(tint !== undefined ? { tint } : {}) } };
    });
    return b;
  });
  const nCases = r.uint();
  const cases: CaseInstance[] = Array.from({ length: nCases }, (_, i) => {
    const c: CaseInstance = { id: String(i), kind: r.str() as CaseKind, placements: [] };
    if (format !== FORMAT) { const nm = r.opt(); if (nm) c.name = nm; }
    if (r.uint()) c.lidSpots = Array.from({ length: r.uint() }, () => { const s = r.uint(); return s === 0 ? null : String(s - 1); });
    c.placements = Array.from({ length: r.uint() }, (): Placement => {
      const head = r.uint();
      if (head > 7) throw new Error("bad placement");
      const rot = ((head % 4) * 90) as Rot, x = r.num(), y = r.num();
      if (head >= 4) {
        const nm = r.opt(), tint = r.opt();
        return { id: "", x, y, rot, bin: { spec: readSpec(r, listed), name: nm ?? "", ...(tint !== undefined ? { tint } : {}) } };
      }
      const t = r.uint();
      return { id: "", x, y, rot, ref: { id: String(t), version: r.uint() } };
    });
    return c;
  });
  if (!r.done()) throw new Error("trailing bytes");
  for (const c of cases) if (c.lidSpots?.some((s) => s !== null && Number(s) >= nCases)) throw new Error("bad lid spot");
  return { schemaVersion: SCHEMA_VERSION, name, settings: { bedX, bedY }, library, cases };
}
