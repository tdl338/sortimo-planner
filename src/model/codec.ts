// Project <-> JSON file and share link (S-01). Everything that comes in goes
// through migrate() and a shape check, because files and links come from
// other people and outlive the code. Share links: #p=<base64url(deflate-raw(json))>.
import { CASES } from "./cases.ts";
import { migrate, type Project } from "./project.ts";

export const FILE_EXT = ".sortimo.json";
export const SHARE_PREFIX = "p=";

export const toFileText = (p: Project) => JSON.stringify(p, null, 2) + "\n";

/** Parses and checks a project; throws an Error with a short reason. */
export function parseProject(text: string): Project {
  let doc: unknown;
  try { doc = JSON.parse(text); } catch { throw new Error("Not a project file (not JSON)."); }
  return checkShape(migrate(doc));
}

function checkShape(p: Project): Project {
  const bad = (why: string): never => { throw new Error(`Project file is damaged: ${why}.`); };
  if (typeof p.name !== "string") bad("no name");
  if (!Array.isArray(p.library)) bad("no library");
  if (!Array.isArray(p.cases)) bad("no cases");
  if (!p.settings || typeof p.settings.bedX !== "number" || typeof p.settings.bedY !== "number") bad("no print bed settings");
  for (const b of p.library) {
    if (typeof b?.id !== "string" || typeof b.name !== "string" || !Array.isArray(b.versions) || !b.versions.length) bad("a library bin without versions");
    for (const v of b.versions) {
      if (typeof v?.n !== "number" || !v.spec || typeof v.spec !== "object") bad(`bin "${b.name}" has a bad version`);
      // Fields added to BinSpec later were filled with their defaults by migrate().
    }
  }
  for (const c of p.cases) {
    if (typeof c?.id !== "string" || !(c.kind in CASES) || !Array.isArray(c.placements)) bad("a case of unknown kind");
    if (c.lidSpots !== undefined && (!Array.isArray(c.lidSpots) || c.lidSpots.length > CASES[c.kind].lidSpots || c.lidSpots.some((s) => s !== null && typeof s !== "string"))) bad("bad lid spots");
    for (const q of c.placements) {
      if (!q || typeof q.x !== "number" || typeof q.y !== "number" || ![0, 90, 180, 270].includes(q.rot)) bad("a bad placement");
      if (q.spec !== undefined) {
        if (typeof q.spec !== "object" || q.binId !== undefined) bad("a bad loose bin");
      } else {
        if (typeof q.binId !== "string" || typeof q.version !== "number") bad("a bad placement");
        const b = p.library.find((x) => x.id === q.binId);
        if (!b || !b.versions.some((v) => v.n === q.version)) bad("a placed bin whose type or version is missing");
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

/** Code for the share link (without "#p="). */
export async function encodeShare(p: Project): Promise<string> {
  return toB64url(await pipe(new TextEncoder().encode(JSON.stringify(p)), new CompressionStream("deflate-raw")));
}

export async function decodeShare(code: string): Promise<Project> {
  let text: string;
  try {
    text = new TextDecoder().decode(await pipe(fromB64url(code.trim()), new DecompressionStream("deflate-raw")));
  } catch {
    throw new Error("This share link is broken or cut off.");
  }
  return parseProject(text);
}

/** True when a project has nothing in it worth asking about before replacing. */
export const isEmpty = (p: Project) => !p.library.length && !p.cases.length;
