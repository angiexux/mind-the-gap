import { byAdmin, esc, kpis, pct, uniq, usd } from "../data.js";
import { hbars, heatmap, legend } from "../charts.js";
import { dealMap } from "../map.js";
import { B, T, adminLegend, headToHead, instrumentShare, lifecycleShare, stageShare, takeaways, techMix, timeline } from "../compare.js";
import { kpi, pageHead } from "../ui.js";

const sec = (n, title, sub, body) => `<div class="section-head" style="margin:56px 0 18px"><span>${title}</span><span>${String(n).padStart(2, "0")}</span></div>${sub ? `<p class="muted" style="max-width:820px;margin:-6px 0 16px">${sub}</p>` : ""}${body}`;

/** tidy the free-text bottleneck column into its coded list */
function bottleneckOf(x) {
  if (!x || /^none identified$/i.test(x)) return null;
  if (/^financing gap$/i.test(x)) return "Financing gap";
  if (/^trade policy/i.test(x)) return "Trade policy or tariffs";
  if (x.length > 60) return "Other / unclear";
  return x;
}
const pivot = ds => {
  const cols = uniq(ds.map(d => d.instrument)), rows = uniq(ds.map(d => d.agencyGroup));
  return { cols, rows: rows.map(a => ({ agency: a, v: cols.map(c => ds.filter(d => d.agencyGroup === a && d.instrument === c).length) })) };
};
const SIGNED = ["Signed, not drawn", "Disbursing", "Fully disbursed"];

export default {
  html(ctx) {
    const ds = ctx.book.deals, k = kpis(ds), A = byAdmin(ds), kb = kpis(A.Biden), kt = kpis(A.Trump);
    const bn = uniq(ds.map(d => bottleneckOf(d.bottleneck))).map(x => ({ x, b: A.Biden.filter(d => bottleneckOf(d.bottleneck) === x).length, t: A.Trump.filter(d => bottleneckOf(d.bottleneck) === x).length })).sort((p, q) => q.b + q.t - (p.b + p.t));
    const signed = ds.filter(d => SIGNED.includes(d.lifecycle) && d.amount);
    const ins = uniq(signed.map(d => d.instrument)).map(i => { const s = signed.filter(d => d.instrument === i); return { i, n: s.length, amt: s.reduce((t, d) => t + d.amount, 0), disb: s.reduce((t, d) => t + (d.disbursed ?? 0), 0) }; }).sort((p, q) => q.amt - p.amt);
    const tiers = uniq(ds.map(d => d.mcapTier)).map(tier => ({ tier, b: new Set(A.Biden.filter(d => d.mcapTier === tier).map(d => d.mcapCompany || d.key)).size, t: new Set(A.Trump.filter(d => d.mcapTier === tier).map(d => d.mcapCompany || d.key)).size })).sort((p, q) => q.b + q.t - (p.b + p.t));
    return `${pageHead("Analysis", "Biden <em>vs</em> Trump", "Computed from every row of the deal workbook. Announced amounts are ceilings; confirmed disbursed is a minimum (deals with no disclosed figure count as zero).", `<div class="row">${adminLegend}</div>`)}
    <div class="kpis">
      ${kpi("Federal actions", k.n, `${kb.n} Biden · ${kt.n} Trump`, "dark")}
      ${kpi("Announced", usd(k.amt), `${usd(kb.amt)} Biden · ${usd(kt.amt)} Trump`)}
      ${kpi("Signed or closed", usd(k.signedAmt), `${k.signedN} deals`)}
      ${kpi("Confirmed disbursed", usd(k.disb), `${pct(k.share)} of announced`, "hot")}
      ${kpi("Biden-era disbursed", pct(kb.share), usd(kb.disb))}
      ${kpi("Trump-era disbursed", pct(kt.share), usd(kt.disb))}
    </div>
    <div class="grid2">
      <div class="card"><h3 class="chart-h">Head to head</h3>${headToHead(ds)}</div>
      <div class="card"><h3 class="chart-h">Takeaways<small>Generated from the current workbook, so they update with the data</small></h3><ul class="takeaways mt">${takeaways(ds).map(t => `<li>${t}</li>`).join("")}</ul></div>
    </div>

    ${sec(1, "Which technologies", "Deals grouped into seven technologies from the workbook's Technology column.",
      `<div class="card">${techMix(ds)}${adminLegend}</div><div class="card mt"><h3 class="chart-h">Announced dollars by technology</h3>${techMix(ds, { by: "amount" })}${adminLegend}</div>`)}

    ${sec(2, "Money stage by administration", "Each deal sits in one lifecycle stage, by where the federal money stands (not the physical project).",
      `<div class="grid2"><div class="card"><h3 class="chart-h">Share of deals</h3>${lifecycleShare(ds)}</div><div class="card"><h3 class="chart-h">Share of announced dollars</h3>${lifecycleShare(ds, { by: "amount" })}</div></div>`)}

    ${sec(3, "Project stage on the ground", "What is physically happening at the site behind each deal.", `<div class="card">${stageShare(ds)}</div>`)}

    ${sec(4, "Which tools", "Instrument used, as a share of each administration's deals. Permits carry no money.", `<div class="card">${instrumentShare(ds)}</div>`)}

    ${sec(5, "Agencies and instruments", "Who does the deals and with which tool. Number of deals.",
      `<div class="card"><div class="row between"><h3 class="chart-h" id="heat-title">Biden era</h3><div class="segment">${["Biden", "Trump"].map((a, i) => `<button data-heat="${a}" class="${i === 0 ? "on" : ""}">${a} era</button>`).join("")}</div></div><div id="heat">${heatmap(pivot(A.Biden), "47,111,150")}</div></div>`)}

    ${bn.length ? sec(6, "Bottlenecks", "Primary reason a project is delayed or stopped, where the team found one. Deals with none identified are left out.",
      `<div class="card">${hbars(bn.map(r => ({ label: r.x, parts: [{ v: r.b, color: B, label: "Biden era" }, { v: r.t, color: T, label: "Trump era" }] })), { fmt: v => `${v} deals` })}${adminLegend}</div>`) : ""}

    ${ins.length ? sec(7, "Signed deals: what got paid", "For deals that reached signature, how much has actually been disbursed, by instrument (both eras).",
      `<div class="card">${hbars(ins.map(r => ({ label: r.i, note: `${r.n} signed deals`, parts: [{ v: r.disb, color: "#1f4e6e", label: "Disbursed" }, { v: Math.max(0, r.amt - r.disb), color: "#9ccfda", label: "Signed, not yet disbursed" }], totalText: `${pct(r.amt ? r.disb / r.amt : null, 0)} paid` })), { fmt: v => usd(v) })}
       ${legend([{ label: "Disbursed", color: "#1f4e6e" }, { label: "Signed, not yet disbursed", color: "#9ccfda" }])}</div>`) : ""}

    ${sec(8, "Announcements over time", "Deals announced per quarter, by the administration that announced them.", `<div class="card">${timeline(ds)}</div>`)}

    ${tiers.length ? sec(9, "Who receives the money", "Unique recipient companies by market-cap tier (company = listed parent, lead partner or acquirer).",
      `<div class="card">${hbars(tiers.map(r => ({ label: r.tier, parts: [{ v: r.b, color: B, label: "Biden-era companies" }, { v: r.t, color: T, label: "Trump-era companies" }] })), { fmt: v => `${v} companies` })}${adminLegend}</div>`) : ""}

    ${sec(10, "Where the deals are", "Every deal with a location, coloured by administration. Multi-state deals sit in the first state named.",
      `<div class="map" style="height:520px"><div class="map-el" id="geo-map"></div><div class="map-tools">${["Both", "Biden", "Trump"].map(a => `<button data-geo="${a}" class="${a === "Both" ? "on" : ""}">${a}</button>`).join("")}</div>
       <div class="map-legend"><span><i class="dot" style="--c:${B}"></i>Biden era</span><span><i class="dot" style="--c:${T}"></i>Trump era</span><span class="dim">Size = announced amount</span></div></div>`)}`;
  },
  mount(ctx, root) {
    const ds = ctx.book.deals, A = byAdmin(ds), main = root.querySelector(".dash-main");
    const geo = dealMap(root.querySelector("#geo-map"), ds, { mode: "admin", satellite: false, onPick: id => ctx.go(`deal/${id}`) });
    main.addEventListener("click", e => {
      const t = e.target.closest("[data-heat],[data-geo]");
      if (!t) return;
      if (t.dataset.heat) {
        const a = t.dataset.heat;
        main.querySelectorAll("[data-heat]").forEach(b => b.classList.toggle("on", b === t));
        main.querySelector("#heat").innerHTML = heatmap(pivot(A[a]), a === "Trump" ? "222,111,58" : "47,111,150");
        main.querySelector("#heat-title").textContent = `${a} era`;
      } else { main.querySelectorAll("[data-geo]").forEach(b => b.classList.toggle("on", b === t)); geo.setDeals(t.dataset.geo === "Both" ? ds : A[t.dataset.geo]); }
    });
  },
};
