import type { Matrix, Point, Rect } from "./index.js";

export function multiply([a, b, c, d, x, y]: Matrix, [e, f, g, h, u, v]: Matrix): Matrix {
  return [a * e + c * f, b * e + d * f, a * g + c * h, b * g + d * h, a * u + c * v + x, b * u + d * v + y];
}
export function transformPoint([a, b, c, d, x, y]: Matrix, [u, v]: Point): Point {
  return [a * u + c * v + x, b * u + d * v + y];
}
export function transformRect(matrix: Matrix, [x, y, w, h]: Rect): Rect {
  const points = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(point => transformPoint(matrix, point as Point));
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const left = Math.min(...xs), top = Math.min(...ys);
  return [left, top, Math.max(...xs) - left, Math.max(...ys) - top];
}
export function unionBounds([x, y, width, height]: Rect, [left, top, w, h]: Rect): Rect {
  const minX = Math.min(x, left), minY = Math.min(y, top);
  return [minX, minY, Math.max(x + width, left + w) - minX, Math.max(y + height, top + h) - minY];
}
