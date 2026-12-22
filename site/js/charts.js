// Small SVG / HTML charts in the Loan-ly Planet style. Every mark that has a value carries data-tip, read by one
// shared tooltip (installTips) so charts stay plain strings.
import { esc } from "./data.js";

const nice = v => { if (!(v > 0)) return 1; const p = 10 ** Math.floor(Math.log10(v)), m = v / p; return ([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(x => m <= x + 1e-9) ?? 10) * p; };
const tip = html => `data-tip="${esc(html)}"`;

export function installTips() {
  const el = document.createElement("div"); el.className = "tip"; document.body.appendChild(el);
  document.addEventListener("mousemove", e => {
    const t = e.target.closest?.("[data-tip]");
    if (!t) { el.style.display = "none"; return; }
    el.innerHTML = t.getAttribute("data-tip"); el.style.display = "block";
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = `${Math.min(window.innerWidth - w - 8, e.clientX + 14)}px`;
    el.style.top = `${Math.max(8, e.clientY - h - 10)}px`;
  });
}

export const legend = items => `<div class="legend">${items.map(i => `<span><i style="--c:${i.color}"></i>${esc(i.label)}</span>`).join("")}</div>`;

/** grouped vertical bars: cats on x, one bar per series */
export function groupedBars({ cats, series, fmt = String, h = 260, unit = "" }) {
  const W = 900, L = 56, R = 10, T = 22, B = 44, H = h;
  const top = nice(Math.max(1e-9, ...series.flatMap(s => s.values.map(v => v ?? 0))) * 1.1);
  const Y = v => T + (1 - v / top) * (H - T - B), gw = (W - L - R) / cats.length, bw = Math.min(46, (gw * 0.7) / series.length);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(f => top * f);
  let out = ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(31,78,110,.12)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" class="ch-ax">${esc(fmt(v))}</text>`).join("");
  cats.forEach((c, i) => {
    const x0 = L + i * gw + (gw - bw * series.length) / 2;
    series.forEach((s, j) => {
      const v = s.values[i] ?? 0, x = x0 + j * bw;
      out += `<rect x="${x + 2}" width="${bw - 4}" y="${Y(v)}" height="${Math.max(0, H - B - Y(v))}" rx="3" fill="${s.color}" fill-opacity=".88" ${tip(`<b>${esc(c)}</b>${esc(s.label)}: ${esc(fmt(v))}${unit}`)}/>`;
      out += `<text x="${x + bw / 2}" y="${Y(v) - 5}" text-anchor="middle" class="ch-mk">${esc(fmt(v))}</text>`;
    });
    const words = String(c).split(" "), lines = [];
    words.forEach(w => { if (lines.length && (lines[lines.length - 1] + " " + w).length <= 18) lines[lines.length - 1] += " " + w; else lines.push(w); });
    lines.slice(0, 2).forEach((ln, k) => { out += `<text x="${L + i * gw + gw / 2}" y="${H - B + 16 + k * 13}" text-anchor="middle" class="ch-ax">${esc(ln)}</text>`; });
  });
  return `<div class="ch"><svg viewBox="0 0 ${W} ${H}" role="img">${out}</svg></div>`;
}

/** stacked vertical columns (e.g. announcements per quarter by administration) */
export function stackedColumns({ cats, series, h = 240, every = 1 }) {
  const W = 900, L = 34, R = 8, T = 16, B = 28, H = h;
  const tot = cats.map((_, i) => series.reduce((t, s) => t + (s.values[i] ?? 0), 0));
  const top = nice(Math.max(1, ...tot) * 1.1), Y = v => T + (1 - v / top) * (H - T - B), gw = (W - L - R) / cats.length, bw = gw * 0.7;
  let out = [0, 0.5, 1].map(f => `<line x1="${L}" x2="${W - R}" y1="${Y(top * f)}" y2="${Y(top * f)}" stroke="rgba(31,78,110,.12)"/><text x="${L - 6}" y="${Y(top * f) + 4}" text-anchor="end" class="ch-ax">${Math.round(top * f)}</text>`).join("");
  cats.forEach((c, i) => {
    let base = 0;
    const x = L + i * gw + (gw - bw) / 2;
    series.forEach(s => {
      const v = s.values[i] ?? 0; if (!v) return;
      out += `<rect x="${x}" width="${bw}" y="${Y(base + v)}" height="${Y(base) - Y(base + v)}" fill="${s.color}" fill-opacity=".88" ${tip(`<b>${esc(c)}</b>${esc(s.label)}: ${v}`)}/>`;
      base += v;
    });
    if (tot[i]) out += `<text x="${x + bw / 2}" y="${Y(tot[i]) - 4}" text-anchor="middle" class="ch-mk">${tot[i]}</text>`;
    if (i % every === 0) out += `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" class="ch-ax">${esc(c)}</text>`;
  });
  return `<div class="ch"><svg viewBox="0 0 ${W} ${H}" role="img">${out}</svg></div>`;
}

/** horizontal bars split into coloured parts; rows: {label, note, parts:[{v,color,label}], total?} */
export function hbars(rows, { fmt = String, max } = {}) {
  const top = max ?? Math.max(1e-9, ...rows.map(r => r.parts.reduce((a, p) => a + (p.v ?? 0), 0)));
  return `<div class="hbars">${rows.map((r, i) => {
    const t = r.total ?? r.parts.reduce((a, p) => a + (p.v ?? 0), 0);
    return `<div class="hrow"><span>${esc(r.label)}${r.note ? `<small>${esc(r.note)}</small>` : ""}</span>
      <div class="htrack">${r.parts.map(p => `<i style="width:${((p.v ?? 0) / top) * 100}%;background:${p.color};animation-delay:${i * 40}ms" ${tip(`<b>${esc(r.label)}</b>${esc(p.label)}: ${esc(fmt(p.v ?? 0))}`)}></i>`).join("")}</div>
      <em>${esc(r.totalText ?? fmt(t))}</em></div>`;
  }).join("")}</div>`;
}

/** 100% stacked bars, one per group (e.g. Biden vs Trump), each part a share of that group's total */
export function shareBars(groups, cats, colorOf, { fmt = v => v, labelOf = c => c } = {}) {
  return `<div class="hbars">${groups.map(g => {
    const tot = cats.reduce((t, c) => t + (g.values[c] ?? 0), 0) || 1;
    return `<div class="hrow"><span><b>${esc(g.label)}</b><small>${esc(g.note ?? "")}</small></span>
      <div class="htrack" style="height:26px">${cats.map(c => { const v = g.values[c] ?? 0; return v ? `<i style="width:${(v / tot) * 100}%;background:${colorOf(c)}" ${tip(`<b>${esc(g.label)} · ${esc(labelOf(c))}</b>${esc(fmt(v))} (${((v / tot) * 100).toFixed(0)}%)`)}></i>` : ""; }).join("")}</div>
      <em>${esc(fmt(tot))}</em></div>`;
  }).join("")}</div>`;
}

/** agency x instrument heatmap from a pivot {cols, rows:[{agency, v[]}]} */
export function heatmap(p, color = "31,78,110") {
  if (!p || !p.rows.length) return `<p class="empty">No pivot on this sheet.</p>`;
  const cols = p.cols.map((c, j) => ({ c, j })).filter(({ j }) => p.rows.some(r => r.v[j]));
  const max = Math.max(1, ...p.rows.flatMap(r => r.v));
  const tmpl = `grid-template-columns: minmax(150px, 1.6fr) repeat(${cols.length}, minmax(54px, 1fr)) minmax(54px, .8fr)`;
  let out = `<div class="hh rh"></div>${cols.map(({ c }) => `<div class="hh">${esc(c)}</div>`).join("")}<div class="hh">Total</div>`;
  p.rows.forEach(r => {
    const tot = r.v.reduce((a, b) => a + b, 0);
    out += `<div class="rh">${esc(r.agency)}</div>`;
    out += cols.map(({ c, j }) => { const v = r.v[j]; const a = v ? 0.12 + 0.88 * (v / max) : 0; return `<div style="background:rgba(${color},${a.toFixed(2)});color:${a > 0.5 ? "#fff" : "var(--ink)"}" ${v ? tip(`<b>${esc(r.agency)}</b>${esc(c)}: ${v} deal${v === 1 ? "" : "s"}`) : ""}>${v || ""}</div>`; }).join("");
    out += `<div class="tot">${tot}</div>`;
  });
  return `<div class="heat" style="${tmpl}">${out}</div>`;
}
