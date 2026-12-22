// O-11 / O-12: the three choices for a changed linked bin in the guided steps (as the Workshop's O-09/O-10 cards):
// New version (this bin moves to it), Update vN for all n bins (overwritten in place), or Only this bin (it turns loose).
import type { BinSpec } from "../model/bin.ts";
import { placed, specOf } from "../model/layout.ts";
import { addVersion, latest, specChanges } from "../model/library.ts";
import { designBin } from "../model/project.ts";
import { newId, store } from "../state.ts";
import { askScope, binFor, nextCopyName } from "./ask-scope.ts";

const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
export type Choice = "new" | "update" | "this";

/** Asks what to do with `to` for placement `id` in `caseId`, applies it, then calls `after` (the choice, or null on Cancel).
 *  A60: "Update vN" asks a second time when another project places vN; `copy` is this project's own copy, if it took one. */
export function askThree(caseId: string, id: string, to: BinSpec, what: string, after: (ch: Choice | null, copy?: { id: string; name: string }) => void) {
  const p = store.project, pl = p.cases.find((c) => c.id === caseId)?.placements.find((q) => q.id === id);
  const bin = pl?.ref ? p.library.find((b) => b.id === pl.ref!.id) : undefined;
  if (!pl?.ref || !bin) return after(null);
  const n = pl.ref.version, k = p.cases.reduce((m, c) => m + c.placements.filter((q) => q.ref?.id === bin.id && q.ref.version === n).length, 0);
  const dname = designBin(bin).name;
  let dlg = document.getElementById("gl-save") as HTMLDialogElement | null;
  if (!dlg) { dlg = document.createElement("dialog"); dlg.id = "gl-save"; dlg.className = "gl-save"; dlg.setAttribute("aria-labelledby", "gl-save-title"); document.body.append(dlg); }
  dlg.innerHTML = `<h3 id="gl-save-title">${esc(what)} of ${esc(dname)}</h3>
    <p class="muted small">This bin is linked to ${esc(dname)} v${n}. Where should the change go?</p>
    <div class="gl-save-choices">
      <button type="button" data-ch="new" id="gl-ch-new"><b>New version v${latest(bin).n + 1}</b><span class="muted small">This bin moves to it. The other bins stay on their version.</span></button>
      <button type="button" data-ch="update" id="gl-ch-update"><b>${k === 1 ? `Update v${n} (1 bin)` : `Update v${n} for all ${k} bins`}</b><span class="muted small">Every bin on v${n} changes.</span></button>
      <button type="button" data-ch="this" id="gl-ch-this"><b>Only this bin</b><span class="muted small">Only this bin changes; it is no longer linked to v${n}.</span></button>
    </div>
    <div class="gl-save-foot"><button type="button" data-ch="cancel" id="gl-ch-cancel">Cancel</button></div>`;
  const d = dlg, project = store.id;
  let answered = false;
  d.onclick = (ev) => {
    const ch = (ev.target as Element).closest<HTMLElement>("[data-ch]")?.dataset.ch;
    if (!ch) return;
    answered = true;
    d.close();
    if (ch === "cancel" || store.id !== project) return after(null);
    if (ch === "update") {
      const copy = newId("bin");
      return askScope({ binId: bin.id, title: `Update v${n} of ${dname}`, here: `This project gets its own copy, "${nextCopyName(dname)}", with the change.`, others: store.otherUses(bin.id, n) }, (scope) => {
        if (!scope) return after(null);
        let name = "";
        store.update((p) => {
          const b = binFor(p, bin.id, scope, copy), v = b.versions.find((x) => x.n === n);
          if (v) v.bin.spec = structuredClone(to);
          name = designBin(b).name;
        });
        after("update", scope === "here" ? { id: copy, name } : undefined);
      });
    }
    store.update((p) => {
      const c = p.cases.find((x) => x.id === caseId), q = c?.placements.find((x) => x.id === id), b = p.library.find((x) => x.id === bin.id);
      const from = q && specOf(p.library, q);
      if (!c || !q || !b || !from) return;
      if (ch === "new") q.ref = { id: b.id, version: addVersion(p, b.id, to, specChanges(from, to).join(", ")) };
      else {
        const rp = placed(p, q)!;
        c.placements[c.placements.indexOf(q)] = { id, bin: { spec: structuredClone(to), name: rp.name, ...(rp.tint !== undefined ? { tint: rp.tint } : {}) }, x: q.x, y: q.y, rot: q.rot };
      }
    });
    after(ch as Choice);
  };
  d.onclose = () => { if (!answered) { answered = true; after(null); } }; // Escape
  d.showModal();
}
