---
name: code-cinema
description: 仅在本项目制作、修改或检查用代码绘制的动画时使用。把自然语言分镜或已有动画源码转成可编辑工程和可播放的 MP4。普通剪辑、静态绘图和一般编程不触发。
---

# 代码动画

从项目根目录工作。接收题材、时长、比例、动作、声音或待改工程。沿用明确要求，缺省自行选定，保留旧版。仅审查时按范围反馈。

1. 读 README.md，运行 node tools/doctor.mjs。使用 vendor/motion-kit/render 及其锁文件。新作建 films/<id>/，先写简短分镜、镜头切点和声画共用事件表，复用 lib/，作品参数留在片内。只用程序构造视听素材。
2. 以 film.html 为入口，按 vendor/motion-kit/render/README.md 提供 __meta、__ready、__draw 和可选 __renderAudio。预览与导出共享时间轴、几何和种子。需模拟时固定步长，从初态或确定检查点推进，切入点不可清空历史。
3. node studio.mjs <id> --from 0 --to 1 --out out/proof 试导并解码。用 node tools/frames.mjs <id> out/keys 帧号... 检查构图。先试难段，草稿显式锁定作品帧率。打开原尺寸帧和连续帧条，按同镜头同帧比较改前改后。涉及状态时，用 node tools/repeat.mjs <id> out/repeat 帧号... 比对顺序和跳转的原始像素。复用画布要清除滤镜采样边缘，复用深度缓冲也要重置描边读取的标记。不能复现时保持顺序渲染。
4. node studio.mjs <id> 正式导出并续做。核对 ffprobe、完整解码、黑帧、重复、明暗和运动异常，对照镜头与接触几何复验。交付 MP4、源码、复现命令和检查结果，分清自动测试、实际目检与未验证项。
