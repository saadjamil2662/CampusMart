import sharp from "sharp";
const ink = "#152e2b",
  cream = "#fff5d9",
  orange = "#ff7345",
  lime = "#dbf88a";
function box(x, y, w, h, c, r = 10) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
}
const book = (c) =>
  box(-90, -112, 180, 234, ink) +
  box(-90, -116, 180, 226, cream) +
  box(-90, -126, 180, 220, c) +
  '<path d="M-68 -124V92M-44 -84H62M-44 -65H20"/><circle cx="12" cy="20" r="45" fill="#fff6de"/><path d="M-20 39L13 -16L45 39Z" fill="#18322d"/>';
const drawings = [
  book(orange),
  '<path d="M-110 32V-4a110 110 0 0 1 220 0V32" stroke-width="26" fill="none"/>' +
    [-1, 1]
      .map(
        (d) =>
          box(d * 104 - 32, 0, 64, 110, ink, 26) +
          box(d * 81 - 21, 0, 42, 116, "#6e86e4", 18),
      )
      .join(""),
  box(-143, -80, 286, 160, cream) +
    Array.from(
      { length: 10 },
      (_, i) =>
        `<circle cx="${-106 + (i % 5) * 53}" cy="${-31 + Math.floor(i / 5) * 62}" r="22" fill="${[orange, lime, "#5777dc", "#f7bf31", ink, "#f59cb7", "#498772", "#8f62b1", "#47a8b9", "#d94a32"][i]}"/>`,
    ).join(""),
  box(-34, -136, 68, 58, ink) +
    box(-100, -110, 200, 235, "#ee9c38", 60) +
    box(-80, 0, 160, 105, orange, 24) +
    box(-27, -66, 54, 38, cream) +
    '<path d="M-78 26H78"/>',
  book("#84a1fb"),
  box(-161, -75, 322, 150, ink) +
    Array.from({ length: 32 }, (_, i) =>
      box(
        -151 + (i % 8) * 38,
        -66 + Math.floor(i / 8) * 33,
        36,
        32,
        i === 23 ? orange : cream,
        5,
      ),
    ).join(""),
  book(lime),
  box(-33, -135, 66, 60, ink) +
    box(-61, -97, 122, 228, "#519d82", 32) +
    box(-60, -26, 120, 76, cream),
];
function draw(i, x, y, a, s = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" stroke="${ink}" stroke-width="5" stroke-linejoin="round">${drawings[i]}</g>`;
}
async function save(name, bg, content) {
  await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 405" width="1080" height="810"><rect width="540" height="405" fill="${bg}"/>${content}</svg>`,
    ),
  )
    .png()
    .toFile("public/" + name + ".png");
}
for (let i = 0; i < 8; i++)
  await save(
    "item" + i,
    [
      "#ffdfbf",
      "#d9e2ff",
      "#f7e7ba",
      "#d3ead9",
      "#dcd6ff",
      "#ffd9bc",
      "#e5ecd1",
      "#d8edf1",
    ][i],
    '<ellipse cx="275" cy="333" rx="130" ry="15" fill="#122923" opacity=".12"/>' +
      draw(i, 270, 198, i % 2 ? 12 : -12),
  );
await save(
  "hero",
  "none",
  '<circle fill="#ffce62" cx="264" cy="202" r="178"/>' +
    draw(6, 320, 185, 18, 1.12) +
    draw(0, 184, 208, -17, 1.1) +
    draw(1, 370, 241, 22, 0.96) +
    '<path fill="#e3ff9c" d="M85 22l10 32 32 10-32 10-10 32-10-32-32-10 32-10ZM460 25l10 32 32 10-32 10-10 32-10-32-32-10 32-10Z"/>',
);
