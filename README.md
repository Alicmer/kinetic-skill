![kinetic-skill demo of looping kinetic typography](docs/gallery/demo.gif)

# kinetic-skill

Turn one short line, or a few short lines, of Chinese or English into a looping kinetic-typography animation. Each render writes an MP4, a looping GIF, and a poster PNG of the finished frame.

kinetic-skill is an Agent Skill plus a local CLI. Rendering uses HTML, CSS, bundled fonts, headless Chrome or Chromium, and ffmpeg. There is no paid API, and render time stays offline.

## Install

Install the agent skill:

```bash
npx skills add Alicmer/kinetic-skill
```

Clone the renderer and install its local dependency:

```bash
git clone https://github.com/Alicmer/kinetic-skill.git
cd kinetic-skill
npm install
```

## Requirements

- Node.js 18+
- A local Chrome or Chromium. If the browser is not on the default path, set `CHROME_PATH`.
- ffmpeg on `PATH`, including ffprobe. kinetic-skill does not bundle ffmpeg. On Debian or Ubuntu: `sudo apt-get install ffmpeg`.

## Usage

Render one line:

```bash
node bin/kinetic-skill.js render --text "把一句话做成会动的字" --style rise --size vertical --out out/
node bin/kinetic-skill.js render examples/en-line.txt --style slam --size square --out out/en-slam
```

A text file may hold a few short lines. `--style all` renders every style into `out/<style>/`.

Each output folder contains `kinetic.mp4` (H.264, yuv420p, plays inline), `kinetic.gif`, `poster.png`, and `manifest.json`.

List styles and sizes:

```bash
node bin/kinetic-skill.js list
```

Generate the examples:

```bash
npm run demo
```

Check parsing, layout, and a real render:

```bash
npm test
npm run check
```

Rebuild the README gallery:

```bash
npm run gallery
```

## Styles

Eight motion styles fill the frame with large type:

- `rise` — characters rise into place one by one
- `slam` — words or short phrases slam in
- `typewriter` — a caret types the line
- `column` — vertical columns reveal from top to bottom
- `wipe` — a split-screen color wipe uncovers the line
- `stamp` — a seal hits and the line locks in
- `cascade` — letters drop and settle
- `echo` — the line scales up through echo copies

## Sizes

- `vertical` — 1080×1920
- `horizontal` — 1920×1080
- `square` — 1080×1080

Chinese wrapping keeps closing punctuation off the start of a line and opening punctuation off the end. Animations loop: the last frame returns to the opening state.

## Gallery

![poster contact sheet for every style](docs/gallery/contact-sheet.png)

## Input

See [references/input-format.md](references/input-format.md). Keep the input to at most 6 lines and 120 characters.

## Agent skill

`SKILL.md` tells Claude Code, Codex, Cursor, and other Agent Skills clients when to use the skill and how to render a clip.

## Related projects

- [cover-skill](https://github.com/Alicmer/cover-skill) — single Chinese covers and posters for Xiaohongshu, Douyin, Bilibili, and WeChat.
- [carousel-skill](https://github.com/Alicmer/carousel-skill) — vertical Xiaohongshu slide sets from an outline or short article.
- [deck-skill](https://github.com/Alicmer/deck-skill) — 16:9 slide decks from an outline, talk notes, or a short article.
- [recap-skill](https://github.com/Alicmer/recap-skill) — year-in-review pages, long share images, and social cards.
- [repo-launch-kit](https://github.com/Alicmer/repo-launch-kit) — README banners, social preview cards, and launch drafts.

## License

Code is MIT. Fonts stay under the SIL Open Font License 1.1.

---

![kinetic-skill 循环动态字体演示](docs/gallery/demo.gif)

# kinetic-skill

把一句短的中文或英文，或几行短句，做成循环播放的动态字体动画。每次渲染会写出 MP4、适合放进 README 的循环 GIF，以及完成帧的海报 PNG。

kinetic-skill 是 Agent Skill 加本地命令行。渲染使用 HTML、CSS、内置字体、本机 Chrome 或 Chromium，以及 ffmpeg。不调用付费 API，渲染时也不访问网络。

## 安装

安装 Agent Skill：

```bash
npx skills add Alicmer/kinetic-skill
```

克隆渲染器并安装本地依赖：

```bash
git clone https://github.com/Alicmer/kinetic-skill.git
cd kinetic-skill
npm install
```

## 环境要求

- Node.js 18+
- 本机 Chrome 或 Chromium。如果浏览器不在默认路径，请设置 `CHROME_PATH`。
- `PATH` 中的 ffmpeg（含 ffprobe）。本项目不捆绑 ffmpeg。Debian 或 Ubuntu 可执行：`sudo apt-get install ffmpeg`。

## 用法

渲染一句文字：

```bash
node bin/kinetic-skill.js render --text "把一句话做成会动的字" --style rise --size vertical --out out/
node bin/kinetic-skill.js render examples/zh-lines.txt --style column --size vertical --out out/zh-column
```

文本文件可以是几行短句。`--style all` 会把每一种风格写到 `out/<style>/`。

每个输出目录包含 `kinetic.mp4`（H.264、yuv420p，可内联播放）、`kinetic.gif`、`poster.png` 和 `manifest.json`。

列出风格和尺寸：

```bash
node bin/kinetic-skill.js list
```

生成示例：

```bash
npm run demo
```

检查解析、排版和一次真实渲染：

```bash
npm test
npm run check
```

重新生成 README 画廊：

```bash
npm run gallery
```

## 风格

八种动态风格都会让大字铺满画面：

- `rise` — 字符逐个升起就位
- `slam` — 词语或短短语砸进画面
- `typewriter` — 光标逐字打出整句
- `column` — 竖列从上到下显现
- `wipe` — 分屏色块擦过并露出文字
- `stamp` — 印章落下，句子定住
- `cascade` — 字母错落落下并停稳
- `echo` — 句子放大，并带出淡出的回声层

## 尺寸

- `vertical` — 1080×1920
- `horizontal` — 1920×1080
- `square` — 1080×1080

中文换行遵守标点规则：行首不出现 `，。！？、；：`，行尾不出现 `「『《（`。动画可循环，最后一帧回到起始状态。

## 画廊

![每种风格的海报联系表](docs/gallery/contact-sheet.png)

## 输入

详见 [references/input-format.md](references/input-format.md)。最多 6 行、120 个字符。

## Agent Skill

`SKILL.md` 告诉 Claude Code、Codex、Cursor 以及其他 Agent Skills 客户端何时使用这个技能，以及如何渲染动画。

## 相关项目

- [cover-skill](https://github.com/Alicmer/cover-skill) — 小红书、抖音、B 站和微信的单张中文封面与海报。
- [carousel-skill](https://github.com/Alicmer/carousel-skill) — 把提纲或短文做成竖版小红书图文。
- [deck-skill](https://github.com/Alicmer/deck-skill) — 把提纲、演讲笔记或短文做成 16:9 幻灯片。
- [recap-skill](https://github.com/Alicmer/recap-skill) — 年度回顾页面、长图和社交卡片。
- [repo-launch-kit](https://github.com/Alicmer/repo-launch-kit) — README 横幅、社交预览卡片和发布草稿。

## 许可证

代码使用 MIT。字体仍遵循 SIL Open Font License 1.1。
