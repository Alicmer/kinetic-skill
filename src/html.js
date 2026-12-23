import { fontFaceCss } from "./fonts.js";
import { escapeHtml } from "./parse.js";
import { STYLES } from "./styles.js";

const PALETTES = {
  rise: {
    bg: "#10141f",
    fg: "#f4ead6",
    muted: "#cbb892",
    accent: "#e2b15a",
    panel: "#1a2233",
    font: '"Noto Serif SC", "Newsreader", serif',
    weight: 700,
  },
  slam: {
    bg: "#f0c43a",
    fg: "#14110c",
    muted: "#5a4a18",
    accent: "#c81e1e",
    panel: "#ffe08a",
    font: '"Noto Sans SC", "Outfit", sans-serif',
    weight: 700,
  },
  typewriter: {
    bg: "#141311",
    fg: "#f0e6d0",
    muted: "#b7a98a",
    accent: "#e0b24a",
    panel: "#1e1c18",
    font: '"IBM Plex Mono", "Noto Sans SC", monospace',
    weight: 600,
  },
  column: {
    bg: "#efe4cc",
    fg: "#1b140f",
    muted: "#6d5a45",
    accent: "#b42318",
    panel: "#e4d3b0",
    font: '"Noto Serif SC", "LXGW WenKai", serif',
    weight: 700,
  },
  wipe: {
    bg: "#0d0d0d",
    fg: "#f7f4ee",
    muted: "#f3d2cb",
    accent: "#ff4d2e",
    panel: "#0d0d0d",
    font: '"Noto Sans SC", "Outfit", sans-serif',
    weight: 700,
  },
  stamp: {
    bg: "#f3eee3",
    fg: "#1a1612",
    muted: "#6a5d4e",
    accent: "#c1121f",
    panel: "#e7dcc8",
    font: '"Noto Serif SC", "Fraunces", serif',
    weight: 700,
  },
  cascade: {
    bg: "#172744",
    fg: "#f6f1e7",
    muted: "#b7c7de",
    accent: "#7ad0c6",
    panel: "#21365c",
    font: '"Noto Sans SC", "Outfit", sans-serif',
    weight: 700,
  },
  echo: {
    bg: "#2a1020",
    fg: "#ffe8f0",
    muted: "#e3b3c4",
    accent: "#ff7aa2",
    panel: "#3b1830",
    font: '"Noto Serif SC", "Newsreader", serif',
    weight: 700,
  },
};

export function renderStageHtml({ parsed, layout, style, durationMs }) {
  const palette = PALETTES[style];
  const meta = STYLES[style];
  const { width, height } = layout.size;
  return `<!doctype html>
<html lang="${parsed.lang === "zh" ? "zh-CN" : "en"}">
<head>
  <meta charset="utf-8">
  <style>
    ${fontFaceCss()}
    ${stageCss(layout, palette, style)}
  </style>
</head>
<body>
  <div class="stage" data-style="${escapeHtml(style)}">
    ${decor(style, parsed, layout, palette)}
    <div class="chrome top">
      <span>KINETIC</span>
      <span>${escapeHtml(meta.label.toUpperCase())}</span>
    </div>
    <div class="copy" id="copy">
      ${copyMarkup(style, parsed, layout)}
    </div>
    <div class="chrome bottom">
      <span>${parsed.lang === "zh" ? "一句，会动" : "ONE LINE, IN MOTION"}</span>
      <span>${layout.size.width}×${layout.size.height}</span>
    </div>
  </div>
  <script>
    ${seekScript(style, durationMs)}
  </script>
</body>
</html>`;
}

export function renderContactHtml({ title, cards, width, height }) {
  const items = cards
    .map(
      (card) => `<figure>
        <img src="${escapeHtml(card.src)}" alt="${escapeHtml(card.label)}">
        <figcaption>${escapeHtml(card.label)}</figcaption>
      </figure>`
    )
    .join("\n");
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${fontFaceCss()}
    html, body { margin: 0; background: #111; color: #f4ead6; font-family: "Noto Sans SC", Outfit, sans-serif; }
    .sheet { width: ${width}px; height: ${height}px; padding: 36px 40px 28px; box-sizing: border-box; }
    h1 { margin: 0 0 22px; font-size: 28px; letter-spacing: 0.08em; font-weight: 700; }
    .grid { display: grid; grid-template-columns: repeat(${cards.length > 6 ? 4 : 3}, 1fr); gap: 18px; }
    figure { margin: 0; background: #1b1b1b; }
    img { display: block; width: 100%; height: 280px; object-fit: contain; background: #000; }
    figcaption { padding: 10px 12px 12px; font-size: 18px; letter-spacing: 0.06em; }
  </style>
</head>
<body>
  <div class="sheet">
    <h1>${escapeHtml(title)}</h1>
    <div class="grid">${items}</div>
  </div>
  <script>document.fonts.ready.then(() => { document.documentElement.dataset.ready = "1"; });</script>
</body>
</html>`;
}

function stageCss(layout, palette, style) {
  const { width, height } = layout.size;
  return `
    * { box-sizing: border-box; }
    html, body { margin: 0; width: ${width}px; height: ${height}px; overflow: hidden; background: ${palette.bg}; }
    .stage {
      position: relative;
      width: ${width}px;
      height: ${height}px;
      overflow: hidden;
      background: ${palette.bg};
      color: ${palette.fg};
      font-family: ${palette.font};
      font-weight: ${palette.weight};
    }
    .chrome {
      position: absolute;
      left: ${layout.padX}px;
      right: ${layout.padX}px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 6;
      color: ${palette.muted};
      font-family: "Outfit", "Noto Sans SC", sans-serif;
      font-weight: 600;
      font-size: ${Math.max(22, Math.round(width * 0.022))}px;
      letter-spacing: 0.18em;
    }
    .chrome.top { top: ${Math.round(height * 0.045)}px; }
    .chrome.bottom { bottom: ${Math.round(height * 0.04)}px; }
    .copy {
      position: absolute;
      left: ${layout.padX}px;
      top: ${layout.padY}px;
      width: ${layout.boxW}px;
      height: ${layout.boxH}px;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 4;
    }
    .lines { width: 100%; text-align: center; }
    .line { display: flex; justify-content: center; flex-wrap: nowrap; line-height: ${layout.lineHeight || layout.cell || 1}px; }
    .ch, .word, .chunk {
      display: inline-block;
      font-size: ${layout.fontSize}px;
      line-height: 1;
      white-space: pre;
    }
    .word, .chunk { margin: 0 0.08em; }
    .caret {
      display: inline-block;
      width: 0.12em;
      height: 0.86em;
      margin-left: 0.06em;
      background: ${palette.accent};
      vertical-align: -0.08em;
    }
    .cols {
      display: flex;
      flex-direction: ${layout.rtl ? "row-reverse" : "row"};
      align-items: center;
      justify-content: center;
      gap: ${Math.round((layout.colW || layout.fontSize) * 0.18)}px;
      height: 100%;
    }
    .col { display: flex; flex-direction: column; align-items: center; }
    .col .ch {
      width: ${layout.colW || layout.fontSize}px;
      height: ${layout.cell || layout.fontSize}px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .decor { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
    .bar { position: absolute; background: ${palette.accent}; }
    .ghost {
      position: absolute;
      font-size: ${Math.round(Math.min(width, height) * 0.72)}px;
      line-height: 0.8;
      color: ${palette.fg};
      opacity: 0.06;
      font-weight: 700;
    }
    .seal {
      position: absolute;
      width: ${Math.round(Math.min(width, height) * 0.28)}px;
      height: ${Math.round(Math.min(width, height) * 0.28)}px;
      border: ${Math.max(8, Math.round(width * 0.01))}px solid ${palette.accent};
      color: ${palette.accent};
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: "Noto Serif SC", serif;
      font-weight: 700;
      font-size: ${Math.round(Math.min(width, height) * 0.12)}px;
      letter-spacing: 0.08em;
      z-index: 5;
    }
    .wipe-panel {
      position: absolute;
      inset: 0;
      background: ${palette.panel};
      z-index: 3;
    }
    .wipe-copy { position: relative; z-index: 4; width: 100%; }
    ${style === "wipe" ? `.stage { background: linear-gradient(90deg, #0d0d0d 0 50%, #ff4d2e 50% 100%); }` : ""}
    ${style === "slam" ? `.stage { background: ${palette.bg}; }` : ""}
  `;
}

function decor(style, parsed, layout, palette) {
  const mark = escapeHtml((parsed.flat || parsed.text).replace(/\s+/g, "").slice(0, 1) || "字");
  if (style === "rise") {
    return `<div class="decor">
      <div class="ghost" style="right:${layout.padX}px;bottom:${Math.round(layout.size.height * 0.08)}px;">${mark}</div>
      <div class="bar" style="left:${layout.padX}px;top:${Math.round(layout.size.height * 0.12)}px;width:${Math.round(layout.size.width * 0.18)}px;height:6px;"></div>
    </div>`;
  }
  if (style === "slam") {
    return `<div class="decor">
      <div class="bar" style="left:0;top:0;width:100%;height:${Math.round(layout.size.height * 0.035)}px;background:${palette.accent};"></div>
      <div class="bar" style="left:0;bottom:0;width:100%;height:${Math.round(layout.size.height * 0.035)}px;background:${palette.fg};"></div>
    </div>`;
  }
  if (style === "typewriter") {
    return `<div class="decor">
      <div class="bar" style="left:${layout.padX}px;right:${layout.padX}px;top:${Math.round(layout.size.height * 0.12)}px;height:2px;background:${palette.muted};opacity:.45;"></div>
      <div class="ghost" style="left:${layout.padX}px;top:${Math.round(layout.size.height * 0.18)}px;">_</div>
    </div>`;
  }
  if (style === "column") {
    return `<div class="decor">
      <div class="bar" style="right:${Math.round(layout.size.width * 0.08)}px;top:${Math.round(layout.size.height * 0.1)}px;width:4px;height:${Math.round(layout.size.height * 0.22)}px;"></div>
      <div class="ghost" style="left:${layout.padX}px;bottom:${Math.round(layout.size.height * 0.08)}px;">${mark}</div>
    </div>`;
  }
  if (style === "wipe") {
    return `<div class="decor"><div class="wipe-panel" id="wipe"></div></div>`;
  }
  if (style === "stamp") {
    const seal = parsed.lang === "zh" ? "印" : "OK";
    const sealSize = Math.round(Math.min(layout.size.width, layout.size.height) * 0.2);
    return `<div class="decor">
      <div class="ghost" style="left:${layout.padX}px;top:${Math.round(layout.size.height * 0.14)}px;">${mark}</div>
      <div class="seal" id="seal" style="left:50%;bottom:${Math.round(layout.size.height * 0.09)}px;width:${sealSize}px;height:${sealSize}px;margin-left:-${Math.round(sealSize / 2)}px;font-size:${Math.round(sealSize * 0.42)}px;">${seal}</div>
    </div>`;
  }
  if (style === "cascade") {
    return `<div class="decor">
      <div class="bar" style="left:${layout.padX}px;top:${Math.round(layout.size.height * 0.11)}px;width:${Math.round(layout.size.width * 0.28)}px;height:8px;"></div>
      <div class="ghost" style="right:${layout.padX}px;bottom:${Math.round(layout.size.height * 0.1)}px;">${mark}</div>
    </div>`;
  }
  return `<div class="decor">
    <div class="ghost" id="echo-ghost" style="left:50%;top:46%;transform:translate(-50%,-50%);opacity:.1;">${mark}</div>
  </div>`;
}

function copyMarkup(style, parsed, layout) {
  if (style === "column") {
    const cols = layout.columns
      .map(
        (col, colIndex) =>
          `<div class="col" data-col="${colIndex}">${col
            .map((char, row) => `<span class="ch" data-col="${colIndex}" data-row="${row}">${escapeHtml(char)}</span>`)
            .join("")}</div>`
      )
      .join("");
    return `<div class="cols" id="cols">${cols}</div>`;
  }

  if (style === "slam") {
    const lines = layout.slam
      .map(
        (chunks, lineIndex) =>
          `<div class="line" data-line="${lineIndex}">${chunks
            .map((chunk, i) => `<span class="chunk" data-i="${lineIndex}-${i}">${escapeHtml(chunk)}</span>`)
            .join("")}</div>`
      )
      .join("");
    return `<div class="lines">${lines}</div>`;
  }

  if (style === "typewriter") {
    const lines = layout.lines
      .map((line, lineIndex) => {
        const chars = [...line]
          .map((char, i) => `<span class="ch" data-line="${lineIndex}" data-i="${i}">${escapeHtml(char)}</span>`)
          .join("");
        return `<div class="line" data-line="${lineIndex}">${chars}<span class="caret" data-caret="${lineIndex}"></span></div>`;
      })
      .join("");
    return `<div class="lines" id="typed">${lines}</div>`;
  }

  const lines = layout.lines
    .map((line, lineIndex) => {
      const chars = [...line]
        .map((char, i) => `<span class="ch" data-line="${lineIndex}" data-i="${i}">${escapeHtml(char === " " ? "\u00a0" : char)}</span>`)
        .join("");
      return `<div class="line">${chars}</div>`;
    })
    .join("");
  return `<div class="lines ${style === "wipe" ? "wipe-copy" : ""}">${lines}</div>`;
}

function seekScript(style, durationMs) {
  return `
    const DURATION = ${durationMs};
    const STYLE = ${JSON.stringify(style)};
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const lerp = (a, b, t) => a + (b - a) * t;
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    const easeIn = (t) => t * t * t;
    const easeOutBack = (t) => {
      const c = 1.70158;
      return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
    };
    function phase(t) {
      if (t < 0.08) return { name: "rest", u: t / 0.08 };
      if (t < 0.50) return { name: "in", u: (t - 0.08) / 0.42 };
      if (t < 0.74) return { name: "hold", u: (t - 0.50) / 0.24 };
      if (t < 0.94) return { name: "out", u: (t - 0.74) / 0.20 };
      return { name: "rest", u: (t - 0.94) / 0.06 };
    }
    function stagger(u, index, total, span = 0.55) {
      const start = total <= 1 ? 0 : (index / Math.max(1, total - 1)) * span;
      return clamp((u - start) / (1 - span + 0.0001));
    }
    function setChar(el, { opacity, x = 0, y = 0, scale = 1, rotate = 0 }) {
      el.style.opacity = String(opacity);
      el.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ") rotate(" + rotate + "deg)";
    }
    window.fit = function () {
      const copy = document.querySelector(".copy");
      const target = document.querySelector(".lines, .cols");
      if (!copy || !target) return;
      let size = parseFloat(getComputedStyle(document.querySelector(".ch, .chunk, .word") || target).fontSize);
      for (let i = 0; i < 28; i++) {
        const overflow = target.scrollWidth > copy.clientWidth + 2 || target.scrollHeight > copy.clientHeight + 2;
        if (!overflow) break;
        size *= 0.94;
        document.querySelectorAll(".ch, .chunk, .word").forEach((el) => { el.style.fontSize = size + "px"; });
        document.querySelectorAll(".line").forEach((el) => { el.style.lineHeight = Math.round(size * 1.16) + "px"; });
        document.querySelectorAll(".col .ch").forEach((el) => {
          el.style.width = Math.round(size * 1.28) + "px";
          el.style.height = Math.round(size * 1.18) + "px";
        });
      }
    };
    window.seek = function (ms) {
      const t = clamp(ms / DURATION);
      const p = phase(t);
      if (STYLE === "rise") seekRise(p);
      else if (STYLE === "slam") seekSlam(p);
      else if (STYLE === "typewriter") seekType(p, t);
      else if (STYLE === "column") seekColumn(p);
      else if (STYLE === "wipe") seekWipe(p);
      else if (STYLE === "stamp") seekStamp(p);
      else if (STYLE === "cascade") seekCascade(p);
      else seekEcho(p);
    };
    function revealAmount(p) {
      if (p.name === "rest") return 0;
      if (p.name === "in") return p.u;
      if (p.name === "hold") return 1;
      return 1 - easeIn(p.u);
    }
    function seekRise(p) {
      const chars = [...document.querySelectorAll(".ch")];
      const amount = revealAmount(p);
      chars.forEach((el, i) => {
        const local = p.name === "out" ? amount : easeOut(stagger(amount, i, chars.length, 0.62));
        const shown = p.name === "hold" ? 1 : local;
        setChar(el, { opacity: shown, y: (1 - shown) * 78, scale: 0.92 + shown * 0.08 });
      });
    }
    function seekSlam(p) {
      const chunks = [...document.querySelectorAll(".chunk")];
      const amount = revealAmount(p);
      chunks.forEach((el, i) => {
        const local = p.name === "hold" ? 1 : (p.name === "out" ? amount : easeOutBack(stagger(amount, i, chunks.length, 0.5)));
        const shown = clamp(local);
        setChar(el, {
          opacity: shown,
          y: (1 - shown) * -36,
          scale: 1.28 - shown * 0.28,
          rotate: (1 - shown) * (i % 2 === 0 ? -6 : 6),
        });
      });
    }
    function seekType(p, t) {
      const chars = [...document.querySelectorAll(".ch")];
      const carets = [...document.querySelectorAll(".caret")];
      const amount = revealAmount(p);
      const count = Math.round(amount * chars.length);
      chars.forEach((el, i) => { el.style.opacity = i < count ? "1" : "0"; el.style.transform = "none"; });
      carets.forEach((caret) => { caret.style.opacity = "0"; });
      const activeLine = chars[Math.max(0, count - 1)]?.dataset.line || "0";
      const caret = document.querySelector('.caret[data-caret="' + activeLine + '"]') || carets[0];
      if (caret) {
        const blink = p.name === "hold" ? (Math.floor(t * 12) % 2 === 0 ? 1 : 0.15) : 1;
        caret.style.opacity = String(p.name === "rest" ? 1 : blink);
      }
    }
    function seekColumn(p) {
      const chars = [...document.querySelectorAll(".col .ch")];
      const amount = revealAmount(p);
      chars.forEach((el, i) => {
        const local = p.name === "hold" ? 1 : (p.name === "out" ? amount : easeOut(stagger(amount, i, chars.length, 0.7)));
        setChar(el, { opacity: local, y: (1 - local) * -28 });
      });
    }
    function seekWipe(p) {
      const panel = document.getElementById("wipe");
      const chars = [...document.querySelectorAll(".ch")];
      let revealed = 0;
      if (p.name === "in") revealed = p.u;
      else if (p.name === "hold") revealed = 1;
      else if (p.name === "out") revealed = 1 - p.u;
      panel.style.transform = "translateX(" + (-revealed * 100) + "%)";
      chars.forEach((el) => {
        const shown = p.name === "rest" ? 0.18 : 1;
        setChar(el, { opacity: shown, y: 0 });
      });
    }
    function seekStamp(p) {
      const chars = [...document.querySelectorAll(".ch")];
      const seal = document.getElementById("seal");
      const amount = revealAmount(p);
      const hit = p.name === "hold" ? 1 : (p.name === "in" ? easeOutBack(clamp((p.u - 0.42) / 0.58)) : amount);
      chars.forEach((el) => {
        const shown = p.name === "rest" ? 0.16 : (p.name === "in" ? 0.16 + 0.84 * clamp(hit) : (p.name === "out" ? 0.16 + 0.84 * amount : 1));
        setChar(el, { opacity: shown, scale: 0.96 + shown * 0.04 });
      });
      if (seal) {
        const s = p.name === "rest" ? 1.8 : (p.name === "in" ? lerp(1.8, 1, clamp(hit)) : (p.name === "out" ? lerp(1, 1.8, p.u) : 1));
        const o = p.name === "rest" ? 0 : (p.name === "in" ? clamp(p.u * 1.4) : (p.name === "out" ? 1 - p.u : 1));
        seal.style.opacity = String(o);
        seal.style.transform = "scale(" + s + ") rotate(" + ((1 - clamp(hit)) * -18) + "deg)";
      }
    }
    function seekCascade(p) {
      const chars = [...document.querySelectorAll(".ch")];
      const amount = revealAmount(p);
      chars.forEach((el, i) => {
        const local = p.name === "hold" ? 1 : (p.name === "out" ? amount : easeOutBack(stagger(amount, i, chars.length, 0.66)));
        const shown = clamp(local);
        setChar(el, { opacity: shown, y: (1 - shown) * -120, scale: 0.86 + shown * 0.14 });
      });
    }
    function seekEcho(p) {
      const chars = [...document.querySelectorAll(".ch")];
      const amount = revealAmount(p);
      const shown = p.name === "hold" ? 1 : easeOut(amount);
      chars.forEach((el) => {
        setChar(el, {
          opacity: shown,
          scale: 0.72 + shown * 0.28,
          y: (1 - shown) * 24,
        });
        const echo = (1 - shown) * 22;
        el.style.textShadow = echo
          ? (echo + "px " + echo + "px 0 rgba(255,122,162,0.35), " + (echo * 1.8) + "px " + (echo * 1.8) + "px 0 rgba(255,122,162,0.18)")
          : "none";
      });
    }
    document.fonts.ready.then(() => {
      window.fit();
      window.seek(0);
      document.documentElement.dataset.ready = "1";
    });
  `;
}
