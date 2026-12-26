# @lonyi/lloom-drawing-protocol

读取、验证和比较 [Drawing Protocol v1](../../spec/drawing/v1/README.md) 的绘制指令。可独立用于播放端或跨进程传输。

```ts
import { decodeDrawing, type DisplayList } from "@lonyi/lloom-drawing-protocol";

const drawing: DisplayList = decodeDrawing(json);
```

`encodeDrawing` 将绘制指令序列化为 JSON，`validateDrawing` 验证内存中的数据，`drawingDamage` 计算连续两帧间的重绘区域。使用 `@lonyi/lloom-drawing` 将 Scene 转换为绘制指令。
