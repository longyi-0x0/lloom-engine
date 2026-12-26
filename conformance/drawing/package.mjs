import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const fixture = fileURLToPath(new URL("./geometry.lloom", import.meta.url));
const workspace = await mkdtemp(join(tmpdir(), "lloom-engine-install-"));
const install = join(workspace, "install");
const run = (command, args, cwd = root) => execFileSync(command, args, { cwd, stdio: "inherit" });

try {
  for (const dir of ["packages/drawing", "packages/renderer-svg", "packages/renderer-canvas"]) {
    run("pnpm", ["--dir", dir, "pack", "--pack-destination", workspace]);
  }
  const archives = (await readdir(workspace)).filter(file => file.endsWith(".tgz")).map(file => join(workspace, file));
  await mkdir(install);
  await writeFile(join(install, "package.json"), '{"private":true}');
  run("npm", ["install", "--no-audit", "--no-fund", ...archives], install);
  run(process.execPath, ["-e", `
    const assert = require("node:assert/strict");
    const fs = require("node:fs");
    const { readDocument } = require("@lonyi/lloom-core");
    const { compileScene } = require("@lonyi/lloom-scene");
    const { compileDrawing, encodeDrawing, decodeDrawing } = require("@lonyi/lloom-drawing");
    const { renderDrawingSvg } = require("@lonyi/lloom-renderer-svg");
    const { createCanvasRenderer } = require("@lonyi/lloom-renderer-canvas");
    const document = readDocument(fs.readFileSync(process.argv[1], "utf8"));
    const drawing = compileDrawing(compileScene(document, { state: "Open" }));
    assert.deepEqual(decodeDrawing(encodeDrawing(drawing)), drawing);
    assert.match(renderDrawingSvg(drawing), /viewBox="-8 0 88 60"/);
    assert.equal(typeof createCanvasRenderer, "function");
  `, fixture], install);
  run(process.execPath, ["--input-type=module", "-e", `
    import assert from "node:assert/strict";
    import { compileDrawing } from "@lonyi/lloom-drawing";
    import { renderDrawingSvg } from "@lonyi/lloom-renderer-svg";
    import { createCanvasRenderer } from "@lonyi/lloom-renderer-canvas";
    for (const exported of [compileDrawing, renderDrawingSvg, createCanvasRenderer]) {
      assert.equal(typeof exported, "function");
    }
  `], install);
  console.log("All three engine packages installed and ran in an empty project (CommonJS and ESM)");
} finally {
  await rm(workspace, { recursive: true, force: true });
}
