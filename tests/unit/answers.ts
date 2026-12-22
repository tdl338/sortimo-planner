// T218: the generator's answers for unit tests, in place of the rules worker. They are recorded by `npm run golden`
// (scripts/golden-fixtures.mjs): every golden case's PLAN + PROBE lines (golden.json out.rules), and the specs the unit
// tests ask beyond them (rules-answers.json). A spec with no recorded answer throws; see the golden script's header for
// how to add it (RULES_ASKS).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { toDefines, withDefaults, type BinSpec } from "../../src/model/bin.ts";
import { planFromLogs, probesFromLogs, type Answers, type PlanAnswer } from "../../src/model/plan.ts";
import { seedAnswer } from "../../src/render/plan-client.ts";

type Rec = { plan: string; probe: string } | { error: string };
const dir = fileURLToPath(new URL("./fixtures/", import.meta.url));
const golden = JSON.parse(readFileSync(join(dir, "golden.json"), "utf8")) as { generator: string; cases: { defines: string[]; extra?: unknown; out: { rules?: Rec } }[] };
const own = JSON.parse(readFileSync(join(dir, "rules-answers.json"), "utf8")) as { generator: string; answers: Record<string, Rec> };
if (own.generator !== golden.generator) throw new Error("rules-answers.json and golden.json are from different generators: run npm run golden");

const recorded = new Map<string, Rec>(Object.entries(own.answers));
for (const c of golden.cases) if (!c.extra && c.out.rules) recorded.set(c.defines.join(" "), c.out.rules);

const missed = new Map<string, string[]>();
process.on("exit", () => {
  if (process.env.RULES_ASKS && missed.size) writeFileSync(join(process.env.RULES_ASKS, `asks-${process.pid}.json`), JSON.stringify([...missed.values()]));
});

/** The recorded record for a spec, or a throw naming it. */
function recOf(spec: BinSpec): Rec {
  const d = toDefines(withDefaults(spec)), r = recorded.get(d.join(" "));
  if (r) return r;
  missed.set(d.join(" "), d);
  throw new Error(`no recorded generator answer for ${d.join(" ")}: run RULES_ASKS=<dir> npm run test:unit, then RULES_ASKS=<dir> npm run golden -- --rules-only`);
}

/** The recorded answer, with its probes. */
export function answerOf(spec: BinSpec): PlanAnswer {
  const r = recOf(spec);
  if ("error" in r) return { error: r.error };
  return { plan: planFromLogs([r.plan])!, probes: probesFromLogs([r.probe])! };
}

/** Answers for model functions that take them. */
export const recordedAnswers: Answers = { plan: answerOf, probe: answerOf };

/** Puts the recorded answers for these specs in plan-client's memory, for UI code that reads plan-client's `answers`. */
export function seed(...specs: BinSpec[]) {
  for (const s of specs) {
    const r = recOf(s);
    seedAnswer(withDefaults(s), "error" in r ? { error: r.error } : [r.plan, r.probe], golden.generator);
  }
}
