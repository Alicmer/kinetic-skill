import path from "node:path";
import { fromRoot } from "../src/paths.js";
import { renderKinetic } from "../src/render.js";

const jobs = [
  { file: "examples/zh-line.txt", style: "rise", size: "vertical", name: "zh-rise-vertical" },
  { file: "examples/zh-lines.txt", style: "column", size: "vertical", name: "zh-column-vertical" },
  { file: "examples/en-line.txt", style: "slam", size: "square", name: "en-slam-square" },
  { file: "examples/en-lines.txt", style: "typewriter", size: "horizontal", name: "en-type-horizontal" },
];

for (const job of jobs) {
  const result = await renderKinetic({
    input: fromRoot(job.file),
    style: job.style,
    size: job.size,
    out: fromRoot("out/demo", job.name),
  });
  console.log(`${job.name} -> ${path.relative(fromRoot(), result.outDir)}`);
}
