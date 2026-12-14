/*
 * BMTC GIS Feature Inspector
 * The embedded records are illustrative sample data because the Lesson 3
 * FeatureCollection was not included with the request. Replace SAMPLE_LAYER
 * with the official FeatureCollection when it is available.
 */

const SAMPLE_LAYER = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [77.5722, 12.9775] },
      properties: {
        stopId: "BLR-001", name: "Kempegowda Bus Station (Majestic)",
        corridor: "Majestic–Vijayanagar", dailyBoardings: 50000,
        shelter: true, lastSurveyed: "2026-10-12", accessibility: "Ramp available"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [77.5830, 12.9760] },
      properties: {
        stopId: "BLR-002", name: "Town Hall",
        corridor: "Majestic–Vijayanagar", dailyBoardings: 40000,
        shelter: true, lastSurveyed: "2026-10-11", accessibility: null
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [77.5946, 12.9716] },
      properties: {
        stopId: "BLR-003", name: "Corporation",
        corridor: "Central Business District", dailyBoardings: 35000,
        shelter: true, lastSurveyed: "2026-10-10", accessibility: "Low-floor access"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [77.5863, 12.9507] },
      properties: {
        stopId: "BLR-004", name: "Lalbagh Main Gate",
        corridor: "Lalbagh–Jayanagar", dailyBoardings: 30000,
        shelter: false, lastSurveyed: "2026-10-09", accessibility: null
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [77.5800, 12.9250] },
      properties: {
        stopId: "BLR-005", name: "Jayanagar 4th Block",
        corridor: "Jayanagar–Banashankari", dailyBoardings: 28000,
        shelter: true, lastSurveyed: "2026-10-08", accessibility: "Ramp available"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [77.5700, 13.0060] },
      properties: {
        stopId: "BLR-006", name: "Malleshwaram 8th Cross",
        corridor: "Malleshwaram–Yeshwanthpur", dailyBoardings: 25000,
        shelter: true, lastSurveyed: "2026-10-07", accessibility: "Low-floor access"
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [77.6400, 12.9850] },
      properties: {
        stopId: "BLR-007", name: "Indiranagar Metro",
        corridor: "Indiranagar–HAL", dailyBoardings: 22000,
        shelter: false, lastSurveyed: "2026-10-06", accessibility: null
      }
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [77.6000, 13.0300] },
      properties: {
        stopId: "BLR-008", name: "Hebbal",
        corridor: "Hebbal–Yelahanka", dailyBoardings: 18530,
        shelter: true, lastSurveyed: null, accessibility: "Ramp available"
      }
    },
    {
      type: "Feature",
      // Deliberately corrupted: latitude and longitude are reversed.
      geometry: { type: "Point", coordinates: [12.9350, 77.5600] },
      properties: {
        stopId: "BLR-009", name: "Banashankari",
        corridor: "Banashankari–Kanakapura Road", dailyBoardings: 17000,
        shelter: true, lastSurveyed: "2026-10-05", accessibility: null
      }
    }
  ]
};

// India bounding box used for this exercise (longitude, latitude).
const inIndia = (lon, lat) =>
  lon >= 68 && lon <= 98 && lat >= 6 && lat <= 36;

/**
 * Classifies a [longitude, latitude] pair.
 * Returns: ok, swapped, invalid, or outside_india.
 */
function classifyCoordinate(pair) {
  if (!Array.isArray(pair) || pair.length !== 2) return "invalid";

  const [lon, lat] = pair;
  if (
    typeof lon !== "number" || typeof lat !== "number" ||
    !Number.isFinite(lon) || !Number.isFinite(lat)
  ) return "invalid";

  // Check reversed order before checking global validity.
  if (inIndia(lat, lon)) return "swapped";

  if (lon < -180 || lon > 180 || lat < -90 || lat > 90) {
    return "invalid";
  }

  if (inIndia(lon, lat)) return "ok";
  return "outside_india";
}

/**
 * Pure validator: it reads a feature and returns problem strings.
 * It never changes the feature or its properties.
 */
function validateFeature(feature) {
  const problems = [];
  const properties = feature && feature.properties ? feature.properties : {};

  if (typeof properties.name !== "string" || properties.name.trim() === "") {
    problems.push("missing name");
  }

  const coordinates =
    feature && feature.geometry ? feature.geometry.coordinates : undefined;
  const result = classifyCoordinate(coordinates);

  if (result === "swapped") {
    problems.push("coordinates swapped");
  } else if (result === "invalid") {
    problems.push("coordinates invalid");
  } else if (result === "outside_india") {
    problems.push("coordinates outside_india");
  }

  return problems;
}

/**
 * Gives the suggested corrected pair for a swapped coordinate.
 * Returns null for other coordinate classifications.
 */
function getSuggestedCoordinates(feature) {
  const coordinates =
    feature && feature.geometry ? feature.geometry.coordinates : undefined;

  if (classifyCoordinate(coordinates) !== "swapped") return null;
  return [coordinates[1], coordinates[0]];
}

/** Pure summary calculation. */
function summarizeLayer(features) {
  return features.reduce((summary, feature) => {
    const properties = feature.properties || {};
    const boardings = Number(
      String(properties.dailyBoardings ?? "").replace(/,/g, "")
    );

    if (Number.isFinite(boardings)) summary.totalBoardings += boardings;
    if (properties.shelter === false) summary.stopsWithoutShelter += 1;

    return summary;
  }, {
    totalBoardings: 0,
    stopsWithoutShelter: 0
  });
}

const MAJESTIC_COORDINATES = [77.5722, 12.9775];

/** Haversine distance in kilometres between two [lon, lat] pairs. */
function haversineKm(pointA, pointB) {
  const toRadians = degrees => degrees * Math.PI / 180;
  const [lon1, lat1] = pointA;
  const [lon2, lat2] = pointB;
  const earthRadiusKm = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) ** 2;

  return 2 * earthRadiusKm * Math.asin(Math.sqrt(a));
}

/** Returns a display-ready distance, or null for invalid coordinates. */
function distanceFromMajestic(feature) {
  const coordinates =
    feature && feature.geometry ? feature.geometry.coordinates : undefined;

  if (classifyCoordinate(coordinates) !== "ok") return null;
  return haversineKm(MAJESTIC_COORDINATES, coordinates);
}

// ----- DOM code starts here. The helper functions above are independently testable. -----

const layer = SAMPLE_LAYER; // Keep the source FeatureCollection unchanged.
const listElement = document.getElementById("stopList");
const detailFields = document.getElementById("detailFields");
const validationMessage = document.getElementById("validationMessage");
const detailHint = document.getElementById("detailHint");
const sortSelect = document.getElementById("sortSelect");

function formatValue(value) {
  if (value === null || value === undefined || value === "") return "not recorded";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function makeDetailRow(label, value) {
  const term = document.createElement("dt");
  const description = document.createElement("dd");
  term.textContent = label;
  description.textContent = value;
  detailFields.append(term, description);
}

function renderDetails(feature) {
  detailFields.replaceChildren();
  validationMessage.replaceChildren();

  const properties = feature.properties || {};
  const coordinates =
    feature.geometry && Array.isArray(feature.geometry.coordinates)
      ? feature.geometry.coordinates
      : null;

  detailHint.textContent = properties.name || "Selected feature";

  if (coordinates && coordinates.length === 2 &&
      coordinates.every(value => typeof value === "number" && Number.isFinite(value))) {
    makeDetailRow("Longitude", coordinates[0].toFixed(4));
    makeDetailRow("Latitude", coordinates[1].toFixed(4));
  } else {
    makeDetailRow("Longitude", "not recorded");
    makeDetailRow("Latitude", "not recorded");
  }

  // Show every property as an attribute.
  Object.entries(properties).forEach(([key, value]) => {
    makeDetailRow(key, formatValue(value));
  });

  const problems = validateFeature(feature);
  if (problems.length === 0) {
    const message = document.createElement("div");
    message.className = "ok";
    message.textContent = "No validation problems found.";
    validationMessage.append(message);
    return;
  }

  const message = document.createElement("div");
  message.className = "alert";
  const heading = document.createElement("strong");
  heading.textContent = "Validation warning: ";
  const problemText = document.createElement("span");
  problemText.textContent = problems.join(", ");
  message.append(heading, problemText);

  const suggestion = getSuggestedCoordinates(feature);
  if (suggestion) {
    const suggestionLine = document.createElement("p");
    suggestionLine.textContent =
      `Suggested corrected [longitude, latitude]: [${suggestion[0]}, ${suggestion[1]}]. ` +
      "The source record has not been changed.";
    message.append(suggestionLine);
  }
  validationMessage.append(message);
}

function renderList(selectedStopId) {
  listElement.replaceChildren();

  // Sorting is performed on a copy; layer.features remains in source order.
  const features = [...layer.features];
  if (sortSelect.value === "distance") {
    features.sort((a, b) => {
      const distanceA = distanceFromMajestic(a);
      const distanceB = distanceFromMajestic(b);
      if (distanceA === null) return 1;
      if (distanceB === null) return -1;
      return distanceA - distanceB;
    });
  }

  features.forEach(feature => {
    const properties = feature.properties || {};
    const stopId = properties.stopId || "";
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "stop-button";
    button.setAttribute("aria-pressed", String(stopId === selectedStopId));

    const left = document.createElement("span");
    const name = document.createElement("span");
    name.className = "stop-name";
    name.textContent = properties.name || "Unnamed stop";

    const meta = document.createElement("span");
    meta.className = "stop-meta";
    meta.textContent = `${stopId} · ${properties.corridor || "Corridor not recorded"}`;

    left.append(name, meta);

    const right = document.createElement("span");
    if (validateFeature(feature).length > 0) {
      right.className = "warning";
      right.textContent = "Needs review";
    } else if (sortSelect.value === "distance") {
      const distance = distanceFromMajestic(feature);
      right.className = "muted";
      right.textContent = distance === null ? "—" : `${distance.toFixed(2)} km`;
    } else {
      right.className = "muted";
      right.textContent = `${formatValue(properties.dailyBoardings)} boardings`;
    }

    button.append(left, right);
    button.addEventListener("click", () => {
      renderDetails(feature);
      renderList(stopId);
    });
    item.append(button);
    listElement.append(item);
  });

  document.getElementById("listCount").textContent =
    `(${layer.features.length} stops)`;
}

function renderSummary() {
  const summary = summarizeLayer(layer.features);
  document.getElementById("stopCount").textContent = layer.features.length;
  document.getElementById("boardingTotal").textContent =
    summary.totalBoardings.toLocaleString("en-IN");
  document.getElementById("noShelterCount").textContent =
    summary.stopsWithoutShelter;
}

sortSelect.addEventListener("change", () => {
  const selectedButton = listElement.querySelector('[aria-pressed="true"]');
  const selectedId = selectedButton
    ? selectedButton.querySelector(".stop-meta").textContent.split(" · ")[0]
    : layer.features[0].properties.stopId;
  renderList(selectedId);
});

// Initial page render.
renderSummary();
renderList("BLR-001");
renderDetails(layer.features.find(
  feature => feature.properties && feature.properties.stopId === "BLR-001"
));

// Console helpers for manual testing.
console.log("Feature count:", layer.features.length);
console.log("Summary:", summarizeLayer(layer.features));
console.log("Validation results:", layer.features.map(feature => ({
  stopId: feature.properties && feature.properties.stopId,
  problems: validateFeature(feature),
  suggestedCoordinates: getSuggestedCoordinates(feature)
})));
