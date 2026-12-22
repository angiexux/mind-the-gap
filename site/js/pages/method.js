import { LIFECYCLE, LIFECYCLE_COLOR, LIFECYCLE_DEF, LIFECYCLE_SHORT, STAGES, STAGE_COLOR, STAGE_SHORT, esc } from "../data.js";
import { pageHead } from "../ui.js";

const STAGE_DEF = {
  "Pre-construction": "Announcement, permitting, feasibility assessment or preliminary works prior to a final investment decision.",
  "Building, commissioning or restarting": "Physical construction, equipment installation, commissioning, or the restart of an idle facility.",
  "Operating or delivering": "The facility is in commercial operation, or a supply contract is being fulfilled from existing production.",
  "Paused or stopped": "The sponsor has suspended, cancelled or relocated the project.",
  "Fund, framework or other": "Company-wide investments, funds and frameworks not attributable to a single site.",
  "Not determined": "Available public information is insufficient to classify the project, or the action (e.g. a permit) is not yet tied to a site.",
};
const PAIRS = [
  ["Announced, obligated and disbursed", "An announcement states the intended amount; an obligation is a legally binding commitment; a disbursement is a payment that has left the Treasury. The difference between announced and disbursed amounts is the principal measure of implementation in this dataset."],
  ["Conditional commitment and closed loan", "A conditional commitment is a provisional approval subject to conditions precedent. Funds may be drawn only once a loan has reached financial close."],
  ["Financial and non-financial actions", "Permits and regulatory approvals (e.g. Bureau of Land Management drilling permits) advance a project without transferring federal funds. They are recorded but excluded from monetary totals."],
  ["Termination and stagnation", "Termination is a formal act by the agency or the recipient. Stagnation denotes the absence of observable progress, disbursement or official communication. The two are coded separately, as they reflect distinct implementation failures."],
  ["Money stage and project stage", "The money stage describes the status of federal support; the project stage describes the physical asset. The two may diverge: a facility can operate after its federal award has been terminated."],
  ["Groundbreaking and construction", "A ceremonial groundbreaking does not constitute construction. Construction is coded only where there is evidence of contractor mobilization or major equipment procurement."],
];
const TRL = [["1–3", "Basic and applied research", "Research grants. Outside the scope of this dataset."], ["4–6", "Demonstration and first-of-a-kind deployment", "Pilot plants and first commercial facilities."], ["7–9", "Commercial deployment", "Large-scale, bankable projects: generation, manufacturing and grid infrastructure."]];
const SOURCES = [
  ["USAspending.gov", "Award-level obligations and outlays."], ["DOE Loan Programs Office portfolio", "Conditional commitments and closed loans (since renamed the Office of Energy Dominance Financing)."],
  ["DOE program offices (MESC, GTO, Grid Deployment Office)", "Selections, award negotiations and cancellations."], ["Federal Financing Bank monthly reports", "Loan advances; the most direct public record of DOE loan drawdowns."],
  ["Department of the Interior (BLM, BOEM)", "Geothermal drilling permits, offshore wind approvals and stop-work orders."], ["Department of War (DOD)", "Defense Production Act awards and procurement contracts."], ["Corporate disclosures", "Form 10-K, 10-Q and 8-K filings and earnings calls; the primary evidence on drawdowns and site progress."],
  ["Federal Permitting Dashboard", "FAST-41 project timelines, including environmental review schedules."], ["Market capitalization", "stockanalysis.com and companiesmarketcap.com, as cited for each record."],
];

export default {
  html() {
    return `${pageHead("Methodology", "<em>Methodology</em>", "This page sets out the coding framework applied to every record in the dataset. The website reads the dataset directly, so these definitions also govern every figure and chart.")}
    <div class="card"><h3 class="chart-h">Analytical framework<small>The implementation sequence used to classify each federal action</small></h3>
      <div class="funnel-strip mt">${["Announcement", "Obligation", "Disbursement", "Final investment decision", "Construction", "Operation"].map((s, i) => `<div style="--c:${["#9ccfda", "#6aa9c2", "#3f86ab", "#2f6f96", "#eda06f", "#1f4e6e"][i]}"><b>${s}</b><span>${["Public statement of intended federal support.", "Legally binding award or loan agreement.", "Federal funds paid to the recipient.", "Sponsor's formal decision to proceed with the investment.", "Contractor mobilization and installation of major equipment.", "Production at or near nameplate capacity."][i]}</span></div>`).join("")}</div>
      <p class="muted mt">The first three stages constitute the <b>money stage</b>, which concerns federal support. The final three constitute the <b>project stage</b>, which concerns the physical asset. Each record is positioned at the furthest stage for which documentary evidence exists.</p></div>

    <div class="grid2 mt">
      <div class="card"><h3 class="chart-h">Money stage<small>Status of federal support, established for each record from a cited source</small></h3>
        <div class="defs">${LIFECYCLE.map(s => `<div><h4><i class="dot" style="--c:${LIFECYCLE_COLOR[s]}"></i>${esc(LIFECYCLE_SHORT[s])}</h4><p>${esc(LIFECYCLE_DEF[s])}</p></div>`).join("")}</div>
        <p class="small muted mt">Disbursement comprises grant outlays, loan drawdowns, equity paid at closing and paid procurement orders. Obligations, ceilings, conditional commitments, warrants and options are recorded as zero. Reported disbursement figures are therefore lower bounds.</p></div>
      <div class="card"><h3 class="chart-h">Project stage<small>Status of the physical asset, independent of the federal action</small></h3>
        <div class="defs">${STAGES.map(s => `<div><h4><i class="dot" style="--c:${STAGE_COLOR[s]}"></i>${esc(STAGE_SHORT[s])}</h4><p>${esc(STAGE_DEF[s])}</p></div>`).join("")}</div>
        <p class="small muted mt">Where a federal action has been cancelled but the project has proceeded, the record is classified according to the project.</p></div>
    </div>

    <div class="card mt"><h3 class="chart-h">Key conceptual distinctions</h3><div class="defs">${PAIRS.map(([h, p]) => `<div><h4>${esc(h)}</h4><p>${esc(p)}</p></div>`).join("")}</div></div>

    <div class="grid2 mt">
      <div class="card"><h3 class="chart-h">Scope: technology readiness<small>Inclusion criteria by technology readiness level (TRL)</small></h3>
        <div class="table-scroll"><table class="tbl mt"><thead><tr><th>TRL</th><th class="l">Phase</th><th class="l">Typical federal support</th></tr></thead><tbody>${TRL.map(r => `<tr><td class="l"><b>${r[0]}</b></td><td class="l" style="white-space:normal">${r[1]}</td><td class="l" style="white-space:normal">${r[2]}</td></tr>`).join("")}</tbody></table></div>
        <p class="small muted mt">The dataset focuses on deployment (TRL 4–9). Research and development awards (TRL 1–3) are excluded.</p></div>
      <div class="card"><h3 class="chart-h">Definitions</h3><div class="defs">
        <div><h4>Technology</h4><p>Records are grouped from the Technology and Sector fields into seven categories: geothermal, solar, offshore wind, onshore wind, battery storage (BESS), batteries and materials (cells, anodes, cathodes, separators, electrolytes and recycling), and grids. Solar-plus-storage projects are classified as solar.</p></div>
        <div><h4>Project</h4><p>Records sharing a Project ID relate to the same physical asset and are aggregated on the Projects page.</p></div>
        <div><h4>Critical minerals</h4><p>Minerals named in the Critical Minerals field, with their role: used as an input, produced or processed, or recycled.</p></div>
        <div><h4>Origin administration</h4><p>The administration in office at the date of first announcement. Biden: 20 January 2021 to 20 January 2025. Trump: second term from 20 January 2025.</p></div>
        <div><h4>Monetary values</h4><p>Nominal US dollars. Loans are recorded at face value rather than subsidy cost. The announced amount is the largest amount publicly announced.</p></div>
        <div><h4>Review status</h4><p>A record is flagged for review where no dated update exists, or where the most recent update is older than 180 days.</p></div>
      </div></div>
    </div>

    <div class="card mt"><h3 class="chart-h">Data sources</h3><div class="defs">${SOURCES.map(([h, p]) => `<div><h4>${esc(h)}</h4><p>${esc(p)}</p></div>`).join("")}</div>
      <p class="notice small mt">Every status classification and bottleneck is supported by a cited source. Where no reliable source from the preceding 12 months exists, the field is coded as Unknown. All entries are verified against primary sources.</p></div>
    <p class="small dim mt">Image credits: presidential portraits, official White House photographs. Technology photos via Wikimedia Commons: U.S. Department of Energy; BLM Nevada; Ron Clausen (CC0); Sevenethics (CC0); UniEnergy Technologies, battery storage photo (CC BY-SA 4.0). Mine photo: Adobe Stock.</p>`;
  },
};
