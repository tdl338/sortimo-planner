// T218 (Q64): number fields whose range the generator asserts (wall and divider thickness) take min/max from its
// LIMITS echo. Mark them data-limit="wall" | "divider"; until LIMITS is known they have no min/max (the generator's
// refusal says what is wrong), and they get them when LIMITS lands.
import { currentLimits } from "../model/bin.ts";
import { onPlan } from "../render/plan-client.ts";

export type LimitName = "wall" | "divider";

/** ` data-limit="wall" min="1" max="2.5"` for a field's markup (no min/max while LIMITS is not known). */
export function limitAttrs(name: LimitName): string {
  const r = currentLimits()?.[name];
  return ` data-limit="${name}"` + (r ? ` min="${r.min}" max="${r.max}"` : "");
}

/** Sets min/max on root's data-limit fields now and whenever an answer lands, until root leaves the page. */
export function followLimits(root: HTMLElement) {
  const apply = () => {
    const lim = currentLimits();
    if (!lim) return;
    for (const i of root.querySelectorAll<HTMLInputElement>("input[data-limit]")) {
      const r = lim[i.dataset.limit as LimitName];
      if (r) { i.min = String(r.min); i.max = String(r.max); }
    }
  };
  apply();
  if (currentLimits()) return;
  const off = onPlan(() => { if (!root.isConnected) { off(); return; } if (currentLimits()) { apply(); off(); } });
}
