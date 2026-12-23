import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { findChrome } from "./chrome.js";
import { encodeGif, encodeMp4, pngSize } from "./ffmpeg.js";
import { pathToFileUrl } from "./fonts.js";
import { renderContactHtml, renderStageHtml } from "./html.js";
import { planLayout } from "./layout.js";
import { parseText } from "./parse.js";
import { resolveSize, resolveStyle, STYLE_IDS } from "./styles.js";

export const DEFAULT_FPS = 20;
export const DEFAULT_DURATION_MS = 4000;

export async function renderKinetic(options) {
  const parsed = parseText(options.text ?? fs.readFileSync(options.input, "utf8"));
  const style = resolveStyle(options.style);
  const size = resolveSize(options.size);
  if (style === "all") {
    const root = path.resolve(options.out || "out");
    fs.mkdirSync(root, { recursive: true });
    const results = [];
    for (const id of STYLE_IDS) {
      results.push(
        await renderOne({
          parsed,
          style: id,
          size,
          outDir: path.join(root, id),
          fps: options.fps,
          durationMs: options.durationMs,
          gifWidth: options.gifWidth,
        })
      );
    }
    return { style: "all", size, results, outDir: root };
  }
  return renderOne({
    parsed,
    style,
    size,
    outDir: path.resolve(options.out || path.join("out", style)),
    fps: options.fps,
    durationMs: options.durationMs,
    gifWidth: options.gifWidth,
  });
}

async function renderOne({ parsed, style, size, outDir, fps, durationMs, gifWidth }) {
  const layout = planLayout(parsed, size, style);
  if (layout.overflow) {
    throw new Error("The line is too long to fit this frame without overflow. Shorten the text.");
  }

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const frameRate = Number(fps) || DEFAULT_FPS;
  const duration = Number(durationMs) || DEFAULT_DURATION_MS;
  const frameCount = Math.max(8, Math.round((duration / 1000) * frameRate));
  const posterIndex = Math.round(frameCount * 0.6);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kinetic-skill-"));
  const framesDir = path.join(tmp, "frames");
  fs.mkdirSync(framesDir);

  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: size.width, height: size.height, deviceScaleFactor: 1 });
    const html = renderStageHtml({ parsed, layout, style, durationMs: duration });
    const htmlPath = path.join(tmp, "stage.html");
    fs.writeFileSync(htmlPath, html);
    await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1", { timeout: 20000 });

    let posterPath = path.join(outDir, "poster.png");
    for (let i = 0; i < frameCount; i++) {
      const t = (i / frameCount) * duration;
      await page.evaluate((ms) => window.seek(ms), t);
      const framePath = path.join(framesDir, `frame-${String(i + 1).padStart(4, "0")}.png`);
      await page.screenshot({
        path: framePath,
        type: "png",
        clip: { x: 0, y: 0, width: size.width, height: size.height },
      });
      if (i === posterIndex) fs.copyFileSync(framePath, posterPath);
    }

    const first = path.join(framesDir, "frame-0001.png");
    const last = path.join(framesDir, `frame-${String(frameCount).padStart(4, "0")}.png`);
    const mp4Path = path.join(outDir, "kinetic.mp4");
    const gifPath = path.join(outDir, "kinetic.gif");
    encodeMp4({ framesDir, fps: frameRate, outPath: mp4Path });
    const gifTarget = gifWidth || (size.width > 720 ? Math.round(size.width / 2) : size.width);
    encodeGif({ mp4Path, outPath: gifPath, width: gifTarget });

    const poster = pngSize(posterPath);
    if (poster.width !== size.width || poster.height !== size.height) {
      throw new Error(`Poster is ${poster.width}x${poster.height}, expected ${size.width}x${size.height}`);
    }

    const manifest = {
      text: parsed.text,
      lang: parsed.lang,
      style,
      size: size.id,
      width: size.width,
      height: size.height,
      fps: frameRate,
      durationMs: duration,
      frames: frameCount,
      fontSize: layout.fontSize,
      lines: layout.lines || layout.columns,
      files: {
        mp4: "kinetic.mp4",
        gif: "kinetic.gif",
        poster: "poster.png",
      },
      loop: {
        firstFrame: path.basename(first),
        lastFrame: path.basename(last),
      },
    };
    fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
    return {
      outDir,
      mp4: mp4Path,
      gif: gifPath,
      poster: posterPath,
      manifest,
      layout,
      parsed,
      firstFrame: first,
      lastFrame: last,
      framesDir,
      tmp,
    };
  } finally {
    await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

export async function writeContactSheet({ title, posters, outPath }) {
  const cards = posters.map((item) => ({
    src: pathToFileUrl(item.poster),
    label: item.label,
  }));
  const cols = cards.length > 6 ? 4 : 3;
  const thumbW = 280;
  const width = 40 * 2 + cols * thumbW + (cols - 1) * 18;
  const rows = Math.ceil(cards.length / cols);
  const thumbH = 280;
  const height = 36 + 28 + 22 + rows * (thumbH + 44) + (rows - 1) * 18 + 28;
  const html = renderContactHtml({ title, cards, width, height });
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const htmlPath = path.join(path.dirname(outPath), ".contact.html");
    fs.writeFileSync(htmlPath, html);
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1", { timeout: 20000 });
    await page.screenshot({ path: outPath, type: "png", clip: { x: 0, y: 0, width, height } });
    fs.rmSync(htmlPath, { force: true });
  } finally {
    await browser.close();
  }
}

async function launchBrowser() {
  return puppeteer.launch({
    executablePath: findChrome(),
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-gpu",
      "--hide-scrollbars",
      "--font-render-hinting=none",
      "--allow-file-access-from-files",
    ],
  });
}
