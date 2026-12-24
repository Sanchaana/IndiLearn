# GeoJSON Validator

1. External GeoJSON data enters the parser as unknown.
2. Unknown prevents unsafe property access before validation.
3. TypeScript types describe expected structures but do not validate runtime data.
4. isRecord checks whether a value is a non-null object.
5. isPosition validates coordinate tuples and finite numbers.
6. geometryProblem checks all four supported geometry types.
7. Polygon rings must contain at least four positions and be closed.
8. The parser records issues and continues processing other features.
9. The summary calculates geometry counts, vertices and bbox from valid features.
10. Example: a string coordinate such as ["77.6", 12.9] is rejected.