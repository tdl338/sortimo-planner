// Minimal STL reader (ASCII or binary): bounding box, signed volume, triangle count.
export interface StlStats { tris: number; volume: number; min: number[]; max: number[] }

export function stlStats(buf: Uint8Array): StlStats {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  let volume = 0, tris = 0;
  const tri = (a: number[], b: number[], c: number[]) => {
    for (const p of [a, b, c]) for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i], p[i]); max[i] = Math.max(max[i], p[i]); }
    volume += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
    tris++;
  };
  const head = new TextDecoder().decode(buf.subarray(0, 512));
  const n = buf.byteLength >= 84 ? new DataView(buf.buffer, buf.byteOffset).getUint32(80, true) : 0;
  if (buf.byteLength === 84 + n * 50 && n > 0) {
    const dv = new DataView(buf.buffer, buf.byteOffset);
    for (let t = 0; t < n; t++) {
      const o = 84 + t * 50 + 12, v = (k: number) => [0, 1, 2].map((i) => dv.getFloat32(o + k * 12 + i * 4, true));
      tri(v(0), v(1), v(2));
    }
  } else if (head.trimStart().startsWith("solid")) {
    const nums = [...new TextDecoder().decode(buf).matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].map((m) => [+m[1], +m[2], +m[3]]);
    for (let i = 0; i + 2 < nums.length; i += 3) tri(nums[i], nums[i + 1], nums[i + 2]);
  } else throw new Error("unrecognised STL");
  return { tris, volume, min, max };
}
