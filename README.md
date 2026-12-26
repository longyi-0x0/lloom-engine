# lloom-engine

lloom 的绘制与渲染引擎。它将 [lloom-lang](https://github.com/longyi-0x0/lloom-lang) 生成的场景图转换成 Drawing Protocol 的绘制指令，可由 SVG、Canvas 2D 和 Rust 后端渲染。

| 目录 | 职责 |
| --- | --- |
| [packages/drawing](packages/drawing/) | 将场景图编译为绘制指令，并保留原有的协议导出 |
| [packages/drawing-protocol](packages/drawing-protocol/) | 绘制指令类型、验证、编解码和局部重绘计算 |
| [packages/renderer-svg](packages/renderer-svg/) | SVG 输出和图层、状态视图 |
| [packages/renderer-canvas](packages/renderer-canvas/) | Canvas 2D 绘制和局部重绘 |
| [native/renderer-rust](native/renderer-rust/) | 原生 PNG 渲染 |
| [spec/drawing](spec/drawing/v1/) | Drawing Protocol v1 和 JSON Schema |
| [conformance](conformance/drawing/) | 绘制测试、打包验证和跨后端像素对照 |
| [benchmarks](benchmarks/) | Chromium 编译和绘制基准 |

## 开发

使用 Node.js 22 或更新版本和 pnpm 10。运行 Rust 原生后端或跨后端测试时还需要 Rust 和 Cargo。

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm run typecheck
pnpm run test:pack
cargo test --locked --manifest-path native/renderer-rust/Cargo.toml
```

按需安装 Playwright 浏览器后，可运行跨后端测试和基准。Linux 上安装浏览器时可加 `--with-deps`。

```sh
pnpm exec playwright install chromium firefox webkit
pnpm run test:conformance
pnpm run benchmark
```

TypeScript 包提供 ESM、CommonJS 与 TypeScript 声明。Canvas 运行时只依赖 Drawing Protocol，可以直接播放已经生成的绘制指令。SVG 的文档级 API 仍使用 Core 和 Scene。独立开发时从 npm 安装 Core 和 Scene，本仓库内的依赖链接到对应包的本地构建产物。

## 源码及许可证

初始源码来自 [lloom 的 f43c13b 提交](https://github.com/longyi-0x0/lloom/tree/f43c13b1549ea2258d3e807ff6643689e841f0c1)，沿用 [MIT 许可证](LICENSE)。测试字体是 Noto Sans CJK SC 的重命名子集，来源、版权和 SIL OFL 1.1 许可证随字体保留。第三方代码通过 pnpm 和 Cargo 安装，版本由锁文件记录。[字体来源](conformance/drawing/fonts/README.md)
