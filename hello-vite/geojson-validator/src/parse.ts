import {
  Feature,
  Geometry,
  Position,
  WaterBodyProps
} from "./geojson.js";

export interface ParseIssue {
  index: number;
  id?: string | number;
  category: "structure" | "geometry" | "properties";
  message: string;
}

export interface ParseResult {
  features: Feature[];
  issues: ParseIssue[];
}

export function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

export function isPosition(
  value: unknown
): value is Position {
  if (!Array.isArray(value)) return false;

  if (value.length !== 2 && value.length !== 3) {
    return false;
  }

  return value.every(
    (coordinate: unknown) =>
      typeof coordinate === "number" &&
      Number.isFinite(coordinate)
  );
}

function isPositionArray(value: unknown): value is Position[] {
  return Array.isArray(value) && value.every(isPosition);
}

function isValidRing(value: unknown): value is Position[] {
  if (!isPositionArray(value)) return false;
  if (value.length < 4) return false;

  const first = value[0];
  const last = value[value.length - 1];

  if (!first || !last) return false;

  return (
    first.length === last.length &&
    first.every((coordinate, index) =>
      coordinate === last[index]
    )
  );
}

export function geometryProblem(
  value: unknown
): string | null {
  if (value === null || value === undefined) {
    return "Geometry is null";
  }

  if (!isRecord(value)) {
    return "Geometry must be an object";
  }

  const type = value.type;
  const coordinates = value.coordinates;

  if (type === "Point") {
    return isPosition(coordinates)
      ? null
      : "Point must contain a valid position";
  }

  if (type === "LineString") {
    if (!isPositionArray(coordinates)) {
      return "LineString contains invalid coordinates";
    }

    if (coordinates.length < 2) {
      return "LineString must contain at least 2 positions";
    }

    return null;
  }

  if (type === "Polygon") {
    if (!Array.isArray(coordinates) || coordinates.length === 0) {
      return "Polygon must contain at least one ring";
    }

    for (const ring of coordinates) {
      if (!isPositionArray(ring)) {
        return "Polygon ring contains invalid positions";
      }

      if (ring.length < 4) {
        return "Polygon ring must contain at least 4 positions";
      }

      if (!isValidRing(ring)) {
        return "Polygon ring is not closed";
      }
    }

    return null;
  }

  if (type === "MultiPolygon") {
    if (!Array.isArray(coordinates) || coordinates.length === 0) {
      return "MultiPolygon must contain at least one polygon";
    }

    for (const polygon of coordinates) {
      if (!Array.isArray(polygon) || polygon.length === 0) {
        return "MultiPolygon contains an empty polygon";
      }

      for (const ring of polygon) {
        if (!isPositionArray(ring)) {
          return "MultiPolygon ring contains invalid positions";
        }

        if (ring.length < 4) {
          return "MultiPolygon ring must contain at least 4 positions";
        }

        if (!isValidRing(ring)) {
          return "MultiPolygon ring is not closed";
        }
      }
    }

    return null;
  }

  return `Unknown geometry type: ${String(type)}`;
}

function isWaterBodyProps(
  value: unknown
): value is WaterBodyProps {
  if (!isRecord(value)) return false;

  const validKinds = [
    "lake",
    "pond",
    "wetland",
    "forest"
  ];

  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.kind === "string" &&
    validKinds.includes(value.kind) &&
    typeof value.areaHa === "number" &&
    Number.isFinite(value.areaHa) &&
    value.areaHa > 0
  );
}

function isGeometry(value: unknown): value is Geometry {
  return geometryProblem(value) === null && isRecord(value);
}

function isFeatureId(
  value: unknown
): value is string | number {
  return typeof value === "string" || typeof value === "number";
}

function isValidFeature(
  value: unknown
): value is Feature {
  if (!isRecord(value)) return false;
  if (value.type !== "Feature") return false;

  if (value.geometry === null) return false;
  if (!isGeometry(value.geometry)) return false;

  if (!isWaterBodyProps(value.properties)) return false;

  if (
    value.id !== undefined &&
    !isFeatureId(value.id)
  ) {
    return false;
  }

  return true;
}

export function parseFeatureCollection(
  input: unknown
): ParseResult {
  const features: Feature[] = [];
  const issues: ParseIssue[] = [];

  if (!isRecord(input)) {
    issues.push({
      index: -1,
      category: "structure",
      message: "Input must be an object"
    });

    return { features, issues };
  }

  if (input.type !== "FeatureCollection") {
    issues.push({
      index: -1,
      category: "structure",
      message: "Input is not a FeatureCollection"
    });

    return { features, issues };
  }

  if (!Array.isArray(input.features)) {
    issues.push({
      index: -1,
      category: "structure",
      message: "FeatureCollection must contain a features array"
    });

    return { features, issues };
  }

  input.features.forEach((item: unknown, index: number) => {
    const id =
      isRecord(item) && isFeatureId(item.id)
        ? item.id
        : undefined;

    if (!isRecord(item)) {
      issues.push({
        index,
        category: "structure",
        message: "Feature must be an object"
      });
      return;
    }

    if (item.type !== "Feature") {
      issues.push({
        index,
        id,
        category: "structure",
        message: "Record type must be Feature"
      });
      return;
    }

    const geometryIssue = geometryProblem(item.geometry);

    if (geometryIssue !== null) {
      issues.push({
        index,
        id,
        category: "geometry",
        message: geometryIssue
      });
      return;
    }

    if (!isWaterBodyProps(item.properties)) {
      issues.push({
        index,
        id,
        category: "properties",
        message: "Invalid water-body properties"
      });
      return;
    }

    if (
      item.id !== undefined &&
      !isFeatureId(item.id)
    ) {
      issues.push({
        index,
        category: "structure",
        message: "Feature id must be a string or number"
      });
      return;
    }

    if (item.geometry === null || !isGeometry(item.geometry)) {
      return;
    }

    features.push({
      type: "Feature",
      geometry: item.geometry,
      properties: item.properties,
      ...(id !== undefined ? { id } : {})
    });
  });

  return { features, issues };
}