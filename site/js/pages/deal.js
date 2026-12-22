import { LIFECYCLE, LIFECYCLE_COLOR, LIFECYCLE_SHORT, LIFECYCLE_DEF, STAGE_COLOR, STAGE_SHORT, ADMIN_COLOR, STATUS_COLOR, TECH_COLOR, colorOf, dayLabel, esc, monthLabel, needsReview, pct, staleDays, usd, STALE_AFTER } from "../data.js";
import { dealMap } from "../map.js";
import { ARROW, kpi, pageHead, pill } from "../ui.js";

const fact = (k, v) => (v ? `<div><span>${esc(k)}</span><b>${v}</b></div>` : "");
const link = s => (/^https?:\/\//.test(s) ? `<a class="link" href="${esc(s)}" target="_blank" rel="noopener">${esc(s.replace(/^https?:\/\/(www\.)?/, "").slice(0, 48))}</a>` : esc(s));

function stepper(d) {
  const flow = LIFECYCLE.slice(0, 5), cancelled = d.lifecycle === "Cancelled or declined", at = flow.indexOf(d.lifecycle);
  return `<div class="stepper ${cancelled ? "cancelled" : ""}">${flow.map((s, i) => `<div class="${i === at ? "now" : i < at ? "done" : ""}" title="${esc(LIFECYCLE_DEF[s])}">${esc(LIFECYCLE_SHORT[s])}<small>${esc(LIFECYCLE_DEF[s])}</small></div>`).join("")}</div>
  ${cancelled ? `<p class="notice warn small mt">This deal is <b>cancelled or declined</b>: ${esc(LIFECYCLE_DEF[d.lifecycle])}</p>` : d.lifecycle === "Non-financial (permit)" ? `<p class="notice small mt">This is a <b>permit or approval</b>, not a money deal, so it has no money stage.</p>` : at < 0 ? `<p class="notice small mt">Money stage as recorded: ${esc(d.lifecycleRaw || "not researched yet")}.</p>` : ""}
  ${d.lifecycleRaw && d.lifecycleRaw !== d.lifecycle && at >= 0 ? `<p class="small muted mt">As recorded in the workbook: ${esc(d.lifecycleRaw)}</p>` : ""}`;
}

export default {
  html(ctx, id) {
    const d = ctx.book.deals.find(x => x.id === id);
    if (!d) return `${pageHead("Deal", "Not <em>found</em>", "This deal is not in the loaded workbook (IDs follow row order, so they can change when the sheet is re-sorted).")}<a class="primary" href="#deals">Back to the tracker ${ARROW}</a>`;
    const age = staleDays(d), share = d.amount && d.disbursedKnown ? (d.disbursed ?? 0) / d.amount : null;
    const related = ctx.book.deals.filter(x => x.id !== d.id && (x.projectId === d.projectId || x.key === d.key)).concat(ctx.book.deals.filter(x => x.id !== d.id && x.projectId !== d.projectId && x.key !== d.key && x.technology === d.technology)).slice(0, 6);
    return `<p class="small"><a class="link" href="#deals">← All deals</a></p>
    ${pageHead(`${d.agencyGroup} · ${d.instrument}`, esc(d.title), `${esc(d.project ? d.recipient + " · " : "")}${esc(d.technology)} · ${esc([d.region, d.country].filter(Boolean).join(", "))}`,
      `<div class="row">${pill(d.tech, colorOf(TECH_COLOR, d.tech))}${pill(d.admin + "-era", colorOf(ADMIN_COLOR, d.admin))}${pill(d.statusCat, colorOf(STATUS_COLOR, d.statusCat))}${d.restructured ? pill("Restructured", "#eda06f") : ""}</div>`)}
    <div class="kpis">
      ${kpi("Announced", usd(d.amount), `announced ${monthLabel(d.date)}`, "dark")}
      ${kpi("Disbursed to date", d.disbursedKnown ? usd(d.disbursed) : "n/d", d.disbursedKnown ? `${pct(share)} of announced` : "no disclosed figure", "hot")}
      ${kpi("Money stage", esc(LIFECYCLE_SHORT[d.lifecycle] ?? d.lifecycle))}
      ${kpi("Project stage", esc(STAGE_SHORT[d.stage] ?? d.stage))}
      ${kpi("Last update", d.updateDate ? monthLabel(d.updateDate) : "—", age == null ? "no update logged" : `${age} days ago`, needsReview(d) ? "hot" : "")}
    </div>
    <div class="card"><h3 class="chart-h">Money stage<small>Where the federal support stands. Project stage is coded separately.</small></h3>${stepper(d)}</div>
    <div class="grid2 mt">
      <div class="stack">
        <div class="card"><div class="row between"><h3 class="chart-h">Latest material update</h3>${d.updateDate ? `<span class="tag">${dayLabel(d.updateDate)}</span>` : ""}</div>
          ${d.update ? `<p class="quote mt">${esc(d.update)}</p>` : `<p class="empty">No update logged yet.</p>`}
          ${d.links.length ? `<p class="small muted mt">Links: ${d.links.map(link).join(" · ")}</p>` : ""}${d.source ? `<p class="small muted mt">Source: ${link(d.source)}</p>` : `<p class="small mt" style="color:var(--pal-rust)">No source cited. Every status needs one.</p>`}
          ${needsReview(d) ? `<p class="notice warn small mt">Needs review: ${age == null ? "no dated update" : `the last update is ${age} days old`} (threshold ${STALE_AFTER} days).</p>` : ""}
        </div>
        <div class="card"><h3 class="chart-h">The transaction</h3><div class="facts">
          ${fact("Agency", esc(d.agency))}${fact("Transaction type", esc(d.txType))}${fact("Instrument", esc(d.instrument))}${fact("Ownership stake", esc(d.stake))}
          ${fact("Federal program", esc(d.program))}${fact("Status category", esc(d.statusCat))}${fact("Change driver", esc(d.driver))}${fact("Age of deal", esc(d.cohort))}
        </div>
        ${d.txStatus ? `<p class="mt"><span class="small dim">LATEST TRANSACTION STATUS</span><br>${esc(d.txStatus)}</p>` : ""}
        ${d.projectStatus ? `<p class="mt"><span class="small dim">CURRENT PROJECT STATUS</span><br>${esc(d.projectStatus)}</p>` : ""}</div>
      </div>
      <div class="stack">
        <div class="map" style="height:320px;min-height:320px"><div class="map-el" id="one-map"></div>
          <div class="map-legend"><span><i class="dot" style="--c:${colorOf(LIFECYCLE_COLOR, d.lifecycle)}"></i>${esc(d.place)}${d.approx ? " (approximate)" : ""}</span></div></div>
        <div class="card"><h3 class="chart-h">Money<small>Announced is a ceiling; disbursed counts cash out the door</small></h3>
          <div class="money">
            <div class="mrow"><span>Announced</span><span class="htrack"><i style="width:100%;background:var(--pal-sky)"></i></span><em>${usd(d.amount)}</em></div>
            <div class="mrow"><span>Disbursed</span><span class="htrack"><i style="width:${(share ?? 0) * 100}%;background:var(--pal-navy)"></i></span><em>${d.disbursedKnown ? usd(d.disbursed) : "n/d"}</em></div>
          </div></div>
        <div class="card"><h3 class="chart-h">Recipient</h3><div class="facts">
          ${fact("Company", esc(d.mcapCompany || d.recipient))}${fact("Market cap", d.mcap ? usd(d.mcap) : "")}${fact("Market-cap tier", esc(d.mcapTier))}${fact("Technology exposure", esc(d.exposure))}${fact("Critical minerals", esc(d.minerals))}${fact("Mineral role", esc(d.mineralRole))}
        </div>${d.mcapSource ? `<p class="small muted mt">Market cap: ${link(d.mcapSource)}</p>` : ""}</div>
        <div class="card"><h3 class="chart-h">Project stage</h3><p class="mt">${pill(d.stage, colorOf(STAGE_COLOR, d.stage))}</p>
          ${d.stageRaw && d.stageRaw !== d.stage ? `<p class="small muted mt">As recorded: ${esc(d.stageRaw)}</p>` : ""}
          <div class="facts">${fact("Final investment decision", esc(d.fid))}${fact("Primary bottleneck", esc(d.bottleneck))}${fact("Secondary bottleneck", esc(d.bottleneck2))}${fact("Research confidence", esc(d.confidence))}</div>
          <p class="small muted mt">Classified by what is happening on site, not by the federal deal. Early works before FID count as pre-construction.</p></div>
      </div>
    </div>
    ${related.length ? `<div class="card mt"><h3 class="chart-h">Related deals<small>Same project or company first, then the same technology</small></h3><div class="table-scroll"><table class="tbl"><tbody>${related.map(r => `<tr class="click" data-id="${esc(r.id)}"><td class="l"><b>${esc(r.title)}</b><small>${esc(r.technology)} · ${esc(r.admin)} era</small></td><td class="l">${esc(r.agencyGroup)}</td><td>${usd(r.amount)}</td><td class="l">${pill(LIFECYCLE_SHORT[r.lifecycle] ?? r.lifecycle, colorOf(LIFECYCLE_COLOR, r.lifecycle))}</td></tr>`).join("")}</tbody></table></div></div>` : ""}`;
  },
  mount(ctx, root, id) {
    const d = ctx.book.deals.find(x => x.id === id);
    const el = root.querySelector("#one-map");
    if (d && el) dealMap(el, [d], { zoomTo: d.lat != null ? [d.lat, d.lon] : null });
    root.querySelector(".dash-main").addEventListener("click", e => { const t = e.target.closest("tr[data-id]"); if (t) ctx.go(`deal/${t.dataset.id}`); });
  },
};
