const MAX_LINES = 6;
const MAX_CHARS = 120;

export function parseText(raw) {
  const text = String(raw ?? "")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/\\n/g, "\n")
    .trim();
  if (!text) {
    throw new Error("Pass --text or a text file with one short line, or a few short lines.");
  }

  const lines = text
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  if (!lines.length) {
    throw new Error("The input has no readable text.");
  }
  if (lines.length > MAX_LINES) {
    throw new Error(`Keep the input to at most ${MAX_LINES} short lines.`);
  }

  const joined = lines.join("\n");
  const chars = [...joined.replace(/\n/g, "")];
  if (chars.length > MAX_CHARS) {
    throw new Error(`Keep the input short: at most ${MAX_CHARS} characters.`);
  }

  const lang = detectLang(joined);
  return {
    lines,
    text: joined,
    flat: lines.join(lang === "zh" ? "" : " "),
    lang,
    tokens: tokenize(lines.join(lang === "zh" ? "" : " ")),
    charCount: chars.length,
  };
}

export function detectLang(text) {
  const cjk = (String(text).match(/[\u3400-\u9fff]/g) || []).length;
  const latin = (String(text).match(/[A-Za-z]/g) || []).length;
  return cjk > latin * 0.3 ? "zh" : "en";
}

export function tokenize(text) {
  const tokens = [];
  const re = /[\u3400-\u9fff]|[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*|\s+|./gu;
  let match;
  while ((match = re.exec(String(text)))) tokens.push(match[0]);
  return tokens;
}

export function graphemes(text) {
  return [...String(text)];
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function isCjk(char) {
  return /[\u3400-\u9fff]/.test(char);
}

export function isSpace(token) {
  return /^\s+$/.test(token);
}
