// App shell: loads the workbook, routes by URL hash (#deals, #deal/<id>, #projects, #admin/<Biden|Trump>, #analysis, #method), draws the
// landing page or the sidebar dashboard around the current page.
import { loadBook, esc, ADMINS } from "./data.js";
import { installTips } from "./charts.js";
import { disposeMaps } from "./map.js";
import { APP, ARROW, BRAND, LOGO } from "./ui.js";
import landing from "./pages/landing.js";
import dealsPage from "./pages/deals.js";
import dealPage from "./pages/deal.js";
import analysisPage from "./pages/analysis.js";
import methodPage from "./pages/method.js";
import projectsPage from "./pages/projects.js";
import adminPage from "./pages/admin.js";

const PAGES = { deals: dealsPage, deal: dealPage, projects: projectsPage, admin: adminPage, analysis: analysisPage, method: methodPage };
const root = document.getElementById("root");
const ctx = {
  book: null,
  ui: { filters: { q: "", admin: "All", agency: "", lifecycle: "", stage: "", tech: "", mineral: "", review: false }, sort: ["amount", -1], color: "tech" },
  go(hash) { if (location.hash === `#${hash}`) render(); else location.hash = hash; },
  setBook(b) { ctx.book = b; render(); },
  render: () => render(),
};

function route() {
  const [p, ...rest] = location.hash.slice(1).split("/");
  return { page: PAGES[p] ? p : "", arg: decodeURIComponent(rest.join("/")) };
}

function shell(page, inner) {
  const b = ctx.book, A = { Biden: b.deals.filter(d => d.admin === "Biden").length, Trump: b.deals.filter(d => d.admin === "Trump").length };
  const nav = [["deals", "Deal tracker", `<i>${b.deals.length}</i>`], ["projects", "Projects", ""], ["analysis", "Analysis", ""], ["method", "Methodology", ""]];
  const src = `US Energy Deals Database · <b>${b.deals.length} deal rows</b>`;
  const { arg } = route();
  return `<div class="dash">
    <header class="dash-top">
      <div class="row" style="flex-wrap:nowrap">
        <button class="menu-btn" data-act="menu" aria-label="Menu">☰</button>
        <a class="brand" href="#">${LOGO}<span>${BRAND}</span></a>
        <span class="dash-app">${APP}</span>
      </div>
      <div class="top-right"><span class="src-pill" title="Data source">${src}</span></div>
    </header>
    <div class="dash-body">
      <aside class="dash-side">
        <div class="side-group"><h4>Tracker</h4>
          ${nav.map(([k, label, badge]) => `<a class="side-item ${page === k || (page === "deal" && k === "deals") ? "active" : ""}" href="#${k}"><span>${label}</span>${badge}</a>`).join("")}
        </div>
        <div class="side-group"><h4>Administrations</h4>
          ${["Biden", "Trump"].map(a => `<a class="side-item side-admin ${page === "admin" && (arg || "Biden") === a ? "active" : ""}" href="#admin/${a}"><span><img src="${ADMINS[a].img}" alt="" />${a} era</span><i>${A[a]}</i></a>`).join("")}
        </div>
      </aside>
      <main class="dash-main">${b.warn.length ? `<p class="notice warn small" style="margin-bottom:14px">${b.warn.map(esc).join(" ")}</p>` : ""}${inner}</main>
    </div>
  </div>`;
}

function render() {
  disposeMaps();
  const { page, arg } = route();
  if (!page) { root.innerHTML = landing.html(ctx); landing.mount?.(ctx, root); window.scrollTo(0, 0); return; }
  const P = PAGES[page];
  root.innerHTML = shell(page, P.html(ctx, arg));
  root.querySelector('[data-act="menu"]')?.addEventListener("click", () => root.querySelector(".dash").classList.toggle("menu-open"));
  P.mount?.(ctx, root, arg);
  root.querySelector(".dash-main")?.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
installTips();
loadBook().then(b => { ctx.book = b; render(); }).catch(e => {
  root.innerHTML = `<div class="section"><h1 class="display" style="font-size:64px">Could not load <em>the data</em></h1><p class="notice mt">${esc(e.message ?? e)}</p>
  <p class="muted mt">Opening index.html straight from disk blocks the workbook fetch. From the project folder run <code>./run.sh</code> (or <code>python3 -m http.server 8000 --directory site</code>) and open <a class="link" href="http://localhost:8000">localhost:8000</a>. ${ARROW}</p></div>`;
});
