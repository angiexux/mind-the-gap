// One administration's deals: portrait, totals, technology mix, map and the deal list.
import { ADMINS, ADMIN_COLOR, LIFECYCLE_COLOR, LIFECYCLE_SHORT, STAGE_COLOR, STAGE_SHORT, TECHS, TECH_COLOR, colorOf, esc, kpis, monthLabel, pct, usd, LIFECYCLE, STAGES } from "../data.js";
import { hbars } from "../charts.js";
import { dealMap } from "../map.js";
import { ARROW, kpi, pill } from "../ui.js";

const pick = arg => (arg === "Trump" ? "Trump" : "Biden");

export default {
  html(ctx, arg) {
    const a = pick(arg), other = a === "Biden" ? "Trump" : "Biden", P = ADMINS[a], c = ADMIN_COLOR[a];
    const ds = ctx.book.deals.filter(d => d.admin === a).sort((x, y) => (y.amount ?? -1) - (x.amount ?? -1)), k = kpis(ds);
    const bars = (key, list, colors, short) => hbars(list.map(s => ({ label: short?.[s] ?? s, parts: [{ v: ds.filter(d => d[key] === s).length, color: colors[s] ?? "#a8a29e", label: "deals" }] })).filter(r => r.parts[0].v), { fmt: v => `${v}` });
    return `<div class="admin-head" style="--c:${c}">
      <img src="${P.img}" alt="Official portrait of ${esc(P.name)}" />
      <div><span class="portrait-title">${esc(P.title)}</span><h1 class="display">${esc(P.name)}</h1><p class="muted">${esc(P.term)} · ${k.n} federal energy actions first announced by this administration</p>
        <div class="row mt"><a class="outline btn-s" href="#admin/${other}">Compare: ${other}-era deals ${ARROW}</a><a class="outline btn-s" href="#analysis">Biden vs Trump analysis</a></div></div>
    </div>
    <div class="kpis">
      ${kpi("Federal actions", k.n, `${k.recipients} recipients`, "dark")}
      ${kpi("Announced", usd(k.amt), `${k.priced} deals with a dollar figure`)}
      ${kpi("Confirmed disbursed", usd(k.disb), `${pct(k.share)} of announced`, "hot")}
      ${kpi("Signed or further", k.signedN, usd(k.signedAmt))}
      ${kpi("Cancelled", k.cancelled, `${k.restructured} restructured`)}
      ${kpi("Operating", k.operating, "projects on line")}
    </div>
    <div class="grid-map">
      <div class="map"><div class="map-el" id="admin-map"></div><div class="map-legend">${TECHS.filter(t => ds.some(d => d.tech === t)).map(t => `<span><i class="dot" style="--c:${TECH_COLOR[t]}"></i>${esc(t)}</span>`).join("")}<span class="dim">Size = announced amount</span></div></div>
      <div class="stack">
        <div class="card"><h3 class="chart-h">Technologies<small>Number of deals</small></h3>${bars("tech", TECHS, TECH_COLOR)}</div>
        <div class="card"><h3 class="chart-h">Money stage</h3>${bars("lifecycle", [...LIFECYCLE, "Unclear"], LIFECYCLE_COLOR, LIFECYCLE_SHORT)}</div>
        <div class="card"><h3 class="chart-h">Project stage</h3>${bars("stage", STAGES, STAGE_COLOR, STAGE_SHORT)}</div>
      </div>
    </div>
    <div class="card mt"><h3 class="chart-h">${a}-era deals<small>Largest first · click a deal to open it</small></h3>
      <div class="table-scroll tbl-box"><table class="tbl"><thead><tr><th>Deal</th><th class="l">Technology</th><th class="l">Agency</th><th>Announced</th><th>Disbursed</th><th class="l">Money stage</th><th class="l">Project stage</th><th>Date</th></tr></thead><tbody>
      ${ds.map(d => `<tr class="click" data-id="${esc(d.id)}"><td class="l wrap"><b>${esc(d.title)}</b><small>${esc(d.recipient)} · ${esc(d.region)}</small></td>
        <td class="l"><span class="dot" style="--c:${TECH_COLOR[d.tech] ?? "#a8a29e"}"></span> ${esc(d.tech)}</td><td class="l">${esc(d.agencyGroup)}</td><td>${usd(d.amount)}</td><td>${d.disbursedKnown ? usd(d.disbursed) : "n/d"}</td>
        <td class="l">${pill(LIFECYCLE_SHORT[d.lifecycle] ?? d.lifecycle, colorOf(LIFECYCLE_COLOR, d.lifecycle))}</td><td class="l">${pill(STAGE_SHORT[d.stage] ?? d.stage, colorOf(STAGE_COLOR, d.stage))}</td><td>${monthLabel(d.date)}</td></tr>`).join("")}
      </tbody></table></div></div>`;
  },
  mount(ctx, root, arg) {
    const a = pick(arg), ds = ctx.book.deals.filter(d => d.admin === a);
    dealMap(root.querySelector("#admin-map"), ds, { onPick: id => ctx.go(`deal/${id}`) });
    root.querySelector(".dash-main").addEventListener("click", e => { const t = e.target.closest("tr[data-id]"); if (t) ctx.go(`deal/${t.dataset.id}`); });
  },
};
