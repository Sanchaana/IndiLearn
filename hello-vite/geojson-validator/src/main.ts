import {
  parseFeatureCollection,
  isRecord,
  isPosition
} from "./parse.js";

import { summarise } from "./summary.js";

const sample: unknown = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      id: "WB-01",
      geometry: {
        type: "Point",
        coordinates: [77.5061, 12.8859]
      },
      properties: {
        id: "WB-01",
        name: "Sample Lake",
        kind: "lake",
        areaHa: 12
      }
    },
    {
      type: "Feature",
      id: "WB-02",
      geometry: {
        type: "LineString",
        coordinates: [
          [77.51, 12.89],
          [77.52, 12.90],
          [77.53, 12.91]
        ]
      },
      properties: {
        id: "WB-02",
        name: "Sample Stream",
        kind: "wetland",
        areaHa: 5
      }
    },
    {
      type: "Feature",
      id: "WB-03",
      geometry: {
        type: "Polygon",
        coordinates: [[
          [77.55, 12.95],
          [77.56, 12.95],
          [77.56, 12.96],
          [77.55, 12.95]
        ]]
      },
      properties: {
        id: "WB-03",
        name: "Sample Wetland",
        kind: "wetland",
        areaHa: 8
      }
    },
    {
      type: "Feature",
      id: "WB-04",
      geometry: {
        type: "MultiPolygon",
        coordinates: [
          [[
            [77.60, 13.00],
            [77.61, 13.00],
            [77.61, 13.01],
            [77.60, 13.00]
          ]]
        ]
      },
      properties: {
        id: "WB-04",
        name: "Sample Forest",
        kind: "forest",
        areaHa: 20
      }
    },
    {
      type: "Feature",
      id: "WB-05",
      geometry: null,
      properties: {
        id: "WB-05",
        name: "Bad Geometry",
        kind: "lake",
        areaHa: 3
      }
    },
    {
      type: "Feature",
      id: "WB-06",
      geometry: {
        type: "Point",
        coordinates: ["77.6", 12.9]
      },
      properties: {
        id: "WB-06",
        name: "String Coordinate",
        kind: "lake",
        areaHa: 2
      }
    },
    {
      type: "Feature",
      id: "WB-07",
      geometry: {
        type: "Polygon",
        coordinates: [[
          [77.60, 12.90],
          [77.61, 12.90],
          [77.61, 12.91],
          [77.60, 12.92]
        ]]
      },
      properties: {
        id: "WB-07",
        name: "Unclosed Ring",
        kind: "pond",
        areaHa: 1
      }
    },
    {
      type: "Feature",
      id: "WB-08",
      geometry: {
        type: "Circle",
        coordinates: [77.6, 12.9]
      },
      properties: {
        id: "WB-08",
        name: "Unknown Geometry",
        kind: "lake",
        areaHa: 2
      }
    }
  ]
};

console.log("UNIT CHECKS");

console.log("null:", parseFeatureCollection(null));
console.log('"hello":', parseFeatureCollection("hello"));
console.log(
  "empty collection:",
  parseFeatureCollection({ type: "FeatureCollection" })
);

console.log("GUARD CHECKS");
console.log("isRecord:", isRecord({ name: "Lake" }));
console.log("isPosition:", isPosition([77.5, 12.9]));

console.log("\nPARSING SAMPLE");

const result = parseFeatureCollection(sample);

console.log("Valid features:", result.features.length);
console.log("Issues:", result.issues.length);

console.log("\nSUMMARY");

const summary = summarise(result.features);

console.log(JSON.stringify(summary, null, 2));

console.log("\nISSUES");

for (const issue of result.issues) {
  console.log(
    `Index ${issue.index} | ID: ${issue.id ?? "unknown"} | ${issue.category} | ${issue.message}`
  );
}