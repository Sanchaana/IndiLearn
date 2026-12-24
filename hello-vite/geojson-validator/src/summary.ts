import {
  Feature,
  BBox,
  Geometry,
  Position
} from "./geojson.js";

export interface Summary {
  counts: {
    Point: number;
    LineString: number;
    Polygon: number;
    MultiPolygon: number;
  };
  totalVertices: number;
  bbox: BBox | null;
}

export function summarise(features: Feature[]): Summary {
  const counts = {
    Point: 0,
    LineString: 0,
    Polygon: 0,
    MultiPolygon: 0
  };

  let totalVertices = 0;

  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;

  function addPosition(position: Position): void {
    totalVertices++;

    const [lon, lat] = position;

    minLon = Math.min(minLon, lon);
    minLat = Math.min(minLat, lat);
    maxLon = Math.max(maxLon, lon);
    maxLat = Math.max(maxLat, lat);
  }

  function processGeometry(geometry: Geometry): void {
    switch (geometry.type) {
      case "Point":
        counts.Point++;
        addPosition(geometry.coordinates);
        break;

      case "LineString":
        counts.LineString++;
        geometry.coordinates.forEach(addPosition);
        break;

      case "Polygon":
        counts.Polygon++;

        geometry.coordinates.forEach(ring =>
          ring.forEach(addPosition)
        );
        break;

      case "MultiPolygon":
        counts.MultiPolygon++;

        geometry.coordinates.forEach(polygon =>
          polygon.forEach(ring =>
            ring.forEach(addPosition)
          )
        );
        break;

      default: {
        const exhaustiveCheck: never = geometry;
        return exhaustiveCheck;
      }
    }
  }

  for (const feature of features) {
    if (feature.geometry !== null) {
      processGeometry(feature.geometry);
    }
  }

  const bbox: BBox | null =
    totalVertices > 0
      ? [minLon, minLat, maxLon, maxLat]
      : null;

  return {
    counts,
    totalVertices,
    bbox
  };
}