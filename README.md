# Mind the Gap · US Energy Deals Tracker

Global Energy Policy class project (2026). A website that tracks US federal energy deals since the IRA (geothermal,
solar, offshore and onshore wind, battery storage, batteries & materials, grids) from the announcement, to the
signed contract, to cash out the door, to the plant on the ground, and compares the Biden and Trump administrations.
Styled after [Loan-ly Planet](https://github.com/angiexux/loan-ly-planet).

## Run it

```
./run.sh            # http://localhost:8000
```

No build step and no Node: plain HTML/CSS/JS, with Leaflet and SheetJS from a CDN. Any static host works
(GitHub Pages: publish the `site/` folder). On Vercel, `vercel.json` serves `site/` with no build step.

## The spreadsheet is the database

The site reads `site/data/deals.xlsx` (a copy of `US_Energy_Deals_Database_2.xlsx`) in the browser. It uses the
**Deals** sheet only, one row per federal action, and computes every chart from those rows. To update the site,
edit the workbook (keep the headers) and save it over `site/data/deals.xlsx`.

Technologies are grouped from the `Sector` and `Technology` columns (see `techOf` in `site/js/data.js`).
Deals that share a `Project ID` are grouped on the Projects page.

## Pages

| Route | What |
|---|---|
| `#` | Landing: about, technology blocks, the two presidents, Biden vs Trump analysis |
| `#deals`, `#deal/<id>` | Deal tracker (map coloured by technology, filters, table) and one deal |
| `#projects` | One entry per physical project |
| `#admin/Biden`, `#admin/Trump` | One administration's deals |
| `#analysis` | Full Biden vs Trump analysis |
| `#method` | Methodology |

## Layout

| Path | What |
|---|---|
| `site/js/data.js` | Reads the workbook, normalizes deals, technology grouping, colours, totals |
| `site/js/compare.js` | Biden vs Trump charts shared by the landing and Analysis pages |
| `site/js/geo.js` | State centroids, plus `SITES` to pin a recipient to its real location |
| `site/js/map.js`, `site/js/charts.js` | Leaflet maps and SVG charts |
| `site/js/pages/` | One file per page |
| `site/img/` | Official presidential portraits (White House photographs, public domain) |
