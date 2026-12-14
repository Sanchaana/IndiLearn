BMTC GIS Feature Inspector - Notes

1. A coordinate describes the geographic position of a bus stop.
2. In this dataset, coordinates are stored as [longitude, latitude].
3. Longitude identifies the east-west position.
4. Latitude identifies the north-south position.
5. A GIS layer is a collection of related geographic features.
6. Here, the layer is a FeatureCollection of BMTC bus stop features.
7. Each feature represents one individual bus stop.
8. Geometry stores the feature's location and geometry type.
9. Attributes are descriptive values stored in the feature properties.
10. Examples include stopId, name, corridor, dailyBoardings and shelter.
11. BLR-009 is deliberately corrupted because its coordinates are reversed.
12. Its stored pair is [12.9350, 77.5600], not [77.5600, 12.9350].
13. The validator detects the reversal and suggests the corrected pair.
14. The source feature is never modified by validation, display or sorting.
15. The embedded records are illustrative; replace them with the official Lesson 3 data.
