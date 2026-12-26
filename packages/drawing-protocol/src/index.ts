export type Rect = [number, number, number, number];
export type Point = [number, number];
export type Matrix = [number, number, number, number, number, number];
export type Color = [number, number, number, number];
export type Segment = ["M" | "L", number, number] | ["Q", number, number, number, number]
  | ["C", number, number, number, number, number, number] | ["Z"];
export interface Paint {
  fill: Color | null;
  stroke: Color | null;
  width: number;
  cap: "butt" | "round";
  join: "miter" | "round";
  dash: number[];
}
export type Command = { source?: string } & (
  | { op: "save" | "restore" | "endLayer" }
  | { op: "beginLayer"; opacity: number }
  | { op: "transform"; matrix: Matrix }
  | { op: "clipRect"; rect: Rect }
  | { op: "clipPath"; segments: Segment[] }
  | { op: "drawImage"; image: string; rect: Rect }
  | { op: "drawRect"; rect: Rect; radius: number; paint: Paint }
  | { op: "drawCircle"; center: Point; radius: number; paint: Paint }
  | { op: "drawPath"; segments: Segment[]; paint: Paint }
  | { op: "drawText"; text: string; at: Point; align: "start" | "center" | "end"; size: number; weight: number; paint: Paint }
);
export interface DisplayList {
  format: "lloom-drawing";
  version: 1;
  viewport: Rect;
  /** Optional embedded OpenType font, encoded as base64. */
  font?: string;
  /** Content IDs map to embedded base64 PNGs. */
  images?: Record<string, string>;
  commands: Command[];
}

export { decodeDrawing, encodeDrawing, validateDrawing } from "./validate.js";
export { drawingDamage } from "./damage.js";
