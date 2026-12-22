import { ADMINS, ADMIN_COLOR, TECHS, TECH_COLOR, byAdmin, esc, kpis, pct, usd } from "../data.js";
import { dealMap } from "../map.js";
import { adminLegend, headToHead, lifecycleShare, takeaways, techLegend, techMix, timeline } from "../compare.js";
import { ARROW, BRAND, LOGO } from "../ui.js";

const TECH_IMG = { "Geothermal": "geothermal", "Solar": "solar", "Offshore wind": "offshore-wind", "Onshore wind": "onshore-wind", "Battery storage (BESS)": "bess", "Batteries & materials": "batteries", "Grids": "grids" };

/** short, plain-spoken copy for each technology block */
export const TECH_COPY = {
  "Geothermal": ["Firm power, 24/7", "Heat from below the ground runs a power plant day and night, in any weather. Clean power that is always on, so it can stand in where gas plants run today."],
  "Solar": ["Low cost, fast to build", "Usually the cheapest new electricity, and quick to put up. Factories at home make the panels, and paired batteries carry the power into the evening."],
  "Offshore wind": ["Big power near big cities", "Large turbines off the coast, close to the cities that use the most power. Ports and ships are part of the build-out."],
  "Onshore wind": ["Low-cost power from the plains", "Wind farms on land, more and more often paired with batteries so the power arrives when the grid needs it."],
  "Battery storage (BESS)": ["Keeps the grid steady", "Stores power when it is plentiful and sends it back at the evening peak. Reacts in a fraction of a second when the grid needs it."],
  "Batteries & materials": ["A supply chain made at home", "Cells, anodes, cathodes, separators, electrolytes and recycling. The factories behind EVs and grid batteries."],
  "Grids": ["Moves the power, keeps it on", "Transmission and distribution upgrades: reconductoring, undergrounding and hardening against wildfires and storms."],
};

export default {
  html(ctx) {
    const ds = ctx.book.deals, k = kpis(ds), A = byAdmin(ds);
    const techs = TECHS.filter(t => ds.some(d => d.tech === t));
    const ticker = [`${k.n} federal actions tracked`, `${usd(k.amt)} announced`, `${usd(k.disb)} confirmed disbursed`, `${pct(k.share)} of announced dollars out the door`,
      ...techs.map(t => `${t}: ${ds.filter(d => d.tech === t).length}`), `${A.Biden.length} Biden era · ${A.Trump.length} Trump era`];
    return `<div class="app-shell">
    <header class="nav"><a class="brand" href="#">${LOGO}<span>${BRAND}</span></a>
      <nav class="row nav-links" style="flex-wrap:nowrap"><a href="#tech">Technologies</a><a href="#presidents">Presidents</a><a href="#versus">Analysis</a><a class="primary btn-s" href="#deals">Open the tracker ${ARROW}</a></nav></header>
    <section class="hero">
      <div class="hero-map" id="hero-map"></div>
      <div class="hero-shade"></div>
      <div class="hero-content">
        <p class="eyebrow">Global Energy Policy class project · US federal energy deals since the IRA, 2022–2026</p>
        <h1 class="display">Clean power runs on <em>critical minerals</em></h1>
        <p class="lede">Every federal deal behind America's geothermal, solar, wind, batteries and grids: from the headline, to the signed contract, to cash out the door, to steel in the ground. ${usd(k.amt)} announced across ${k.n} actions. ${usd(k.disb)} confirmed disbursed.</p>
        <div class="hero-actions"><a class="light" href="#deals">Open the tracker ${ARROW}</a><a class="outline" href="#versus">Biden vs Trump</a></div>
        <div class="hero-legend">${techs.map(t => `<span><i style="--c:${TECH_COLOR[t]}"></i>${esc(t)}</span>`).join("")}</div>
      </div>
    </section>
    <div class="ticker"><div class="ticker-track">${[0, 1].map(g => `<div class="ticker-group" ${g ? 'aria-hidden="true"' : ""}>${ticker.map(t => `<span>${esc(t)}</span>`).join("")}</div>`).join("")}</div></div>

    <section class="section" id="tech">
      <div class="section-head"><span>The technologies</span><span>01</span></div>
      <h2 class="display">Reliable, clean, <em>built here</em></h2>
      <p class="lede" style="margin-bottom:28px">Every value in the Technology column of the Deals tab, grouped into seven technologies. Click one to open its deals.</p>
      <div class="tech-grid">${techs.map(t => {
        const td = ds.filter(d => d.tech === t), tk = kpis(td), [tag, body] = TECH_COPY[t] ?? ["", ""];
        return `<button class="tech-card" data-tech="${esc(t)}" style="--c:${TECH_COLOR[t]}">
          <span class="tech-img"><img src="img/tech/${TECH_IMG[t]}.jpg" alt="${esc(t)}" loading="lazy" /></span>
          <span class="tech-body">
          <span class="tech-tag">${esc(tag)}</span>
          <h3>${esc(t)}</h3>
          <p>${esc(body)}</p>
          <span class="tech-subs">${Object.entries(td.reduce((m, d) => ((m[d.technology] = (m[d.technology] ?? 0) + 1), m), {})).sort((x, y) => y[1] - x[1]).map(([s, c], i, all) => i < 8 ? `<span>${esc(s)} <b>${c}</b></span>` : i === 8 ? `<span class="dim">+${all.length - 8} more</span>` : "").join("")}</span>
          <span class="tech-stats"><span><b>${tk.n}</b> deals</span><span><b>${usd(tk.amt)}</b> announced</span><span><b>${td.filter(d => d.admin === "Biden").length}</b>/<b>${td.filter(d => d.admin === "Trump").length}</b> Biden/Trump</span></span>
          <span class="tech-go">Explore ${ARROW}</span>
          </span>
        </button>`; }).join("")}</div>
    </section>

    <section class="section" id="presidents">
      <div class="section-head"><span>The administrations</span><span>02</span></div>
      <h2 class="display">Two presidents, <em>one tracker</em></h2>
      <p class="lede" style="margin-bottom:28px">Each federal action is attributed to the administration under which it was first announced, irrespective of when the agreement was signed or funds were disbursed. Select a portrait to view the deals attributed to that administration.</p>
      <div class="portraits">${["Biden", "Trump"].map(a => { const P = ADMINS[a], x = kpis(A[a]); return `<a class="portrait" href="#admin/${a}" style="--c:${ADMIN_COLOR[a]}">
        <span class="portrait-img"><img src="${P.img}" alt="Official portrait of ${esc(P.name)}" loading="lazy" /></span>
        <span class="portrait-body"><span class="portrait-title">${esc(P.title)}</span><h3>${esc(P.name)}</h3><span class="muted small">${esc(P.term)}</span>
          <span class="portrait-stats"><span><b>${x.n}</b>deals</span><span><b>${usd(x.amt)}</b>announced</span><span><b>${pct(x.share, 0)}</b>disbursed</span></span>
          <span class="tech-go">See the ${a}-era deals ${ARROW}</span></span></a>`; }).join("")}</div>
    </section>

    <section class="section tight" id="versus">
      <div class="section-head"><span>The analysis</span><span>03</span></div>
      <h2 class="display">Biden <em>vs</em> Trump</h2>
      <div class="grid2">
        <div class="card"><h3 class="chart-h">Head to head<small>All tracked deals, by the administration that announced them</small></h3>${headToHead(ds)}</div>
        <div class="card"><h3 class="chart-h">Takeaways<small>Computed from the workbook, so they update with the data</small></h3><ul class="takeaways mt">${takeaways(ds).map(t => `<li>${t}</li>`).join("")}</ul></div>
      </div>
      <div class="card mt"><h3 class="chart-h">Which technologies each administration backed<small>Number of federal actions</small></h3>${techMix(ds)}${adminLegend}</div>
      <div class="grid2 mt">
        <div class="card"><h3 class="chart-h">Announced dollars by technology</h3>${techMix(ds, { by: "amount" })}${adminLegend}</div>
        <div class="card"><h3 class="chart-h">Where the money stands<small>Share of each administration's deals by money stage</small></h3>${lifecycleShare(ds)}</div>
      </div>
      <div class="card mt"><h3 class="chart-h">Announcements over time<small>Deals announced per quarter</small></h3>${timeline(ds)}</div>
      <p class="mt"><a class="primary" href="#analysis">Full analysis ${ARROW}</a></p>
    </section>

    <section class="section tight">
      <div class="dark-card photo-card"><span class="tag">Global Energy Policy class project</span>
        <h2 class="display">Mind the <em>gap</em></h2>
        <p class="lede">Which deals turn into power plants, factories and transmission lines, and which stall between the press release and the first payment?</p>
        <div class="hero-actions"><a class="light" href="#deals">Open the tracker ${ARROW}</a></div>
      </div>
    </section>
  </div>`;
  },
  mount(ctx, root) {
    const el = root.querySelector("#hero-map");
    if (el) dealMap(el, ctx.book.deals, { hero: true, onPick: id => ctx.go(`deal/${id}`) });
    root.querySelectorAll("[data-tech]").forEach(b => b.addEventListener("click", () => { Object.assign(ctx.ui.filters, { q: "", admin: "All", agency: "", lifecycle: "", stage: "", mineral: "", review: false, tech: b.dataset.tech }); ctx.go("deals"); }));
    root.querySelectorAll('.nav-links a[href^="#"]:not([href="#deals"])').forEach(a => {
      const id = a.getAttribute("href").slice(1);
      if (["tech", "presidents", "versus"].includes(id)) a.addEventListener("click", e => { e.preventDefault(); root.querySelector(`#${id}`)?.scrollIntoView({ behavior: "smooth" }); });
    });
  },
};
