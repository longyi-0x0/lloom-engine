# 绘制一致性测试

```sh
pnpm test
pnpm run test:pack
pnpm exec playwright install chromium firefox webkit
pnpm run test:conformance
```

一致性测试将同一份绘制数据交给 SVG、Canvas 和 Rust。几何用例覆盖视口、浮层、路径、描边和透明度。文字用例使用固定的中英文字体，并覆盖 PNG 资源和路径裁剪。浏览器测试检查两种设备像素比，比较局部重绘与整帧重绘的像素。可用 `pnpm run test:conformance chromium` 仅检查指定浏览器。

打包验证会在空目录安装引擎包，检查 CommonJS 和 ESM 入口，并用打包后的代码编译和渲染几何用例。另一个空目录验证 Canvas 单独安装时只会带入绘制协议。

Design 和 VS Code 的宿主验收入口见 [lloom 集成测试](https://github.com/longyi-0x0/lloom/tree/f43c13b1549ea2258d3e807ff6643689e841f0c1/conformance/drawing)。
