// Approximate coordinates. Deals are placed at a known site where we have one (SITES), otherwise at the
// centroid of their state / country. Every placement that falls back to a centroid is flagged "approximate".

/** Known project sites, keyed by lower-case recipient key (column "Recipient Key"). Add rows as you research deals. */
export const SITES = {
  // "recipient key": [lat, lon, "Place label"],
};

export const STATES = {
  Alabama: [32.8, -86.8], Alaska: [64.0, -152.0], Arizona: [34.2, -111.7], Arkansas: [34.9, -92.4], California: [37.2, -119.5],
  Colorado: [39.0, -105.5], Connecticut: [41.6, -72.7], Delaware: [39.0, -75.5], Florida: [28.6, -82.4], Georgia: [32.7, -83.4],
  Hawaii: [20.8, -156.3], Idaho: [44.4, -114.6], Illinois: [40.0, -89.2], Indiana: [39.9, -86.3], Iowa: [42.1, -93.5],
  Kansas: [38.5, -98.4], Kentucky: [37.5, -85.3], Louisiana: [31.0, -92.0], Maine: [45.4, -69.2], Maryland: [39.0, -76.8],
  Massachusetts: [42.3, -71.8], Michigan: [44.3, -85.4], Minnesota: [46.3, -94.3], Mississippi: [32.7, -89.7], Missouri: [38.4, -92.5],
  Montana: [47.0, -109.6], Nebraska: [41.5, -99.8], Nevada: [39.3, -116.6], "New Hampshire": [43.7, -71.6], "New Jersey": [40.2, -74.7],
  "New Mexico": [34.4, -106.1], "New York": [42.9, -75.5], "North Carolina": [35.6, -79.4], "North Dakota": [47.5, -100.5], Ohio: [40.3, -82.8],
  Oklahoma: [35.6, -97.5], Oregon: [43.9, -120.6], Pennsylvania: [40.9, -77.8], "Rhode Island": [41.7, -71.5], "South Carolina": [33.9, -80.9],
  "South Dakota": [44.4, -100.2], Tennessee: [35.9, -86.4], Texas: [31.5, -99.3], Utah: [39.3, -111.7], Vermont: [44.1, -72.7],
  Virginia: [37.5, -78.8], Washington: [47.4, -120.5], "West Virginia": [38.6, -80.6], Wisconsin: [44.6, -89.9], Wyoming: [43.0, -107.5],
  "Puerto Rico": [18.22, -66.45], "District of Columbia": [38.9, -77.03],
};

export const COUNTRIES = {
  "United States": [39.5, -98.4], US: [39.5, -98.4], USA: [39.5, -98.4], Australia: [-25.3, 134.0], "Democratic Republic of the Congo": [-2.9, 23.6],
  Mozambique: [-18.3, 35.5], "Saudi Arabia": [23.9, 45.1], Botswana: [-22.3, 24.7], Brazil: [-10.8, -52.9], Canada: [56.1, -106.3],
  Kazakhstan: [48.0, 67.0], "United Kingdom": [54.0, -2.5], Angola: [-12.3, 17.5], Chile: [-30.0, -71.0], Gabon: [-0.8, 11.6],
  Greenland: [72.0, -40.0], Guyana: [4.9, -58.9], Madagascar: [-19.4, 46.7], Malawi: [-13.3, 34.3], Pakistan: [30.4, 69.3],
  "South Africa": [-29.0, 25.0], Ukraine: [49.0, 31.4], Niger: [17.6, 8.1], Argentina: [-35.4, -65.2], Malaysia: [4.2, 102.0],
  Zambia: [-13.1, 27.8], Tanzania: [-6.4, 34.9], Peru: [-9.2, -75.0], Mexico: [23.6, -102.5], Japan: [36.2, 138.3],
  "South Korea": [36.5, 127.9], India: [21.0, 78.0], Indonesia: [-2.5, 118.0], Philippines: [12.9, 121.8], Mongolia: [46.9, 103.8],
  Norway: [64.5, 11.5], Sweden: [62.0, 15.0], Finland: [64.0, 26.0], Morocco: [31.8, -7.1], Namibia: [-22.6, 17.1], Rwanda: [-1.9, 29.9],
  "Côte d'Ivoire": [7.5, -5.5], Ghana: [7.9, -1.0], Uzbekistan: [41.4, 64.6], Turkey: [39.0, 35.2], Germany: [51.2, 10.4], France: [46.6, 2.2],
};

/** Best guess for a deal's coordinates: [lat, lon, label, approximate?] */
export function locate(key, country, region) {
  const s = SITES[(key || "").toLowerCase()];
  if (s) return [s[0], s[1], s[2], false];
  const first = String(region || "").split(/[\/,;(]/)[0].trim();
  if (STATES[first] && /^(US|USA|United States)$/i.test(country || "US")) return [...STATES[first], first, true];
  if (COUNTRIES[country]) return [...COUNTRIES[country], country, true];
  if (STATES[first]) return [...STATES[first], first, true];
  return null;
}
