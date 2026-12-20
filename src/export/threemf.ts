// STL -> indexed mesh -> one 3MF (3MF Core spec 1.x, 2015/02 namespace).
// One <object> per distinct bin and one build <item> per copy, laid out on a
// grid so the copies don't all sit at the origin. Vertices are shared by
// coordinate so the mesh stays manifold for slicers.
import { zip } from "./zip.ts";

export interface Mesh { vertices: Float64Array; triangles: Uint32Array; min: number[]; max: number[] }

const round = (v: number) => Math.round(v * 1e5) / 1e5;

/** Reads binary or ASCII STL into a mesh with shared vertices. */
export function parseStl(buf: ArrayBuffer | Uint8Array): Mesh {
  const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const n = u8.byteLength >= 84 ? dv.getUint32(80, true) : 0;
  const verts: number[] = [];
  const tris: number[] = [];
  const index = new Map<string, number>();
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  const vertex = (x: number, y: number, z: number) => {
    x = round(x); y = round(y); z = round(z);
    const key = `${x},${y},${z}`;
    let i = index.get(key);
    if (i === undefined) {
      i = verts.length / 3;
      index.set(key, i);
      verts.push(x, y, z);
      if (x < min[0]!) min[0] = x; if (x > max[0]!) max[0] = x;
      if (y < min[1]!) min[1] = y; if (y > max[1]!) max[1] = y;
      if (z < min[2]!) min[2] = z; if (z > max[2]!) max[2] = z;
    }
    return i;
  };
  const tri = (a: number, b: number, c: number) => { if (a !== b && b !== c && a !== c) tris.push(a, b, c); };

  if (n > 0 && u8.byteLength === 84 + n * 50) {
    for (let t = 0; t < n; t++) {
      const o = 84 + t * 50 + 12;
      const v = (k: number) => vertex(dv.getFloat32(o + k * 12, true), dv.getFloat32(o + k * 12 + 4, true), dv.getFloat32(o + k * 12 + 8, true));
      tri(v(0), v(1), v(2));
    }
  } else {
    const text = new TextDecoder().decode(u8);
    if (!text.trimStart().startsWith("solid")) throw new Error("Not an STL file.");
    const re = /vertex\s+(\S+)\s+(\S+)\s+(\S+)/g;
    const ids: number[] = [];
    for (let m; (m = re.exec(text)); ) {
      ids.push(vertex(+m[1]!, +m[2]!, +m[3]!));
      if (ids.length === 3) { tri(ids[0]!, ids[1]!, ids[2]!); ids.length = 0; }
    }
  }
  if (!tris.length) throw new Error("STL has no triangles.");
  return { vertices: Float64Array.from(verts), triangles: Uint32Array.from(tris), min, max };
}

export interface ThreeMfObject { name: string; mesh: Mesh; copies: number }

const esc = (s: string) => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);
const GAP_MM = 10;

/** Build-plate positions: a near-square grid of copies, each sitting on z=0. */
export function layoutItems(objs: ThreeMfObject[]): { objectId: number; tx: number; ty: number; tz: number }[] {
  const copies = objs.flatMap((o, i) => Array.from({ length: o.copies }, () => i));
  if (!copies.length) return [];
  const cell = Math.max(...objs.map((o) => Math.max(o.mesh.max[0]! - o.mesh.min[0]!, o.mesh.max[1]! - o.mesh.min[1]!))) + GAP_MM;
  const cols = Math.ceil(Math.sqrt(copies.length));
  return copies.map((i, k) => {
    const m = objs[i]!.mesh;
    return { objectId: i + 1, tx: (k % cols) * cell - m.min[0]!, ty: Math.floor(k / cols) * cell - m.min[1]!, tz: -m.min[2]! };
  });
}

export function modelXml(objs: ThreeMfObject[], title = ""): string {
  const out: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>\n',
    '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n',
  ];
  if (title) out.push(` <metadata name="Title">${esc(title)}</metadata>\n`);
  out.push(" <resources>\n");
  objs.forEach((o, i) => {
    out.push(`  <object id="${i + 1}" type="model" name="${esc(o.name)}"><mesh><vertices>\n`);
    const v = o.mesh.vertices;
    for (let k = 0; k < v.length; k += 3) out.push(`<vertex x="${v[k]}" y="${v[k + 1]}" z="${v[k + 2]}"/>\n`);
    out.push("</vertices><triangles>\n");
    const t = o.mesh.triangles;
    for (let k = 0; k < t.length; k += 3) out.push(`<triangle v1="${t[k]}" v2="${t[k + 1]}" v3="${t[k + 2]}"/>\n`);
    out.push("</triangles></mesh></object>\n");
  });
  out.push(" </resources>\n <build>\n");
  for (const it of layoutItems(objs))
    out.push(`  <item objectid="${it.objectId}" transform="1 0 0 0 1 0 0 0 1 ${round(it.tx)} ${round(it.ty)} ${round(it.tz)}"/>\n`);
  out.push(" </build>\n</model>\n");
  return out.join("");
}

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>
`;
const RELS = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>
`;

export async function threeMf(objs: ThreeMfObject[], title = ""): Promise<Blob> {
  const enc = new TextEncoder();
  const blob = await zip([
    { name: "[Content_Types].xml", data: enc.encode(CONTENT_TYPES) },
    { name: "_rels/.rels", data: enc.encode(RELS) },
    { name: "3D/3dmodel.model", data: enc.encode(modelXml(objs, title)) },
  ]);
  return new Blob([blob], { type: "model/3mf" });
}
