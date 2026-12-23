import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fromRoot } from "../src/paths.js";
import { renderKinetic, writeContactSheet } from "../src/render.js";
import { STYLE_IDS } from "../src/styles.js";

const galleryDir = fromRoot("docs/gallery");
fs.mkdirSync(galleryDir, { recursive: true });

const posters = [];
const demoStyles = ["rise", "slam", "typewriter", "column", "wipe", "stamp"];
const demoGifs = [];

for (const style of STYLE_IDS) {
  const text = style === "column" || style === "stamp" ? "把一句话做成会动的字" : style === "slam" || style === "echo" ? "Make one line move" : "先看见问题";
  const size = style === "wipe" || style === "typewriter" ? "horizontal" : style === "slam" || style === "echo" ? "square" : "vertical";
  const result = await renderKinetic({
    text,
    style,
    size,
    out: fromRoot("out/gallery", style),
  });
  posters.push({
    poster: result.poster,
    label: `${style} · ${size}`,
    width: result.manifest.width,
    height: result.manifest.height,
  });
  if (demoStyles.includes(style)) demoGifs.push(result.gif);
  console.log(`gallery  ${style}  ${size}`);
}

await writeContactSheet({
  title: "kinetic-skill  ·  poster frames",
  posters,
  outPath: path.join(galleryDir, "contact-sheet.png"),
});

const demoPath = path.join(galleryDir, "demo.gif");
buildDemoGif(demoGifs, demoPath);
console.log("wrote docs/gallery/contact-sheet.png");
console.log("wrote docs/gallery/demo.gif");

function buildDemoGif(gifs, outPath) {
  const scaled = gifs.map((_, i) => `[${i}:v]scale=320:320:force_original_aspect_ratio=decrease,pad=320:320:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=10[v${i}]`);
  const stack = `${scaled.join(";")};[v0][v1][v2]hstack=3[top];[v3][v4][v5]hstack=3[bot];[top][bot]vstack=2,split[s0][s1];[s0]palettegen=max_colors=160[p];[s1][p]paletteuse=dither=bayer`;
  const args = ["-y"];
  for (const gif of gifs) args.push("-i", gif);
  args.push("-filter_complex", stack, "-loop", "0", outPath);
  const result = spawnSync("ffmpeg", args, { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(result.stderr || "demo gif failed");
  }
}
