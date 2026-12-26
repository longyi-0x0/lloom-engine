# 绘制基准

```sh
pnpm exec playwright install chromium
pnpm run benchmark
```

基准在独立的 Chromium 页面中测试 100、1,000 和 10,000 个图元，记录首次绘制及稳定帧内的场景编译、绘制指令生成和 Canvas 更新耗时。结果用于比较同一设备上的运行情况。
