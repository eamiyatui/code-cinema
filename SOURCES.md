# 来源与第三方许可

Code Cinema 的原创代码和文档按 [MIT 许可证](LICENSE) 发布。下表列出第三方文件及各自的许可。分发副本时，请一并保留相关声明。

README 中的[预览图](docs/last-train.jpg)由[《暮河末班车》](films/last-train/film.html)直接绘制，取帧号 121（从 0 开始计数）。渲染器无需读取这张图。

## 随仓库提供的参考与工具

本工程的画面、三维模型与声音由源码生成。没有引入外部图像、片段、音轨、字体文件或生成服务。下列三个上游快照是制作工具或文字参考。

|来源及版本|本地内容和用法|许可|
|---|---|---|
|[Motion Kit](https://github.com/kiselas/every-frame-is-code/tree/b69a65ada825e7e607ab480ac9777ebd5e61216e) · b69a65a|vendor/motion-kit/ 中的原版 render、流程、运镜、音画、特效及质检文档。原 SKILL.md 只保留为 motion-kit.md。实际调用 render.mjs、page-url.mjs 和 raw-capture.mjs。|[MIT](vendor/motion-kit/LICENSE)|
|[MiniMax shader-dev](https://github.com/MiniMax-AI/skills/blob/02853d885acb1abc157477ce00c4d98a8ed14a71/skills/shader-dev/techniques/fluid-simulation.md) · 02853d8|vendor/minimax/guide.md。参考流体方程、平流、扩散、投影和涡量增强。lib/flow.js 自行实现 CPU 二维网格与确定性重算，不安装上游环境。|[MIT](vendor/minimax/LICENSE)|
|[Framecraft](https://github.com/jumpersun/framecraft-skills/blob/734a9093fecf1589cd5be51fa5ee62e9c37584dd/skills/painted-animation/SKILL.md) · 734a909|vendor/framecraft/guide.md。采用造型统一、关键姿势、逐镜和连续帧检查。无模板、p5 或 Puppeteer 依赖。|[MIT](vendor/framecraft/LICENSE)|

## 执行环境

- Windows x64，Node 24.18.0、npm 11.16.0。项目根锁文件固定 [FFmpeg win32-x64 4.1.0](https://www.npmjs.com/package/@ffmpeg-installer/win32-x64/v/4.1.0) 的 f22fcd4483 构建与 [FFprobe win32-x64 5.1.0](https://www.npmjs.com/package/@ffprobe-installer/win32-x64/v/5.1.0) 的 2296078397 构建。二进制的实际版本见 out/checks/system.json。保留 [GPLv3 文本](vendor/notices/FFmpeg.GPLv3)。源码包不包含二进制。
- Motion Kit 的 package-lock.json 固定 playwright-core 1.63.0，保留 [Apache 2.0](vendor/notices/Playwright.LICENSE) 与 [NOTICE](vendor/notices/Playwright.NOTICE)。安装均使用 --ignore-scripts。上游渲染脚本、路径处理、回环传输、编码参数和临时目录清理在运行前已检查。临时目录指向工程 .cache/tmp。
- [Chrome for Testing Headless Shell 153.0.8010.12](https://storage.googleapis.com/chrome-for-testing-public/153.0.8010.12/win64/chrome-headless-shell-win64.zip) 与 Playwright 版本对应。ZIP 的 SHA-256 固定在 tools/setup.ps1，原许可随本地解压目录保留。实测 WebGL2 走 SwiftShader，主片使用 Canvas 2D 合成和自写软件深度缓冲，无须 Three.js。
- PyYAML 6.0.4 只在 .cache/py 中用于检查项目入口格式。制作、复现和验收无需 Python。
