export type Position = [number, number] | [number, number, number];

export interface Point {
  type: "Point";
  coordinates: Position;
}

export interface LineString {
  type: "LineString";
  coordinates: Position[];
}

export interface Polygon {
  type: "Polygon";
  coordinates: Position[][];
}

export interface MultiPolygon {
  type: "MultiPolygon";
  coordinates: Position[][][];
}

export type Geometry =
  | Point
  | LineString
  | Polygon
  | MultiPolygon;

export interface Feature<G = Geometry, P = WaterBodyProps> {
  type: "Feature";
  geometry: G | null;
  properties: P | null;
  id?: string | number;
}

export interface FeatureCollection<
  G = Geometry,
  P = WaterBodyProps
> {
  type: "FeatureCollection";
  features: Feature<G, P>[];
}

export type BBox = [number, number, number, number];

export interface WaterBodyProps {
  id: string;
  name: string;
  kind: "lake" | "pond" | "wetland" | "forest";
  areaHa: number;
}