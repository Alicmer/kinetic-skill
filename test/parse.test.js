import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { parseArgs } from "../src/cli.js";
import { fromRoot } from "../src/paths.js";
import { detectLang, parseText, tokenize } from "../src/parse.js";
import { SIZE_IDS, STYLE_IDS } from "../src/styles.js";

test("bundled styles include the six required motions", () => {
  for (const id of ["rise", "slam", "typewriter", "column", "wipe", "stamp"]) {
    assert.ok(STYLE_IDS.includes(id), id);
  }
  assert.ok(STYLE_IDS.length >= 6);
  assert.deepEqual(SIZE_IDS, ["vertical", "horizontal", "square"]);
});

test("parse Chinese and English lines", () => {
  const zh = parseText("把一句话做成会动的字");
  assert.equal(zh.lang, "zh");
  assert.equal(zh.lines.length, 1);
  const en = parseText("Make one line move");
  assert.equal(en.lang, "en");
  assert.deepEqual(tokenize("Make one line"), ["Make", " ", "one", " ", "line"]);
});

test("parse a few short lines and a text file", () => {
  const parsed = parseText("先看见问题\n再把名字交给他们");
  assert.equal(parsed.lines.length, 2);
  const file = parseText(fs.readFileSync(fromRoot("examples/zh-lines.txt"), "utf8"));
  assert.ok(file.lines.length >= 2);
  assert.equal(file.lang, "zh");
  const english = parseText(fs.readFileSync(fromRoot("examples/en-line.txt"), "utf8"));
  assert.equal(english.lang, "en");
});

test("reject empty or oversized input", () => {
  assert.throws(() => parseText("   "), /short line/);
  assert.throws(() => parseText("a\nb\nc\nd\ne\nf\ng"), /6 short lines/);
  assert.throws(() => parseText("字".repeat(121)), /120 characters/);
});

test("detect language from mixed copy", () => {
  assert.equal(detectLang("Hello 世界你好吗"), "zh");
  assert.equal(detectLang("Ship the line today"), "en");
});

test("CLI accepts --text, --style all, and a file", () => {
  const fromFlag = parseArgs(["--text", "把一句话做成会动的字", "--style", "rise", "--size", "vertical", "--out", "out/"]);
  assert.equal(fromFlag.text, "把一句话做成会动的字");
  assert.equal(fromFlag.style, "rise");
  assert.equal(fromFlag.size, "vertical");
  const all = parseArgs(["examples/en-line.txt", "--style", "all", "--size", "square"]);
  assert.equal(all.style, "all");
  assert.ok(all.input.endsWith("examples/en-line.txt"));
});
