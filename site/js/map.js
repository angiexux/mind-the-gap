// Leaflet maps: deal pins coloured by technology (landing hero, tracker, deal and administration pages).
import { ADMIN_COLOR, LIFECYCLE_COLOR, LIFECYCLE_SHORT, STAGE_COLOR, STAGE_SHORT, TECH_COLOR, TECHS, colorOf, esc, usd } from "./data.js";

const SAT = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const LABELS = "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";
const LIGHT = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}";
const LIGHT_LABELS = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}";
const US_VIEW = [[17.5, -125], [49.5, -66]];
const live = [];
/** remove maps from the previous page before rendering a new one */
export function disposeMaps() { while (live.length) { try { live.pop().remove(); } catch { /* already gone */ } } }

function base(el, { hero = false, satellite = false } = {}) {
  const m = L.map(el, { zoomControl: !hero, attributionControl: !hero, minZoom: 2, worldCopyJump: true, scrollWheelZoom: false, dragging: !hero, doubleClickZoom: !hero, keyboard: !hero, preferCanvas: true });
  if (satellite) {
    L.tileLayer(SAT, { attribution: "Imagery: Esri, Maxar, Earthstar Geographics", maxZoom: 18 }).addTo(m);
    L.tileLayer(LABELS, { maxZoom: 18, opacity: hero ? 0.55 : 0.9 }).addTo(m);
  } else { L.tileLayer(LIGHT, { attribution: "Esri, HERE, Garmin, © OpenStreetMap contributors", maxZoom: 16 }).addTo(m); L.tileLayer(LIGHT_LABELS, { maxZoom: 16 }).addTo(m); }
  m.on("focus", () => m.scrollWheelZoom.enable());
  live.push(m);
  return m;
}

export const COLOR_MODES = {
  tech: { label: "Technology", of: d => colorOf(TECH_COLOR, d.tech), legend: TECHS.map(t => [t, TECH_COLOR[t]]) },
  lifecycle: { label: "Money stage", of: d => colorOf(LIFECYCLE_COLOR, d.lifecycle), legend: Object.entries(LIFECYCLE_COLOR).slice(0, 7).map(([k, c]) => [LIFECYCLE_SHORT[k], c]) },
  stage: { label: "Project stage", of: d => colorOf(STAGE_COLOR, d.stage), legend: Object.entries(STAGE_COLOR).map(([k, c]) => [STAGE_SHORT[k] ?? k, c]) },
  admin: { label: "Administration", of: d => colorOf(ADMIN_COLOR, d.admin), legend: Object.entries(ADMIN_COLOR) },
};

/** deal pins sized by amount; returns { setDeals, setMode, focus } */
export function dealMap(el, deals, { onPick, mode = "tech", satellite = true, zoomTo, hero = false } = {}) {
  const m = base(el, { satellite, hero });
  const g = L.layerGroup().addTo(m);
  let cur = deals, cm = mode;
  const radius = a => (a ? 6 + Math.sqrt(a / 1e6) * 0.55 : 5);
  function draw(fit) {
    g.clearLayers();
    const pts = [];
    // spread pins that share a centroid so they don't sit on top of each other
    const seen = new Map();
    for (const d of cur) {
      if (d.lat == null) continue;
      const k = `${d.lat.toFixed(2)},${d.lon.toFixed(2)}`, i = seen.get(k) ?? 0; seen.set(k, i + 1);
      const ang = i * 2.4, r = i ? 0.45 * Math.sqrt(i) : 0;
      const ll = [d.lat + r * Math.sin(ang), d.lon + r * Math.cos(ang)];
      pts.push(ll);
      L.circleMarker(ll, { radius: Math.min(hero ? 20 : 24, radius(d.amount)), color: hero ? "rgba(255,255,255,.85)" : "#fff", weight: 1.3, fillColor: COLOR_MODES[cm].of(d), fillOpacity: 0.86 })
        .bindTooltip(`${esc(d.title)}<small>${esc(d.tech)} · ${esc(d.amount ? usd(d.amount) : "no amount")} · ${esc(d.admin)} era · ${esc(d.place)}${d.approx ? " (approx.)" : ""}</small>`, { className: "map-tip", direction: "top", offset: [0, -6] })
        .on("click", () => onPick?.(d.id)).addTo(g);
    }
    if (fit) {
      if (hero) m.fitBounds(US_VIEW, { paddingTopLeft: [Math.min(560, el.clientWidth * 0.45), 0] });
      else if (zoomTo) m.setView(zoomTo, 5);
      else if (pts.length > 1) m.fitBounds(L.latLngBounds(pts).pad(0.15), { maxZoom: 6 });
      else if (pts.length === 1) m.setView(pts[0], 5);
      else m.fitBounds(US_VIEW);
    }
  }
  draw(true);
  setTimeout(() => { m.invalidateSize(); if (hero) draw(true); }, 60);
  return { map: m, setDeals(ds) { cur = ds; draw(false); }, setMode(x) { cm = x; draw(false); }, focus(ll) { m.flyTo(ll, 6, { duration: 0.6 }); } };
}
