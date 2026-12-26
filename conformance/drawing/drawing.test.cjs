const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { readDocument } = require("@lonyi/lloom-core");
const { compileScene, createSceneCompiler, createSceneIndex } = require("@lonyi/lloom-scene");
const { compileDrawing, createDrawingCompiler, decodeDrawing, encodeDrawing } = require("@lonyi/lloom-drawing");
const protocol = require("@lonyi/lloom-drawing-protocol");
const { renderDrawingSvg } = require("@lonyi/lloom-renderer-svg");

const geometry = fs.readFileSync("conformance/drawing/geometry.lloom", "utf8");

test("portable drawing resolves relative paths and lifts portals out of the root clip", () => {
  const scene = compileScene(readDocument(geometry), { state: "Open" });
  const drawing = compileDrawing(scene);
  assert.deepEqual(decodeDrawing(encodeDrawing(drawing)), drawing);
  assert.deepEqual(drawing.viewport, [-8, 0, 88, 60]);
  const path = drawing.commands.find(c => c.op === "drawPath");
  assert.deepEqual(path.segments, [["M", 4, 48], ["L", 72, 48]]);
  assert.equal(createSceneIndex(scene).hitTest([-4, 16]).source, "Drawing.Popup.overlay");
  assert.match(renderDrawingSvg(drawing), /viewBox="-8 0 88 60"/);
  assert.throws(() => decodeDrawing(JSON.stringify({ ...drawing, commands: [{ op: "restore" }] })), /Invalid drawing command/);
});

test("drawing JSON size is capped in UTF-8 bytes when encoding and decoding", () => {
  const text = "汉😀".repeat(333333);
  const drawing = {
    format: "lloom-drawing", version: 1, viewport: [0, 0, 1, 1],
    commands: Array.from({ length: 14 }, () => ({
      op: "drawText", text, at: [0, 0], align: "start", size: 12, weight: 400,
      paint: { fill: [0, 0, 0, 1], stroke: null, width: 0, cap: "butt", join: "miter", dash: [] },
    })),
  };
  const oversized = JSON.stringify(drawing);
  assert.ok(oversized.length < 32_000_000);
  assert.ok(Buffer.byteLength(oversized) > 32_000_000);
  assert.throws(() => encodeDrawing(drawing), /Drawing JSON exceeds size limit/);
  assert.throws(() => decodeDrawing(oversized), /Drawing JSON exceeds size limit/);
  drawing.commands.pop();
  assert.equal(decodeDrawing(encodeDrawing(drawing)).commands[0].text, text);
});

test("reused drawing primitives match clean compilation after moving a sibling", () => {
  const doc = readDocument(geometry);
  const compile = createSceneCompiler();
  const lower = createDrawingCompiler();
  const original = compile(doc);
  lower(original);
  const layer = doc.layers[0];
  const elements = [...layer.elements];
  elements[1] = { ...elements[1], coords: [10, 11, 32, 28] };
  const options = { layers: [{ ...layer, elements }] };
  const changed = compile(doc, options);
  assert.equal(changed.children[0].children[0], original.children[0].children[0]);
  assert.notEqual(changed.children[0].children[1], original.children[0].children[1]);
  assert.deepEqual(lower(changed), compileDrawing(compileScene(doc, options)));
});

test("the protocol computes damage in display coordinates and keeps existing exports", () => {
  assert.equal(decodeDrawing, protocol.decodeDrawing);
  assert.equal(encodeDrawing, protocol.encodeDrawing);
  const display = {
    format: "lloom-drawing", version: 1, viewport: [0, 0, 40, 40],
    commands: [
      { op: "save" },
      { op: "transform", matrix: [1, 0, 0, 1, 10, 11] },
      { op: "transform", matrix: [0, 1, -1, 0, 0, 0] },
      { op: "drawRect", rect: [1, 2, 3, 4], radius: 0,
        paint: { fill: [0, 0, 0, 1], stroke: null, width: 0, cap: "butt", join: "miter", dash: [] } },
      { op: "restore" },
    ],
  };
  const next = structuredClone(display);
  next.commands[3].rect[0] += 2;
  assert.deepEqual(protocol.drawingDamage(display, next), [4, 12, 4, 5]);
});
