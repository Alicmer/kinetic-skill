import { spawnSync } from "node:child_process";
import fs from "node:fs";

export function findFfmpeg() {
  return findTool("ffmpeg", "FFMPEG_PATH");
}

export function findFfprobe() {
  return findTool("ffprobe", "FFPROBE_PATH");
}

export function assertFfmpeg() {
  const ffmpeg = findFfmpeg();
  if (!ffmpeg) {
    throw new Error(
      "ffmpeg was not found. Install ffmpeg and make sure it is on PATH, or set FFMPEG_PATH. kinetic-skill does not bundle ffmpeg."
    );
  }
  return ffmpeg;
}

export function encodeMp4({ framesDir, fps, outPath }) {
  const ffmpeg = assertFfmpeg();
  run(ffmpeg, [
    "-y",
    "-framerate",
    String(fps),
    "-i",
    `${framesDir}/frame-%04d.png`,
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-crf",
    "18",
    "-preset",
    "medium",
    outPath,
  ]);
}

export function encodeGif({ mp4Path, outPath, width }) {
  const ffmpeg = assertFfmpeg();
  const scale = width ? `scale=${width}:-2:flags=lanczos,` : "";
  run(ffmpeg, [
    "-y",
    "-i",
    mp4Path,
    "-vf",
    `${scale}fps=12,split[s0][s1];[s0]palettegen=max_colors=160:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`,
    "-loop",
    "0",
    outPath,
  ]);
}

export function probeVideo(file) {
  const ffprobe = findFfprobe();
  if (!ffprobe) {
    throw new Error("ffprobe was not found. Install ffmpeg (which includes ffprobe) or set FFPROBE_PATH.");
  }
  const result = spawnSync(
    ffprobe,
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=codec_name,pix_fmt,width,height,avg_frame_rate,nb_frames",
      "-show_entries",
      "format=duration",
      "-of",
      "json",
      file,
    ],
    { encoding: "utf8" }
  );
  if (result.status !== 0) {
    throw new Error(result.stderr || `ffprobe failed for ${file}`);
  }
  const data = JSON.parse(result.stdout);
  const stream = data.streams?.[0] || {};
  return {
    codec: stream.codec_name,
    pixFmt: stream.pix_fmt,
    width: Number(stream.width),
    height: Number(stream.height),
    duration: Number(data.format?.duration || 0),
    frames: Number(stream.nb_frames || 0) || 0,
  };
}

export function pngSize(file) {
  const buffer = fs.readFileSync(file);
  if (buffer.toString("ascii", 1, 4) !== "PNG") throw new Error(`${file} is not a PNG`);
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function findTool(name, envName) {
  if (process.env[envName] && fs.existsSync(process.env[envName])) return process.env[envName];
  const which = spawnSync(process.platform === "win32" ? "where" : "which", [name], { encoding: "utf8" });
  if (which.status === 0) {
    const found = which.stdout.split(/\r?\n/).map((line) => line.trim()).find(Boolean);
    if (found && fs.existsSync(found)) return found;
  }
  return null;
}

function run(bin, args) {
  const result = spawnSync(bin, args, { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || `${bin} failed`).trim().split("\n").slice(-8).join("\n"));
  }
}
