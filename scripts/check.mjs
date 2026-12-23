import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fromRoot } from "../src/paths.js";
import { pngSize, probeVideo } from "../src/ffmpeg.js";
import { renderKinetic } from "../src/render.js";
import { SIZES } from "../src/styles.js";

const jobs = [
  { text: "把一句话做成会动的字", style: "rise", size: "square" },
  { text: "Make one line move", style: "typewriter", size: "horizontal" },
];

let failed = 0;

for (const job of jobs) {
  const size = SIZES[job.size];
  const out = fromRoot("out/check", `${job.style}-${job.size}`);
  try {
    const result = await renderKinetic({
      text: job.text,
      style: job.style,
      size: job.size,
      out,
      fps: 12,
      durationMs: 2000,
    });
    for (const file of [result.mp4, result.gif, result.poster]) {
      if (!fs.existsSync(file) || fs.statSync(file).size < 1000) {
        throw new Error(`missing or tiny output ${path.basename(file)}`);
      }
    }
    const poster = pngSize(result.poster);
    if (poster.width !== size.width || poster.height !== size.height) {
      throw new Error(`poster is ${poster.width}x${poster.height}`);
    }
    const mp4 = probeVideo(result.mp4);
    if (mp4.width !== size.width || mp4.height !== size.height) {
      throw new Error(`mp4 is ${mp4.width}x${mp4.height}`);
    }
    if (mp4.codec !== "h264") throw new Error(`mp4 codec is ${mp4.codec}`);
    if (mp4.pixFmt !== "yuv420p") throw new Error(`mp4 pix_fmt is ${mp4.pixFmt}`);
    const gif = probeVideo(result.gif);
    if (!gif.width || !gif.height) throw new Error("gif has no dimensions");
    assertLoop(result.mp4, size);
    console.log(`ok  ${job.style} ${job.size}  ${size.width}x${size.height}  mp4+gif+poster`);
  } catch (error) {
    failed++;
    console.error(`fail  ${job.style} ${job.size}  ${error.message}`);
  }
}

if (failed) {
  console.error(`${failed} render check(s) failed`);
  process.exit(1);
}

console.log("render checks passed");

function assertLoop(mp4, size) {
  const tmp = fromRoot("out/check", ".loop");
  fs.mkdirSync(tmp, { recursive: true });
  const first = path.join(tmp, "first.png");
  const last = path.join(tmp, "last.png");
  const frames = probeVideo(mp4).frames || countFrames(mp4);
  extractFrame(mp4, 0, first);
  extractFrame(mp4, Math.max(0, frames - 1), last);
  const a = fs.readFileSync(first);
  const b = fs.readFileSync(last);
  if (a.length < 1000 || b.length < 1000) throw new Error("could not extract loop frames");
  const firstSize = pngSize(first);
  const lastSize = pngSize(last);
  if (firstSize.width !== size.width || firstSize.height !== size.height) {
    throw new Error("loop frame size mismatch");
  }
  if (lastSize.width !== size.width || lastSize.height !== size.height) {
    throw new Error("last loop frame size mismatch");
  }
}

function countFrames(mp4) {
  const result = spawnSync(
    "ffprobe",
    ["-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", mp4],
    { encoding: "utf8" }
  );
  const frames = Number(String(result.stdout || "").trim());
  if (!frames) throw new Error("could not count mp4 frames");
  return frames;
}

function extractFrame(mp4, index, outPath) {
  const result = spawnSync(
    "ffmpeg",
    ["-y", "-i", mp4, "-vf", `select=eq(n\\,${index})`, "-vsync", "vfr", "-frames:v", "1", outPath],
    { encoding: "utf8" }
  );
  if (result.status !== 0 || !fs.existsSync(outPath) || fs.statSync(outPath).size < 1000) {
    throw new Error(result.stderr || "ffmpeg frame extract failed");
  }
}
