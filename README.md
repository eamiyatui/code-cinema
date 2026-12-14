# Animation Studio

在 Codex 中打开本目录。下一次可以直接说「$code-cinema 做一段 6 秒的纯代码动画，海风吹动灯塔旁的芦苇，交付带声音的 MP4 和源码。」

## 重做两部片

在工程根目录运行

```powershell
node studio.mjs
```

本机依赖已就绪。换到新的 Windows x64 目录时，先准备 Node.js 20+ 和 npm，运行 `pwsh -File tools/setup.ps1`，再执行上面的命令。安装只写项目目录，用两份锁文件安装并校验本地 Chrome 压缩包。已有兼容浏览器时可用进程环境变量 CHROME_PATH 指定。用 `node tools/doctor.mjs` 检查实际版本。

|交付|位置|
|---|---|
|《失速》及《檐下风》|[主片](out/final/stall.mp4) · [二维小样](out/final/rain.mp4)|
|分镜|[六张构图](out/storyboard.jpg) · [主片时间表](films/stall/STORYBOARD.md)|
|撞击实验|[三秒同屏](out/review/impact-AB.mp4) · [A](out/review/impact-A.mp4) · [B](out/review/impact-B.mp4) · [同帧对照](out/review/impact-compare.jpg)|
|检查结果|[验收记录](REVIEW.md) · [主片逐帧数据](out/final/stall.qa.json) · [原始帧复验](out/repeat/rgba.json) · [来源与许可](SOURCES.md)|

成品播放请打开 MP4。修改时直接打开 films/stall/film.html 或 films/rain/film.html 预览。空格暂停，左右方向键逐帧，R 从头播放，M 启用或静音。实时帧率取决于处理器，导出逐帧执行。

## 修改与复验

```powershell
node studio.mjs stall
node studio.mjs stall --from 8 --to 11 --out "out/partial check"
node tools/contact.mjs stall out/checks
node tools/repeat.mjs stall out/repeat 71 145 180 204 231 271
node tools/frames.mjs stall out/boards 23 71 96 134 204 270 213 227 237 251 285 203
```

- 区间含起点，不含终点，按作品帧率取最近帧。局部重算使用单独的 --out 目录，避免覆盖主片。卡住或中断后重复同一条命令，会检查并复用已完成片段。输出目录的 .segments 保存每三秒一段的画面、各段哈希和整条声音。修改作品文件、公共绘制库、渲染入口、锁文件或工具版本后生成新签名，旧段保留。
- 主片的 events.js 定义声画事件，motion.js 定义运动和镜头，ship.js、ink.js 定义三维模型和着色，plumes.js 和 impact.js 定义气流与接触。lib/flow.js 是独立模拟器。lib/cinema.js 包含预览接口、种子和 PCM 写入。小样只用二维画布。
- 新作使用独立的 films/短名/film.html，参考 rain 的页面接口。用 `node studio.mjs 短名` 导出。帧号、题材和色板留在作品中。Windows 下只注册 .agents/skills/code-cinema/SKILL.md 这一个项目入口。
- 要重做对照，先分别执行 `node tools/draft.mjs impact-A impact-A 7.5 10.5 24` 和 `node tools/draft.mjs impact-B impact-B 7.5 10.5 24`。再分别执行 `node tools/frames.mjs impact-A out/landing-A 204 213 227 237 251` 和 `node tools/frames.mjs impact-B out/landing-B 204 213 227 237 251`。补齐上面的 out/boards 后执行 `node tools/plates.mjs`。A、B 两个版本的目录与原片相互独立，实验视频用半分辨率。
- 主渲染调用 vendor/motion-kit/render/render.mjs，编码、合并和检查由 Node 驱动，不依赖 Bash。自动检查会保留可疑时间码和相邻画面，最终接受与否需结合事件和实际渲染帧判断。
