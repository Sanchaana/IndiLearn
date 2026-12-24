# Ward Facility Explorer

A small local-only ward/facility explorer built with vanilla HTML, CSS, JavaScript and GeoJSON. It includes a simple SVG map preview, a facility inventory, bbox filtering and a facility-type filter.

## Run locally

Open a terminal in this folder and start a local static server:

```bash
python -m http.server 8000
```

Open **http://localhost:8000** in your browser. Use a local server because browser `fetch()` and JavaScript modules may not work correctly from a `file://` URL.

No external network calls are made for sample data. The app reads only `data/wards.geojson` and `data/facilities.geojson` from this project.

## Four UI states

1. **Loading** — displayed while the two local GeoJSON files are being fetched.
2. **Ready** — displayed after both collections validate and one or more facilities match the selected bbox and type filter.
3. **Empty** — select **Empty area**, or select a type with no matches. The message names the active facility-type filter.
4. **Error** — to demonstrate, temporarily change the top-level `type` in `data/facilities.geojson` from `FeatureCollection` to `Feature`, save, and press **Reload data**. The app displays a helpful validation error and clears the map instead of drawing. Restore the original value afterward. A missing file or malformed JSON also produces the error state.

## Data and validation

- Both ward and facility layers are validated as GeoJSON `FeatureCollection` objects before either layer is drawn.
- Validation checks the collection shape, each Feature, supported geometry types, coordinate arrays, coordinate ranges, polygon ring length/closure and properties shape.
- Validation functions are pure data functions: they do not access the DOM or perform rendering.
- `response.ok` and GeoJSON shape checks catch different problems. `fetch()` generally resolves even for HTTP errors such as 404 or 500, so `response.ok` is needed to detect an unsuccessful HTTP response. A successful HTTP response and valid JSON syntax still do not prove the content is GeoJSON; the FeatureCollection/Feature/geometry checks catch structurally invalid data before it can reach the drawing code.
- If either layer fails to load or validate, the app stops and clears the map. It does not show a false ready state.
- `AbortController` cancels an earlier request when a reload starts. A request counter and `signal.aborted` check also prevent stale responses from updating UI state.

## Bounding-box convention and checks

Bboxes use **[west, south, east, north]**. GeoJSON point coordinates use **[longitude, latitude]**. `pointInBbox()` is pure, inclusive at the edges, and rejects malformed/reversed boxes.

The browser runs `console.assert` checks at startup. To run the exported checks in Node:

```bash
node --input-type=module -e "import('./app.js').then(m => console.log(m.runChecks()))"
```

Expected result: `{ full: 3, shivajinagar: 2, empty: 0 }`. The full bbox contains hospital 1, PHC 1 and school 1. The smaller Shivajinagar bbox excludes Indiranagar UPHC.

## Sample fixture note

The included GeoJSON is a compact illustrative fixture with the three facility categories needed by the acceptance checks. If your lesson provides exact ward/facility records or exact bbox coordinates, replace the fixture files and update `BBOXES` in `app.js` to match those lesson materials. Keep every point coordinate in longitude-latitude order.
