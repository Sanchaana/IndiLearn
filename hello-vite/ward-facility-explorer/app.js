export const DATA_URLS = {
  wards: "./data/wards.geojson",
  facilities: "./data/facilities.geojson"
};

// Bbox order: [west, south, east, north]. GeoJSON point order: [longitude, latitude].
export const BBOXES = {
  full: [77.5750, 12.9650, 77.6600, 13.0150],
  shivajinagar: [77.5750, 12.9750, 77.6000, 12.9950],
  empty: [77.7000, 13.1000, 77.7100, 13.1100]
};

const $ = id => document.getElementById(id);
let activeController = null;
let requestNumber = 0;
let wardFeatures = null;
let facilityFeatures = null;

function setStatus(kind, title, message) {
  const node = $("status");
  node.className = `status panel ${kind}`;
  node.replaceChildren();
  const heading = document.createElement("strong");
  heading.textContent = title;
  const paragraph = document.createElement("p");
  paragraph.textContent = message;
  node.append(heading, paragraph);
}

export async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  // fetch() resolves on HTTP 404/500. response.ok must be checked explicitly.
  if (!response.ok) throw new Error(`Could not load ${url} (HTTP ${response.status}).`);
  try {
    return await response.json();
  } catch {
    throw new Error(`${url} does not contain valid JSON.`);
  }
}

function isPosition(position) {
  return Array.isArray(position) && position.length >= 2 &&
    Number.isFinite(position[0]) && Number.isFinite(position[1]) &&
    position[0] >= -180 && position[0] <= 180 &&
    position[1] >= -90 && position[1] <= 90;
}

function validRing(ring) {
  return Array.isArray(ring) && ring.length >= 4 && ring.every(isPosition) &&
    ring[0][0] === ring[ring.length - 1][0] &&
    ring[0][1] === ring[ring.length - 1][1];
}

function geometryIsValid(geometry) {
  if (!geometry || typeof geometry !== "object" || !geometry.type) return false;
  const c = geometry.coordinates;
  switch (geometry.type) {
    case "Point": return isPosition(c);
    case "MultiPoint": return Array.isArray(c) && c.length > 0 && c.every(isPosition);
    case "LineString": return Array.isArray(c) && c.length >= 2 && c.every(isPosition);
    case "MultiLineString":
      return Array.isArray(c) && c.length > 0 && c.every(line =>
        Array.isArray(line) && line.length >= 2 && line.every(isPosition));
    case "Polygon": return Array.isArray(c) && c.length > 0 && c.every(validRing);
    case "MultiPolygon":
      return Array.isArray(c) && c.length > 0 && c.every(poly =>
        Array.isArray(poly) && poly.length > 0 && poly.every(validRing));
    default: return false;
  }
}

// Pure data validation: no DOM access and no rendering side effects.
export function validateFeatureCollection(data, layerName = "Layer") {
  if (!data || data.type !== "FeatureCollection" || !Array.isArray(data.features)) {
    throw new Error(`${layerName} layer must be a GeoJSON FeatureCollection with a features array.`);
  }
  data.features.forEach((feature, index) => {
    if (!feature || feature.type !== "Feature" || !geometryIsValid(feature.geometry)) {
      throw new Error(`${layerName} layer has an invalid feature/geometry at item ${index + 1}. Drawing stopped.`);
    }
    if (feature.properties !== null &&
        (typeof feature.properties !== "object" || Array.isArray(feature.properties))) {
      throw new Error(`${layerName} feature ${index + 1} has invalid properties.`);
    }
  });
  return data.features;
}

// Pure point-in-bbox function. Boundaries are inclusive.
export function pointInBbox(position, bbox) {
  if (!isPosition(position) || !Array.isArray(bbox) || bbox.length !== 4 ||
      !bbox.every(Number.isFinite)) return false;
  const [west, south, east, north] = bbox;
  if (west > east || south > north) return false;
  const [longitude, latitude] = position;
  return longitude >= west && longitude <= east &&
    latitude >= south && latitude <= north;
}

export function filterFacilities(features, bbox, type = "all") {
  return features.filter(feature => feature.geometry.type === "Point" &&
    pointInBbox(feature.geometry.coordinates, bbox) &&
    (type === "all" || feature.properties?.type === type));
}

function updateSummary(features) {
  $("hospitalCount").textContent = features.filter(f => f.properties?.type === "hospital").length;
  $("phcCount").textContent = features.filter(f => f.properties?.type === "phc").length;
  $("schoolCount").textContent = features.filter(f => f.properties?.type === "school").length;
  $("visibleCount").textContent = features.length;
}

function renderList(features, type) {
  const list = $("facilityList");
  list.replaceChildren();
  if (!features.length) {
    const item = document.createElement("li");
    item.className = "empty-list";
    item.textContent = `No ${type === "all" ? "facilities" : `${type.toUpperCase()} facilities`} found in the selected area.`;
    list.append(item);
    return;
  }
  for (const feature of features) {
    const item = document.createElement("li");
    const details = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = feature.properties?.name || "Unnamed facility";
    const meta = document.createElement("small");
    meta.textContent = feature.properties?.ward || "Ward not specified";
    const pill = document.createElement("span");
    pill.className = "type-pill";
    pill.textContent = feature.properties?.type || "other";
    details.append(name, meta);
    item.append(details, pill);
    list.append(item);
  }
}

function renderMap(wards, facilities, bbox) {
  const host = $("map");
  host.replaceChildren();
  // This function is reached only after both collections have passed validation.
  const points = facilities.filter(f => f.geometry.type === "Point" &&
    pointInBbox(f.geometry.coordinates, bbox));
  const extentPoints = points.map(f => f.geometry.coordinates);
  const coords = extentPoints.length ? extentPoints : [[(bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2]];
  const minLon = Math.min(...coords.map(c => c[0]), bbox[0]);
  const maxLon = Math.max(...coords.map(c => c[0]), bbox[2]);
  const minLat = Math.min(...coords.map(c => c[1]), bbox[1]);
  const maxLat = Math.max(...coords.map(c => c[1]), bbox[3]);
  const width = 640, height = 380, pad = 26;
  const x = lon => pad + (lon - minLon) / (maxLon - minLon || 1) * (width - 2 * pad);
  const y = lat => height - pad - (lat - minLat) / (maxLat - minLat || 1) * (height - 2 * pad);
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  const bg = document.createElementNS(ns, "rect");
  bg.setAttribute("width", width); bg.setAttribute("height", height); bg.setAttribute("fill", "#f6f9fa");
  svg.append(bg);

  for (const feature of wards) {
    const geometry = feature.geometry;
    const polygons = geometry.type === "Polygon" ? [geometry.coordinates] :
      geometry.type === "MultiPolygon" ? geometry.coordinates : [];
    for (const polygon of polygons) {
      const ring = polygon[0] || [];
      const shape = document.createElementNS(ns, "polygon");
      shape.setAttribute("points", ring.map(pos => `${x(pos[0])},${y(pos[1])}`).join(" "));
      shape.setAttribute("fill", "#dcebea"); shape.setAttribute("stroke", "#8ab5b1");
      shape.setAttribute("stroke-width", "2");
      svg.append(shape);
    }
  }
  const colors = { hospital: "#d45c50", phc: "#287e9a", school: "#b18435" };
  for (const feature of points) {
    const [lon, lat] = feature.geometry.coordinates;
    const circle = document.createElementNS(ns, "circle");
    circle.setAttribute("cx", x(lon)); circle.setAttribute("cy", y(lat));
    circle.setAttribute("r", "7"); circle.setAttribute("fill", colors[feature.properties?.type] || "#687985");
    circle.setAttribute("stroke", "white"); circle.setAttribute("stroke-width", "2");
    const title = document.createElementNS(ns, "title");
    title.textContent = feature.properties?.name || "Facility";
    circle.append(title); svg.append(circle);
  }
  host.append(svg);
}

function updateView() {
  const bbox = BBOXES[$("bboxPreset").value];
  const type = $("typeFilter").value;
  const inArea = filterFacilities(facilityFeatures, bbox, "all");
  const visible = filterFacilities(facilityFeatures, bbox, type);
  updateSummary(visible);
  renderList(visible, type);
  renderMap(wardFeatures, inArea, bbox);
  if (!visible.length) {
    const filterName = type === "all" ? "facilities" : `${type.toUpperCase()} facilities`;
    setStatus("empty", "No facilities found", `No ${filterName} match the selected bounding box and filter.`);
  } else {
    setStatus("ready", "Data ready", `${visible.length} facility/facilities displayed. Both GeoJSON layers passed validation.`);
  }
}

export async function loadData() {
  const thisRequest = ++requestNumber;
  if (activeController) activeController.abort();
  const controller = new AbortController();
  activeController = controller;
  setStatus("loading", "Loading data", "Reading local ward and facility GeoJSON…");
  $("map").replaceChildren();
  $("facilityList").replaceChildren();
  ["hospitalCount", "phcCount", "schoolCount", "visibleCount"].forEach(id => $(id).textContent = "—");
  try {
    const [wardJson, facilityJson] = await Promise.all([
      fetchJson(DATA_URLS.wards, controller.signal),
      fetchJson(DATA_URLS.facilities, controller.signal)
    ]);
    // Validate BOTH layers before assigning state or allowing rendering.
    const nextWards = validateFeatureCollection(wardJson, "Ward");
    const nextFacilities = validateFeatureCollection(facilityJson, "Facility");
    if (controller.signal.aborted || thisRequest !== requestNumber) return;
    wardFeatures = nextWards;
    facilityFeatures = nextFacilities;
    updateView();
  } catch (error) {
    if (error.name === "AbortError" || controller.signal.aborted || thisRequest !== requestNumber) return;
    wardFeatures = null;
    facilityFeatures = null;
    $("map").replaceChildren();
    $("facilityList").replaceChildren();
    setStatus("error", "Unable to display this layer", error.message);
  }
}

// Three acceptance checks plus a boundary check. Run with: node --input-type=module.
export function runChecks() {
  const points = [
    { name: "hospital", coordinates: [77.5946, 12.9850] },
    { name: "phc", coordinates: [77.6400, 12.9780] },
    { name: "school", coordinates: [77.5900, 12.9870] }
  ];
  const full = points.filter(p => pointInBbox(p.coordinates, BBOXES.full));
  const small = points.filter(p => pointInBbox(p.coordinates, BBOXES.shivajinagar));
  const empty = points.filter(p => pointInBbox(p.coordinates, BBOXES.empty));
  console.assert(full.length === 3, "Full bbox should include all three facilities");
  console.assert(small.length === 2, "Shivajinagar bbox should exclude Indiranagar UPHC");
  console.assert(empty.length === 0, "Empty bbox should include no facilities");
  console.assert(pointInBbox([77.5946, 12.9850], BBOXES.full), "Full bbox should include hospital point");
  console.assert(!pointInBbox([77.6400, 12.9780], BBOXES.shivajinagar), "Small bbox should exclude Indiranagar UPHC");
  return { full: full.length, shivajinagar: small.length, empty: empty.length };
}

if (typeof document !== "undefined") {
  $("bboxPreset").addEventListener("change", () => { if (facilityFeatures) updateView(); });
  $("typeFilter").addEventListener("change", () => { if (facilityFeatures) updateView(); });
  $("reloadButton").addEventListener("click", loadData);
  runChecks();
  loadData();
}
