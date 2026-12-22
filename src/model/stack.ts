// T144 (A36): 120s stack. A 320/330 lid has two spots for a 120 (CASES.lidSpots); a 120 has one spot on
// top for another 120 (chains allowed: a 120 on a 120 on a 320 lid). Spots live in CaseInstance.lidSpots,
// one case id or null each. A case never sits on itself, and no stack may loop.
import { CASES, type CaseKind } from "./cases.ts";
import type { CaseInstance, Project } from "./project.ts";

/** How many 120s fit on top of a case of this kind: 2 on a 320/330 lid, 1 on a 120. */
export const spotCount = (kind: CaseKind): number => CASES[kind].lidSpots || (kind === "120" ? 1 : 0);

/** The case's spots, always spotCount long. */
export const spotsOf = (c: CaseInstance): (string | null)[] =>
  Array.from({ length: spotCount(c.kind) }, (_, i) => c.lidSpots?.[i] ?? null);

/** Where a case sits: the host and the spot, or null when it stands on its own. */
export function hostOf(p: Project, id: string): { host: CaseInstance; i: number } | null {
  for (const c of p.cases) { const i = spotsOf(c).indexOf(id); if (i >= 0) return { host: c, i }; }
  return null;
}

/** The cases under this one, nearest first (stops at a loop or a missing case). */
export function below(p: Project, id: string): CaseInstance[] {
  const out: CaseInstance[] = [], seen = new Set([id]);
  for (let h = hostOf(p, id); h && !seen.has(h.host.id); h = hostOf(p, h.host.id)) { seen.add(h.host.id); out.push(h.host); }
  return out;
}

/** May the 120 `smallId` go on a spot of `hostId`? Not on itself, and not on anything that stands on it. */
export function canStack(p: Project, smallId: string, hostId: string): boolean {
  const small = p.cases.find((c) => c.id === smallId), host = p.cases.find((c) => c.id === hostId);
  if (!small || !host || small.kind !== "120" || spotCount(host.kind) === 0 || smallId === hostId) return false;
  return !below(p, hostId).some((c) => c.id === smallId);
}

/** The 120 on top of a 120, or undefined. */
export const onTop = (p: Project, c: CaseInstance): CaseInstance | undefined => {
  const id = c.kind === "120" ? spotsOf(c)[0] : null;
  return id ? p.cases.find((x) => x.id === id && x.kind === "120") : undefined;
};

/** Takes a case off whatever spot it is on (call before placing it elsewhere). */
export function unstack(p: Project, id: string) {
  for (const c of p.cases) if (c.lidSpots?.includes(id)) c.lidSpots = c.lidSpots.map((s) => (s === id ? null : s));
}

/** Puts the 120 on spot i of host; it leaves its old spot. Refused (false) when it would loop or sit on itself. */
export function stack(p: Project, smallId: string, hostId: string, i: number): boolean {
  if (!canStack(p, smallId, hostId)) return false;
  const host = p.cases.find((c) => c.id === hostId)!;
  if (i < 0 || i >= spotCount(host.kind)) return false;
  unstack(p, smallId);
  const sp = spotsOf(host); sp[i] = smallId; host.lidSpots = sp;
  return true;
}

/** Removes a case and clears every spot that pointed at it (what stood on it stands on its own). */
export function removeCase(p: Project, id: string) {
  p.cases = p.cases.filter((x) => x.id !== id);
  unstack(p, id);
}
