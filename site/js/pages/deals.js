import { LIFECYCLE, LIFECYCLE_COLOR, LIFECYCLE_SHORT, STAGES, STAGE_COLOR, STAGE_SHORT, ADMIN_COLOR, TECHS, TECH_COLOR, colorOf, esc, kpis, monthLabel, needsReview, pct, staleDays, uniq, usd } from "../data.js";
import { dealMap, COLOR_MODES } from "../map.js";
import { hbars } from "../charts.js";
import { kpi, meter, pageHead, pill } from "../ui.js";

const COLS = [
  ["title", "Deal", "l"], ["tech", "Technology", "l"], ["minerals", "Critical minerals", "l"], ["agencyGroup", "Agency", "l"], ["instrument", "Instrument", "l"],
  ["amount", "Announced", ""], ["disbursed", "Disbursed", ""], ["lifecycle", "Money stage", "l"], ["stage", "Project stage", "l"], ["admin", "Admin.", "l"], ["date", "Announced on", ""], ["updateDate", "Last update", ""],
];

function filtered(ctx) {
  const f = ctx.ui.filters, q = f.q.trim().toLowerCase();
  return ctx.book.deals.filter(d =>
    (f.admin === "All" || d.admin === f.admin) && (!f.agency || d.agencyGroup === f.agency) && (!f.lifecycle || d.lifecycle === f.lifecycle) &&
    (!f.stage || d.stage === f.stage) && (!f.tech || d.tech === f.tech) && (!f.mineral || (f.mineral === "__none" ? !d.mineralList.length : d.mineralList.includes(f.mineral))) &&
    (!f.review || needsReview(d)) &&
    (!q || [d.title, d.recipient, d.technology, d.tech, d.minerals, d.agency, d.program, d.region, d.update, d.txStatus].some(x => x.toLowerCase().includes(q))));
}
function sorted(ctx, rows) {
  const [k, dir] = ctx.ui.sort;
  return rows.slice().sort((a, b) => { const x = a[k], y = b[k]; if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return (x instanceof Date ? x - y : typeof x === "number" ? x - y : String(x).localeCompare(String(y))) * dir; });
}

const kpiRow = ds => { const k = kpis(ds); return kpi("Deals", k.n, `${k.recipients} recipients`, "dark") + kpi("Announced", usd(k.amt), "headline ceilings") + kpi("Confirmed disbursed", usd(k.disb), `${pct(k.share)} of announced`, "hot") + kpi("Signed or further", k.signedN, usd(k.signedAmt)) + kpi("Cancelled", k.cancelled, `${k.restructured} restructured`) + kpi("Need review", k.review, "no update in 6 months"); };

function tableHtml(ctx, ds) {
  const [sk, dir] = ctx.ui.sort;
  if (!ds.length) return `<p class="empty">No deals match these filters.</p>`;
  return `<div class="table-scroll tbl-box"><table class="tbl"><thead><tr>${COLS.map(([k, l, c]) => `<th class="sort ${c}" data-sort="${k}">${l}${sk === k ? (dir > 0 ? " ▲" : " ▼") : ""}</th>`).join("")}</tr></thead><tbody>
  ${ds.map(d => { const age = staleDays(d); return `<tr class="click" data-id="${esc(d.id)}">
    <td class="l wrap"><b>${esc(d.title)}</b><small>${esc(d.project ? d.recipient : "")}${d.project ? " · " : ""}${esc(d.region || d.country)}</small></td>
    <td class="l"><span class="dot" style="--c:${colorOf(TECH_COLOR, d.tech)}"></span> ${esc(d.tech)}<small>${esc(d.technology)}</small></td>
    <td class="l wrap" style="min-width:150px">${d.mineralList.length ? esc(d.mineralList.join(", ")) : `<span class="dim">None linked</span>`}${d.mineralRole && d.mineralList.length ? `<small>${esc(d.mineralRole)}</small>` : ""}</td><td class="l">${esc(d.agencyGroup)}</td><td class="l">${esc(d.instrument)}</td>
    <td>${usd(d.amount)}</td>
    <td><span class="score">${d.disbursedKnown ? meter(d.amount ? (d.disbursed ?? 0) / d.amount : 0) : ""}<b>${d.disbursedKnown ? usd(d.disbursed) : "n/d"}</b></span></td>
    <td class="l">${pill(LIFECYCLE_SHORT[d.lifecycle] ?? d.lifecycle, colorOf(LIFECYCLE_COLOR, d.lifecycle))}</td>
    <td class="l">${pill(STAGE_SHORT[d.stage] ?? d.stage, colorOf(STAGE_COLOR, d.stage))}</td>
    <td class="l"><span class="dot" style="--c:${colorOf(ADMIN_COLOR, d.admin)}"></span> ${esc(d.admin)}</td>
    <td>${monthLabel(d.date)}</td>
    <td>${d.updateDate ? monthLabel(d.updateDate) : "—"}${needsReview(d) ? `<small style="color:var(--pal-rust)">${age == null ? "no update logged" : `${age} days old`}</small>` : ""}</td>
  </tr>`; }).join("")}</tbody></table></div>`;
}

function sideHtml(ds) {
  const by = (key, list, colors, short) => list.map(s => ({ label: short[s] ?? s, parts: [{ v: ds.filter(d => d[key] === s).length, color: colors[s], label: "deals" }] })).filter(r => r.parts[0].v);
  return `<div class="card"><h3 class="chart-h">Technology</h3>${hbars(by("tech", TECHS, TECH_COLOR, {})) || '<p class="empty">—</p>'}</div>
  <div class="card"><h3 class="chart-h">Money stage<small>Where the federal support stands</small></h3>${hbars(by("lifecycle", [...LIFECYCLE, "Unclear"], LIFECYCLE_COLOR, LIFECYCLE_SHORT)) || '<p class="empty">—</p>'}</div>
  <div class="card"><h3 class="chart-h">Project stage<small>What is happening on site</small></h3>${hbars(by("stage", STAGES, STAGE_COLOR, STAGE_SHORT)) || '<p class="empty">—</p>'}</div>`;
}

function csv(ds) {
  const keys = ["title", "recipient", "tech", "technology", "minerals", "mineralRole", "country", "region", "agency", "instrument", "amount", "disbursed", "lifecycle", "stage", "admin", "date", "updateDate", "txStatus", "projectStatus", "update", "source"];
  const cell = v => { const s = v instanceof Date ? v.toISOString().slice(0, 10) : v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [keys.join(","), ...ds.map(d => keys.map(k => cell(d[k])).join(","))].join("\n");
}

export default {
  html(ctx) {
    const b = ctx.book, f = ctx.ui.filters, ds = b.deals;
    const opt = (list, cur, all, label = x => x) => `<option value="">${all}</option>${list.map(x => `<option value="${esc(x)}" ${x === cur ? "selected" : ""}>${esc(label(x))}</option>`).join("")}`;
    return `${pageHead("Deal tracker", "Every deal, <em>one row</em>", "Each row is one federal action: a grant, loan, permit, contract or selection for award. Click a deal for its money stage, project stage, latest update and source.",
      `<div class="row"><button class="outline btn-s" data-act="csv">Export CSV</button><a class="primary btn-s" href="#projects">View by project</a></div>`)}
    <div class="kpis" id="kpis">${kpiRow(filtered(ctx))}</div>
    <div class="filters">
      <input type="search" id="q" placeholder="Search deal, company, technology, mineral, place…" value="${esc(f.q)}" />
      <div class="segment" role="group" aria-label="Administration">${["All", "Biden", "Trump"].map(a => `<button data-admin="${a}" class="${f.admin === a ? "on" : ""}">${a}</button>`).join("")}</div>
      <select id="agency">${opt(uniq(ds.map(d => d.agencyGroup)), f.agency, "All agencies")}</select>
      <select id="tech">${opt(TECHS.filter(x => ds.some(d => d.tech === x)), f.tech, "All technologies")}</select>
      <select id="mineral"><option value="">Any critical mineral</option>${uniq(ds.flatMap(d => d.mineralList)).map(m => `<option value="${esc(m)}" ${m === f.mineral ? "selected" : ""}>${esc(m)} (${ds.filter(d => d.mineralList.includes(m)).length})</option>`).join("")}<option value="__none" ${f.mineral === "__none" ? "selected" : ""}>No mineral linked (${ds.filter(d => !d.mineralList.length).length})</option></select>
      <select id="lifecycle">${opt(LIFECYCLE.filter(s => ds.some(d => d.lifecycle === s)), f.lifecycle, "Any money stage", s => LIFECYCLE_SHORT[s])}</select>
      <select id="stage">${opt(STAGES.filter(s => ds.some(d => d.stage === s)), f.stage, "Any project stage", s => STAGE_SHORT[s])}</select>
      <label class="row small" style="gap:6px"><input type="checkbox" id="review" ${f.review ? "checked" : ""}/> Needs review</label>
      <button class="link small" data-act="reset">Reset</button>
    </div>
    <div class="grid-map">
      <div class="map"><div class="map-el" id="deal-map"></div>
        <div class="map-tools">${Object.entries(COLOR_MODES).map(([k, m]) => `<button data-color="${k}" class="${ctx.ui.color === k ? "on" : ""}">${m.label}</button>`).join("")}</div>
        <div class="map-legend" id="legend"></div>
      </div>
      <div class="stack" id="side">${sideHtml(filtered(ctx))}</div>
    </div>
    <div class="card mt"><div class="row between"><h3 class="chart-h">Deals<small id="count"></small></h3></div><div id="table"></div></div>`;
  },
  mount(ctx, root) {
    const f = ctx.ui.filters, $ = s => root.querySelector(s);
    const map = dealMap($("#deal-map"), filtered(ctx), { onPick: id => ctx.go(`deal/${id}`), mode: ctx.ui.color });
    const legend = () => { $("#legend").innerHTML = COLOR_MODES[ctx.ui.color].legend.map(([l, c]) => `<span><i class="dot" style="--c:${c}"></i>${esc(l)}</span>`).join("") + `<span class="dim">Size = announced amount</span>`; };
    const update = () => {
      const ds = filtered(ctx);
      $("#kpis").innerHTML = kpiRow(ds); $("#side").innerHTML = sideHtml(ds);
      $("#table").innerHTML = tableHtml(ctx, sorted(ctx, ds)); $("#count").textContent = `${ds.length} of ${ctx.book.deals.length} shown · click a row to open the deal`;
      map.setDeals(ds);
    };
    legend(); update();
    $("#q").addEventListener("input", e => { f.q = e.target.value; update(); });
    for (const k of ["agency", "tech", "mineral", "lifecycle", "stage"]) $(`#${k}`).addEventListener("change", e => { f[k] = e.target.value; update(); });
    $("#review").addEventListener("change", e => { f.review = e.target.checked; update(); });
    $(".dash-main").addEventListener("click", e => {   // .dash-main is rebuilt on every render, so listeners never pile up
      const t = e.target.closest("[data-admin],[data-color],[data-sort],[data-act],tr[data-id]");
      if (!t) return;
      if (t.dataset.admin) { f.admin = t.dataset.admin; root.querySelectorAll("[data-admin]").forEach(b => b.classList.toggle("on", b === t)); update(); }
      else if (t.dataset.color) { ctx.ui.color = t.dataset.color; root.querySelectorAll("[data-color]").forEach(b => b.classList.toggle("on", b === t)); map.setMode(t.dataset.color); legend(); }
      else if (t.dataset.sort) { const k = t.dataset.sort; ctx.ui.sort = [k, ctx.ui.sort[0] === k ? -ctx.ui.sort[1] : (["title", "tech", "minerals", "agencyGroup", "instrument", "admin"].includes(k) ? 1 : -1)]; update(); }
      else if (t.dataset.act === "reset") { Object.assign(f, { q: "", admin: "All", agency: "", lifecycle: "", stage: "", tech: "", mineral: "", review: false }); ctx.render(); }
      else if (t.dataset.act === "csv") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv(sorted(ctx, filtered(ctx)))], { type: "text/csv" })); a.download = "us-energy-deals.csv"; a.click(); }
      else if (t.dataset.id) ctx.go(`deal/${t.dataset.id}`);
    });
  },
};
