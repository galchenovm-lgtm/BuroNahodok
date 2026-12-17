// A second, enclosed set uses the warehouse's coordinate frame. This keeps one actor,
// one waypoint index, one radio timer and one contact test on both sides of the door.
let outside = false;
const porch17 = group(0, 0, 0),
  platform17 = group(0, 0, 0),
  yard17 = group(0, 0, 0, platform17);
const doorX17 = 1.48;
function door17(parent, x, z, text) {
  box(x, 1.224, z, 1.025, 2.448, 0.076, cloth17('enamel', '#1d5347'), parent);
  for (const a of [-1, 1]) box(x + a * 0.546, 1.238, z - 0.026, 0.072, 2.48, 0.105, oxide17, parent);
  box(x, 2.458, z - 0.026, 1.16, 0.092, 0.111, oxide17, parent);
  box(x, 1.66, z - 0.052, 0.668, 0.799, 0.043, iron, parent);
  box(x, 1.66, z - 0.085, 0.592, 0.712, 0.022, cloth17('dew'), parent);
  box(x + 0.35, 1, z - 0.09, 0.076, 0.283, 0.063, brass, parent);
  box(x + 0.29, 1, z - 0.135, 0.161, 0.04, 0.054, brass, parent);
  plane(x, 2.768, z - 0.096, 1.42, 0.316, placard(text, '#14372d', '#c8fce2', true), PI, parent);
  plane(
    x,
    1.66,
    z - 0.105,
    0.747,
    0.202,
    placard('E • ПРОХОД', '#183638', '#fbd390', true),
    PI,
    parent,
  );
}
door17(porch17, doorX17, 4.832, 'ПЕРРОН 03');
door17(yard17, 6.31, 4.86, 'В БЮРО');
const yardBox = (...args) => box(...args, yard17),
  lights17 = [];
const road17 = cloth17('road', '#ffffff', 6);
yardBox(9, -0.071, -4, 40, 0.14, 23, road17);
yardBox(9, 1.75, 5.11, 18, 3.5, 0.25, wallMat);
yardBox(9, 1.7, -6.084, 13, 3.4, 0.154, wallMat);
yardBox(2.9, 1.7, 0, 0.135, 3.4, 11, green);
for (let j = 0; j < 5; j++) {
  const x = 4 + j * 2.45;
  yardBox(x, 0.625, -5.96, 2.45, 1.25, 0.125, green);
  yardBox(x, 3.29, -3.11, 0.175, 0.37, 5.73, oxide17);
  yardBox(x, 1.5, -5.825, 0.114, 3.12, 0.136, oxide17);
}
yardBox(9, 3.52, -3.2, 12.38, 0.18, 5.85, iron);
for (const x of [5.71, 9.1, 13.49]) {
  yardBox(x, 3.056, -2.99, 1.88, 0.088, 0.268, iron);
  yardBox(x, 2.99, -2.99, 1.74, 0.056, 0.166, bulb);
  const l = set(
    new T.PointLight(x === 9.1 ? 0xffbd74 : 0x8bdaff, 11, 6.95, 2),
    x,
    2.81,
    -2.992,
    platform17,
  );
  lights17.push(l);
  for (let j = 0; j < 2; j++) {
    const m = new T.MeshBasicMaterial({
      map: pool,
      color: x === 9.1 ? 0xf2b25b : 0x89ceea,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      opacity: j ? 0.31 : 0.23,
    });
    plane(x, 0.014, -2.99, j ? 1.18 : 4.6, j ? 4 : 6.1, m, 0, yard17).rotation.x = -PI / 2;
  }
}
for (let i = 0; i < 3; i++)
  plane(3.018, 1.93, -2.92 + i * 2.42, 1.38, 1.94, posters[i], PI / 2, yard17);
for (const x of [8, 11, 14]) {
  yardBox(x, 1.94, 4.953, 2.68, 1.77, 0.114, iron);
  yardBox(x, 1.94, 4.881, 2.56, 1.62, 0.04, cloth17('dew', '#526f7a'));
  for (let i = -1; i <= 1; i++) yardBox(x + i * 0.647, 1.94, 4.799, 0.046, 1.68, 0.084, iron);
}
const barriers17 = [];
function seat17(x, z, turn) {
  function plank(u, y, v, w, h, d, m) {
    yardBox(x + (turn ? v : u), y, z + (turn ? u : v), turn ? d : w, h, turn ? w : d, m);
  }
  for (let i = 0; i < 5; i++) plank(0, 0.489, (i - 2) * 0.136, 2.7, 0.07, 0.117, timber17);
  for (let i = 0; i < 4; i++)
    plank(0, 0.706 + i * 0.136, turn ? 0.312 : -0.312, 2.7, 0.114, 0.07, timber17);
  for (let a of [-1, 1]) {
    plank(a * 1.13, 0.302, 0, 0.113, 0.53, 0.61, oxide17);
    plank(a * 1.13, 0.721, turn ? 0.349 : -0.349, 0.089, 0.965, 0.078, iron);
  }
  barriers17.push([x, z, turn ? 0.49 : 1.43, turn ? 1.43 : 0.49]);
  shadow(x, z, turn ? 1.46 : 3.51, turn ? 3.51 : 1.46, 0.009, yard17);
}
seat17(9.1, -5.27, false);
seat17(13.66, 2.18, true);
seat17(3.68, 2.43, true);
yardBox(4.11, 1.077, -5.49, 1.023, 2.154, 0.673, cloth17('enamel', '#b4532e'));
barriers17.push([4.11, -5.49, 0.606, 0.459], [13.54, -5.27, 0.65, 0.392]);
plane(4.11, 1.929, -5.138, 0.888, 0.206, placard('БИЛЕТЫ', '#241e19', '#ffd9a5', true), 0, yard17);
yardBox(4.11, 1.56, -5.1, 0.67, 0.38, 0.12, iron);
plane(4.11, 1.56, -5.031, 0.559, 0.206, placard('17   —   НЕТ', '#302416', '#e8b375', true), 0, yard17);
yardBox(4.11, 1.154, -5.087, 0.64, 0.144, 0.135, black);
for (let i = 0; i < 6; i++) yardBox(3.84 + i * 0.108, 1.326, -5.08, 0.079, 0.065, 0.062, brass);
for (let j = 0; j < 9; j++) yardBox(4.106, 0.33 + j * 0.045, -5.125, 0.621, 0.019, 0.034, iron);
plane(9.1, 2.465, -5.919, 0.806, 0.806, new T.MeshBasicMaterial({ map: dial }), 0, yard17);
ring17(yard17, 9.1, 2.465, -5.881, 0.383, 0.032, brass, 32);
const h17 = group(9.1, 2.465, -5.87, platform17),
  m17 = group(9.1, 2.465, -5.864, platform17);
box(0, 0.088, 0, 0.033, 0.212, 0.015, black, h17);
box(0, 0.119, 0, 0.016, 0.287, 0.011, ink, m17);
plane(6.16, 1.98, -5.89, 2.713, 1.88, new T.MeshBasicMaterial({ map: board }), 0, yard17);
plane(
  6.16,
  2.992,
  -5.884,
  2.71,
  0.296,
  placard('ОТПРАВЛЕНИЕ    /    03', '#141c23', '#deca9d', true),
  0,
  yard17,
);
plane(
  6.16,
  1.69,
  -5.873,
  2.66,
  0.337,
  placard('17   СЕВЕР   ОТМЕНЁН', '#3b201a', '#ff8b4f', true),
  0,
  yard17,
);
plane(11.456, 2.01, -5.866, 1.351, 1.904, posters[2], 0, yard17);
yardBox(13.54, 0.464, -5.27, 1.181, 0.928, 0.662, wood);
yardBox(13.541, 2.329, -5.615, 0.27, 0.33, 0.666, iron);
cyl(13.54, 2.33, -5.19, 0.346, 0.11, 0.44, oxide17, yard17, 12).rotation.x = PI / 2;
cyl(13.54, 2.33, -4.98, 0.322, 0.304, 0.02, black, yard17, 12).rotation.x = PI / 2;
ring17(yard17, 13.54, 2.33, -4.956, 0.34, 0.026, brass);
plane(
  13.54,
  1.58,
  -5.826,
  1.245,
  0.298,
  placard('СВЯЗЬ  •  17', '#212a2c', '#f3c589', true),
  0,
  yard17,
);
for (const x of [14.858, 19.5, 24]) {
  yardBox(x, 0.002, 0, 0.166, 0.022, 12, '#c4914a');
  yardBox(x + 0.52, 1.696, -5.49, 0.159, 3.39, 0.161, iron);
  for (const z of [-4, 0.1, 4]) {
    yardBox(x + 0.234, 1.95, z, 0.104, 3.9, 0.104, iron);
    yardBox(x + 0.234, 3.82, z, 0.47, 0.148, 0.6, gold);
  }
}
for (let j = 0; j < 24; j++) yardBox(14.38, 0.014, -5.69 + j * 0.46, 0.361, 0.019, 0.182, '#cfab69');
for (let x of [16, 21, 26])
  for (let i = 0; i < 4; i++) yardBox(x, 0.01, -5.42 + i * 3, 0.049, 0.009, 1.376, '#cccebb');
for (let i = 0; i < 11; i++) {
  const z = -13 + i * 2.4;
  yardBox(27, 2, z, 2.5, 5 + (i % 3), 2.48, ink);
  yardBox(25.68, 3, z, 0.052, 0.491, 0.75, i % 3 ? cold : gold);
}
for (let j = 0; j < 14; j++) {
  const x = 4.13 + ((j * 7.37) % 11),
    z = 0.3 + ((j * 1.474) % 4.22);
  const wet = new T.MeshBasicMaterial({
    map: pool,
    transparent: true,
    opacity: 0.33,
    depthWrite: false,
    color: j % 4 ? 0x87ccde : 0xfeb678,
    blending: T.AdditiveBlending,
  });
  plane(x, 0.017, z, 1.32 + (j % 2), 0.24 + (j % 3) * 0.33, wet, 0, yard17).rotation.x = -PI / 2;
}
batch(yard17);
snapSurfaces17(yard17);
const drops17 = [];
for (let j = 0; j < 1900; j++) {
  const x = 3 + Math.random() * 21,
    z = Math.random() * 5.9 - 0.22,
    y = Math.random() * 7;
  drops17.push(x, y, z, x + 0.028, y + 0.196, z);
}
const shower17 = new T.LineSegments(
  new T.BufferGeometry(),
  new T.LineBasicMaterial({ color: 0x9fc7e4, transparent: true, opacity: 0.36 }),
);
shower17.geometry.setAttribute('position', new T.Float32BufferAttribute(drops17, 3));
platform17.add(shower17);
const shadow17 = group(0, 0, 0);
const dim17 = lit('#16242b');
cyl(0, 1.031, 0, 0.216, 0.281, 0.986, dim17, shadow17, 6);
cyl(0, 1.644, 0, 0.126, 0.104, 0.26, dim17, shadow17, 6);
for (const a of [-1, 1]) box(0.11 * a, 0.329, 0, 0.104, 0.66, 0.172, dim17, shadow17);
shadow17.visible = false;
// Each collectible is a physical prop and has a second, rotatable copy on its evidence card.
function findModel17(id) {
  const g = group(0, 0, 0, platform17);
  if (id === 'ticket') {
    bevel17(g, 0, 0, 0, 0.491, 0.252, 0.014, 0.013, paper17);
    plane(0, 0, 0.014, 0.47, 0.214, placard('17   /   —.—.97', '#d9c490', '#722113'), 0, g);
    for (let j = 0; j < 7; j++) box(0.133, -0.1 + j * 0.032, 0.02, 0.007, 0.013, 0.002, trim, g);
  } else if (id === 'key') {
    ring17(g, 0, 0.132, 0, 0.085, 0.021, brass, 9);
    ring17(g, 0, 0.24, 0, 0.047, 0.008, oxide17);
    bevel17(g, 0, -0.089, 0, 0.047, 0.301, 0.041, 0.008, brass);
    for (let i = 0; i < 3; i++)
      bevel17(g, 0.036, -0.208 + 0.043 * i, 0, 0.072 + (i % 2) * 0.042, 0.029, 0.045, 0.005, brass);
    bevel17(g, -0.134, -0.005, 0, 0.151, 0.185, 0.019, 0.017, paper17);
    plane(-0.134, -0.005, 0.014, 0.142, 0.173, label17('17'), 0, g);
    box(-0.078, 0.1, 0, 0.011, 0.155, 0.013, trim, g).rotation.z = -0.81;
  } else if (id === 'tape') {
    bevel17(g, 0, 0, 0, 0.568, 0.364, 0.086, 0.024, ink);
    bevel17(g, 0, 0.037, 0.044, 0.507, 0.246, 0.011, 0.022, paper17);
    plane(0, 0.115, 0.056, 0.427, 0.065, placard('17.XI.97 • Б', '#aa4a2d', '#f4e7cf'), 0, g);
    for (const a of [-1, 1]) {
      cyl(0.124 * a, 0, 0.058, 0.061, 0.061, 0.019, black, g, 10).rotation.x = PI / 2;
      ring17(g, 0.124 * a, 0, 0.071, 0.044, 0.01, '#d6c195', 8);
    }
    box(0, 0, 0.057, 0.107, 0.05, 0.018, trim, g);
    for (let j = 0; j < 4; j++) box(-0.174 + j * 0.116, -0.139, 0.05, 0.039, 0.021, 0.015, oxide17, g);
  } else {
    const i = db.visitors.findIndex((v) => v.item === (id === 'toy' ? 'train' : 'book'));
    for (const part of packages[i].children) g.add(part.clone());
  }
  batch(g);
  return g;
}
const loot17 = dossier.sites.map((s) => {
  const g = findModel17(s.id),
    copy = g.clone();
  studio.add(copy);
  copy.visible = false;
  g.position.set(s.x, s.y, s.z);
  g.scale.setScalar(0.75);
  if (s.id === 'diary') {
    g.rotation.x = -PI / 2;
    g.rotation.y = 0.173;
    g.position.y = 0.602;
  }
  if (s.id === 'key') g.rotation.y = PI;
  if (s.id === 'toy') {
    g.rotation.y = -PI * 0.37;
    g.position.y = 0.693;
  }
  if (s.id === 'ticket') {
    g.position.z = -4.966;
    g.rotation.x = -0.65;
  }
  const gl = set(
    new T.Sprite(
      new T.SpriteMaterial({
        map: pool,
        color: 0xffd698,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    ),
    s.x,
    s.y + 0.16,
    g.position.z + (s.id === 'key' ? -0.138 : 0.149),
    platform17,
  );
  gl.scale.setScalar(0.58);
  return { g, copy, gl };
});
// Preserve inside visibility dynamically (including deposited objects) without cloning actors.
const hide17 = new Map();
const keep17 = new Set([platform17, ambient, torch, torch.target, camera, shade, shadow17]);
const fog17 = scene.fog,
  sky17 = scene.background;
platform17.visible = false;
function change17(go) {
  if (go === outside) return;
  outside = go;
  platform17.visible = go;
  shadow17.visible = false;
  if (go) {
    for (const o of scene.children)
      if (!keep17.has(o) && o.visible) {
        hide17.set(o, o.visible);
        o.visible = false;
      }
    scene.background = new T.Color(0x091923);
    scene.fog = new T.FogExp2(0x172937, 0.099);
    p.set(6.31, 1.61, 3.757);
    yaw = 0;
    pitch = -0.041;
    caption('Перрон 03 · E — подобрать улику · B — сопоставить · дверь за спиной', 4.3);
    announcementAt17 = playTime + 4.6;
  } else {
    for (const [o, val] of hide17) o.visible = val;
    hide17.clear();
    scene.fog = fog17;
    scene.background = sky17;
    p.set(doorX17, 1.61, 3.588);
    yaw = 0;
    pitch = -0.042;
    caption('Бюро находок · B — материалы рейса №17');
  }
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
}
function floor17(x, z) {
  return (
    x >= 3.32 &&
    x < 14.672 &&
    z >= -5.558 &&
    z <= 4.484 &&
    !barriers17.some(([a, b, w, d]) => Math.abs(x - a) < w + 0.24 && Math.abs(z - b) < d + 0.24)
  );
}
let night17 = 0,
  chosen17 = null,
  current17 = null,
  found17 = new Set(),
  facts17 = new Set();
let announcementAt17 = Infinity,
  nextFalse17 = 0,
  lastWhisper17 = -18,
  phantom17 = -50,
  glitch17 = -1,
  voice17 = null;
const shelf17 = 'bureau:route17:notes';
function persist17() {
  writeLocal(shelf17, { night: night17, found: [...found17], facts: [...facts17] });
}
function start17(load) {
  if (outside) change17(false);
  const old = readLocal(shelf17) || {};
  night17 = (old.night || 0) + (load ? 0 : 1) || 1;
  found17 = new Set(load ? old.found : []);
  facts17 = new Set(load ? old.facts : []);
  chosen17 = current17 = null;
  nextFalse17 = 31 + Math.random() * 24;
  lastWhisper17 = -18;
  glitch17 = -1;
  phantom17 = -50;
  for (const o of loot17) o.copy.visible = false;
  if (voice17) voice17.stop();
  persist17();
}
function reply17(v) {
  const lines = dossier.nightLines[v.item];
  return lines?.[(night17 - 1) % lines.length] || v.reply;
}
function ending17(success) {
  const definition = dossier.flags;
  const missed = history.some(
    (h) =>
      !h.ok &&
      (definition.missed.actions.includes(h.rule.action) ||
        definition.missed.conditions.some((k) => k in h.rule.if)),
  );
  const flags = {
    success,
    perfect: history.every((h) => h.ok),
    missed,
    truth: definition.truth.every((k) => facts17.has(k)),
  };
  return dossier.endings.find((e) => Object.entries(e.when).every(([k, value]) => flags[k] === value));
}
function site17(k) {
  return dossier.sites.find((s) => s.id === k);
}
function caseFile17(msg = '') {
  const rows = dossier.sites
    .map(
      (s) =>
        `<button data-pick="${s.id}" ${found17.has(s.id) ? '' : 'disabled'} class="${chosen17 === s.id ? 'hot' : ''}">${found17.has(s.id) ? escapeText(s.name) : '◇ ' + escapeText(s.place)}</button>`,
    )
    .join('');
  const links = dossier.links
    .filter((l) => facts17.has(l.flag))
    .map((l) => `<p class="reply">${escapeText(l.text)}</p>`)
    .join('');
  modal(
    'case17',
    `17.XI.97　 /　 Ночь ${night17}　 /　 ${found17.size} из ${loot17.length}`,
    'Рейс №17',
    `<p>Ищите пять вещей на перроне. Вход — зелёная дверь напротив стойки, рядом со щитком. Нажмите две улики по очереди, чтобы сопоставить их.</p><div class="row">${rows}</div>${chosen17 ? `<p class="quote">${escapeText(site17(chosen17).text)}</p>` : ''}<p class="accent">${escapeText(msg)}</p><h3>Связи · ${facts17.size} / ${dossier.links.length}</h3>${links}`,
    [
      ...(chosen17 ? [['Рассмотреть', () => showClue17(chosen17)]] : []),
      ['Вернуться · B', closeMenu, true],
    ],
    'file',
  );
  for (const btn of paper.querySelectorAll('[data-pick]'))
    btn.onclick = () => {
      const k = btn.dataset.pick;
      if (!chosen17 || chosen17 === k) {
        chosen17 = chosen17 === k ? null : k;
        caseFile17();
        return;
      }
      const match = dossier.links.find((l) => l.pair.includes(k) && l.pair.includes(chosen17));
      chosen17 = null;
      if (!match) {
        caseFile17('Эти две вещи пока ничего не объясняют.');
        return;
      }
      facts17.add(match.flag);
      persist17();
      sound(430, 215, 0.44, 0.08);
      caseFile17('Установлена связь: ' + match.text);
    };
}
function showClue17(k) {
  const s = site17(k);
  current17 = k;
  spin = 0.24;
  if (!found17.has(k)) {
    found17.add(k);
    persist17();
    sound(860, 321, 0.26, 0.092, 0, true);
  }
  if (s.audio) announce17(s.audio);
  modal(
    'clue17',
    `Перрон 03　 /　 ${found17.size} из ${loot17.length}`,
    escapeText(s.name),
    `<div class="inspection"><div id="evidence17" class="model"><small>↔ Вращать мышью</small></div><div><p class="quote">${escapeText(s.text)}</p><small>Улика сохранена отдельно от вещей посетителей.</small></div></div>`,
    [
      [
        'Сопоставить · B',
        () => {
          chosen17 = k;
          caseFile17();
        },
        true,
      ],
      ['Продолжить поиск', closeMenu],
    ],
  );
  $('evidence17').prepend(preview.domElement);
}
function viewClue17(dt) {
  if (drag === null) spin += dt * 0.24;
  const entry = loot17[dossier.sites.findIndex((o) => o.id === current17)];
  for (const o of exhibits) o.visible = false;
  entry.copy.visible = true;
  entry.copy.rotation.y = spin;
  preview.render(studio, lens);
  entry.copy.visible = false;
}
function outsideNear17() {
  let best = null,
    score = -10;
  const sites = outside
    ? [{ id: 'return17', x: 6.31, z: 4.864 }, ...dossier.sites.filter((s) => !found17.has(s.id))]
    : [{ id: 'out17', x: doorX17, z: 4.822 }];
  for (const q of sites) {
    const dx = q.x - p.x,
      dz = q.z - p.z,
      d = Math.hypot(dx, dz),
      dot = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / Math.max(0.01, d);
    if (d < 1.94 && dot > 0.62 && dot - d * 0.22 > score) {
      score = dot - d * 0.22;
      best = q.id;
    }
  }
  return best;
}
function newAction17(k) {
  if (k === 'return17' || k === 'out17') {
    change17(!outside);
    return true;
  }
  if (outside && site17(k)) {
    showClue17(k);
    return true;
  }
  return false;
}
function yardHUD17() {
  const a = Math.atan2(6.31 - p.x, p.z - 4.86) + yaw;
  const arrow = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][((Math.round((a * 4) / PI) % 8) + 8) % 8];
  html(
    'task',
    `<div class="arrow">${arrow}</div><div><small>Улики: ${found17.size}/5 · B — сопоставить</small><strong>Назад в бюро · дверь 03</strong></div>`,
  );
  if (haunt && shield === 0) html('signal', '<span class="bad">Шаги на перроне</span>');
}
// Relative vectors in listener space: Web Audio faces negative Z. No global listener mutation.
function hrtf17(dx, dz, height = -1) {
  return {
    x: dx * Math.cos(yaw) - dz * Math.sin(yaw),
    y: height,
    z: dx * Math.sin(yaw) + dz * Math.cos(yaw),
  };
}
function panner17(pos) {
  const node = ctx.createPanner();
  node.panningModel = 'HRTF';
  node.rolloffFactor = 0;
  node.setPosition(pos.x, pos.y, pos.z);
  return node;
}
const clips17 = new Map();
async function announce17(id) {
  if (!ctx) return;
  if (!clips17.has(id)) {
    const data = Uint8Array.from(atob(media17[id].split(',')[1]), (c) => c.charCodeAt(0));
    clips17.set(id, ctx.decodeAudioData(data.buffer));
  }
  const decoded = await clips17.get(id);
  if (voice17) voice17.stop();
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    amp = ctx.createGain();
  voice17 = src;
  src.buffer = decoded;
  filter.type = 'bandpass';
  filter.frequency.value = 1650;
  filter.Q.value = 0.86;
  amp.gain.value = 0.72;
  src.connect(filter).connect(amp).connect(master);
  src.start();
  src.onended = () => {
    if (src === voice17) voice17 = null;
  };
}
function ambience17() {
  if (outside && playTime > announcementAt17) {
    announcementAt17 = playTime + 74;
    announce17('pa');
    caption('Громкая связь: «Рейс №17. Посадка у третьей платформы отменена».', 5);
  }
  if (playTime > nextFalse17) {
    nextFalse17 = playTime + 39 + Math.random() * 46;
    const kind = Math.random();
    if (kind < 0.34) creak(-0.81);
    else if (kind < 0.7) {
      phantom17 = playTime;
    } else {
      sound(112, 38, 0.48, 0.17, 0, false, 0.8);
      sound(806, 94, 0.4, 0.42, 0.032, true, 0.8);
      sound(358, 142, 0.21, 0.19, 0.137, true, 0.8);
    }
  }
}
function shadeSound17(dx, dz, dist) {
  step(0.065 + 0.3 / (1 + dist * 0.39), hrtf17(dx, dz));
  if (dist < 3.7 && playTime - lastWhisper17 > 14) {
    lastWhisper17 = playTime;
    whisper({ x: 0.17, y: 0.02, z: 0.71 });
  }
}
function exteriorFrame17(t) {
  const elapsed = playTime - phantom17;
  shadow17.visible = elapsed >= 0 && elapsed < 2.25;
  if (outside) shadow17.position.set(18, 0, -1.8 + elapsed * 1.8);
  else shadow17.position.set(3 - elapsed * 2.86, 0, -5.81);
  if (opts.flicker && glitch17 > playTime && Math.sin(playTime * 47) > 0.08) {
    hallLight.intensity *= 0.2;
    bulb.color.multiplyScalar(0.13);
  }
  if (!outside) return;
  h17.rotation.z = hour.rotation.z;
  m17.rotation.z = minute.rotation.z;
  shower17.position.y = -((t * 4.7) % 2.8);
  for (let i = 0; i < loot17.length; i++) {
    const { g, gl } = loot17[i];
    g.visible = gl.visible = !found17.has(dossier.sites[i].id);
    gl.material.opacity = 0.47 + 0.12 * Math.sin(t * 2.38 + i);
  }
  scene.fog.density = 0.091;
}
