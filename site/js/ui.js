import { esc } from "./data.js";

export const ARROW = `<svg class="arrow-r" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg>`;
export const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#1f4e6e"/><path d="M18 5 9 18h6l-2 9 9-13h-6z" fill="#de6f3a"/></svg>`;
export const BRAND = "MIND THE GAP";
export const APP = "US Energy Deals Tracker";

export const pill = (label, color) => (label ? `<span class="pill" style="--c:${color}">${esc(label)}</span>` : `<span class="dim">—</span>`);
export const kpi = (label, value, sub = "", cls = "") => `<div class="kpi ${cls}"><span>${esc(label)}</span><b>${value}</b>${sub ? `<small>${sub}</small>` : ""}</div>`;
export const pageHead = (tag, title, lede = "", right = "") => `<div class="page-head"><div><span class="tag accent">${esc(tag)}</span><h1 class="display">${title}</h1>${lede ? `<p>${lede}</p>` : ""}</div>${right}</div>`;
export const card = (title, sub, body, cls = "") => `<div class="card ${cls}">${title ? `<h3 class="chart-h">${title}${sub ? `<small>${sub}</small>` : ""}</h3>` : ""}${body}</div>`;
export const meter = (v, color = "var(--accent)") => `<span class="bar"><i style="width:${Math.max(0, Math.min(100, v * 100))}%;--c:${color}"></i></span>`;

/** inline icons for the technology blocks */
export const TECH_ICON = {
  "Geothermal": `<path d="M4 20h16M7 20c0-4 2-5 2-8s-2-4-2-6M12 20c0-4 2-5 2-8s-2-4-2-6M17 20c0-4 2-5 2-8s-2-4-2-6"/>`,
  "Solar": `<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>`,
  "Offshore wind": `<path d="M12 11v9M12 11 6 7M12 11l6-4M12 11v-7"/><path d="M2 21c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/>`,
  "Onshore wind": `<path d="M12 11v10M12 11 6 7M12 11l6-4M12 11V4M8 21h8"/>`,
  "Battery storage (BESS)": `<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M11 8.5 8.5 12.5h4L10 15.5"/>`,
  "Batteries & materials": `<rect x="7" y="4" width="10" height="17" rx="2"/><path d="M10 2h4M10 10h4M10 14h4"/>`,
  "Grids": `<path d="M12 2 7 22M12 2l5 20M5 8h14M6.5 14h11M12 2v20"/>`,
};
export const techIcon = (t, size = 26) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TECH_ICON[t] ?? ""}</svg>`;
