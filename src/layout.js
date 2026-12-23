import { graphemes, isCjk, isSpace, tokenize } from "./parse.js";
import { SIZES } from "./styles.js";

const NO_LINE_START = new Set(
  "，。！？、；：,.!?;:）)」』》〉】〕〗〙〛％%’”…—～·)]}>".split("")
);
const NO_LINE_END = new Set("（(「『《〈【〔〖〘〚‘“[{<".split(""));

export function estimateWidth(token, fontSize) {
  if (!token) return 0;
  if (isSpace(token)) return fontSize * 0.34 * token.length;
  if ([...token].every((char) => isCjk(char) || isFullwidth(char))) {
    return fontSize * [...token].length;
  }
  if ([...token].length === 1 && isFullwidth(token)) return fontSize;
  if (/^[A-Za-z0-9'’-]+$/.test(token)) return fontSize * 0.58 * token.length;
  if (/^[,.!?;:'"“”‘’]$/.test(token)) return fontSize * 0.36;
  return fontSize * 0.62 * [...token].length;
}

export function wrapTokens(tokens, maxWidth, fontSize) {
  const lines = [];
  let current = [];
  let width = 0;

  const flush = () => {
    const trimmed = trimLine(current);
    if (trimmed.length) lines.push(trimmed);
    current = [];
    width = 0;
  };

  for (const token of tokens) {
    if (token === "\n") {
      flush();
      continue;
    }
    if (isSpace(token) && !current.length) continue;
    const tokenWidth = estimateWidth(token, fontSize);
    const wouldOverflow = current.length && width + tokenWidth > maxWidth + 0.5;
    const forbiddenStart = token.length === 1 && NO_LINE_START.has(token);
    if (wouldOverflow && !forbiddenStart) {
      const moved = takeTrailingOpeners(current);
      flush();
      current.push(...moved);
      width = moved.reduce((sum, item) => sum + estimateWidth(item, fontSize), 0);
    }
    current.push(token);
    width += tokenWidth;
  }
  flush();
  return lines.map((line) => line.join(""));
}

export function wrapText(text, maxWidth, fontSize) {
  const paragraphs = String(text).split("\n");
  const lines = [];
  for (const paragraph of paragraphs) {
    lines.push(...wrapTokens(tokenize(paragraph), maxWidth, fontSize));
  }
  return lines.filter(Boolean);
}

export function planLayout(parsed, sizeName, styleId) {
  const size = typeof sizeName === "string" ? SIZES[sizeName] : sizeName;
  if (!size) throw new Error(`Unknown size "${sizeName}"`);
  if (styleId === "column") return planColumnLayout(parsed, size);
  return planBlockLayout(parsed, size, styleId);
}

export function planBlockLayout(parsed, size, styleId) {
  const padX = Math.round(size.width * 0.08);
  const padY = Math.round(size.height * (styleId === "stamp" ? 0.2 : size.height > size.width ? 0.16 : 0.14));
  const boxW = size.width - padX * 2;
  const boxH = size.height - padY * 2;
  const maxLines = size.height > size.width ? 5 : 4;
  const minSize = size.height > size.width ? 92 : 78;
  const source = parsed.lines.join("\n");

  let best = null;
  for (let fontSize = Math.floor(Math.min(boxW, boxH) * 0.46); fontSize >= minSize; fontSize -= 2) {
    const lines = wrapText(source, boxW, fontSize);
    if (!lines.length || lines.length > maxLines) continue;
    const lineHeight = Math.round(fontSize * (styleId === "typewriter" ? 1.28 : 1.16));
    const blockH = lines.length * lineHeight;
    const widest = Math.max(...lines.map((line) => lineWidth(line, fontSize)));
    if (blockH > boxH || widest > boxW + 1) continue;
    const fill = (widest / boxW) * 0.55 + (blockH / boxH) * 0.45;
    const orphan = isOrphanLine(lines, parsed.lang) ? 2400 : 0;
    const score = fontSize * 10 + fill * 40 - Math.abs(lines.length - preferredLines(parsed, size)) * 8 - orphan;
    if (!best || score > best.score) {
      best = { fontSize, lines, lineHeight, score, widest, blockH };
    }
  }

  if (!best) {
    const fontSize = minSize;
    const lines = wrapText(source, boxW, fontSize);
    best = {
      fontSize,
      lines,
      lineHeight: Math.round(fontSize * 1.18),
      score: 0,
      widest: Math.max(...lines.map((line) => lineWidth(line, fontSize)), 0),
      blockH: lines.length * Math.round(fontSize * 1.18),
    };
  }

  return {
    kind: "block",
    size,
    padX,
    padY,
    boxW,
    boxH,
    fontSize: best.fontSize,
    lineHeight: best.lineHeight,
    lines: best.lines,
    units: best.lines.map((line) => graphemes(line)),
    slam: slamChunks(parsed, best.lines),
    overflow: best.widest > boxW + 2 || best.blockH > boxH + 2,
  };
}

export function planColumnLayout(parsed, size) {
  const padX = Math.round(size.width * 0.1);
  const padY = Math.round(size.height * 0.1);
  const boxW = size.width - padX * 2;
  const boxH = size.height - padY * 2;
  const chars = columnChars(parsed);
  const rtl = parsed.lang === "zh";
  const longestLine = Math.max(...parsed.lines.map((line) => columnChars({ ...parsed, lines: [line] }).filter((ch) => ch !== "\n").length), 1);

  let best = null;
  const minSize = 64;
  for (let fontSize = Math.floor(Math.min(boxW * 0.42, boxH * 0.22)); fontSize >= minSize; fontSize -= 2) {
    const cell = Math.round(fontSize * 1.18);
    const maxPerCol = Math.max(1, Math.floor(boxH / cell));
    const columns = chunkColumns(chars, maxPerCol);
    const splitPenalty = maxPerCol < longestLine ? 900 : 0;
    const colW = Math.round(fontSize * 1.28);
    const blockW = columns.length * colW;
    const tallest = Math.max(...columns.map((col) => col.length), 0) * cell;
    if (blockW > boxW || tallest > boxH) continue;
    const fill = (blockW / boxW) * 0.5 + (tallest / boxH) * 0.5;
    const score = fontSize * 10 + fill * 50 - splitPenalty;
    if (!best || score > best.score) {
      best = { fontSize, columns, cell, colW, blockW, tallest, score };
    }
  }

  if (!best) {
    const fontSize = minSize;
    const cell = Math.round(fontSize * 1.18);
    const maxPerCol = Math.max(1, Math.floor(boxH / cell));
    const columns = chunkColumns(chars, maxPerCol);
    best = {
      fontSize,
      columns,
      cell,
      colW: Math.round(fontSize * 1.28),
      blockW: columns.length * Math.round(fontSize * 1.28),
      tallest: Math.max(...columns.map((col) => col.length), 0) * cell,
      score: 0,
    };
  }

  return {
    kind: "column",
    size,
    padX,
    padY,
    boxW,
    boxH,
    fontSize: best.fontSize,
    cell: best.cell,
    colW: best.colW,
    columns: best.columns,
    rtl,
    overflow: best.blockW > boxW + 2 || best.tallest > boxH + 2,
  };
}

export function slamChunks(parsed, lines) {
  if (parsed.lang === "en") {
    return lines.map((line) => tokenize(line).filter((token) => !isSpace(token)));
  }
  return lines.map((line) => {
    const chars = graphemes(line);
    const chunks = [];
    let buf = "";
    for (const char of chars) {
      buf += char;
      if (NO_LINE_START.has(char) || buf.length >= 2) {
        chunks.push(buf);
        buf = "";
      }
    }
    if (buf) {
      if (chunks.length) chunks[chunks.length - 1] += buf;
      else chunks.push(buf);
    }
    return chunks;
  });
}

function isOrphanLine(lines, lang) {
  if (!lines || lines.length < 2) return false;
  const last = lines[lines.length - 1].trim();
  if (lang === "zh") return [...last.replace(/\s+/g, "")].length <= 1;
  const words = last.split(/\s+/).filter(Boolean);
  return words.length === 1 && words[0].length <= 3;
}

function preferredLines(parsed, size) {
  if (parsed.lines.length > 1) return Math.min(parsed.lines.length, size.height > size.width ? 5 : 4);
  if (parsed.lang === "zh") return size.height > size.width ? 3 : 2;
  return size.width > size.height ? 2 : 3;
}

function lineWidth(line, fontSize) {
  return tokenize(line).reduce((sum, token) => sum + estimateWidth(token, fontSize), 0);
}

function trimLine(tokens) {
  let start = 0;
  let end = tokens.length;
  while (start < end && isSpace(tokens[start])) start++;
  while (end > start && isSpace(tokens[end - 1])) end--;
  return tokens.slice(start, end);
}

function takeTrailingOpeners(tokens) {
  const moved = [];
  while (tokens.length) {
    const last = tokens[tokens.length - 1];
    if (last.length === 1 && NO_LINE_END.has(last)) {
      moved.unshift(tokens.pop());
    } else {
      break;
    }
  }
  return moved;
}

function isFullwidth(char) {
  return /[\u3000-\u303f\uff00-\uffef]/.test(char);
}

function columnChars(parsed) {
  const chars = [];
  for (const [index, line] of parsed.lines.entries()) {
    if (index) chars.push("\n");
    if (parsed.lang === "en") {
      const words = tokenize(line).filter((token) => !isSpace(token));
      for (const [wordIndex, word] of words.entries()) {
        if (wordIndex) chars.push("\n");
        chars.push(...graphemes(word));
      }
    } else {
      chars.push(...graphemes(line.replace(/\s+/g, "")));
    }
  }
  return chars;
}

function chunkColumns(chars, maxPerCol) {
  const columns = [];
  let current = [];
  const flush = () => {
    if (current.length) columns.push(current);
    current = [];
  };
  for (const char of chars) {
    if (char === "\n") {
      flush();
      continue;
    }
    if (current.length >= maxPerCol) flush();
    current.push(char);
  }
  flush();
  return columns.length ? columns : [[""]];
}
