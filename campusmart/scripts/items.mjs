import * as T from "three";
import {
  milk,
  blue,
  gold,
  coral,
  group,
  box,
  tube,
  ball,
  paint,
  disk,
  upright,
  star,
} from "../src/art/robot.mjs";
function title(p, label, color, x, y, z, w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 220;
  const c = canvas.getContext("2d");
  c.fillStyle = color;
  c.font = "900 148px Arial";
  c.fillText(label, 0, 155, 892);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const text = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false }),
  );
  p.add(text);
  text.position.set(x, y, z);
}
export function product(scene, i) {
  const g = group(scene),
    black = 0x161b2b,
    metal = paint(0xc7d3ee, 0.26, 0.78),
    white = 0xfffaf0;
  if ([0, 4, 6].includes(i)) {
    const color = [coral, 0, 0, 0, blue, 0, 0x6630bf][i];
    g.rotation.set(0.39, -0.55, 0.245);
    box(g, white, 0, 0, 0, 1.93, 2.49, 0.458, 0.038);
    for (const s of [-1, 1])
      box(g, color, 0, 0, s * 0.253, 2.03, 2.57, 0.061, 0.03);
    box(g, color, -0.976, 0, 0, 0.13, 2.56, 0.566, 0.062);
    for (let n = 0; n < 15; n++)
      box(
        g,
        0xd5c3aa,
        0,
        -1.247,
        0.028 * n - 0.208,
        1.906,
        0.004,
        0.004,
        0.001,
      );
    title(
      g,
      ["CALCULUS", "", "", "", "MECHANICS", "", "Sketchbook"][i],
      "white",
      0.05,
      0.8,
      0.291,
      1.63,
      0.438,
    );
    title(
      g,
      i === 6 ? "STUDIO SERIES" : "UNIVERSITY EDITION",
      "white",
      0.052,
      0.486,
      0.292,
      1.59,
      0.114,
    );
    for (let j = 0; j < 14; j++) {
      const ring = new T.Mesh(
        new T.TorusGeometry(0.65, 0.011, 6, 64),
        paint(j < 8 ? white : gold),
      );
      ring.scale.x = 0.42;
      ring.position.set(0.046, -0.341, 0.297);
      ring.rotation.z = j * 0.202;
      g.add(ring);
    }
    if (i === 6)
      for (let j = 0; j < 13; j++) {
        const m = new T.Mesh(new T.TorusGeometry(0.143, 0.026, 8, 24), metal);
        m.rotation.x = 1.57;
        m.position.set(-0.991, 1.14 - j * 0.187, 0.271);
        g.add(m);
      }
  } else if (i === 1) {
    g.rotation.set(0.145, -0.544, -0.315);
    const path = [
      [-1.29, -0.34, 0],
      [-1.31, 0.53, 0],
      [-0.893, 1.23, 0],
      [0, 1.503, 0],
      [0.893, 1.23, 0],
      [1.31, 0.53, 0],
      [1.29, -0.34, 0],
    ];
    tube(g, black, path, 0.156);
    tube(
      g,
      paint(0x383e52, 0.49),
      path.slice(1, 6).map(([x, y, z]) => [x * 0.956, y - 0.104, z]),
      0.143,
    );
    for (const s of [-1, 1]) {
      const side = group(g, s * 1.16, -0.62, 0);
      side.rotation.z = s * 1.33;
      box(side, metal, 0.54 * s, 0.16, 0, 0.756, 0.115, 0.24, 0.056);
      for (const [y, w, c, h] of [
        [0.05, 0.721, black, 0.44],
        [-0.22, 0.728, 0x252738, 0.413],
        [-0.065, 0.717, metal, 0.056],
        [0.251, 0.671, 0x383e52, 0.18],
        [0.34, 0.514, black, 0.045],
      ]) {
        const m = ball(side, c, 0, y, 0, w, h * 0.68, w * 0.902);
        m.scale.x *= 1.12;
      }
      for (let j = 0; j < 3; j++)
        box(
          side,
          milk,
          -0.075 + j * 0.102,
          0.383,
          0,
          0.061,
          0.024,
          0.26 - j * 0.046,
          0.01,
        ).rotation.y = -0.32;
    }
    g.scale.setScalar(0.92);
  } else if (i === 2) {
    g.rotation.set(-0.55, 0.229, 0.337);
    box(g, 0x29428c, 0, 0, 0, 3.52, 2.407, 0.37, 0.175);
    box(g, white, 0, 0, 0.139, 3.42, 2.312, 0.272, 0.133);
    const colors = [
      0xeb1e39,
      coral,
      gold,
      0xffdb06,
      0x80cb32,
      0x02854f,
      0x22bae8,
      blue,
      0x8632bb,
      0xf85696,
      0x894128,
      black,
    ];
    colors.forEach((c, j) => {
      const x = -1.348 + (j % 6) * 0.54,
        y = 0.746 - Math.floor(j / 6) * 0.687;
      for (const [r, z, k] of [
        [0.255, 0.297, 0xbebcc7],
        [0.237, 0.338, 0xfbfbff],
        [0.203, 0.366, c],
      ])
        disk(g, k, x, y, z, r, 0.061).rotation.x = Math.PI / 2;
    });
    for (let j = 0; j < 2; j++) {
      const brush = group(g, 0, -0.565 - j * 0.33, 0.368);
      brush.rotation.z = Math.PI / 2;
      disk(brush, j ? coral : blue, 0, 0.334, 0, 0.072, 2.248, 0.045);
      disk(brush, metal, 0, -0.893, 0, 0.077, 0.542);
      ball(brush, 0x9a421b, 0, -1.352, 0, 0.081, 0.242, 0.087);
    }
  } else if (i === 3) {
    g.rotation.set(0.06, -0.492, -0.166);
    const skin = paint(0xfe6a20, 0.79),
      tape = paint(0x8e3422, 0.72);
    tube(
      g,
      black,
      [
        [-0.311, 1.01, 0],
        [-0.255, 1.403, 0],
        [0.241, 1.403, 0],
        [0.302, 1, 0],
      ],
      0.086,
    );
    for (const s of [-1, 1])
      tube(
        g,
        black,
        [
          [s * 0.393, 0.92, -0.336],
          [s * 0.862, 0.57, -0.837],
          [s * 0.927, -0.895, -0.819],
          [s * 0.796, -1.153, -0.271],
        ],
        0.125,
      );
    box(g, skin, 0, 0, 0, 2.133, 2.56, 1.12, 0.555);
    box(g, black, 0, -0.069, 0.16, 2.129, 2.392, 0.981, 0.49);
    box(g, skin, 0, -0.091, 0.241, 2.117, 2.391, 0.99, 0.49);
    box(g, tape, 0, -0.629, 0.675, 1.782, 1.02, 0.346, 0.165);
    box(g, skin, 0, -0.647, 0.736, 1.776, 0.907, 0.389, 0.184);
    box(g, black, 0, -0.441, 0.93, 1.532, 0.039, 0.022, 0.011);
    upright(g, metal, 0.56, -0.555, 0.966, 0.04, 0.164).rotation.z = -0.36;
    box(g, white, 0, 0.463, 0.744, 0.653, 0.368, 0.035, 0.016);
    title(g, "CM / 01", "#151b32", 0.044, 0.461, 0.772, 0.559, 0.214);
    for (const s of [-1, 1])
      box(g, black, 1.027 * s, -0.62, 0, 0.264, 0.83, 0.623, 0.132);
  } else if (i === 5) {
    g.rotation.set(-0.595, 0.182, 0.247);
    box(g, 0x292f48, 0, 0, 0, 3.9, 1.899, 0.363, 0.146);
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 12; k++) {
        if (j === 4 && k >= 3 && k <= 7 && k !== 5) continue;
        const x = k * 0.311 - 1.713,
          y = 0.716 - j * 0.347;
        box(
          g,
          j === 0 && k === 0
            ? coral
            : j === 4 && k === 5
              ? gold
              : k > 9
                ? blue
                : white,
          x,
          y,
          0.267,
          j === 4 && k === 5 ? 1.522 : 0.297,
          0.324,
          0.214,
          0.048,
        );
        if (j < 4)
          box(g, black, x - 0.026, y + 0.037, 0.377, 0.06, 0.023, 0.012, 0.006);
      }
  } else {
    g.rotation.set(0.173, -0.26, -0.237);
    disk(g, 0x029f8d, 0, -0.21, 0, 0.614, 2.213);
    ball(g, 0x029f8d, 0, 0.88, 0, 0.614, 0.24, 0.614);
    disk(g, metal, 0, 1.075, 0, 0.442, 0.103);
    disk(g, black, 0, 1.274, 0, 0.514, 0.329);
    for (let j = 0; j < 34; j++) {
      const a = (j * Math.PI) / 17;
      disk(
        g,
        0x383945,
        Math.cos(a) * 0.513,
        1.276,
        Math.sin(a) * 0.513,
        0.014,
        0.224,
      );
    }
    disk(g, black, 0, -1.361, 0, 0.616, 0.121);
    star(g, gold, 0, 0.09, 0.615, 0.253);
    title(g, "CAMPUS", "#ffffff", 0.013, -0.404, 0.625, 0.778, 0.244);
  }
}
