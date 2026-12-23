export const STYLES = {
  rise: {
    id: "rise",
    label: "Rise",
    summary: "Characters rise into place one by one on a dark stage",
  },
  slam: {
    id: "slam",
    label: "Slam",
    summary: "Words or short phrases slam in with a hard scale hit",
  },
  typewriter: {
    id: "typewriter",
    label: "Typewriter",
    summary: "A caret types the line, then holds on the finished frame",
  },
  column: {
    id: "column",
    label: "Column",
    summary: "Vertical columns reveal from top to bottom",
  },
  wipe: {
    id: "wipe",
    label: "Wipe",
    summary: "A split-screen color wipe uncovers the line",
  },
  stamp: {
    id: "stamp",
    label: "Stamp",
    summary: "A seal hits the page and the line locks in",
  },
  cascade: {
    id: "cascade",
    label: "Cascade",
    summary: "Letters drop in a staggered cascade and settle",
  },
  echo: {
    id: "echo",
    label: "Echo",
    summary: "The line scales up through fading echo copies",
  },
};

export const STYLE_IDS = Object.keys(STYLES);

export const SIZES = {
  vertical: { id: "vertical", width: 1080, height: 1920, label: "1080×1920" },
  horizontal: { id: "horizontal", width: 1920, height: 1080, label: "1920×1080" },
  square: { id: "square", width: 1080, height: 1080, label: "1080×1080" },
};

export const SIZE_IDS = Object.keys(SIZES);

export function resolveStyle(name) {
  const id = String(name || "rise").trim().toLowerCase();
  if (id === "all") return "all";
  if (!STYLES[id]) {
    throw new Error(`Unknown style "${name}". Use one of: ${STYLE_IDS.join(", ")}, all`);
  }
  return id;
}

export function resolveSize(name) {
  const id = String(name || "vertical").trim().toLowerCase();
  if (!SIZES[id]) {
    throw new Error(`Unknown size "${name}". Use one of: ${SIZE_IDS.join(", ")}`);
  }
  return SIZES[id];
}
