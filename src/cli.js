import fs from "node:fs";
import path from "node:path";
import { renderKinetic } from "./render.js";
import { SIZE_IDS, STYLE_IDS, STYLES, SIZES } from "./styles.js";

export async function main(argv) {
  const [command, ...rest] = argv;
  if (!command || command === "-h" || command === "--help") {
    printHelp();
    return;
  }
  if (command === "list" || command === "styles") {
    for (const id of STYLE_IDS) {
      console.log(`${id.padEnd(12)} ${STYLES[id].summary}`);
    }
    console.log("");
    for (const id of SIZE_IDS) {
      console.log(`${id.padEnd(12)} ${SIZES[id].label}`);
    }
    return;
  }
  if (command !== "render") {
    throw new Error(`Unknown command "${command}". Use render, list, or styles.`);
  }

  const options = parseArgs(rest);
  if (!options.text && !options.input) {
    throw new Error('Pass --text "..." or a text file: kinetic-skill render --text "把一句话做成会动的字" --style rise --size vertical --out out/');
  }
  if (options.text && options.input) {
    throw new Error("Pass either --text or a text file, not both.");
  }

  const result = await renderKinetic(options);
  if (result.style === "all") {
    for (const item of result.results) printResult(item);
    return;
  }
  printResult(result);
}

export function parseArgs(argv) {
  const options = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--out" || arg === "-o") options.out = argv[++i];
    else if (arg === "--style" || arg === "-s") options.style = argv[++i];
    else if (arg === "--size") options.size = argv[++i];
    else if (arg === "--text" || arg === "-t") options.text = argv[++i];
    else if (arg === "--fps") options.fps = Number(argv[++i]);
    else if (arg === "--gif-width") options.gifWidth = Number(argv[++i]);
    else if (arg.startsWith("-")) throw new Error(`Unknown option ${arg}`);
    else if (!options.input) options.input = path.resolve(arg);
    else throw new Error(`Unexpected argument ${arg}`);
  }
  return options;
}

function printResult(result) {
  console.log(`Wrote ${result.manifest.style} ${result.manifest.size} to ${result.outDir}`);
  console.log(`MP4    ${result.mp4}`);
  console.log(`GIF    ${result.gif}`);
  console.log(`Poster ${result.poster}`);
}

function printHelp() {
  console.log(`kinetic-skill — looping kinetic typography from one short line

Usage:
  node bin/kinetic-skill.js render --text "把一句话做成会动的字" --style rise --size vertical --out out/
  node bin/kinetic-skill.js render examples/zh-line.txt --style slam --size square --out out/slam
  node bin/kinetic-skill.js render --text "Make one line move" --style all --size horizontal --out out/all
  node bin/kinetic-skill.js list

Styles:
  ${STYLE_IDS.join(", ")}, all

Sizes:
  ${SIZE_IDS.join(", ")}
`);
}

export function readInput(file) {
  return fs.readFileSync(file, "utf8");
}
