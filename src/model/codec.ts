// Project <-> JSON file and share link (S-01). Everything that comes in goes
// through migrate() and a shape check, because files and links come from
// other people and outlive the code. Share links: #p=<base64url(deflate-raw(json))>.
import { DEFAULT_BIN, type BinSpec } from "./bin.ts";
import { spotCount } from "./stack.ts";
import { CASES } from "./cases.ts";
import { migrate, type Project } from "./project.ts";
import { fromShareBytes, toShareBytes } from "./share-bin.ts";

export const FILE_EXT = ".sortimo.json";
export const SHARE_PREFIX = "p=";

export const toFileText = (p: Project) => JSON.stringify(p, null, 2) + "\n";

/** Parses and checks a project; throws an Error with a short reason. */
export function parseProject(text: string): Project {
  let doc: unknown;
  try { doc = JSON.parse(text); } catch { throw new Error("Not a project file (not JSON)."); }
  return checkProject(doc);
}

const checkProject = (doc: unknown) => checkShape(migrate(doc));

function checkShape(p: Project): Project {
  const bad = (why: string): never => { throw new Error(`Project file is damaged: ${why}.`); };
  if (typeof p.name !== "string") bad("no name");
  if (!Array.isArray(p.library)) bad("no library");
  if (!Array.isArray(p.cases)) bad("no cases");
  if (!p.settings || typeof p.settings.bedX !== "number" || typeof p.settings.bedY !== "number") bad("no print bed settings");
  for (const b of p.library) {
    if (typeof b?.id !== "string" || !Array.isArray(b.versions) || !b.versions.length) bad("a library bin without versions");
    for (const v of b.versions) {
      if (typeof v?.n !== "number" || !v.bin?.spec || typeof v.bin.spec !== "object") bad("a library bin has a bad version");
      // Fields added to BinSpec later were filled with their defaults by migrate().
    }
  }
  for (const c of p.cases) {
    if (typeof c?.id !== "string" || !(c.kind in CASES) || !Array.isArray(c.placements)) bad("a case of unknown kind");
    if (c.name !== undefined && typeof c.name !== "string") bad("a case name is not text");
    if (c.lidSpots !== undefined && (!Array.isArray(c.lidSpots) || c.lidSpots.length > spotCount(c.kind) || c.lidSpots.some((s) => s !== null && typeof s !== "string"))) bad("bad lid spots");
    for (const q of c.placements) {
      if (!q || typeof q.x !== "number" || typeof q.y !== "number" || ![0, 90, 180, 270].includes(q.rot)) bad("a bad placement");
      if (q.bin !== undefined) {
        if (typeof q.bin !== "object" || !q.bin.spec || typeof q.bin.spec !== "object" || q.ref !== undefined) bad("a bad loose bin");
      } else {
        if (!q.ref || typeof q.ref.id !== "string" || typeof q.ref.version !== "number") bad("a bad placement");
        const b = p.library.find((x) => x.id === q.ref!.id);
        if (!b || !b.versions.some((v) => v.n === q.ref!.version)) bad("a placed bin whose type or version is missing");
      }
    }
  }
  return p;
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

const toB64url = (u8: Uint8Array) => {
  let s = "";
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64url = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

/** O-02: a spec without the fields that equal DEFAULT_BIN; withDefaults() puts them back on load. */
const packSpec = (s: BinSpec) => {
  const d = DEFAULT_BIN as unknown as Record<string, unknown>, out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s)) if (JSON.stringify(v) !== JSON.stringify(d[k])) out[k] = v;
  return out;
};

/**
 * O-02: what the share link carries. The file and autosave keep everything; the link leaves out
 * default spec fields, placement ids and `edited`, shortens type and case ids to 0, 1, 2 … (also in
 * binId and lidSpots), and cuts createdAt to the day. decodeShare fills it back in (migrate()).
 */
export function packShare(p: Project): unknown {
  const types = new Map(p.library.map((b, i) => [b.id, String(i)]));
  const cases = new Map(p.cases.map((c, i) => [c.id, String(i)]));
  return {
    schemaVersion: p.schemaVersion, name: p.name, settings: p.settings,
    library: p.library.map((b) => ({ ...b, id: types.get(b.id), versions: b.versions.map((v) => ({ ...v, bin: { ...v.bin, spec: packSpec(v.bin.spec) }, createdAt: v.createdAt.slice(0, 10) })) })),
    cases: p.cases.map((c) => ({
      ...c, id: cases.get(c.id),
      ...(c.lidSpots ? { lidSpots: c.lidSpots.map((s) => (s === null ? null : cases.get(s) ?? null)) } : {}),
      placements: c.placements.map(({ id: _id, ...q }) => (q.bin ? { ...q, bin: { ...q.bin, spec: packSpec(q.bin.spec) } } : { ...q, ref: { ...q.ref, id: types.get(q.ref!.id) ?? q.ref!.id } })),
    })),
  };
}

/** Link bytes: 0 = raw, 1 = deflate-raw, then the T142 binary project. */
const RAW = 0, DEFLATED = 1;

/** Code for the share link (without "#p="). T142: binary, deflated only when that is shorter. */
export async function encodeShare(p: Project): Promise<string> {
  const raw = toShareBytes(p), z = await pipe(raw, new CompressionStream("deflate-raw"));
  const [mode, body] = z.length < raw.length ? [DEFLATED, z] : [RAW, raw];
  const out = new Uint8Array(body.length + 1);
  out[0] = mode; out.set(body, 1);
  return toB64url(out);
}

export async function decodeShare(code: string): Promise<Project> {
  const broken = () => new Error("This share link is broken or cut off.");
  let u8: Uint8Array;
  try { u8 = fromB64url(code.trim()); } catch { throw broken(); }
  let doc: unknown;
  try {
    const body = u8.subarray(1);
    if (u8[0] !== RAW && u8[0] !== DEFLATED) throw broken();
    doc = fromShareBytes(u8[0] === DEFLATED ? await pipe(body, new DecompressionStream("deflate-raw")) : body);
  } catch {
    // A link from before T142 was deflated JSON: it opens far enough to say it is too old (Q47).
    let text: string;
    try { text = new TextDecoder().decode(await pipe(u8, new DecompressionStream("deflate-raw"))); JSON.parse(text); } catch { throw broken(); }
    return parseProject(text);
  }
  return checkProject(doc);
}

/** True when a project has no work in it. Saved bins alone don't count: every project lists all of them. */
export const isEmpty = (p: Project) => !p.cases.length;
