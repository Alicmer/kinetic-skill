import assert from "node:assert/strict";
import test from "node:test";
import { planLayout, wrapText } from "../src/layout.js";
import { parseText } from "../src/parse.js";
import { SIZES } from "../src/styles.js";

test("Chinese wrap keeps closing punctuation off the start of a line", () => {
  const lines = wrapText("先看见问题，再把名字交给他们。", 180, 48);
  assert.ok(lines.length >= 2);
  for (const line of lines) {
    assert.equal(/^[，。！？、；：]/.test(line), false, line);
  }
});

test("Chinese wrap keeps opening punctuation off the end of a line", () => {
  const lines = wrapText("他说「开始」然后停住", 160, 48);
  for (const line of lines) {
    assert.equal(/[「『《（]$/.test(line), false, line);
  }
});

test("English wrap keeps words intact", () => {
  const lines = wrapText("Make one short line move", 220, 42);
  for (const line of lines) {
    assert.equal(line.includes("Mak") && !line.includes("Make"), false);
    for (const word of line.split(" ")) {
      assert.ok(["Make", "one", "short", "line", "move"].includes(word), word);
    }
  }
});

test("block layout stays inside each canvas and uses large type", () => {
  const zh = parseText("把一句话做成会动的字");
  for (const size of Object.values(SIZES)) {
    const layout = planLayout(zh, size, "rise");
    assert.equal(layout.overflow, false);
    assert.ok(layout.fontSize >= 78, `${size.id} font ${layout.fontSize}`);
    assert.ok(layout.lines.length >= 1);
    assert.ok(layout.lines.join("").includes("把"));
  }
});

test("longer copy shrinks type instead of overflowing", () => {
  const short = planLayout(parseText("会动的字"), "square", "slam");
  const longer = planLayout(parseText("把一句很短的话做成会动的字再循环播放"), "square", "slam");
  assert.ok(longer.fontSize <= short.fontSize);
  assert.equal(longer.overflow, false);
});

test("short Chinese lines avoid a single-character last line", () => {
  const layout = planLayout(parseText("把一句话做成会动的字"), "vertical", "rise");
  const last = layout.lines[layout.lines.length - 1];
  assert.ok([...last].length > 1, layout.lines.join(" / "));
});

test("column layout builds vertical columns for Chinese and English", () => {
  const zh = planLayout(parseText("把一句话做成会动的字"), "vertical", "column");
  assert.equal(zh.kind, "column");
  assert.equal(zh.rtl, true);
  assert.ok(zh.columns.length >= 1);
  assert.equal(zh.columns.flat().join(""), "把一句话做成会动的字");
  const en = planLayout(parseText("Make one line move"), "square", "column");
  assert.equal(en.rtl, false);
  assert.ok(en.columns.length >= 2);
});
