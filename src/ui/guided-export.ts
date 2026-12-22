import { icon } from "./icons.ts";
// GU-06: guided step 4, Export. The export queue inside the step (rows by case, progress, Done or
// Failed with Retry, Rendering, Waiting, Pause, Cancel all, By case / Small first) and a Files
// panel (zip any time, 3MF when all are done, print bed with Edit, magnets, label cards). The run,
// the rows and the file packing are the Export tab's (export.ts): both views show one run.
import type { RenderClient } from "../render/client.ts";
import { caseLabel } from "../model/layout.ts";
import { heightTag } from "./assembly-plan.ts";
import { store } from "../state.ts";
import { wireBedField } from "./bed-field.ts";
import { bedLineHtml, downloadPacked, filesRowsHtml, labelCards, magnetsLine, orderSegHtml, pauseButtonHtml } from "./export-files.ts";
import { exportQueue as q, rowsOfCase, type QueueRow } from "./export.ts";
import { fmtApprox } from "../export/estimate.ts";
import { onPlan } from "../render/plan-client.ts";

const esc = (s: string) => s.replace(/[<>&"]/g, (c) => `&#${c.charCodeAt(0)};`);
const FINISHED = new Set(["done", "failed", "cancelled"]);


/** EX-01: what the bins of a case still cost to render. A bin shared with an earlier case counts there, once. */
const caseMs = (items: { row: QueueRow }[]) => items.reduce((t, i) => t + q.rowMs(i.row), 0);

export function mountExportStep(el: HTMLElement, client: RenderClient) {
  q.sync();
  el.innerHTML = `
    <section class="step-export">
      <h2>Render and export</h2>
      <p class="muted">Each bin renders once, in your browser, one at a time. A big bin can take about a minute. Files are ready as they finish.</p>
      <div class="export-grid">
        <div class="queue-col">
          <div class="actions" id="gx-actions"></div>
          <div id="gx-queue"></div>
        </div>
        <div class="side-col">
          <div class="side-card" id="gx-time"></div>
          <div class="side-card" id="gx-order-card"><h3>Order</h3><div id="gx-order"></div></div>
        <aside class="files panel side-card" aria-label="Files">
          <h3>Files</h3>
          <div id="gx-files"></div>
          <p class="muted" id="gx-file-msg" role="status"></p>
          <p class="bed-line" id="gx-bed"></p>
          <p class="muted" id="gx-magnets"></p>
          <p class="muted" id="gx-cards"></p>
        </aside>
        </div>
      </div>
    </section>`;
  const root = el.firstElementChild as HTMLElement;
  const $ = <T extends HTMLElement>(id: string) => root.querySelector<T>("#" + id)!;
  let editingBed = false;

  const placed = () => q.rows().filter((r) => r.item.placed > 0 && r.item.kind !== "card"); // label cards (I-15) are listed on the Export tab only
  const exported = () => placed().filter((r) => r.picked && !r.item.blocked);

  const drawBed = () => {
    $("gx-bed").innerHTML = bedLineHtml("gx", editingBed);
  };

  const drawQueue = () => {
    if (!root.isConnected) return;
    const f = q.flags(), rows = placed();
    const todo = exported();
    const finished = todo.filter((r) => FINISHED.has(r.status)).length;
    const done = todo.filter((r) => r.status === "done").length;
    const failed = todo.some((r) => r.status === "failed" || r.status === "cancelled");
    const idle = !f.running;
    const startLabel = done === todo.length && todo.length ? "All rendered" : failed && idle ? `Render ${todo.length - done} again` : `Render ${todo.length} bin${todo.length === 1 ? "" : "s"}`;
    $("gx-actions").innerHTML = rows.length ? `
      <button type="button" class="primary" id="gx-start" ${!idle || !todo.length || done === todo.length ? "disabled" : ""}>${startLabel}</button>
      ${pauseButtonHtml("gx", f)}
      <button type="button" class="ghost" id="gx-cancel" ${f.running ? "" : "disabled"}>Cancel all</button>
` : "";
    $("gx-time").innerHTML = rows.length ? `
      <span id="gx-eta" class="time-big">${q.etaText()}</span>
      <progress id="gx-progress" max="${todo.length || 1}" value="${finished}"></progress>
      <span id="gx-count" class="muted" role="status">${f.paused ? "Paused · " : ""}${done} of ${todo.length} done${failed && idle ? " · some did not finish" : ""}</span>` : "";
    $("gx-order").innerHTML = rows.length ? orderSegHtml(f) : "";
    const p = store.project;
    $("gx-queue").innerHTML = rows.length ? p.cases.map((c) => {
      const items = rowsOfCase(p, c, q.rows());
      if (!items.length) return "";
      const ok = items.filter((i) => i.row.status === "done").length;
      return `
      <section class="qcase" data-case="${esc(c.id)}">
        <h3>${esc(caseLabel(p, c))} <span class="muted">${ok} of ${items.length} done</span>${caseMs(items) ? ` <span class="muted case-est">· ${fmtApprox(caseMs(items))}</span>` : ""}</h3>
        <ul class="qrows">${items.map(({ row: r, n }) => `
          <li data-row="${esc(r.item.key)}" data-status="${r.item.blocked ? "blocked" : r.status}">
            ${q.dot(r.item.key)}
            <span class="nm">${esc(r.item.name.replace(/ \(turned to fit\)$/, ""))}${n > 1 ? ` × ${n}` : ""}</span>
            <span class="sz muted">${r.item.kind === "card" ? "card" : `${r.item.spec.footprintX} × ${r.item.spec.footprintY} · ${heightTag(r.item.spec)}${/@turn\d+$/.test(r.item.key) ? ` <span class="chip rot-chip" title="Turned to fit the 120's half column">rotated</span>` : ""}`}</span>
            ${q.bar(r)}
            <span class="est muted">${q.rowMs(r) ? fmtApprox(q.rowMs(r)) : ""}</span>
            <span class="stc">${q.chip(r)}</span>
            <span class="slot">${q.downloadButton(r)}${r.status === "failed" || r.status === "cancelled" ? `<button type="button" class="ghost ico-btn" data-retry="${esc(r.item.key)}" aria-label="Retry ${esc(r.item.file)}" title="Retry">${icon("retry")}</button>` : ""}</span>
            ${r.item.bedWarn ? `<span class="bed-warn warn">${esc(r.item.bedWarn)}</span>` : ""}
          </li>`).join("")}
        </ul>
      </section>`;
    }).join("") : `<p class="muted" id="gx-empty">No bins are placed yet. Go back to Bins and put some in your cases.</p>`;

    // Files: the zip any time something is ready, the 3MF only when nothing is left.
    $("gx-files").innerHTML = filesRowsHtml("gx", todo, f);
    $("gx-magnets").textContent = magnetsLine(todo);
    const cards = labelCards(todo);
    $("gx-cards").textContent = cards.checking ? "Label cards: checking…" : cards.slots + cards.dividers
      ? `Label cards: ${cards.slots} for card slots, ${cards.dividers} for divider holders. Render them in the Workshop (Printed label card).`
      : ""; // M-10: no line when no card is needed
  };

  const download = (format: "zip" | "3mf") => downloadPacked(q.pack, format, (text) => { $("gx-file-msg").textContent = text; });

  wireBedField(root);
  root.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.id === "gx-copies") q.copies(t.checked);
  });
  root.addEventListener("click", (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>("button");
    if (!t) return;
    if (t.id === "gx-start") void q.start(client);
    else if (t.id === "gx-pause") q.setPaused(!q.flags().paused);
    else if (t.id === "gx-cancel") q.cancelAll(client);
    else if (t.dataset.order) q.setOrder(t.dataset.order as "case" | "small");
    else if (t.dataset.retry) q.retry(client, t.dataset.retry);
    else if (t.dataset.dl) q.download(t.dataset.dl);
    else if (t.id === "gx-zip") void download("zip");
    else if (t.id === "gx-3mf") void download("3mf");
    else if (t.id === "gx-bed-edit") { editingBed = true; drawBed(); root.querySelector<HTMLInputElement>("[data-bed=x]")?.focus(); }
    else if (t.id === "gx-bed-ok") { editingBed = false; drawBed(); }
  });

  const offBind = q.bind(drawQueue);
  const offStore = store.subscribe(() => {
    if (!root.isConnected) return;
    q.sync();
    drawQueue();
    if (!editingBed) drawBed();
  });
  const offPlan = onPlan(() => { if (root.isConnected && !q.flags().running && q.rows().some((r) => r.item.checking)) { q.sync(); drawQueue(); } }); // T217: blocks and card counts land
  const tick = setInterval(() => {
    if (!root.isConnected) { clearInterval(tick); offBind(); offStore(); offPlan(); return; }
    for (const r of q.rows()) if (r.status === "rendering") {
      for (const cell of root.querySelectorAll(`li[data-row="${CSS.escape(r.item.key)}"] .st`)) cell.textContent = q.statusText(r);
    }
    const eta = root.querySelector("#gx-eta");
    if (eta && q.flags().running) eta.textContent = q.etaText();
  }, 500);
  drawBed();
  drawQueue();
}
