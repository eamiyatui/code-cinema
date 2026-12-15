# Code Cinema

用 JavaScript 画一部有声音的短片。Code Cinema 包含一个 [Codex 技能](.agents/skills/code-cinema/SKILL.md)、可单独使用的动画库和本地 MP4 导出工具。

[English quick start](docs/quickstart.en.md) · [样片分镜](films/last-train/STORYBOARD.md) · [参与贡献](#参与贡献) · [MIT 许可证](LICENSE)

![《暮河末班车》中的旅人提灯走过浅滩，远处的列车正驶过落日下的拱桥](docs/last-train.jpg)

*《暮河末班车》· 帧号 121 · 8 秒 · 1920 × 1080 · 24 fps*

旅人的靴跟碰到水面时，脚步声、飞溅的水珠和倒影里的涟漪同时出现。它们共用[一张落脚时间表](films/last-train/motion.js)。从天空的颜色到汽笛声，整部短片由代码生成，无需下载图片、模型或音效。

## 先看样片

下载并解压仓库，或在终端运行以下命令。

```sh
git clone https://github.com/eamiyatui/code-cinema.git
cd code-cinema
```

在本地用浏览器打开 [`films/last-train/film.html`](films/last-train/film.html)。预览只依赖仓库内的脚本，无需安装 Node.js 或 Codex。按 **M** 开启声音，**空格** 暂停或继续，**← / →** 逐帧查看，**R** 重播。

想改一个镜头，可以从[旅人的动作](films/last-train/motion.js)、[列车与山谷](films/last-train/valley.js)、[水面与倒影](films/last-train/film.js)或[声音合成](films/last-train/sound.js)入手。保存后刷新页面即可预览。

## 在 Codex 中创作

用 Codex 打开仓库根目录，完成下方环境安装后，试着输入这段提示。

> $code-cinema 创作一部 6 秒的纯代码动画。海风吹弯芦苇，灯塔的光扫过水面，远处传来一次汽笛声。新建独立目录，保留已有样片，交付带声音的 MP4 和源码。

每部新片使用自己的 `films/<id>/film.html`。页面接口见[渲染器文档](vendor/motion-kit/render/README.md)，角色设计与动作检查见[人物绘制与动作](.agents/skills/code-cinema/references/character-craft.md)。

## 导出 MP4

以下流程适用于 **Windows x64**，需要 Node.js 20 或更高版本、npm 和 PowerShell 7。首次运行需要联网。在项目根目录执行以下命令。

```powershell
pwsh -File tools/setup.ps1
npm run film -- last-train --out out/last-train/final
```

安装脚本根据两份锁文件准备 FFmpeg、FFprobe 和 Playwright，校验 Chrome Headless Shell 的下载文件，再检查浏览器和编码器。已有兼容浏览器时，可在安装前把环境变量 `CHROME_PATH` 设为可执行文件的完整路径。之后可用 `npm run doctor` 重新检查。

打开 `out/last-train/final/last-train.mp4` 播放成片。同目录的 `last-train.sheet.jpg` 是抽帧预览，`last-train.qa.json` 记录帧数、音视频规格及需要复看的帧。渲染中断后可重跑同一命令，工具会校验并复用已完成的片段。

### 只检查一个镜头

以下命令导出第 2.5 秒至第 4 秒之间的水面特写，另存到 `out/last-train/detail`，并抽取三个落脚帧。区间含起点，不含终点。

```powershell
node studio.mjs last-train --from 2.5 --to 4 --out out/last-train/detail
node tools/frames.mjs last-train out/last-train/keys 60 72 84
```

## 参与贡献

欢迎[报告问题](https://github.com/eamiyatui/code-cinema/issues)或提交 PR。请给出复现命令、运行环境、预期与实际结果。涉及画面变化时，附上作品名和帧号，方便逐帧比对。

- `npm test` 只需要 Node.js 和 npm，检查骨架、步态、受光、布料与落脚事件。
- `npm run test:film` 需先完成渲染环境安装。它检查《暮河末班车》的 192 帧和 12 次落脚，结果保存在 `out/last-train/checks/` 下的 `craft.json` 和 `geometry.json`。
- 改动动画状态时，运行 `node tools/repeat.mjs last-train out/last-train/repeat 0 60 96 121 191`，比较顺序播放与直接跳转到同一帧的像素。

## 许可与来源

本项目的原创代码和文档采用 [MIT 许可证](LICENSE)。再分发时请保留版权及许可声明。`vendor/` 中的第三方内容和安装时获取的工具各自遵循原有许可，详见[来源与第三方许可](SOURCES.md)。

---

## 人物骨骼与动作

含人物的作品先读[人物绘制与动作规范](.agents/skills/code-cinema/references/character-craft.md)。首选强逆光剪影，另可使用极简绘本或远景点景人物。特写聚焦水花、灯影、围巾等环境与道具变化。参考《暮河末班车》的[角色与动作](films/last-train/motion.js)、[轮廓与受光](films/last-train/traveler.js)、[涟漪和倒影](films/last-train/film.js)及[合成声音](films/last-train/sound.js)。早期[《潮声》](films/rig-study/film.html)保留作骨骼回归测试。

在页面的作品脚本之前加载 `<script src="../../lib/rig.js"></script>`，得到零依赖的 `Rig`。坐标向右、向下为正，时间用秒，角度用弧度。先解世界坐标，再应用镜头。以下各句在同一帧内执行，`t` 为时间。

```js
const w=Rig.sampleWalkCycle(t,{cycle:1,stride:312,ground:0});
const b=Rig.humanoid();
b.set('Pelvis',w.pelvis).set('Spine',{angle:w.lean});
for(const [s,f,k] of [['L',w.left,1],['R',w.right,-1]]){
 b.set(s+'Hip',{x:k*32*Math.sin(w.hipTwist)});
 b.set(s+'Shoulder',{x:k*45.5*Math.sin(w.shoulderTwist)});
 b.ik(s+'Ankle',f.ankle,1,f.ankle.angle);
}
const grip={x:w.pelvis.x+94,y:-370,angle:-.19};
b.ik('RHand',grip,-1,grip.angle);
const hand=b.world('RHand'),foot=Rig.sole(b.world('LAnkle'));
```

- `Rig.humanoid(bones)` 构造标准人形。自定义骨架用 `new Rig.Skeleton().add(name,parent,x,y,angle)`，父节点先注册，根的父节点为 `null`。`set` 改局部变换，`world` 逐级求世界姿态，`Rig.point(pose,x,y)` 将局部挂点转为世界坐标。
- `Rig.solve2Bone(root,target,l1,l2,bend)` 返回 `{joint,end,reachable,error}`。弯曲侧以根指向目标的向量为准，在向下的骨链上 `1` 向右，`-1` 向左。`b.ik(末端名,目标,弯曲侧,末端世界角)` 回写两节旋转，最后一项可省。越界会投到可达范围，需检查 `reachable` 并调整步幅或握点。
- `cycle` 和 `stride` 是同脚两次着地之间的秒数和距离。`height` 是骨盆离地基准高度，`bounce` 控制起伏，`lift` 控制抬脚。`left/right` 含 `support`、`phase`、`ankle`、`heel`、`toe`。绘制和反算共用 `foot` 的跟距、尖距、踝高，默认 `{heel:16,toe:44,height:17}`。滚脚时锁住的是地面的实际支点。
- 每条链只构造一次，例如 `const hair=new Rig.SpringChain(rootAt,[{x:0,y:24},{x:-8,y:20}],{fps:24,lag:3,hz:120,warmup:.75})`。每次绘制用 `hair.seek(t)` 得到含根的节点快照。第二项是各段静止向量。`rootAt(t)` 返回 `{x,y}`，可选 `wind(t,段号)` 返回加速度，两者都须允许负时间且无副作用。建议让 `hz` 取作品帧率的整数倍。时间倒退时从预热起点重算。`lag` 是目标帧数，实测随频率和阻尼变化。布料可沿轴形变，定长摆件选 `rigid:true`，仅在横向测量摆动迟滞。
- 平地行走片可在 `checks.json` 设置 `"character":true` 并给 `publish` 传入 `inspect(t)`。按固定脚序返回 `{frame,ground,feet:[{support,heel,toe}],grips:[{hand,target}]}`，端点取实际骨骼坐标，未持物可省略 `grips`。`tools/contact.mjs` 逐帧检查支撑、穿地、滑移和握点，容差为 1e-6 个世界单位。此模式要求每帧都有支撑脚。

```powershell
node tools/check-rig.mjs
node studio.mjs rig-study --out out/rig-study/final
```

八相位接触表、连续换脚帧、特写与像素复验命令见[人物复验示例](.agents/skills/code-cinema/references/character-craft.md#复验示例)。

## 轮廓、光照与声画联动

在 `lib/cinema.js` 和 `lib/rig.js` 后按需引入以下普通脚本。点统一用 `{x,y}`，时间用秒。绘制函数在浏览器运行，数学接口可在 Node 中单独测试。

|模块|接口与用途|
|---|---|
|[silhouette.js](lib/silhouette.js)|`Silhouette.metrics(86,'silhouette')` 以头高生成骨骼和步态。支持 `storybook`、`distant`。用 `framing` 检查投影占高，`limb` 和 `limbIK` 生成圆端渐变宽度的 Path2D。|
|[ribbon.js](lib/ribbon.js)|`Ribbon.path(chain.seek(t),24,3)` 沿曲线由宽变窄。可用宽度函数控制折叠，用 `edges` 和 `curve` 单画受光边。`trail` 适合萤火拖迹。|
|[lighting.js](lib/lighting.js)|`Lighting.paint` 按指向光源的局部向量画锐利亮边，`blendHex` 混合两种六位十六进制色。`contactShadow` 在贴地的真实支点绘制接触影。|
|[motion-detail.js](lib/motion-detail.js)|`MotionDetail.microLife(t,seed)` 返回呼吸、重心、点头、摆动和微风。`landings` 在指定匀速步段内生成落脚表，`stepImpact` 按距触地的秒数求回弹强度。|

以下示例先构造单帧姿态，再从相同的姿态函数生成可供声音与水花共用的落脚表。每次绘制只需调用 `drawLeg(t)`，`c` 是当前画布上下文。

```js
const actor=Silhouette.metrics(86);
function legAt(t,side){
 const w=Rig.sampleWalkCycle(t,actor.walk);
 const a=(side==='L'?w.left:w.right).ankle;
 const body=Rig.humanoid(actor.bones).set('Pelvis',w.pelvis);
 const ik=body.ik(side+'Ankle',a,1,a.angle);
 const sole=Rig.sole(body.world(side+'Ankle'),actor.walk.foot);
 return {hip:body.world(side+'Hip'),ik,sole};
}
const hits=MotionDetail.landings(0,4,actor.walk.cycle,(t,s)=>legAt(t,s).sole);
function drawLeg(t){
 const {hip,ik}=legAt(t,'L');
 const leg=Silhouette.limbIK(hip,ik,[21,14,9],{upper:{bulge:5}});
 Lighting.paint(c,leg,'#231932',{light:{x:1,y:-.6},color:'#ffd282'});
}
```

在实际构图中把世界原点投影到画面地面位置。对每个 `hits` 事件，使用 `e.x` 和 `e.y` 定位水花，用 `t-e.t` 算涟漪年龄，用 `Math.round(e.t*48000)` 定位脚步声采样点。完整场景使用求解后的双脚与道具握点，继续用 `Rig.SpringChain` 预热并按固定步长重建布料。

<details>
<summary>旧工作区的复验命令（需另有本地素材）</summary>

以下命令只适用于已有 `films/stall/`、`films/rain/` 和相应实验目录的旧工作区。无参数执行 `node studio.mjs` 时会尝试渲染这两部旧片。公开仓库请指定 `last-train` 或 `rig-study`。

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

</details>
