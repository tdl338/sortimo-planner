// T218: the generator's answers for unit tests, in place of the rules worker. They are recorded by `npm run golden`
// (scripts/golden-fixtures.mjs): every golden case's PLAN + PROBE lines (golden.json out.rules), and the specs the unit
// tests ask beyond them (rules-answers.json). A spec with no recorded answer throws; see the golden script's header for
// how to add it (RULES_ASKS). Q64: each record also has the FIT table of its spec, and the file the generator's LIMITS;
// importing this module makes them the page's (setLimitsSource, setRulesSource), as plan-client does in the browser.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { setLimitsSource, toDefines, withDefaults, type BinSpec } from "../../src/model/bin.ts";
import { setRulesSource } from "../../src/model/defaults.ts";
import { fitFromLogs, limitsFromLogs, planFromLogs, probesFromLogs, type Answers, type FitRow, type Limits, type PlanAnswer } from "../../src/model/plan.ts";
import { seedAnswer } from "../../src/render/plan-client.ts";

type Rec = { plan: string; probe: string; fit: string } | { error: string };
const dir = fileURLToPath(new URL("./fixtures/", import.meta.url));
const golden = JSON.parse(readFileSync(join(dir, "golden.json"), "utf8")) as { generator: string; cases: { defines: string[]; extra?: unknown; out: { rules?: Rec } }[] };
const own = JSON.parse(readFileSync(join(dir, "rules-answers.json"), "utf8")) as { generator: string; limits: string; answers: Record<string, Rec> };
if (own.generator !== golden.generator) throw new Error("rules-answers.json and golden.json are from different generators: run npm run golden");

const recorded = new Map<string, Rec>(Object.entries(own.answers));
for (const c of golden.cases) if (!c.extra && c.out.rules) recorded.set(c.defines.join(" "), c.out.rules);

const missed = new Map<string, string[]>();
process.on("exit", () => {
  if (process.env.RULES_ASKS && missed.size) writeFileSync(join(process.env.RULES_ASKS, `asks-${process.pid}.json`), JSON.stringify([...missed.values()]));
});

/** The recorded record for a spec, or a throw naming it. */
function recOf(spec: BinSpec, extra: string[] = []): Rec {
  const d = [...toDefines(withDefaults(spec)), ...extra], r = recorded.get(d.join(" "));
  if (r) return r;
  missed.set(d.join(" "), d);
  throw new Error(`no recorded generator answer for ${d.join(" ")}: run RULES_ASKS=<dir> npm run test:unit, then RULES_ASKS=<dir> npm run golden -- --rules-only`);
}

/** The recorded answer, with its probes. */
export function answerOf(spec: BinSpec, extra: string[] = []): PlanAnswer {
  const r = recOf(spec, extra);
  if ("error" in r) return { error: r.error };
  return { plan: planFromLogs([r.plan])!, probes: probesFromLogs([r.probe])! };
}

/** The generator's LIMITS, as recorded. */
export const LIMITS: Limits = limitsFromLogs([own.limits])!;
if (!LIMITS) throw new Error("rules-answers.json has no LIMITS: run npm run golden");
setLimitsSource(() => LIMITS);

/** The recorded FIT table of a spec (its label style and edge, lengths 0.5 to 8 along the edge). */
export function fitOfSpec(spec: BinSpec): FitRow[] {
  const r = recOf(spec);
  if ("error" in r) throw new Error(`the generator refused ${toDefines(withDefaults(spec)).join(" ")}: ${r.error}`);
  return fitFromLogs([r.fit])!;
}
setRulesSource({ fit: fitOfSpec });

/** Answers for model functions that take them. */
export const recordedAnswers: Answers = { plan: (s) => answerOf(s), probe: (s) => answerOf(s), labels: (s) => answerOf(s, ["-D", "probe_labels=true"]) };

/** Puts the recorded answers for these specs in plan-client's memory, for UI code that reads plan-client's `answers`. */
export function seed(...specs: BinSpec[]) {
  for (const s of specs) {
    const r = recOf(s);
    seedAnswer(withDefaults(s), "error" in r ? { error: r.error } : [r.plan, r.probe], golden.generator);
  }
}
