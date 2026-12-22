// Biden vs Trump comparisons, computed from the deal rows. Shared by the landing page and the Analysis page.
import { ADMIN_COLOR, INSTRUMENT_COLOR, LIFECYCLE, LIFECYCLE_COLOR, LIFECYCLE_SHORT, STAGES, STAGE_COLOR, STAGE_SHORT, TECHS, TECH_COLOR, amountBy, byAdmin, colorOf, countBy, kpis, pct, quarters, uniq, usd } from "./data.js";
import { groupedBars, hbars, legend, shareBars, stackedColumns } from "./charts.js";

export const B = ADMIN_COLOR.Biden, T = ADMIN_COLOR.Trump;
export const adminLegend = legend([{ label: "Biden era", color: B }, { label: "Trump era", color: T }]);

export function takeaways(deals) {
  const { Biden: b, Trump: t } = byAdmin(deals), kb = kpis(b), kt = kpis(t), k = kpis(deals), out = [];
  out.push(`<b>${usd(k.amt)}</b> announced across <b>${k.n}</b> federal actions, but only <b>${usd(k.disb)}</b> (${pct(k.share)}) is confirmed disbursed.`);
  out.push(`Biden-era deals: <b>${kb.n}</b> actions, <b>${usd(kb.amt)}</b> announced, <b>${pct(kb.share)}</b> disbursed. Trump-era deals: <b>${kt.n}</b> actions, <b>${usd(kt.amt)}</b> announced, <b>${pct(kt.share)}</b> disbursed. Trump-era deals are younger, so part of the gap is timing.`);
  if (kb.topTech && kt.topTech) out.push(`The Biden era leaned most on <b>${kb.topTech.toLowerCase()}</b> (${b.filter(d => d.tech === kb.topTech).length} deals); the Trump era on <b>${kt.topTech.toLowerCase()}</b> (${t.filter(d => d.tech === kt.topTech).length} deals).`);
  const successor = b.filter(d => /successor/i.test(d.driver)).length;
  if (successor) out.push(`<b>${successor}</b> Biden-era deals changed because of an action by the successor administration (cancelled, frozen or restructured).`);
  if (kt.permits) out.push(`<b>${kt.permits}</b> of ${kt.n} Trump-era actions are permits or approvals with no federal money attached, against <b>${kb.permits}</b> in the Biden era.`);
  const pre = ds => ds.filter(d => d.stage === "Pre-construction").length / (ds.length || 1);
  out.push(`<b>${pct(pre(b), 0)}</b> of Biden-era and <b>${pct(pre(t), 0)}</b> of Trump-era projects are still pre-construction. <b>${kb.operating + kt.operating}</b> are operating.`);
  return out;
}

/** two-column scoreboard */
export function headToHead(deals) {
  const { Biden: b, Trump: t } = byAdmin(deals), kb = kpis(b), kt = kpis(t);
  const rows = [
    ["Federal actions", kb.n, kt.n],
    ["Announced", usd(kb.amt), usd(kt.amt)],
    ["Confirmed disbursed", usd(kb.disb), usd(kt.disb)],
    ["Share disbursed", pct(kb.share), pct(kt.share)],
    ["Signed or further", `${kb.signedN} deals`, `${kt.signedN} deals`],
    ["Cancelled or declined", kb.cancelled, kt.cancelled],
    ["Permits (no money)", kb.permits, kt.permits],
    ["Recipients", kb.recipients, kt.recipients],
    ["Top technology", kb.topTech ?? "—", kt.topTech ?? "—"],
  ];
  return `<div class="h2h"><div class="h2h-row h2h-head"><span></span><b style="color:${B}">Biden era</b><b style="color:${T}">Trump era</b></div>
    ${rows.map(([l, x, y]) => `<div class="h2h-row"><span>${l}</span><b>${x}</b><b>${y}</b></div>`).join("")}</div>`;
}

export function techMix(deals, { by = "count" } = {}) {
  const { Biden: b, Trump: t } = byAdmin(deals);
  const cats = TECHS.filter(c => deals.some(d => d.tech === c));
  if (by === "count") return groupedBars({ cats, series: [{ label: "Biden era", color: B, values: cats.map(c => b.filter(d => d.tech === c).length) }, { label: "Trump era", color: T, values: cats.map(c => t.filter(d => d.tech === c).length) }], h: 280 });
  const ab = amountBy(b, "tech", cats), at = amountBy(t, "tech", cats);
  return hbars(cats.map(c => ({ label: c, parts: [{ v: ab[c], color: B, label: "Biden era" }, { v: at[c], color: T, label: "Trump era" }] })).sort((x, y) => y.parts[0].v + y.parts[1].v - (x.parts[0].v + x.parts[1].v)), { fmt: v => usd(v) });
}

export function lifecycleShare(deals, { by = "count" } = {}) {
  const { Biden: b, Trump: t } = byAdmin(deals);
  const cats = [...LIFECYCLE, "Unclear"].filter(c => deals.some(d => d.lifecycle === c));
  const f = by === "count" ? countBy : amountBy;
  const groups = [{ label: "Biden era", note: by === "count" ? `${b.length} deals` : usd(kpis(b).amt), values: f(b, "lifecycle", cats) }, { label: "Trump era", note: by === "count" ? `${t.length} deals` : usd(kpis(t).amt), values: f(t, "lifecycle", cats) }];
  return shareBars(groups, cats, c => colorOf(LIFECYCLE_COLOR, c), { labelOf: c => LIFECYCLE_SHORT[c] ?? c, fmt: by === "count" ? v => `${v} deals` : v => usd(v) })
    + legend(cats.map(c => ({ label: LIFECYCLE_SHORT[c] ?? c, color: colorOf(LIFECYCLE_COLOR, c) })));
}

export function stageShare(deals) {
  const { Biden: b, Trump: t } = byAdmin(deals);
  const cats = STAGES.filter(c => deals.some(d => d.stage === c));
  return shareBars([{ label: "Biden era", values: countBy(b, "stage", cats) }, { label: "Trump era", values: countBy(t, "stage", cats) }], cats, c => colorOf(STAGE_COLOR, c), { labelOf: c => STAGE_SHORT[c] ?? c, fmt: v => `${v} deals` })
    + legend(cats.map(c => ({ label: STAGE_SHORT[c] ?? c, color: colorOf(STAGE_COLOR, c) })));
}

export function instrumentShare(deals) {
  const { Biden: b, Trump: t } = byAdmin(deals);
  const cats = uniq(deals.map(d => d.instrument));
  return shareBars([{ label: "Biden era", values: countBy(b, "instrument", cats) }, { label: "Trump era", values: countBy(t, "instrument", cats) }], cats, c => colorOf(INSTRUMENT_COLOR, c), { fmt: v => `${v} deals` })
    + legend(cats.map(c => ({ label: c, color: colorOf(INSTRUMENT_COLOR, c) })));
}

export function timeline(deals) {
  const tl = quarters(deals);
  return stackedColumns({ cats: tl.map(r => r.q.replace(/^20/, "’")), series: [{ label: "Biden era", color: B, values: tl.map(r => r.b) }, { label: "Trump era", color: T, values: tl.map(r => r.t) }], every: tl.length > 14 ? 2 : 1 }) + adminLegend;
}

export function techLegend(deals) {
  return legend(TECHS.filter(c => deals.some(d => d.tech === c)).map(c => ({ label: c, color: TECH_COLOR[c] })));
}
