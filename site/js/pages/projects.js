// One entry per physical project (column "Project ID"), with every federal action behind it.
import { ADMIN_COLOR, LIFECYCLE_COLOR, LIFECYCLE_SHORT, STAGES, STAGE_COLOR, STAGE_SHORT, TECHS, TECH_COLOR, colorOf, esc, monthLabel, sumOf, usd } from "../data.js";
import { ARROW, kpi, pageHead, pill } from "../ui.js";

const state = { tech: "", stage: "", q: "" };

export function projectsOf(deals) {
  const m = new Map();
  for (const d of deals) { if (!m.has(d.projectId)) m.set(d.projectId, []); m.get(d.projectId).push(d); }
  return [...m.entries()].map(([id, ds]) => {
    ds.sort((a, b) => (a.date ?? 0) - (b.date ?? 0));
    const last = ds[ds.length - 1];
    return {
      id, deals: ds, title: ds[0].title, recipient: ds[0].recipient, tech: ds[0].tech, technology: ds[0].technology, region: ds[0].region,
      stage: last.stage, fid: ds.map(d => d.fid).find(x => /^yes/i.test(x)) ? "Yes" : last.fid || "Unknown",
      amount: sumOf(ds), disbursed: sumOf(ds, "disbursed"), admins: [...new Set(ds.map(d => d.admin))],
      first: ds[0].date, status: last.projectStatus, bottleneck: last.bottleneck,
    };
  }).sort((a, b) => b.amount - a.amount);
}

const filt = ps => ps.filter(p => (!state.tech || p.tech === state.tech) && (!state.stage || p.stage === state.stage) &&
  (!state.q || [p.title, p.recipient, p.region, p.technology, p.id].some(x => x.toLowerCase().includes(state.q.toLowerCase()))));

function cards(ps) {
  if (!ps.length) return `<p class="empty">No projects match.</p>`;
  return ps.map(p => `<article class="proj" style="--c:${TECH_COLOR[p.tech] ?? "#a8a29e"}">
    <div class="proj-top"><span class="tag" style="background:color-mix(in srgb, var(--c) 16%, transparent);color:var(--c)">${esc(p.tech)}</span><span class="small dim">${esc(p.id)}</span></div>
    <h3>${esc(p.title)}</h3>
    <p class="small muted">${esc(p.recipient)} · ${esc(p.region)} · ${esc(p.technology)}</p>
    <div class="facts">
      <div><span>Project stage</span><b>${pill(STAGE_SHORT[p.stage] ?? p.stage, colorOf(STAGE_COLOR, p.stage))}</b></div>
      <div><span>Final investment decision</span><b>${esc(p.fid)}</b></div>
      <div><span>Federal support</span><b>${p.amount ? usd(p.amount) : "No dollar figure"}</b></div>
      <div><span>Disbursed</span><b>${p.disbursed ? usd(p.disbursed) : "—"}</b></div>
    </div>
    ${p.status ? `<p class="small mt proj-status">${esc(p.status)}</p>` : ""}
    <div class="proj-deals"><span class="small dim">${p.deals.length} federal action${p.deals.length === 1 ? "" : "s"}</span>
      ${p.deals.map(d => `<a href="#deal/${esc(d.id)}"><span class="dot" style="--c:${ADMIN_COLOR[d.admin] ?? "#a8a29e"}"></span>${esc(d.agencyGroup)} · ${esc(d.instrument)} · ${monthLabel(d.date)} ${pill(LIFECYCLE_SHORT[d.lifecycle] ?? d.lifecycle, colorOf(LIFECYCLE_COLOR, d.lifecycle))}${ARROW}</a>`).join("")}</div>
  </article>`).join("");
}

export default {
  html(ctx) {
    const all = projectsOf(ctx.book.deals), ps = filt(all);
    const opt = (list, cur, label, short = {}) => `<option value="">${label}</option>${list.map(x => `<option value="${esc(x)}" ${x === cur ? "selected" : ""}>${esc(short[x] ?? x)}</option>`).join("")}`;
    return `${pageHead("Projects", "Project by <em>project</em>", "One entry per physical project: the plant, factory, field or line. A project can sit behind several federal actions (say a grant and later a loan), so each entry lists them all with their money stage. Dots show the administration: blue Biden, orange Trump.")}
    <div class="kpis">
      ${kpi("Projects", all.length, `${ctx.book.deals.length} federal actions`, "dark")}
      ${kpi("Operating", all.filter(p => p.stage === "Operating or delivering").length, "on line or delivering")}
      ${kpi("Building", all.filter(p => p.stage === "Building, commissioning or restarting").length, "under construction or commissioning")}
      ${kpi("Pre-construction", all.filter(p => p.stage === "Pre-construction").length, "before a final investment decision")}
      ${kpi("Paused or stopped", all.filter(p => p.stage === "Paused or stopped").length, "", "hot")}
      ${kpi("Reached FID", all.filter(p => p.fid === "Yes").length, "final investment decision")}
    </div>
    <div class="filters">
      <input type="search" id="pq" placeholder="Search project, company, state…" value="${esc(state.q)}" />
      <select id="ptech">${opt(TECHS.filter(t => all.some(p => p.tech === t)), state.tech, "All technologies")}</select>
      <select id="pstage">${opt(STAGES.filter(s => all.some(p => p.stage === s)), state.stage, "Any project stage", STAGE_SHORT)}</select>
      <span class="small dim" id="pcount">${ps.length} of ${all.length} projects</span>
    </div>
    <div class="proj-grid" id="plist">${cards(ps)}</div>`;
  },
  mount(ctx, root) {
    const all = projectsOf(ctx.book.deals), $ = s => root.querySelector(s);
    const upd = () => { const ps = filt(all); $("#plist").innerHTML = cards(ps); $("#pcount").textContent = `${ps.length} of ${all.length} projects`; };
    $("#pq").addEventListener("input", e => { state.q = e.target.value; upd(); });
    $("#ptech").addEventListener("change", e => { state.tech = e.target.value; upd(); });
    $("#pstage").addEventListener("change", e => { state.stage = e.target.value; upd(); });
  },
};
