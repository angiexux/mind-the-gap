// Loads the deal workbook (the spreadsheet IS the database): one row per federal action on the "Deals" sheet.
// Every chart on the site is computed from these rows, so editing the workbook updates every page.
import { locate } from "./geo.js";

export const PUBLISHED = "data/deals.xlsx";

// ------------------------------------------------------------------ technologies (grouped from the Technology column)
export const TECHS = ["Geothermal", "Solar", "Offshore wind", "Onshore wind", "Battery storage (BESS)", "Batteries & materials", "Grids"];
export const TECH_COLOR = {
  "Geothermal": "#c2502a", "Solar": "#e0a614", "Offshore wind": "#14708f", "Onshore wind": "#6cbcd4",
  "Battery storage (BESS)": "#7a5bbd", "Batteries & materials": "#3f9b5f", "Grids": "#5b6670",
};
/** one display category per deal, from Sector + Technology */
export function techOf(sector, tech) {
  const s = sector.toLowerCase(), t = tech.toLowerCase();
  if (s.startsWith("geo") || t.includes("geothermal")) return "Geothermal";
  if (s.startsWith("solar") || t.includes("solar")) return "Solar";
  if (s.startsWith("wind") || t.includes("wind")) return t.includes("offshore") ? "Offshore wind" : "Onshore wind";
  if (s.startsWith("grid") || /transmission|distribution/.test(t)) return "Grids";
  if (t === "bess" || t.startsWith("battery storage")) return "Battery storage (BESS)";
  if (s.startsWith("batter") || /batter|anode|cathode|electrolyte|separator|silane|binder|conductive/.test(t)) return "Batteries & materials";
  return "Other";
}

// ------------------------------------------------------------------ vocabularies and colours
export const LIFECYCLE = ["Announced, non-binding", "Selected or conditional", "Signed, not drawn", "Disbursing", "Fully disbursed", "Cancelled or declined", "Non-financial (permit)"];
export const LIFECYCLE_SHORT = { "Announced, non-binding": "Announced", "Selected or conditional": "Selected", "Signed, not drawn": "Signed", "Disbursing": "Disbursing", "Fully disbursed": "Fully disbursed", "Cancelled or declined": "Cancelled", "Non-financial (permit)": "Permit", "Unclear": "Unclear" };
export const LIFECYCLE_COLOR = { "Announced, non-binding": "#9ccfda", "Selected or conditional": "#6aa9c2", "Signed, not drawn": "#3f86ab", "Disbursing": "#2f6f96", "Fully disbursed": "#1f4e6e", "Cancelled or declined": "#b8401a", "Non-financial (permit)": "#a8a29e", "Unclear": "#cfd4d8" };
export const LIFECYCLE_DEF = {
  "Announced, non-binding": "Public announcement, letter of interest or framework; no binding agreement.",
  "Selected or conditional": "Selected for award or granted a conditional commitment; terms not finalized.",
  "Signed, not drawn": "Award executed or loan closed, with no confirmed disbursement.",
  "Disbursing": "Federal funds partially disbursed (grant outlays or loan drawdowns).",
  "Fully disbursed": "The committed amount has been disbursed in full.",
  "Cancelled or declined": "Terminated by the agency, or withdrawn or declined by the recipient.",
  "Non-financial (permit)": "Federal permit or regulatory approval with no associated funding.",
};
export const STAGES = ["Pre-construction", "Building, commissioning or restarting", "Operating or delivering", "Paused or stopped", "Fund, framework or other", "Not determined"];
export const STAGE_SHORT = { "Pre-construction": "Pre-construction", "Building, commissioning or restarting": "Building", "Operating or delivering": "Operating", "Paused or stopped": "Paused / stopped", "Fund, framework or other": "Fund / framework", "Not determined": "Not determined" };
export const STAGE_COLOR = { "Pre-construction": "#9ccfda", "Building, commissioning or restarting": "#eda06f", "Operating or delivering": "#2f6f96", "Paused or stopped": "#b8401a", "Fund, framework or other": "#a8a29e", "Not determined": "#cfd4d8" };
export const ADMIN_COLOR = { Biden: "#2f6f96", Trump: "#de6f3a" };
export const ADMINS = {
  Biden: { name: "Joseph R. Biden Jr.", title: "46th President of the United States", term: "Jan 2021 – Jan 2025", img: "img/biden.jpg" },
  Trump: { name: "Donald J. Trump", title: "45th & 47th President of the United States", term: "Second term from Jan 2025", img: "img/trump.webp" },
};
export const STATUS_COLOR = { "Active / proceeding": "#2f6f96", "Pending / conditional": "#6aa9c2", "Completed": "#1f4e6e", "Modified / restructured": "#eda06f", "Inactive / canceled": "#b8401a" };
export const INSTRUMENT_COLOR = { "Grant / award": "#3f86ab", "Loan / debt": "#1f4e6e", "Equity / investment": "#de6f3a", "LOI / preliminary": "#9ccfda", "Procurement / contract": "#eda06f", "Mixed financing": "#6aa9c2", "Framework / MOU": "#f3c6a3", "Selection / preliminary": "#9fb8c8", "Tax credit": "#b8401a", "Permitting (non-financial)": "#a8a29e" };
export const colorOf = (map, k) => map[k] ?? "#a8a29e";

// ------------------------------------------------------------------ formatting
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function usd(v, d) {
  if (v == null || isNaN(v)) return "—";
  const a = Math.abs(v), s = v < 0 ? "-" : "";
  if (a >= 1e9) return `${s}$${(a / 1e9).toFixed(d ?? (a >= 1e10 ? 1 : 2))}B`;
  if (a >= 1e6) return `${s}$${(a / 1e6).toFixed(d ?? (a >= 1e8 ? 0 : 1))}M`;
  if (a >= 1e3) return `${s}$${(a / 1e3).toFixed(0)}K`;
  return `${s}$${a.toFixed(0)}`;
}
export const pct = (v, d = 1) => (v == null || !isFinite(v) ? "—" : `${(v * 100).toFixed(d)}%`);
export const num = v => (v == null ? "—" : Number(v).toLocaleString("en-US"));
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthLabel = d => (d ? `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` : "—");
export const dayLabel = d => (d ? `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}` : "—");
export const slug = s => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** Excel serials, JS dates, "Oct 2022", "2025-11-01" → UTC Date (or null) */
export function toDate(v) {
  if (v == null || v === "") return null;
  if (v instanceof Date) return isNaN(v) ? null : new Date(Date.UTC(v.getFullYear(), v.getMonth(), v.getDate()));
  if (typeof v === "number") return v > 20000 && v < 80000 ? new Date(Date.UTC(1899, 11, 30) + v * 864e5) : null;
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?/);
  if (m) return new Date(Date.UTC(+m[1], +m[2] - 1, +(m[3] ?? 1)));
  m = s.match(/^([A-Za-z]{3})[a-z]*\.?\s+(\d{4})$/);
  if (m) { const i = MONTHS.findIndex(x => x.toLowerCase() === m[1].toLowerCase()); if (i >= 0) return new Date(Date.UTC(+m[2], i, 1)); }
  const t = Date.parse(s);
  return isNaN(t) ? null : toDate(new Date(t));
}
const n = v => { if (v == null || v === "") return null; const x = typeof v === "number" ? v : parseFloat(String(v).replace(/[$,\s]/g, "")); return isFinite(x) ? x : null; };
const s = v => (v == null ? "" : String(v).trim());
/** a column by name, tolerating the "(auto)" suffix and stray spaces in headers */
const col = (r, name) => r[name] ?? r[`${name} (auto)`] ?? r[`${name} `] ?? null;

// free-text entries are mapped onto the coded categories; the original text is kept for the deal page
function normLifecycle(x) {
  if (LIFECYCLE.includes(x)) return x;
  if (/^not applicable/i.test(x)) return "Non-financial (permit)";
  if (/^signed and drawn/i.test(x)) return "Disbursing";
  if (/^signed/i.test(x)) return "Signed, not drawn";
  return "Unclear";
}
function normStage(x) {
  if (!x) return "Not determined";
  if (STAGES.includes(x)) return x;
  if (/commission|testing|construction under way|building/i.test(x)) return "Building, commissioning or restarting";
  if (/development|planning|engineering|pre-construction|permitting/i.test(x)) return "Pre-construction";
  return "Not determined";
}

// ------------------------------------------------------------------ deals
function toDeal(r, i) {
  const recipient = s(r["Recipient"]), project = s(r["Project"]), country = s(col(r, "Country Map Name")) || s(r["Location (Country)"]);
  const region = s(r["Location (State/Region)"]) || s(col(r, "State Search Text"));
  const key = s(col(r, "Recipient Key")) || recipient.toLowerCase();
  const date = toDate(r["Date"]) ?? toDate(col(r, "Announcement Month"));
  const loc = locate(key, country, region);
  const disbRaw = r["Disbursed to Date (USD)"];
  const lifecycleRaw = s(r["Lifecycle Stage"]), stageRaw = s(r["Project Stage"]);
  const technology = s(r["Technology"]), sector = s(r["Sector"]);
  const links = [1, 2, 3, 4, 5, 6, 7].map(k => s(r[`Source Link ${k}`])).filter(x => /^https?:\/\//.test(x));
  return {
    id: `${slug(project || recipient) || "deal"}-${i + 1}`,
    recipient, project, title: project || recipient, key,
    projectId: s(r["Project ID"]) || `row-${i + 1}`,
    amount: n(r["Transaction Amount (USD)"]),
    technology, sector, tech: techOf(sector, technology), exposure: s(r["Technology Exposure"]),
    minerals: s(r["Critical Minerals"]), mineralList: s(r["Critical Minerals"]).split(/[,;]/).map(x => x.trim()).filter(Boolean), mineralRole: s(r["Critical Mineral Role"]),
    date, country, region, domestic: /^(US|USA|United States)$/i.test(country),
    agency: s(r["Agency"]), agencyGroup: s(col(r, "Agency Group")) || s(r["Agency"]), program: s(r["Federal Program"]),
    txType: s(r["Transaction Type"]), instrument: s(r["Instrument Category"]) || "Other",
    txStatus: s(r["Latest Transaction Status"]), projectStatus: s(r["Current Project Status"]),
    update: s(r["Latest Material Update"]), updateDate: toDate(r["Update Date"]), source: s(r["Source"]), links,
    stake: s(r["Ownership Stake"]), admin: s(col(r, "Origin Administration")) || "Unknown",
    statusCat: s(r["Status Category"]), driver: s(r["Change Driver Category"]), cohort: s(col(r, "Announcement Age Cohort")),
    mcap: n(r["Recipient Market Cap (USD)"]), mcapTier: s(col(r, "Market Cap Tier")), mcapSource: s(r["Market Cap Source"]), mcapCompany: s(r["Market Cap Company"]),
    stage: normStage(stageRaw), stageRaw, lifecycle: normLifecycle(lifecycleRaw), lifecycleRaw,
    disbursed: n(disbRaw), disbursedKnown: n(disbRaw) != null,
    restructured: /^yes/i.test(s(r["Restructured"])), fid: s(r["FID Reached?"]),
    bottleneck: s(r["Primary Bottleneck"]), bottleneck2: s(r["Secondary Bottleneck"]), confidence: s(r["Research Confidence"]),
    lat: loc?.[0] ?? null, lon: loc?.[1] ?? null, place: loc?.[2] ?? (region || country), approx: loc?.[3] ?? true,
  };
}

/** days since the last sourced update; null when there is no update date */
export const staleDays = d => (d.updateDate ? Math.floor((Date.now() - d.updateDate.getTime()) / 864e5) : null);
export const STALE_AFTER = 180;
export const needsReview = d => { const x = staleDays(d); return x == null || x > STALE_AFTER; };

// ------------------------------------------------------------------ load
function parse(buf, name) {
  const wb = XLSX.read(buf, { type: "array", cellDates: true });
  const sheetName = wb.SheetNames.find(x => /^deals$/i.test(x)) ?? wb.SheetNames.find(x => /deals/i.test(x)) ?? wb.SheetNames[0];
  const raw = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { raw: true, defval: null });
  const deals = raw.filter(r => s(r["Recipient"]) || s(r["Project"])).map(toDeal);
  const warn = [];
  if (!deals.length) warn.push(`No deal rows found on sheet "${sheetName}".`);
  const missing = ["Recipient", "Transaction Amount (USD)", "Technology", "Lifecycle Stage", "Project Stage"].filter(h => raw.length && !raw.some(r => h in r));
  if (missing.length) warn.push(`Columns not found: ${missing.join(", ")}.`);
  return { deals, sheetName, file: name, warn, loadedAt: new Date() };
}

export async function loadBook() {
  const res = await fetch(PUBLISHED, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Could not load ${PUBLISHED} (${res.status}). Serve the site folder over http, e.g. python3 -m http.server.`);
  return parse(await res.arrayBuffer(), "deals.xlsx");
}

// ------------------------------------------------------------------ derived numbers
const SIGNED = ["Signed, not drawn", "Disbursing", "Fully disbursed"];
export const sumOf = (ds, k = "amount") => ds.reduce((t, d) => t + (d[k] ?? 0), 0);
export function kpis(deals) {
  const amt = sumOf(deals), disb = sumOf(deals, "disbursed");
  const signed = deals.filter(d => SIGNED.includes(d.lifecycle));
  const techCount = TECHS.map(t => [t, deals.filter(d => d.tech === t).length]).sort((a, b) => b[1] - a[1]);
  return {
    n: deals.length, amt, disb, share: amt ? disb / amt : null,
    priced: deals.filter(d => d.amount != null).length,
    signedN: signed.length, signedAmt: sumOf(signed),
    cancelled: deals.filter(d => d.lifecycle === "Cancelled or declined").length,
    inactive: deals.filter(d => d.statusCat === "Inactive / canceled").length,
    restructured: deals.filter(d => d.restructured).length,
    permits: deals.filter(d => d.lifecycle === "Non-financial (permit)").length,
    operating: deals.filter(d => d.stage === "Operating or delivering").length,
    review: deals.filter(needsReview).length,
    recipients: new Set(deals.map(d => d.key)).size,
    topTech: techCount[0]?.[1] ? techCount[0][0] : null,
  };
}
export const byAdmin = deals => ({ Biden: deals.filter(d => d.admin === "Biden"), Trump: deals.filter(d => d.admin === "Trump") });
export const countBy = (ds, key, cats) => Object.fromEntries(cats.map(c => [c, ds.filter(d => d[key] === c).length]));
export const amountBy = (ds, key, cats) => Object.fromEntries(cats.map(c => [c, sumOf(ds.filter(d => d[key] === c))]));
/** announcements per quarter, from the first dated deal to the latest */
export function quarters(deals) {
  const dated = deals.filter(d => d.date);
  if (!dated.length) return [];
  const qOf = d => d.getUTCFullYear() * 4 + Math.floor(d.getUTCMonth() / 3);
  const lo = Math.min(...dated.map(d => qOf(d.date))), hi = Math.max(...dated.map(d => qOf(d.date)));
  const out = [];
  for (let q = lo; q <= hi; q++) {
    const here = dated.filter(d => qOf(d.date) === q);
    out.push({ q: `${Math.floor(q / 4)} Q${(q % 4) + 1}`, b: here.filter(d => d.admin === "Biden").length, t: here.filter(d => d.admin === "Trump").length });
  }
  return out;
}
export const uniq = xs => [...new Set(xs.filter(Boolean))].sort((a, b) => a.localeCompare(b));
