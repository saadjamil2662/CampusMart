import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export const milk = 0xfffaf3,
  dark = 0x111830,
  blue = 0x2444ef,
  steel = 0x8191b6,
  gold = 0xffb800,
  coral = 0xff4417,
  mint = 0xa2fbde;
function put(parent, obj, x, y, z) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
export function group(p, x = 0, y = 0, z = 0) {
  return put(p, new T.Group(), x, y, z);
}
export function paint(color, roughness = 0.38, metalness = 0.06) {
  return new T.MeshStandardMaterial({ color, roughness, metalness });
}
function solid(p, geo, c, x, y, z) {
  return put(p, new T.Mesh(geo, c.isMaterial ? c : paint(c)), x, y, z);
}
export function box(p, c, x, y, z, w, h, d, r = 0.06) {
  return solid(
    p,
    new RoundedBoxGeometry(w, h, d, r > 0.4 ? 8 : 3, r),
    c,
    x,
    y,
    z,
  );
}
export function ball(p, c, x, y, z, w, h = w, d = w) {
  const m = solid(p, new T.SphereGeometry(1, 36, 24), c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function tube(p, c, points, r) {
  const path = new T.CatmullRomCurve3(points.map((q) => new T.Vector3(...q)));
  return solid(p, new T.TubeGeometry(path, 28, r, 12, false), c, 0, 0, 0);
}
export function disk(p, c, x, y, z, r, h, end = r) {
  return solid(p, new T.CylinderGeometry(end, r, h, 48), c, x, y, z);
}
export function upright(p, c, x, y, z, r, length) {
  return solid(p, new T.CapsuleGeometry(r, length, 6, 18), c, x, y, z);
}
export function star(p, c, x, y, z, size, n = 4) {
  const path = new T.Shape();
  for (let j = 0; j < 2 * n; j++) {
    const a = Math.PI / 2 + (j * Math.PI) / n,
      r = size * (j % 2 ? 0.44 : 1);
    path[j ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  path.closePath();
  const m = solid(
    p,
    new T.ExtrudeGeometry(path, {
      depth: size * 0.24,
      bevelSize: size * 0.11,
      bevelThickness: size * 0.16,
      bevelSegments: 4,
    }),
    c,
    x,
    y,
    z,
  );
  return m;
}

export function studio(canvas, w, h, span) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.83;
  renderer.setSize(w, h, false);
  const scene = new T.Scene();
  const env = new RoomEnvironment(),
    pm = new T.PMREMGenerator(renderer);
  const map = pm.fromScene(env, 0.045);
  scene.environment = map.texture;
  scene.environmentIntensity = 0.47;
  env.dispose();
  pm.dispose();
  const camera = new T.OrthographicCamera(
    -span / 2,
    span / 2,
    (span * h) / w / 2,
    (-span * h) / w / 2,
    0.1,
    50,
  );
  camera.position.set(0, 0, 12);
  put(scene, new T.HemisphereLight(0xfffaff, 0x8594ff, 0.61), 0, 4, 0);
  put(scene, new T.DirectionalLight(0xfff1db, 1.77), -4, 7, 4);
  put(scene, new T.DirectionalLight(0xd7ecff, 2.9), 5, 3, -4);
  function render() {
    renderer.render(scene, camera);
  }
  function dispose() {
    scene.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    map.dispose();
    renderer.dispose();
  }
  return { scene, render, dispose };
}

export function build(scene) {
  const orbit = group(scene),
    bot = group(orbit, 0, 0.02, 0);
  const shell = paint(milk, 0.26),
    rubber = paint(0x141c37, 0.48),
    silver = paint(steel, 0.26, 0.65),
    trim = paint(blue, 0.28, 0.2);
  const visor = paint(0x030a23, 0.2, 0.38),
    light = new T.MeshBasicMaterial({ color: 0x75faff, toneMapped: false });
  const head = group(bot, 0, 0.63, 0);
  // Rounded helmet with a recessed display and a segmented headset.
  box(head, shell, 0, 0.04, 0, 2.62, 1.95, 1.87, 0.82);
  box(head, silver, 0, 0.025, 0.51, 2.447, 1.59, 1.09, 0.54);
  box(head, rubber, 0, 0.025, 0.538, 2.401, 1.55, 1.095, 0.543);
  box(head, visor, 0, 0.025, 0.591, 2.27, 1.427, 1.054, 0.526);
  const eyes = [];
  for (const sign of [-1, 1]) {
    const eye = group(head, 0.438 * sign, 0.095, 1.129);
    eyes.push(eye);
    upright(eye, light, 0, 0, 0, 0.102, 0.281);
    for (let j = 0; j < 3; j++)
      upright(
        head,
        new T.MeshBasicMaterial({ color: 0xff836a }),
        sign * 0.628 + 0.068 * (j - 1),
        -0.186,
        1.115,
        0.021,
        0.059,
      ).rotation.z = -0.32;
    const ear = group(head, sign * 1.243, 0.018, -0.02);
    ear.rotation.z = (-sign * Math.PI) / 2;
    for (const [y, r, h, c] of [
      [0, 0.467, 0.15, rubber],
      [0.091, 0.445, 0.13, trim],
      [0.181, 0.403, 0.115, gold],
      [0.247, 0.325, 0.034, coral],
      [0.28, 0.31, 0.064, gold],
    ])
      disk(ear, c, 0, y, 0, r, h);
    for (let j = -1; j <= 1; j++)
      box(
        ear,
        rubber,
        j * 0.085,
        0.318,
        0,
        0.036,
        0.015,
        j === 0 ? 0.26 : 0.15,
        0.007,
      );
  }
  tube(
    head,
    light,
    [
      [-0.154, -0.127, 1.119],
      [0, -0.212, 1.124],
      [0.154, -0.127, 1.119],
    ],
    0.032,
  );
  for (const s of [-1, 1]) ball(head, light, s * 0.154, -0.127, 1.119, 0.032);
  const antenna = group(head, 0.19, 0.98, -0.19);
  antenna.rotation.z = -0.26;
  disk(antenna, trim, 0, 0.045, 0, 0.149, 0.125);
  upright(antenna, silver, 0, 0.22, 0, 0.048, 0.29);
  ball(antenna, gold, 0, 0.45, 0, 0.154);
  for (const s of [-1, 0, 1])
    box(
      head,
      steel,
      0.138 * s,
      0.852,
      0.554,
      0.062,
      0.035,
      0.12,
      0.014,
    ).rotation.x = 0.72;
  // Backpack, breastplate, mission badge and boots
  box(bot, coral, 0, -0.68, -0.525, 1.63, 1.21, 0.77, 0.29);
  box(bot, gold, 0, -0.65, -0.692, 1.57, 1.12, 0.68, 0.27);
  disk(bot, rubber, 0, -0.35, 0, 0.48, 0.41);
  box(bot, rubber, 0, -1.19, 0, 1.07, 0.41, 0.827, 0.19);
  box(bot, shell, 0, -0.801, 0, 1.376, 1.114, 1.154, 0.45);
  box(bot, trim, 0, -0.838, 0.535, 0.752, 0.594, 0.19, 0.095);
  star(bot, gold, 0, -0.828, 0.641, 0.202, 4);
  for (const s of [-1, 1]) {
    const leg = group(bot, 0.342 * s, -1.262, 0);
    leg.rotation.x = s === -1 ? -0.79 : 0.23;
    leg.rotation.z = s * 0.36;
    upright(leg, rubber, 0, -0.123, 0, 0.212, 0.35);
    box(leg, shell, 0, -0.438, 0.102, 0.661, 0.535, 0.834, 0.237);
    box(leg, trim, 0, -0.616, 0.107, 0.69, 0.22, 0.874, 0.102);
    box(leg, gold, 0, -0.71, 0.11, 0.564, 0.095, 0.716, 0.047);
    for (const z of [-0.08, 0.08, 0.24])
      box(leg, coral, 0, -0.762, z, 0.375, 0.018, 0.038, 0.009);
    box(leg, gold, 0, -0.388, 0.474, 0.24, 0.08, 0.076, 0.03);
  }
  const arm = group(bot, -0.61, -0.568, 0);
  arm.rotation.z = -0.925;
  upright(arm, rubber, 0, -0.267, 0, 0.188, 0.522);
  upright(arm, shell, 0, -0.461, 0.035, 0.23, 0.39);
  disk(arm, trim, 0, -0.752, 0.04, 0.218, 0.13);
  ball(arm, shell, 0, -0.993, 0.085, 0.287, 0.269, 0.266);
  for (let j = -1; j <= 1; j++)
    ball(arm, shell, j * 0.139, -1.055, 0.233, 0.098, 0.16, 0.121);
  ball(arm, shell, 0.224, -0.902, 0.19, 0.127, 0.166, 0.128);
  tube(
    bot,
    rubber,
    [
      [0.541, -0.621, 0],
      [1.06, -0.849, 0.118],
      [1.475, -0.44, 0.25],
    ],
    0.182,
  );
  upright(bot, shell, 0.927, -0.725, 0.08, 0.239, 0.231).rotation.z = 1.21;
  const wave = group(bot, 1.173, -0.754, 0.229);
  upright(wave, shell, 0.206, 0.216, 0, 0.212, 0.327).rotation.z = -0.636;
  disk(wave, trim, 0.35, 0.433, 0, 0.228, 0.149).rotation.z = -0.514;
  const hand = group(wave, 0.469, 0.772, 0.039);
  hand.rotation.z = -0.135;
  ball(hand, shell, 0, 0, 0, 0.319, 0.324, 0.2);
  for (const s of [-1, 1])
    upright(
      hand,
      shell,
      0.174 * s,
      0.371,
      0,
      0.119,
      s === 1 ? 0.43 : 0.497,
    ).rotation.z = -s * 0.297;
  for (const j of [0, 1])
    upright(
      hand,
      shell,
      0.093 + j * 0.151,
      0.007,
      0.145,
      0.102,
      0.139,
    ).rotation.z = 0.294;
  upright(hand, shell, -0.151, 0.013, 0.171, 0.119, 0.23).rotation.z = -0.952;
  // Floating supplies
  const book = group(scene, -2.61, 0.73, -0.3);
  box(book, 0xffe9cc, 0, 0, 0, 0.815, 1.05, 0.235, 0.037);
  for (const s of [-1, 1])
    box(book, coral, 0, 0, s * 0.141, 0.888, 1.127, 0.056, 0.025);
  box(book, 0xe03514, -0.427, 0, 0, 0.122, 1.124, 0.329, 0.055);
  box(book, 0xffede0, 0.031, 0.225, 0.175, 0.529, 0.22, 0.012, 0.003);
  for (const j of [0, 1])
    box(
      book,
      0x293272,
      -0.024,
      0.255 - 0.073 * j,
      0.186,
      0.35 - 0.093 * j,
      0.022,
      0.008,
      0.002,
    );
  box(book, gold, 0.255, -0.59, -0.021, 0.105, 0.19, 0.024, 0.01);
  const pen = group(scene, 2.727, -0.92, 0);
  disk(pen, gold, 0, 0, 0, 0.106, 1.39);
  for (let j = 0; j < 7; j++) {
    const a = (j * Math.PI) / 3.5;
    disk(
      pen,
      0xff8d0a,
      Math.cos(a) * 0.105,
      0,
      Math.sin(a) * 0.105,
      0.006,
      1.377,
    );
  }
  disk(pen, 0xffdbb2, 0, -0.85, 0, 0.019, 0.319, 0.106);
  disk(pen, dark, 0, -1.021, 0, 0, 0.144, 0.039);
  disk(pen, silver, 0, 0.714, 0, 0.114, 0.154);
  upright(pen, 0xff6085, 0, 0.846, 0, 0.101, 0.072);
  const sparks = [
    star(scene, gold, -2.064, -1.09, 0, 0.267),
    star(scene, 0xffdb37, 2.504, 1.264, 0, 0.299),
    star(scene, milk, -1.892, 1.753, 0, 0.125),
  ];
  function pose(t = 0, yaw = 0, pitch = 0) {
    orbit.rotation.y = yaw;
    orbit.rotation.x = pitch;
    bot.position.y = 0.086 * Math.sin(1.66 * t);
    bot.rotation.set(-0.085, -0.35, 0.158 + 0.029 * Math.sin(t * 1.54));
    head.rotation.set(
      0.009,
      0.095 + 0.097 * Math.sin(0.94 * t),
      -0.027 + 0.038 * Math.sin(t * 1.27),
    );
    wave.rotation.z = -0.34 + 0.085 * Math.sin(t * 2.224);
    eyes.forEach(
      (e) =>
        (e.scale.y =
          1 - 0.92 * Math.pow(Math.max(0, Math.cos(t * 1.6 + 2)), 220)),
    );
    book.rotation.set(
      0.32,
      -0.55 + 0.19 * Math.sin(t),
      0.35 + 0.092 * Math.sin(t * 1.212),
    );
    book.position.y = 0.695 + 0.139 * Math.sin(t * 1.32 + 0.48);
    pen.rotation.set(-0.2, 0.576, -0.72 + 0.165 * Math.sin(t * 1.08));
    pen.position.y = -0.899 + 0.113 * Math.sin(t * 1.703);
    sparks.forEach((s, i) =>
      s.rotation.set(0.152, 0.53 * Math.sin(t + i), t * 0.36 + i * 0.413),
    );
  }
  pose();
  return pose;
}
