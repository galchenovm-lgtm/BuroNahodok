// Route 17 | Surface library. WebP textures are local to the offline build.
const library17 = new Map();
function cloth17(name, colour = '#ffffff', repeat = 1) {
  const id = [name, colour, repeat].join('/');
  if (library17.has(id)) return library17.get(id);
  let key = name + ':' + repeat;
  if (!library17.has(key)) {
    const tex = new T.TextureLoader().load(media17[name]);
    tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.setScalar(repeat);
    tex.magFilter = T.NearestFilter;
    library17.set(key, tex);
  }
  const m = new T.MeshLambertMaterial({ map: library17.get(key), color: colour, flatShading: true });
  library17.set(id, m);
  return m;
}
wallMat.map = cloth17('lime', '#ffffff', 2).map;
wood.map = cloth17('oak', '#ffffff', 3).map;
const oxide17 = cloth17('oxide'),
  timber17 = cloth17('oak'),
  paper17 = cloth17('paper'),
  leather17 = cloth17('leather', '#684636');
// Shallow chamfers keep the faceted silhouette even in a close-up.
function bevel17(o, x, y, z, w, h, d, r, m) {
  const shape = new T.Shape(),
    a = w / 2 - r,
    b = h / 2 - r;
  shape.moveTo(-a, -b - r);
  for (const pt of [
    [a, -b - r],
    [a + r, -b],
    [a + r, b],
    [a, b + r],
    [-a, b + r],
    [-a - r, b],
    [-a - r, -b],
    [-a, -b - r],
  ])
    shape.lineTo(...pt);
  const trim = Math.min(r * 0.36, d * 0.25);
  const geom = new T.ExtrudeGeometry(shape, {
    depth: d - 2 * trim,
    bevelEnabled: true,
    bevelSize: trim,
    bevelThickness: trim,
    bevelSegments: 1,
  });
  geom.translate(0, 0, trim - d / 2);
  return mesh(geom, m, x, y, z, o);
}
function stitch17(o, x, y, z, n, spacing, m) {
  for (let i = 0; i < n; i++) box(x + i * spacing, y, z, spacing * 0.62, 0.004, 0.003, m, o);
}
function ring17(parent, x, y, z, r, tube, material, seg = 12) {
  return mesh(new T.TorusGeometry(r, tube, 4, seg), material, x, y, z, parent);
}
function label17(text, base = '#e7ce92', inkColor = '#312314') {
  return new T.MeshLambertMaterial({
    map: texture(128, 128, (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      g.lineWidth = 2;
      g.strokeStyle = inkColor;
      g.strokeRect(5, 6, 118, 116);
      g.fillStyle = inkColor;
      g.font = 'bold 17px monospace';
      g.textAlign = 'center';
      g.fillText('БЮРО • 17', 64, 29);
      g.font = 'bold 43px monospace';
      g.fillText(text, 64, 81, 106);
      for (let j = 14; j < 112; j += 5) g.fillRect(j, 93, 1 + (j % 3), 16);
      grit(g, w, h, 1.8);
    }),
  });
}
function enhance17(o, item) {
  const kind = item.model,
    skin =
      { case: 'leather', box: 'paper', book: 'leather', bag: 'cloth', hat: 'cloth' }[kind] || 'enamel';
  const first = o.children.find((s) => s.isMesh && s.material === mat(item.color));
  for (const s of o.children) {
    if (s.material === mat(item.color)) s.material = cloth17(skin, item.color);
  }
  if (first?.geometry === cube && first.scale.z > 0.05) {
    const { x, y, z } = first.position,
      w = first.scale;
    bevel17(o, x, y, z, w.x, w.y, w.z, 0.016, first.material);
    o.remove(first);
  }
  const tag = o.children.find(
    (s) =>
      (s.geometry === cube &&
        Math.abs(s.scale.x - 0.09) < 0.0001 &&
        Math.abs(s.scale.y - 0.121) < 0.0001) ||
      (s.geometry === cube && s.scale.x === 0.104 && s.scale.y === 0.144),
  );
  if (tag) {
    const { x, y, z } = tag.position;
    const stamp = plane(
      x,
      y - 0.005,
      z + 0.012,
      tag.scale.x * 0.95,
      tag.scale.y * 0.83,
      label17(item.tag),
      0,
      o,
    );
    stamp.rotation.z = tag.rotation.z;
    ring17(o, x - 0.01, y + tag.scale.y * 0.42, z + 0.014, 0.01, 0.0035, brass, 8);
  }
  const cream = '#c8a570';
  if (kind === 'case') {
    for (const s of [-1, 1]) {
      stitch17(o, -0.26, s * 0.177, 0.126, 24, 0.022, cream);
      for (const a of [-1, 1]) {
        bevel17(o, a * 0.313, s * 0.17, 0.131, 0.062, 0.059, 0.018, 0.012, oxide17);
        box(a * 0.309, s * 0.17, 0.144, 0.011, 0.011, 0.007, brass, o);
      }
      box(s * 0.185, 0.07, 0.14, 0.021, 0.03, 0.006, ink, o);
      ring17(o, s * 0.106, 0.225, 0.015, 0.023, 0.006, brass);
    }
    bevel17(o, 0, 0.29, 0, 0.193, 0.043, 0.04, 0.012, leather17);
  }
  if (kind === 'book') {
    for (const s of [-1, 1]) stitch17(o, -0.208, 0.193 * s, 0.077, 18, 0.022, cream);
    for (let i = 0; i < 6; i++) box(0.245, 0.002, -0.045 + i * 0.017, 0.002, 0.41, 0.003, trim, o);
    for (let j = 0; j < 3; j++) box(-0.235, 0.126 - j * 0.124, 0, 0.054, 0.014, 0.151, brass, o);
    bevel17(o, -0.062, -0.019, 0.08, 0.178, 0.094, 0.011, 0.012, brass);
    plane(-0.062, -0.019, 0.088, 0.168, 0.08, placard('1997', '#956735', '#291a0f'), 0, o);
  }
  if (kind === 'train') {
    for (const s of [-1, 1]) {
      box(0, 0.13, 0.132 * s, 0.652, 0.011, 0.008, brass, o);
      box(0, -0.113, 0.128 * s, 0.661, 0.012, 0.009, trim, o);
      for (const a of [-1, 1]) {
        ring17(o, 0.216 * s, -0.14, 0.147 * a, 0.048, 0.006, iron);
        box(0.35 * s, -0.061, 0.087 * a, 0.012, 0.03, 0.038, s === 1 ? gold : ember, o);
      }
      for (let j = 0; j < 9; j++)
        box(-0.19 + j * 0.031, -0.086, 0.132 * s, 0.014, 0.013, 0.006, trim, o);
    }
    bevel17(o, 0.029, 0.175, 0, 0.165, 0.021, 0.119, 0.01, trim);
    plane(-0.164, 0.051, 0.133, 0.091, 0.09, label17('17'), 0, o);
  }
  if (kind === 'bag') {
    stitch17(o, -0.25, 0.026, 0.21, 22, 0.023, cream);
    box(-0.103, 0.207, 0.033, 0.061, 0.015, 0.031, brass, o);
  }
  if (kind === 'radio' || kind === 'camera')
    for (const s of [-1, 1]) box(0.295 * s, 0.096, 0.127, 0.014, 0.014, 0.007, brass, o);
  // Shared geometry across desk, hand and viewer. The base inspection logic is unchanged.
  batch(o);
  return o;
}
// Apply details before cloning the original turntables. Each copy inherits its own orientation.
packages.forEach((o, i) => {
  enhance17(o, db.items[db.visitors[i].item]);
  for (const copy of [carried[i], exhibits[i], reflected[i]]) {
    copy.clear();
    for (const part of o.children) copy.add(part.clone());
  }
});
const faces17 = customers.map((root, i) => {
  const v = db.visitors[i],
    head = root.getObjectByName('head'),
    lids = [];
  const flesh = ['#b88762', '#b79074', '#c69a78', '#996948', '#ce9679', '#8f624c'][i % 6];
  const jacket = cloth17('cloth', v.coat),
    scarf = cloth17('cloth', v.scarf);
  root.traverse((s) => {
    if (!s.isMesh) return;
    if (s.material === mat(v.coat)) s.material = jacket;
    else if (s.material === mat(v.scarf)) s.material = scarf;
    else if (s.material === mat(bone)) s.material = mat(flesh);
  });
  const chest = group(0, 1.38, 0, root);
  for (const a of [-1, 1]) {
    bevel17(chest, 0.148 * a, -0.085, 0.213, 0.124, 0.058, 0.022, 0.008, jacket).rotation.z =
      -a * 0.074;
    box(0.148 * a, -0.086, 0.23, 0.014, 0.014, 0.009, brass, chest);
    box(a * 0.29, 0.092, 0.064, 0.108, 0.032, 0.246, jacket, chest).rotation.z = -a * 0.31;
    box(a * 0.33, 1.13, 0.546, 0.16, 0.166, 0.059, scarf, root);
    stitch17(root, 0.276 * a - 0.039, 1.191, 0.58, 5, 0.02, '#96856e');
    for (let j = 0; j < 3; j++)
      box(a * (0.328 + j * 0.021), 1.192, 0.656, 0.011, 0.006, 0.093, trim, root);
    const cheek = mesh(new T.IcosahedronGeometry(1, 0), '#a2765a', a * 0.093, -0.03, 0.109, head);
    cheek.scale.set(0.052, 0.049, 0.038);
    box(0.074 * a, -0.001, 0.158, 0.061, 0.009, 0.012, '#694635', head).rotation.z = a * 0.11;
    const lid = box(0.065 * a, 0.016, 0.18, 0.059, 0.027, 0.007, flesh, head);
    lids.push(lid);
    box(0.066 * a, 0.048, 0.182, 0.075, 0.013, 0.007, '#3e2920', head).rotation.z =
      a * (0.095 + (i % 4) * 0.07);
    if (!['bald', 'hood'].includes(v.style))
      box(a * 0.13, 0.057, 0.064, 0.04, 0.154, 0.067, ink, head).rotation.z = -a * 0.08;
    if (i % 3 === 0)
      box(0.093 * a, -0.05, 0.144, 0.039, 0.004, 0.004, '#825c4c', head).rotation.z = -a * 0.2;
  }
  if ([0, 5, 6, 7].includes(i))
    for (let j of [-1, 1])
      box(j * 0.031, -0.066, 0.145, 0.066, 0.02, 0.033, i === 6 ? '#a79580' : trim, head).rotation.z =
        -j * 0.16;
  if (v.style === 'cap') {
    box(0, 0.203, 0.19, 0.066, 0.038, 0.012, oxide17, head);
    box(0, 0.173, 0.19, 0.213, 0.009, 0.015, brass, head);
  }
  if (v.style === 'hood')
    for (let s of [-1, 1])
      box(0.13 * s, -0.017, 0.165, 0.017, 0.327, 0.022, scarf, head).rotation.z = 0.16 * s;
  for (let j = 0; j < 6; j++) box(-0.14 + 0.016 * j, -0.178, 0.212, 0.008, 0.064, 0.028, scarf, chest);
  return { lids, head, chest };
});
const air17 = group(0, 0, 0),
  breath17 = [];
for (let i = 0; i < 5; i++) {
  const puff = set(
    new T.Sprite(
      new T.SpriteMaterial({ map: pool, color: 0xc8deed, transparent: true, depthWrite: false }),
    ),
    0,
    0,
    0,
    air17,
  );
  breath17.push(puff);
}
const fittings17 = group(0, 0, 0);
function fit17(...args) {
  return box(...args, fittings17);
}
for (const a of [-1, 1]) {
  fit17(a * 1.088, 2.13, -0.33, 0.026, 2.01, 0.034, brass);
  for (let i = 0; i < 7; i++) fit17(a * 1.084, 1.21 + i * 0.262, -0.302, 0.021, 0.024, 0.018, oxide17);
  for (let i = 0; i < 18; i++) fit17(a * (0.135 + i * 0.261), 0.969, 0.555, 0.017, 0.016, 0.009, brass);
  for (let j = 0; j < 4; j++)
    fit17(-8 + a * 1.07, 0.51 + j * 0.542, -3.121, 0.077, 0.077, 0.067, oxide17);
  fit17(-8 + a * 0.854, 1.18, -2.942, 0.091, 1.43, 0.108, oxide17);
  for (const x of [8, 10.72, 13.22]) {
    const z = x === 13.22 ? 0.51 : 0.79;
    for (let j = 0; j < 4; j++) {
      fit17(x + 0.452 * a, 0.147 + j * 0.77, z, 0.092, 0.13, 0.042, oxide17);
      fit17(x + 0.452 * a, 0.147 + j * 0.77, z + 0.026, 0.035, 0.035, 0.019, brass);
    }
    for (let j = 0; j < 9; j++)
      fit17(x + 0.48 * a, 0.25 + j * 0.265, z + 0.009, 0.024, 0.047, 0.014, black);
  }
}
for (let j = 0; j < 12; j++) fit17(-8.54 + j * 0.096, 0.363, -3.166, 0.055, 0.12, 0.027, black);
ring17(fittings17, 2.03, 2.33, -0.28, 0.346, 0.027, oxide17, 32);
ring17(fittings17, 2.03, 2.33, -0.26, 0.321, 0.009, brass, 32);
for (let i = 0; i < 60; i++) {
  const a = (PI * i) / 30;
  fit17(
    2.03 + Math.cos(a) * 0.295,
    2.33 + Math.sin(a) * 0.295,
    -0.299,
    0.022,
    0.004,
    0.006,
    trim,
  ).rotation.z = a;
}
ring17(fittings17, 2.51, 1.54, 0.244, 0.279, 0.012, oxide17, 24);
for (let i = 0; i < 12; i++)
  fit17(2.51, 1.54, 0.244, 0.004, 0.555, 0.009, iron).rotation.z = (i * PI) / 12;
for (let j = 0; j < 3; j++)
  for (const x of [-4.13 + j * 1.12, 2.4 + j * 1.05]) {
    fit17(x, 2.81, 4.85, 1.01, 0.036, 0.057, trim);
    fit17(x, 1.45, 4.85, 1.01, 0.036, 0.057, trim);
    for (let a of [-1, 1]) fit17(x + a * 0.437, 2.689, 4.835, 0.027, 0.033, 0.022, brass);
  }
// Narrow drawer bank, receipt tray, ink pad, key hooks, tarnished kickplate.
fit17(0, 0.113, 0.47, 9.92, 0.083, 0.028, oxide17);
for (let a of [-1, 1])
  for (let i = 0; i < 3; i++) {
    const x = a * (1.584 + i * 1.254);
    for (let h of [0.375, 0.747]) {
      bevel17(fittings17, x, h, 0.463, 1.185, 0.325, 0.054, 0.021, timber17);
      fit17(x, h, 0.506, 0.288, 0.079, 0.043, oxide17);
      fit17(x, h + 0.006, 0.53, 0.175, 0.042, 0.009, paper17);
    }
  }
bevel17(fittings17, -0.158, 1.092, 0.349, 0.202, 0.029, 0.205, 0.016, iron);
fit17(-0.158, 1.111, 0.349, 0.17, 0.009, 0.171, '#572b26');
for (let a of [-1, 1]) fit17(a * 0.968, 2.655, -0.29, 0.034, 0.033, 0.029, brass);
batch(fittings17);
plane(
  0,
  1.791,
  -4.894,
  9.84,
  1.887,
  new T.MeshBasicMaterial({
    map: cloth17('dew', '#ffffff', 3).map,
    opacity: 0.17,
    transparent: true,
    depthWrite: false,
  }),
  0,
  air17,
);
for (const [x, z, r, col] of [
  [-0.34, 1.1, 3.8, 0x80b8b2],
  [1.21, 0.1, 2.3, 0xff882b],
  [9, 1.61, 4.1, 0x7db3d7],
  [-8, -1.52, 2.82, 0xf97233],
]) {
  const m = new T.MeshBasicMaterial({
    color: col,
    map: pool,
    opacity: 0.19,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  plane(x, 0.023, z, r, r, m, 0, air17).rotation.x = -PI / 2;
}
renderer.shadowMap.type = T.PCFSoftShadowMap;
// Dust slices grow with depth; depth-testing occludes the shaft at walls.
const shaft17 = group(0, 0, 0, camera);
for (let i = 1; i <= 14; i++) {
  const d = 0.26 + i * 0.205;
  const m = new T.MeshBasicMaterial({
    map: pool,
    color: 0xffe6b7,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.023 * (1 - i / 21),
  });
  plane(0.25 - d * 0.064, -0.164 + d * 0.036, -d, d * 0.93, d * 0.86, m, 0, shaft17);
}
function expression17(t) {
  shaft17.visible = beam && running;
  air17.visible = !outside;
  fittings17.visible = !outside;
  if (outside || finished()) {
    breath17.forEach((o) => (o.visible = false));
    return;
  }
  const { head, chest, lids } = faces17[index];
  const cycle = (t + index * 0.74) % (3.1 + (index % 4) * 0.71);
  for (const lid of lids) lid.scale.y = 0.0001 + 0.026 * clamp(1 - Math.abs(cycle - 0.096) * 10, 0, 1);
  head.rotation.y += Math.sin(t * 0.89 + index) * 0.055;
  head.rotation.x = 0.047 * Math.sin(t * 0.8 + index) + 0.023;
  chest.position.y = 1.38 + 0.008 * Math.sin(t * 1.97);
  chest.scale.z = 1 + 0.022 * Math.sin(t * 1.97);
  for (let j = 0; j < breath17.length; j++) {
    const s = breath17[j],
      u = (t * 1.86 + index * 1.3 + j * 0.094) % 6.12;
    s.visible = u < 1.7;
    s.position.set(-u * 0.078 + 0.017 * j, head.position.y - 0.1 + 0.096 * u, -0.647 + 0.174 * u);
    s.scale.set(0.139 + u * 0.22, 0.084 + u * 0.136, 1);
    s.material.opacity = 0.115 * Math.max(0, Math.sin(u * 1.85));
  }
}
// Postprocess in display-space. UI, paper records and item turntable are not filtered.
const frame17 = new T.WebGLRenderTarget(2, 2, {
  minFilter: T.NearestFilter,
  magFilter: T.NearestFilter,
});
frame17.texture.colorSpace = T.SRGBColorSpace;
const screen17 = new T.Scene(),
  ortho17 = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
const size17 = new T.Vector2(),
  snap17 = { value: new T.Vector2(320, 200) },
  amt17 = { value: 0.15 };
const fx17 = new T.ShaderMaterial({
  uniforms: {
    source: { value: frame17.texture },
    size: { value: size17 },
    strength: { value: amt17.value },
    clock: { value: 0 },
  },
  depthWrite: false,
  depthTest: false,
  vertexShader: `varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `uniform sampler2D source;uniform vec2 size;uniform float strength,clock;varying vec2 coord;
float bayer(vec2 a){vec2 b=mod(floor(a),2.);return 2.*b.x+3.*b.y-4.*b.x*b.y;}
void main(){vec2 uv=coord, r=uv-.5;vec2 ca=r*dot(r,r)*(1.4+strength*3.)/size;
 vec3 col=texture2D(source,uv).rgb;col.r=texture2D(source,uv+ca).r;col.b=texture2D(source,uv-ca).b;
 vec3 c=pow(max(col,vec3(.0)),vec3(.454545)); c*=1.046-.38*dot(r,r);
 vec2 ij=gl_FragCoord.xy;float d=(4.*bayer(ij)+bayer(ij*.5)+.5)/16.;
 float n=fract(sin(dot(ij+clock,vec2(12.9898,78.233)))*43758.5);
 float levels=mix(112.,34.,strength);c=floor(clamp(c,0.,1.)*levels+d)/levels;
 gl_FragColor=vec4(c+(n-.5)*.013,1.);}`,
});
screen17.add(new T.Mesh(new T.PlaneGeometry(2, 2), fx17));
// Restrict vertex snapping to opaque, static surfaces. Never change the patrol mesh.
function snapSurfaces17(root) {
  const seen = new Set();
  root.traverse((o) => {
    const m = o.material;
    if (!o.isMesh || !m.isMeshLambertMaterial || seen.has(m) || m.userData.snap17) return;
    seen.add(m);
    m.userData.snap17 = true;
    m.onBeforeCompile = (shader) => {
      shader.uniforms.snapGrid = snap17;
      shader.uniforms.snapAmount = amt17;
      shader.vertexShader =
        'uniform vec2 snapGrid; uniform float snapAmount;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
   if(gl_Position.w>0.38){vec2 scaled=gl_Position.xy/gl_Position.w*snapGrid;
   gl_Position.xy=mix(scaled,floor(scaled+.5),snapAmount)*gl_Position.w/snapGrid;}`,
        );
    };
    m.needsUpdate = true;
  });
}
for (const g of [architecture, dressing, fittings17]) snapSurfaces17(g);
function draw17(t) {
  renderer.getDrawingBufferSize(size17);
  if (frame17.width !== size17.x || frame17.height !== size17.y) frame17.setSize(size17.x, size17.y);
  const retro = opts.quality === 'retro';
  snap17.value.copy(size17).multiplyScalar(0.49);
  amt17.value = retro ? 0.8 : 0.11;
  fx17.uniforms.strength.value = retro ? 1 : 0.14;
  fx17.uniforms.clock.value = opts.flicker ? Math.floor(t * 18) : 0;
  renderer.setRenderTarget(frame17);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.render(screen17, ortho17);
}
