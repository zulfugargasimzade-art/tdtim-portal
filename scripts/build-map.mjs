import fs from "fs";
import { createRequire } from "module";
import * as topojson from "topojson-client";
import * as d3 from "d3-geo";

const require = createRequire(import.meta.url);
const world = require("world-atlas/countries-50m.json");
const fc = topojson.feature(world, world.objects.countries);

const SLUG_BY_NAME = {
  Turkey: "turkiye",
  Azerbaijan: "azerbaycan",
  Kazakhstan: "kazakistan",
  Uzbekistan: "ozbekistan",
  Kyrgyzstan: "kirgizistan",
  Turkmenistan: "turkmenistan",
  "N. Cyprus": "kktc",
  Hungary: "macaristan",
};

const width = 960;
const height = 520;
const projection = d3
  .geoMercator()
  .center([50.5, 44.8])
  .scale(700)
  .translate([width / 2, height / 2]);

const pathGen = d3.geoPath(projection);

const features = [];
for (const f of fc.features) {
  const b = d3.geoBounds(f);
  const [[minLon, minLat], [maxLon, maxLat]] = b;
  const inBox = maxLon >= 4 && minLon <= 102 && maxLat >= 22 && minLat <= 68;
  const slug = SLUG_BY_NAME[f.properties.name] || null;
  if (!inBox && !slug) continue;
  const d = pathGen(f);
  if (!d) continue;
  // Compact integer precision for crisp, fast SVG
  const compactD = d.replace(/(\d+)\.\d+/g, "$1");
  features.push({
    name: f.properties.name,
    slug,
    d: compactD,
  });
}

const CAPITALS = {
  turkiye: { lon: 32.86, lat: 39.93, labelOffset: [0, -14] },
  azerbaycan: { lon: 49.87, lat: 40.41, labelOffset: [0, -14] },
  kazakistan: { lon: 71.43, lat: 51.17, labelOffset: [0, -16] },
  ozbekistan: { lon: 69.24, lat: 41.30, labelOffset: [-28, -14] },
  kirgizistan: { lon: 74.59, lat: 42.87, labelOffset: [42, 4] },
  turkmenistan: { lon: 58.38, lat: 37.96, labelOffset: [-12, 20] },
  kktc: { lon: 33.36, lat: 35.19, labelOffset: [0, 20] },
  macaristan: { lon: 19.04, lat: 47.50, labelOffset: [0, -14] },
};

const projectedCapitals = {};
for (const [slug, c] of Object.entries(CAPITALS)) {
  const [x, y] = projection([c.lon, c.lat]);
  projectedCapitals[slug] = {
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
    dx: c.labelOffset[0],
    dy: c.labelOffset[1],
  };
}

fs.mkdirSync("src/data", { recursive: true });
fs.writeFileSync(
  "src/data/eurasia-map.json",
  JSON.stringify({ width, height, features, capitals: projectedCapitals })
);
const sizeKB = Math.round(fs.statSync("src/data/eurasia-map.json").size / 1024);
console.log(
  "Generated src/data/eurasia-map.json:",
  features.length,
  "countries,",
  sizeKB,
  "KB"
);
console.log("Capitals:", projectedCapitals);
