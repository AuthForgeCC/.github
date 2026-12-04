// Writes the pictures in profile/assets/ that the organization README shows:
// the hero (dark and light) and the link buttons.
//
//   node scripts/build-assets.mjs
//
// No dependencies. The pictures are SVG written by hand here, because GitHub
// shows a README's images through <img>: an SVG there can animate with its
// own CSS, but it cannot load a font or a script. So every piece of monospace
// text is placed on a fixed grid (each run gets its x and its textLength),
// and it lines up whichever monospace font the reader's system has.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "profile", "assets");
mkdirSync(out, { recursive: true });

const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const SANS = "system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

/** The shield, drawn in a 1080 by 1080 box. */
const SHIELD = /\sd="([^"]+)"/.exec(readFileSync(path.join(root, "scripts", "shield.svg"), "utf8"))[1];

// The terminal looks the same in both themes, and uses the colours of the
// pictures in the CLI's own repository.
const TERM = {
  background: "#0f1218",
  bar: "#181c24",
  line: "#232833",
  text: "#d5dae2",
  dim: "#7f8794",
  green: "#5cb88a",
  brass: "#c9a25a"
};

const THEMES = {
  dark: {
    card: "#0f1117",
    paper: "#16191f",
    border: "#252932",
    text: "#e7eaef",
    sub: "#b4bac4",
    muted: "#8d939e",
    green: "#5cb88a",
    shield: "#2d8a5f",
    dot: "#2a2f3a",
    glow: 0.22,
    termBorder: "#252932",
    shadow: 0.45
  },
  light: {
    card: "#fafaf7",
    paper: "#ffffff",
    border: "#e4e0d6",
    text: "#1a1f1c",
    sub: "#3b4540",
    muted: "#5a6660",
    green: "#1f6b48",
    shield: "#1f6b48",
    dot: "#d9d4c6",
    glow: 0.12,
    termBorder: "#0f1218",
    shadow: 0.22
  }
};

const esc = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const n = (value) => String(Math.round(value * 100) / 100);
const isAscii = (char) => char !== undefined && char.codePointAt(0) < 127;

/**
 * Monospace text on a grid. `x` is the left edge of the first cell and `y` the
 * baseline. Spaces draw nothing, a run of ASCII is one <text> stretched to its
 * cells, and any other character sits alone in the middle of its cell, so a
 * fallback font of another width cannot push its neighbours.
 */
function mono(x, y, text, style = {}) {
  const size = style.size ?? 14;
  const cell = size * 0.6;
  const fill = style.fill ?? TERM.text;
  const font = ` font-family="${MONO}" font-size="${size}" fill="${fill}"` + (style.bold ? ` font-weight="700"` : "");
  const chars = [...text];
  let svg = "";
  let i = 0;
  while (i < chars.length) {
    const char = chars[i];
    if (char === " ") {
      i += 1;
    } else if (!isAscii(char)) {
      svg += `<text x="${n(x + (i + 0.5) * cell)}" y="${y}" text-anchor="middle"${font}>${esc(char)}</text>`;
      i += 1;
    } else {
      let j = i;
      while (j < chars.length && isAscii(chars[j])) {
        if (chars[j] === " " && (chars[j + 1] === " " || !isAscii(chars[j + 1]))) break;
        j += 1;
      }
      const run = chars.slice(i, j).join("");
      const stretch = run.length > 1 ? ` textLength="${n(run.length * cell)}" lengthAdjust="spacing"` : "";
      svg += `<text x="${n(x + i * cell)}" y="${y}"${stretch}${font}>${esc(run)}</text>`;
      i = j;
    }
  }
  return svg;
}

/** One line made of differently styled pieces: `[text, style]` pairs, laid end to end. */
function monoLine(x, y, pieces, base = {}) {
  const cell = (base.size ?? 14) * 0.6;
  let column = 0;
  let svg = "";
  for (const [text, style] of pieces) {
    svg += mono(x + column * cell, y, text, { ...base, ...style });
    column += [...text].length;
  }
  return svg;
}

/** A terminal window: the frame, the title bar and its three dots. */
function terminal(x, y, width, height, title, { border = TERM.line, radius = 10, bar = 32 } = {}) {
  return (
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${TERM.background}" stroke="${border}"/>` +
    `<path d="M${x + 0.5} ${y + bar}V${y + radius}a${radius - 0.5} ${radius - 0.5} 0 0 1 ${radius - 0.5}-${radius - 0.5}H${x + width - radius}a${radius - 0.5} ${radius - 0.5} 0 0 1 ${radius - 0.5} ${radius - 0.5}V${y + bar}z" fill="${TERM.bar}"/>` +
    `<line x1="${x + 0.5}" y1="${y + bar}" x2="${x + width - 0.5}" y2="${y + bar}" stroke="${TERM.line}"/>` +
    [0, 1, 2]
      .map((i) => `<circle cx="${x + 20 + i * 18}" cy="${y + bar / 2}" r="5.5" fill="${["#f2726a", "#e2b25a", "#5cb88a"][i]}" opacity="0.85"/>`)
      .join("") +
    `<text x="${x + width / 2}" y="${y + bar / 2 + 4.5}" text-anchor="middle" font-family="${MONO}" font-size="12.5" fill="${TERM.dim}">${esc(title)}</text>`
  );
}

// ---- the hero ----------------------------------------------------------------------

/** Seconds in one loop of the hero's animation. */
const LOOP = 12;
const at = (seconds) => `${n((seconds / LOOP) * 100)}%`;

const INSTALLS = [
  "pip install authforge-sdk",
  "npm install @authforgecc/sdk",
  "cargo add authforge",
  "dotnet add package AuthForge"
];
const LICENSE_KEY = "A3K9-BFWX-7NP2-QHDT";

function hero(theme) {
  const t = THEMES[theme];
  const width = 960;
  const height = 360;
  const css = [];
  const animated = (name, frames) => {
    css.push(`@keyframes ${name}{${frames}}.${name}{animation:${name} ${LOOP}s linear infinite}`);
    return `an ${name}`;
  };
  /** Shown from `start` until the terminal clears near the end of the loop. */
  const shown = (name, start, fade = 0.3) =>
    animated(
      name,
      `0%,${at(start)}{opacity:0;transform:translateY(4px)}${at(start + fade)},${at(11)}{opacity:1;transform:none}${at(11.4)},100%{opacity:0;transform:none}`
    );

  // ---- left: name, what it is, how to get it
  const mark = 60;
  let left =
    mono(56, 70, "$", { size: 13.5, fill: t.muted }) +
    mono(56 + 2 * 8.1, 70, "licensing API for desktop software", { size: 13.5, fill: t.green }) +
    `<g transform="translate(56 94) scale(${mark / 1080})"><path fill="${t.shield}" fill-rule="evenodd" d="${SHIELD}"/></g>` +
    `<text x="${56 + mark + 12}" y="142" font-family="${SANS}" font-size="48" font-weight="700" letter-spacing="0.5" fill="${t.text}">AuthForge</text>` +
    `<text font-family="${SANS}" font-size="18.5" fill="${t.sub}"><tspan x="56" y="196">License keys, hardware locks and signed</tspan><tspan x="56" y="222">responses for the software you ship.</tspan></text>` +
    `<rect x="56.5" y="252.5" width="300" height="42" rx="8" fill="${t.paper}" stroke="${t.border}"/>` +
    mono(74, 278.5, "$", { size: 13.5, fill: t.muted });
  const slot = LOOP / INSTALLS.length;
  INSTALLS.forEach((command, i) => {
    const start = i * slot;
    const end = start + slot;
    const cls = animated(
      `i${i}`,
      `0%,${at(start)}{opacity:0;transform:translateY(7px)}${at(start + 0.35)},${at(end - 0.25)}{opacity:1;transform:none}${at(end)},100%{opacity:0;transform:translateY(-5px)}`
    );
    // Without animation only the first command shows.
    left += `<g class="${cls}"${i === 0 ? "" : ` opacity="0"`}>${mono(74 + 2 * 8.1, 278.5, command, { size: 13.5, fill: t.text })}</g>`;
  });
  left += `<text x="56" y="322" font-family="${SANS}" font-size="12.5" fill="${t.muted}">1,000 free credits on sign up. No card required.</text>`;

  // ---- right: a license check, as the person running your app sees it
  const tx = 516;
  const ty = 54;
  const size = 13;
  const cell = size * 0.6;
  const cx = tx + 20;
  const row = (line) => ty + 32 + 30 + line * 22;
  const prompt = "License key: ";
  const typeFrom = 1.0;
  const perChar = 0.1;
  const typed = typeFrom + LICENSE_KEY.length * perChar;

  let term = terminal(tx, ty, 396, 252, "your-app", { border: t.termBorder });
  term += monoLine(cx, row(0), [["$ ", { fill: TERM.dim }], ["./your-app", {}]], { size });
  term += `<g class="${shown("p", 0.35, 0.2)}">${mono(cx, row(1), prompt, { size, fill: TERM.dim })}</g>`;
  [...LICENSE_KEY].forEach((char, i) => {
    const start = typeFrom + (i + 1) * perChar;
    const cls = animated(`k${i}`, `0%,${at(start - 0.01)}{opacity:0}${at(start)},${at(11)}{opacity:1}${at(11.4)},100%{opacity:0}`);
    term += `<g class="${cls}">${mono(cx + (prompt.length + i) * cell, row(1), char, { size, fill: TERM.brass })}</g>`;
  });
  // The cursor steps along with the typing and leaves when the key is in.
  const travel = n(LICENSE_KEY.length * cell);
  const cursor = animated(
    "c",
    `0%,${at(0.54)}{opacity:0;transform:translateX(0)}${at(0.55)}{opacity:.9;transform:translateX(0)}` +
      `${at(typeFrom)}{opacity:.9;transform:translateX(0);animation-timing-function:steps(${LICENSE_KEY.length},end)}` +
      `${at(typed)},${at(typed + 0.3)}{opacity:.9;transform:translateX(${travel}px)}${at(typed + 0.31)},100%{opacity:0;transform:translateX(${travel}px)}`
  );
  term += `<rect class="${cursor}" opacity="0" x="${n(cx + prompt.length * cell)}" y="${row(1) - 11.5}" width="${n(cell)}" height="15" fill="${TERM.text}"/>`;

  const checks = ["key is valid, not revoked or expired", "bound to this machine (seat 1 of 2)", "response signature verified (Ed25519)"];
  checks.forEach((text, i) => {
    term += `<g class="${shown(`v${i}`, typed + 0.55 + i * 0.6)}">${monoLine(cx, row(3 + i), [["✓ ", { fill: TERM.green, bold: true }], [text, {}]], { size })}</g>`;
  });
  term += `<g class="${shown("ok", typed + 0.55 + checks.length * 0.6 + 0.3)}">${monoLine(
    cx,
    row(7),
    [["Licensed.", { fill: TERM.green, bold: true }], [" Session signed for 24 hours.", {}]],
    { size }
  )}</g>`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="title desc">` +
    `<title id="title">AuthForge: licensing API for desktop software</title>` +
    `<desc id="desc">License keys, hardware locks and signed responses for the software you ship. An app asks for a license key, AuthForge checks it, binds it to the machine and returns a signed session.</desc>` +
    `<style>.an{transform-box:fill-box}${css.join("")}@media (prefers-reduced-motion:reduce){.an{animation:none!important}}</style>` +
    `<defs>` +
    `<clipPath id="card"><rect width="${width}" height="${height}" rx="16"/></clipPath>` +
    `<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="${t.dot}"/></pattern>` +
    `<radialGradient id="fade" cx="0.12" cy="0.1" r="0.9"><stop offset="0" stop-color="#fff"/><stop offset="0.75" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
    `<mask id="fading"><rect width="${width}" height="${height}" fill="url(#fade)"/></mask>` +
    `<radialGradient id="glow" cx="0.16" cy="0.3" r="0.55"><stop offset="0" stop-color="${t.shield}" stop-opacity="${t.glow}"/><stop offset="1" stop-color="${t.shield}" stop-opacity="0"/></radialGradient>` +
    `<filter id="lift" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000" flood-opacity="${t.shadow}"/></filter>` +
    `</defs>` +
    `<g clip-path="url(#card)">` +
    `<rect width="${width}" height="${height}" fill="${t.card}"/>` +
    `<rect width="${width}" height="${height}" fill="url(#dots)" mask="url(#fading)"/>` +
    `<rect width="${width}" height="${height}" fill="url(#glow)"/>` +
    `</g>` +
    `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="15.5" fill="none" stroke="${t.border}"/>` +
    left +
    `<g filter="url(#lift)">${term}</g>` +
    `</svg>\n`
  );
}

// ---- the link buttons ---------------------------------------------------------------

function button(label, kind) {
  const size = 13.5;
  const cell = size * 0.6;
  const height = 40;
  const pad = 20;
  const width = Math.ceil([...label].length * cell + pad * 2);
  const look =
    kind === "primary"
      ? { fill: "#2d8a5f", stroke: "#2d8a5f", text: "#0b0d11" }
      : { fill: "#16191f", stroke: "#343a46", text: "#e7eaef" };
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(label)}">` +
    `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="7.5" fill="${look.fill}" stroke="${look.stroke}"/>` +
    mono(pad, 24.5, label, { size, fill: look.text, bold: true }) +
    `</svg>\n`
  );
}

const files = {
  "hero-dark.svg": hero("dark"),
  "hero-light.svg": hero("light"),
  "button-start.svg": button("Start building →", "primary"),
  "button-docs.svg": button("Read the docs", "plain"),
  "button-demo.svg": button("Try the dashboard demo", "plain"),
  "button-discord.svg": button("Join the Discord", "plain")
};
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(path.join(out, name), svg);
  console.log(`${name}  ${(Buffer.byteLength(svg) / 1024).toFixed(1)} kB`);
}
