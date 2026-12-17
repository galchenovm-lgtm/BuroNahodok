// One deterministic shift. The order of the JSON rules is also their priority.
const visits = db.visitors,
  actions = { give: 'Выдать', store: 'Оставить', burn: 'Сжечь' };
const obj = (v) => db.items[v.item];
function ruling(v) {
  const a = obj(v),
    facts = {
      mirror: a.mirror,
      frozen: a.temp < 0,
      uv: a.uv,
      sound: a.sound,
      smell: a.smell,
      visit: v.visit,
      match: !!v.ticket && v.ticket === a.tag,
      extraKg: Math.round((a.kg - a.labelKg) * 100) / 100,
    };
  return db.rules.find((r) =>
    Object.entries(r.if).every(([k, value]) =>
      k === 'extraKg' ? facts[k] >= value : facts[k] === value,
    ),
  );
}
const stations = {
  fuse: { x: 0.13, z: 4.48, room: 'Зал', label: 'Щиток', range: 2.35 },
  give: { x: 0, z: 0, room: 'Зал', label: 'Стойка', range: 2.95 },
  store: { x: 13.1, z: 2.4, room: 'Склад', label: 'Стол хранения', range: 2.5 },
  mirror: { x: -10.65, z: 2.4, room: 'Подсобка', label: 'Зеркало', range: 2.55 },
  burn: { x: -8, z: -3, room: 'Печь', label: 'Печь № 2', range: 2.65 },
  radio: { x: -2.28, z: 0.3, room: 'Зал', label: 'Радио', range: 1.9 },
};
const p = camera.position,
  keys = new Set(),
  paper = $('paper');
let screen = 'title',
  running = false,
  yaw = 0,
  pitch = 0,
  t = 0,
  playTime = 0,
  walk = 0,
  flash = 0;
let index = 0,
  holding = false,
  checked = {},
  history = [],
  target = 'give',
  anxiety = 0,
  haunt = false;
let nextFoley = 0,
  nextScare = 0,
  safe = 0,
  captionTime = 0,
  dragLook = false,
  lockedBefore = false;
const visitor = () => visits[index],
  item = () => obj(visitor()),
  finished = () => index >= visits.length;
const room = () =>
  outside ? 'Перрон' : p.x > 5 ? 'Склад' : p.x < -5 ? (p.z < 0 ? 'Печь' : 'Подсобка') : 'Зал';
const num = (n) => String(n).padStart(2, '0');
const escapeText = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const kg = (n) => String(n).replace('.', ',') + ' кг';
function caption(s, d = 3.4) {
  $('caption').textContent = s;
  captionTime = d;
}
function updateActors() {
  customers.forEach((o, i) => {
    o.visible = i === index;
  });
  packages.forEach((o, i) => {
    o.visible = i === index && !holding;
    o.position.set(-0.54, 1.292, 0.128);
    o.rotation.y = 0.27;
  });
  carried.forEach((o, i) => (o.visible = i === index && holding));
  caseShadow.visible = !finished() && !holding;
  shade.visible = haunt;
}
function begin(load = false) {
  start17(load);
  shield = score = streak = settled = 0;
  outage = null;
  asked = beam = false;
  if (!load) writeLocal(saveId, null);
  startSound();
  applyPrefs();
  scene.children.filter((o) => o.name === 'stored').forEach((o) => scene.remove(o));
  running = true;
  index = 0;
  holding = haunt = false;
  checked = {};
  history = [];
  anxiety = flash = playTime = walk = safe = 0;
  nextScare = 9;
  nextFoley = 0;
  captionTime = 0;
  target = 'give';
  p.set(0, 1.61, 2.36);
  yaw = 0;
  pitch = -0.04;
  shade.position.set(6.08, 0, 2.4);
  waypoint = 1;
  if (load) restore(saved.log);
  $('front').hidden = true;
  camera.clearViewOffset();
  camera.fov = 68;
  resize();
  updateActors();
  if (interrupt()) return;
  resume();
  chime();
  caption(
    load
      ? 'Журнал восстановлен. Смена продолжается.'
      : 'Нажмите E у стойки. WASD — ходить, мышь — обзор.',
    4.5,
  );
}

function grab() {
  try {
    if (document.pointerLockElement || !navigator.userActivation?.isActive) return;
    const req = world.requestPointerLock?.();
    req?.catch(() => {});
  } catch (e) {
    dragLook = false;
  }
}
function resume(capture = true) {
  if (screen === 'outage')
    caption('Щиток на стене напротив стойки. Повернитесь к нему и нажмите E.', 4.5);
  screen = 'play';
  keys.clear();
  $('veil').hidden = true;
  $('hud').hidden = false;
  paper.replaceChildren();
  if (capture) grab();
  updateHUD();
}
function modal(name, label, title, body, buttons, style = '') {
  screen = name;
  keys.clear();
  dragLook = false;
  if (document.pointerLockElement === world) document.exitPointerLock();
  $('hud').hidden = true;
  $('veil').hidden = false;
  $('veil').dataset.screen = name;
  paper.className = style;
  paper.innerHTML = `<div class="label">${label}</div><h2>${title}</h2>${body}<div id="choices" class="row"></div>`;
  for (const [text, fn, hot] of buttons) {
    const b = document.createElement('button');
    b.textContent = text;
    b.className = hot ? 'hot' : '';
    b.onclick = fn;
    $('choices').append(b);
  }
  if (screen !== 'end') {
    const close = document.createElement('button');
    close.className = 'cross';
    close.setAttribute('aria-label', 'Закрыть');
    close.textContent = '×';
    close.onclick = closeMenu;
    paper.prepend(close);
  }
  paper.scrollTop = 0;
}
function closeMenu() {
  if (screen === 'end' || screen === 'title') return;
  if (!running) {
    screen = 'title';
    $('veil').hidden = true;
    return;
  }
  resume();
}
// Save only closed cases. A reload never changes the facts behind a decision.
let outage = null,
  beam = false,
  shield = 0,
  streak = 0,
  asked = false,
  score = 0,
  settled = 0;
const saveId = 'bureau:017:checkpoint2',
  prefId = 'bureau:017:settings2';
function readLocal(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function writeLocal(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
const opts = {
  sensitivity: 1,
  volume: 0.62,
  quality: 'fine',
  flicker: true,
  help: true,
  ...readLocal(prefId),
};

const signature = JSON.stringify(db)
  .split('')
  .reduce((v, c) => (31 * v + c.charCodeAt(0)) | 0, 0);
function checkpoint() {
  if (anxiety >= 100) return;
  const log = history.map((h) => [h.actual, h.n]);
  writeLocal(saveId, { log, signature, anxiety, score, streak, settled });
}
const saved = readLocal(saveId);
const resumable =
  saved?.signature === signature && saved.log?.length > 0 && saved.log.length <= visits.length;
if (resumable) {
  $('continue').hidden = false;
  $('continue').innerHTML = `Продолжить · ${saved.log.length}/${visits.length} <span>→</span>`;
  $('start').className = '';
  $('start').textContent = 'Новая смена';
}
function applyPrefs() {
  if (master) master.gain.value = opts.volume;
  $('snow').style.opacity = opts.flicker ? '.041' : '0';
  renderer.shadowMap.enabled = opts.quality === 'fine';
  writeLocal(prefId, opts);
  resize();
}
function settings() {
  modal(
    'options',
    'Бюро находок   /   02',
    'Настройки',
    `<div class="inline setting"><label for="vol">Громкость · <b id="volN">${Math.round(opts.volume * 100)}%</b></label><input type="range" min="0" max="100" id="vol" value="${100 * opts.volume}"></div>
 <div class="inline setting"><label for="sens">Скорость мыши · <b id="sensN">${opts.sensitivity.toFixed(1)}</b></label><input id="sens" type="range" min="3" max="22" value="${opts.sensitivity * 10}"></div>
 <div class="inline setting">Графика<button id="quality">${opts.quality === 'fine' ? 'Улучшенный' : 'PS1 · Ретро'}</button></div>
 <div class="inline setting">Мерцание и шум плёнки<button id="flicker">${opts.flicker ? 'Вкл.' : 'Выкл.'}</button></div>
 <div class="inline setting">Подсказки при осмотре<button id="help">${opts.help ? 'Вкл.' : 'Выкл.'}</button></div>
 <p><small>Ретро снижает разрешение и отключает динамические тени. При отключении мерцания останутся сюжетные отключения света.</small></p>`,
    [['Готово', running ? guide : closeMenu, true]],
  );
  $('vol').oninput = (e) => {
    opts.volume = e.target.value / 100;
    $('volN').textContent = e.target.value + '%';
    applyPrefs();
  };
  $('sens').oninput = (e) => {
    opts.sensitivity = e.target.value / 10;
    $('sensN').textContent = opts.sensitivity.toFixed(1);
    applyPrefs();
  };
  $('quality').onclick = () => {
    opts.quality = opts.quality === 'fine' ? 'retro' : 'fine';
    applyPrefs();
    settings();
  };
  for (const k of ['flicker', 'help'])
    $(k).onclick = () => {
      opts[k] = !opts[k];
      applyPrefs();
      settings();
    };
}
function askRestart() {
  modal('reset', 'Сброс журнала', 'Начать с 23:40?', 'Предыдущий прогресс будет удалён.', [
    ['Отмена', running ? guide : closeMenu],
    ['Новая смена', () => begin(false), true],
  ]);
}
function guide() {
  const buttons = [
    [running ? 'Продолжить' : 'Назад', closeMenu, true],
    ['Настройки', settings],
  ];
  if (running) buttons.push(['С начала', askRestart]);
  const keys = [
    ['WASD', 'Ходьба · Shift — бежать'],
    ['Мышь', 'Обзор · можно использовать стрелки'],
    ['E', 'Поговорить или использовать объект'],
    ['I / R', 'Осмотреть вещь / открыть справочник'],
    ['Q / J', 'Карта и маршрут / журнал смены'],
    ['F / P', 'Фонарик / пауза'],
  ];
  modal(
    'guide',
    'Инструктаж дежурного',
    running ? 'Пауза' : 'Как играть',
    `<p>Возьмите вещь у пассажира. Соберите улики, сверьтесь с правилами и выберите, куда её отнести. Подтвердите решение на месте.</p>${keys.map(([k, v]) => `<div class="rule"><kbd>${k}</kbd><span>${v}</span></div>`).join('')}<p><small>Клик по сцене захватит мышь. Если это запрещено, удерживайте левую кнопку и тяните. Esc закрывает окно или освобождает курсор. Смена сохраняется после каждого решения в этом браузере.</small></p><div class="event">Если на складе слышны шаги, держитесь подальше. Радио у стойки поможет пережить встречу.</div>`,
    buttons,
    'guide',
  );
}
const symbols = {
  tag: 'M3 4h9l9 9-8 8-10-10z M8 8h.1',
  weight: 'M8 8a4 4 0 1 1 8 0 M6 8h12l3 12H3z M12 12v4',
  smell: 'M6 21c7-6-6-9 1-16 M12 18c7-6-6-9 1-16 M18 21c7-6-6-9 1-16',
  sound: 'M3 10v4 M7 6v12 M12 2v20 M17 7v10 M21 10v4',
  mirror: 'M5 15V9a7 7 0 1 1 14 0v6a7 7 0 0 1-14 0z M9 12l4-4 M10 16l5-5',
  temp: 'M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0z M12 17V9 M18 5h3 M18 9h2',
  uv: 'M4 5h16v5H4z M8 14l-3 5 M12 14v7 M16 14l3 5',
  give: 'M5 5h8 M5 5v14h8 M10 12h11 M17 8l4 4-4 4',
  store: 'M3 4h18v5H3z M5 9v11h14V9 M10 13h4',
  burn: 'M12 22C4 22 2 14 7 9c0 3 2 4 2 4C8 6 14 5 12 2c7 4 10 12 6 17-1 2-3 3-6 3z M12 21c-3-1-3-4 1-7 1 3 4 5-1 7z',
};
function icon(k) {
  return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${symbols[k]}"/></svg>`;
}
function rules(back = holding ? () => inspect() : null) {
  modal(
    'rules',
    'Приказ № 17   /   Ночное дежурство',
    'Справочник',
    `<div class="event">Читайте сверху вниз. <b>Первое совпадение решает судьбу вещи.</b> Заявка и талон важны только после проверки аномалий.</div>${db.rules.map((r, i) => `<div class="rule"><b>${num(i + 1)}</b><span><strong>${escapeText(r.title)}.</strong> ${escapeText(r.text)}</span><div class="caps ${r.action}">${actions[r.action]}</div></div>`).join('')}`,
    [[back ? 'К осмотру' : 'Закрыть', back || closeMenu, true]],
    'file',
  );
}
function mapPage() {
  const x = (n) => 26 + 22 * (n + 11),
    z = (n) => 24 + 22 * (n + 5),
    s = stations[target];
  const plan = `<svg class="plan" viewBox="0 0 602 275" aria-label="План бюро с направлением взгляда">
 <path fill="#172424" d="M26 24h550v220H26z"/><path class="walls" d="M26 24h550v220H26z M158 24v141m0 44v35 M378 24v141m0 44v35 M26 134h44m44 0h44"/>
 <path class="furn" d="M158 123h220v20H158z M430 55h21v96h-21z M486 55h21v96h-21z M541 44h22v107h-22z M547 165h29v44h-29z M29 162h20v50H29z M65 30h54v27H65z M250 230h36v12h-36z"/>
 <text x="61" y="88">Печная</text><text x="49" y="155">Подсобка</text><text x="59" y="194" class="tiny">Зеркало</text><text x="243" y="68">Зал</text><text x="228" y="113">Стойка выдачи</text><text x="197" y="154" class="tiny">Радио</text><text x="246" y="223" class="tiny">Щиток</text><text x="450" y="47">Склад</text><text x="462" y="190" class="tiny">Хранение</text>
 <circle cx="${x(s.x)}" cy="${z(s.z)}" r="11" class="goal"/><circle cx="${x(s.x)}" cy="${z(s.z)}" r="3" fill="#ff7746"/>
 <path class="player" transform="translate(${x(p.x)},${z(p.z)}) rotate(${(-yaw * 180) / PI})" d="M0 -11L8 8 0 5 -8 8Z"/></svg>`;
  const keys = outage ? ['fuse'] : ['give', 'radio', 'mirror', 'store', 'burn'];
  modal(
    'map',
    'Ориентиры  /  этаж 01',
    'План вокзала',
    `${plan}<p><span class="good">▲ Вы · ${room()}</span>　<span class="accent">◎ ${s.label}</span></p><small>Выберите цель. Стрелка на экране ведёт через дверные проёмы.</small>`,
    [...keys.map((k) => [stations[k].label, () => route(k), k === target]), ['Закрыть', closeMenu]],
    'file',
  );
}
function ticket() {
  const v = visitor();
  return `<div class="ticket"><div><span class="caps">${v.visit === 'drop' ? 'Приём' : 'Выдача'}</span><strong>${escapeText(v.who)}</strong></div><div class="stub"><span class="caps">Талон</span><strong>${v.ticket ? '№ ' + escapeText(v.ticket) : 'Нет'}</strong></div></div>`;
}
function talk() {
  if (outage) {
    caption('Сначала подайте питание на щитке.');
    return;
  }
  if (finished()) {
    end(true);
    return;
  }
  if (holding) {
    confirmAt('give');
    return;
  }
  const v = visitor();
  modal(
    'talk',
    `${v.time}　/　Пассажир ${num(index + 1)} из ${visits.length}`,
    escapeText(item().name),
    `<p class="quote">«${escapeText(v.line)}»</p>${asked ? `<p class="reply">${escapeText(reply17(v) || 'Это всё, что я знаю.')}</p>` : ''}${ticket()}${index === 0 && opts.help ? '<p><small>Взять — не значит выдать. Для расследования рейса №17 нажмите B. На перрон ведёт зелёная дверь рядом со щитком.</small></p>' : ''}`,
    [
      [
        'Взять и осмотреть',
        () => {
          holding = true;
          checked = {};
          target = 'mirror';
          spin = 0.3;
          updateActors();
          inspect();
        },
        true,
      ],
      ...(!asked
        ? [
            [
              'Расспросить',
              () => {
                asked = true;
                talk();
              },
            ],
          ]
        : []),
      ['Отойти', closeMenu],
    ],
  );
}
const labels = {
  tag: 'Бирка',
  weight: 'Вес',
  smell: 'Запах',
  sound: 'Звук',
  temp: 'Градусник',
  uv: 'УФ-лампа',
  mirror: 'Зеркало',
};
const descriptions = {
  tag: 'Сверить номер и вес по описи',
  weight: 'Взвесить вещь',
  smell: 'Проверить запах',
  sound: 'Прислушаться',
  temp: 'Измерить температуру',
  uv: 'Настроить длину волны',
  mirror: 'Идти к зеркалу в подсобке →',
};
const marks = { lock: 'Печать «АРХИВ»', loop: 'Светящаяся петля ∞', clean: 'Метки нет' };
function observations() {
  const a = item(),
    v = visitor();
  return {
    tag: `№ ${escapeText(a.tag)} · ${kg(a.labelKg)}${v.ticket ? (v.ticket === a.tag ? ' · совпадает' : ' · другой номер') : ''}`,
    weight:
      kg(a.kg) +
      (checked.tag && a.kg !== a.labelKg
        ? ' · разница ' + kg(Math.round((a.kg - a.labelKg) * 100) / 100)
        : ''),
    smell: escapeText(a.odor),
    sound: escapeText(a.noise),
    temp: `${a.temp > 0 ? '+' : ''}${a.temp} °C`,
    uv: marks[a.uv],
    mirror: a.mirror ? 'Вещь отражается' : 'В руке вещь есть. В зеркале пусто.',
  };
}
function advice() {
  if (!opts.help) return 'R — справочник. Первое подходящее правило важнее остальных.';
  if (!checked.tag)
    return 'Начните с бирки. Сверьте номер с талоном, затем проверьте вещь на аномалии.';
  if (checked.sound && item().sound === 'voice')
    return 'Слышали голос? Откройте правило 01. Если оно подходит, остальные проверки не нужны.';
  if (checked.uv && item().uv === 'loop')
    return 'Проверьте правила 01–02. Они важнее номера на талоне.';
  if (checked.temp && item().temp < 0)
    return 'Проверьте первые три правила. Важна температура самой вещи.';
  if (!checked.mirror)
    return 'Зеркало находится в подсобке. Нажмите «Зеркало», чтобы проложить маршрут. Можно принять решение раньше.';
  return Object.keys(checked).length === 7
    ? 'Все улики собраны. Найдите первое совпадение в справочнике.'
    : 'Можно вернуться к проверкам или выбрать решение. Непроверенные признаки могут изменить ответ.';
}
function inspect(reflection = false) {
  if (!holding) {
    caption('В руках ничего нет.');
    return;
  }
  const a = item(),
    v = visitor(),
    facts = observations(),
    n = Object.keys(checked).length;
  const tests = Object.keys(labels)
    .map(
      (k) =>
        `<button class="test ${checked[k] ? 'done' : ''}" data-test="${k}">${icon(k)}<b>${labels[k]}</b><small>${checked[k] ? facts[k] : descriptions[k]}</small><span>${checked[k] ? '✓' : '+'}</span></button>`,
    )
    .join('');
  modal(
    'inspect',
    `Дело № ${num(index + 1)}   /   ${v.time}   /   ${v.visit === 'drop' ? 'сдаёт вещь' : 'забирает вещь'}`,
    escapeText(a.name),
    `<div class="inspection"><div><div class="model" id="viewer" data-mirror="${reflection ? 'yes' : 'no'}"><small>${reflection ? 'Вид в зеркале' : '↔ Поверните мышью'}</small></div>${ticket()}<p>«${escapeText(v.line)}»</p></div><div><div class="kicker">ПРОВЕРКИ　${n} / 7</div>${tests}</div></div><div class="advice">${advice()}</div>`,
    [
      ['Выбрать решение →', decide, true],
      ['Справочник · R', () => rules()],
      ['К игре · I', closeMenu],
    ],
    'inspect',
  );
  $('viewer').prepend(preview.domElement);
  for (const b of paper.querySelectorAll('[data-test]'))
    b.onclick = () => {
      const k = b.dataset.test;
      if (k === 'mirror' && !checked.mirror && nearby() !== 'mirror') {
        route('mirror');
        return;
      }
      if (k === 'uv' && !checked.uv) {
        ultraviolet();
        return;
      }
      checked[k] = true;
      if (k === 'sound') listen(a.sound);
      else if (k === 'mirror' && !a.mirror) whisper(-0.6);
      else if (k === 'temp') sound(990, 1030, 0.18, 0.055);
      else sound(620, 200, 0.18, 0.13, 0, true);
      inspect(k === 'mirror');
    };
}
// Tune by the intensity meter. A scan records a mark only at the calibration peak.
function ultraviolet() {
  const goal = 320 + ((index * 19 + 41) % 71);
  modal(
    'uv',
    'Переносной прибор УФ-3',
    'Проявить метку',
    `<p>Двигайте ползунок к указанной длине волны. В пределах ±3 нм проявится скрытая печать.</p><div class="uv"><small>КАЛИБРОВКА　/　${goal} нм</small><div id="readout" class="bigcode"></div><input class="dial" type="range" id="dial" aria-label="Длина волны" min="300" max="410" value="300"><div class="diallabels"><small>300</small><small>410</small></div><strong id="mark"></strong></div>`,
    [
      [
        'Записать результат',
        () => {
          checked.uv = true;
          inspect();
        },
        true,
      ],
      ['К осмотру', () => inspect()],
    ],
  );
  const btn = $('choices').firstChild;
  function tune() {
    const nm = +$('dial').value,
      d = Math.abs(nm - goal);
    $('readout').textContent = nm + ' нм';
    $('mark').textContent =
      d <= 3 ? marks[item().uv] : nm < goal ? 'Увеличьте длину волны →' : '← Уменьшите длину волны';
    $('mark').style.color = d <= 3 ? '#b4ffd7' : '#c9bcdc';
    if (d <= 3 && btn.disabled) sound(870, 1300, 0.21, 0.07);
    btn.disabled = d > 3;
  }
  $('dial').oninput = tune;
  tune();
}
function decide() {
  const n = Object.keys(checked).length,
    f = observations();
  modal(
    'decision',
    `Дело ${num(index + 1)}  /  Проверено ${n} из 7`,
    'Куда отнести вещь?',
    `${ticket()}<p>${
      Object.keys(f)
        .filter((k) => checked[k])
        .map((k) => `<b>${labels[k]}:</b> ${f[k]}`)
        .join(' · ') || 'Ни одной проверки. Вы можете вернуться к осмотру.'
    }</p><div class="paths">${Object.keys(actions)
      .map(
        (k) =>
          `<button data-path="${k}" class="${k}">${icon(k)}<b>${actions[k]}</b><small>${stations[k].label}</small></button>`,
      )
      .join(
        '',
      )}</div><p><small>Выбор укажет путь или откроет подтверждение, если вы уже на месте. У места назначения нажмите E и подтвердите действие.</small></p>`,
    [
      ['К осмотру', () => inspect()],
      ['Справочник', () => rules(decide)],
    ],
  );
  for (const b of paper.querySelectorAll('[data-path]'))
    b.onclick = () => {
      const k = b.dataset.path;
      if (nearby() === k) confirmAt(k);
      else route(k);
    };
}
function route(k) {
  target = outage ? 'fuse' : k;
  resume();
  caption(stations[target].room + ' · ' + stations[target].label + ' — следуйте за стрелкой');
}
function confirmAt(k) {
  if (!holding) {
    caption('Сначала возьмите вещь у стойки.');
    return;
  }
  const n = Object.keys(checked).length;
  modal(
    'confirm',
    stations[k].label + ' / ' + visitor().time,
    `${actions[k]}: ${escapeText(item().name)}?`,
    `${ticket()}<p>${n < 7 ? `Вы проверили ${n} из 7 признаков. ` : ''}После подтверждения изменить решение нельзя.</p>`,
    [
      [actions[k], () => commit(k), true],
      ['Осмотреть', () => inspect()],
      ['Отойти', closeMenu],
    ],
  );
}
// Keep up to eight physical parcels stacked in receipt order, not visitor order.
function deposit(i) {
  const slot = scene.children.filter((o) => o.name === 'stored').length;
  if (slot >= 8) return;
  const o = packages[i].clone();
  o.visible = true;
  o.position.set(13.29, 1.316 + Math.floor(slot / 2) * 0.524, 1.975 + (slot % 2) * 0.82);
  o.rotation.y = -PI / 2;
  o.name = 'stored';
  scene.add(o);
}
function restore(log) {
  for (const [actual, n] of log) {
    const v = visitor(),
      rule = ruling(v);
    history.push({ v, rule, actual, n, ok: actual === rule.action });
    if (actual === 'store') deposit(index);
    index++;
  }
  anxiety = saved.anxiety;
  streak = saved.streak;
  score = saved.score;
  settled = saved.settled;
  haunt = history.some((h) => !h.ok);
  safe = 4;
}
function commit(k) {
  if (outage || !holding || nearby() !== k) return;
  const rule = ruling(visitor()),
    ok = k === rule.action,
    n = Object.keys(checked).length;
  history.push({ v: visitor(), actual: k, rule, n, ok });
  if (k === 'burn') {
    sound(460, 74, 2, 0.56, 0, true);
    flash = 0.8;
  } else step(0.16);
  if (k === 'store') deposit(index);
  holding = false;
  index++;
  target = 'give';
  checked = {};
  asked = false;
  if (!ok) {
    streak = 0;
    anxiety = Math.min(100, anxiety + 30);
    glitch17 = playTime + 0.39;
    haunt = true;
    safe = 3;
    nextFoley = 0;
    shade.position.set(6.08, 0, 2.4);
    waypoint = 1;
    flash = 1;
    sound(144, 24, 2.75, 0.23);
    whisper(0.7);
    creak(0.9);
    caption(`Ошибка · § ${num(db.rules.indexOf(rule) + 1)} · +30 тревоги. На складе слышны шаги.`, 5);
  } else {
    streak++;
    const delta = 100 + 5 * n + Math.min(streak - 1, 4) * 10;
    score += delta;
    const calm = streak % 3 === 0 && anxiety > 0;
    if (calm) anxiety = Math.max(0, anxiety - 12);
    if (!finished()) chime();
    caption(
      `+${delta} · ${calm ? 'Серия! −12 тревоги. ' : ''}${finished() ? 'Закройте смену у стойки.' : 'Решение верно. Следующий пассажир у стойки.'}`,
      3.5,
    );
  }
  updateActors();
  if (anxiety >= 100) {
    end(false);
    return;
  }
  checkpoint();
  if (!interrupt()) resume();
}
function interrupt() {
  outage = db.events.find((e) => e.after === index && e.after > settled) || null;
  if (!outage) return false;
  target = 'fuse';
  beam = true;
  sound(154, 32, 1.4, 0.2);
  sound(1450, 42, 0.72, 0.34, 0, true);
  const h = history.at(-1);
  modal(
    'outage',
    `${visitor().time}   /   Авария линии`,
    escapeText(outage.name),
    `<p>${escapeText(outage.text)}</p><div class="event">Фонарик включён. Найдите щиток в зале на стене напротив стойки и нажмите E.</div><p class="${h.ok ? 'good' : 'bad'}">${h.ok ? 'Последнее решение верное.' : 'Нарушение · +30 тревоги. На складе кто-то есть.'}</p>`,
    [['Найти щиток', () => route('fuse'), true]],
  );
  return true;
}
function panel() {
  if (!outage) {
    caption('Щиток 04 · Питание в норме.');
    return;
  }
  const code = outage.code;
  let progress = 0;
  modal(
    'fuse',
    'Щит 04   /   Аварийное питание',
    'Восстановить свет',
    `<p>Нажимайте тумблеры <b>в порядке, указанном на схеме</b>. Ошибка сбрасывает комбинацию.</p><div class="record"><div class="bigcode">${code.join(' · ')}</div></div><div class="switches">${[1, 2, 3, 4].map((n) => `<button data-fuse="${n}">${n}</button>`).join('')}</div><span id="relay">Введите код сверху</span>`,
    [['Отойти', closeMenu]],
  );
  for (const b of paper.querySelectorAll('[data-fuse]'))
    b.onclick = () => {
      if (+b.dataset.fuse !== code[progress]) {
        progress = 0;
        for (const q of paper.querySelectorAll('[data-fuse]')) q.classList.remove('done');
        $('relay').textContent = 'Контакт разомкнут. Начните снова.';
        sound(143, 50, 0.34, 0.14);
        return;
      }
      b.classList.add('done');
      sound(330 + 140 * progress, 620, 0.27, 0.095);
      progress++;
      $('relay').textContent = 'Контакты: ' + progress + ' / ' + code.length;
      if (progress === code.length) {
        settled = index;
        outage = null;
        beam = false;
        target = 'give';
        checkpoint();
        resume();
        chime();
        caption('Питание восстановлено. Возвращайтесь к стойке.');
      }
    };
}
// Radio pulse is a limited safe window, earned by tuning rather than spending anxiety.
function tuneRadio() {
  if (outage) {
    caption('Радио молчит. Включите питание.');
    return;
  }
  sound(2200, 260, 1.3, 0.22, 0, true);
  const channel = 88 + ((index * 7 + 9) % 19);
  modal(
    'receiver',
    'Станция «Север»   /   УКВ',
    'Радиоприёмник',
    `<p>Настройте <b>${channel} МГц</b>. Сигнал остановит существо на 20 секунд. Пока открыто меню, время не идёт.</p><div class="record"><div class="bigcode" id="fmVal"></div><input class="dial" id="fm" type="range" aria-label="Частота радио" min="87" max="108" value="87"></div>`,
    [
      [
        'Подать сигнал',
        () => {
          shield = 20;
          resume();
          chime();
          caption('Диспетчер: «Линия чиста. У вас двадцать секунд».');
        },
        true,
      ],
      ['Отойти', closeMenu],
    ],
  );
  const radio = $('fm');
  radio.oninput = () => {
    $('fmVal').textContent = radio.value + ' МГц';
    $('choices').firstChild.disabled = +radio.value !== channel;
    sound(200 + (+radio.value - 87) * 15, 320, 0.1, 0.055);
  };
  radio.oninput();
}
function stats() {
  return `<div class="stats">${[
    [score, 'Очки'],
    [history.filter((h) => h.ok).length + '/' + history.length, 'Верно'],
    [anxiety + '%', 'Тревога'],
  ]
    .map(([n, s]) => `<div class="stat"><strong>${n}</strong><small>${s}</small></div>`)
    .join('')}</div>`;
}
function records() {
  return history
    .slice()
    .reverse()
    .map(
      (h) =>
        `<div class="rule"><b>${h.ok ? '✓' : '×'}</b><span>${h.v.time} · ${escapeText(obj(h.v).name)}<br><small>${actions[h.actual]} · ${h.n}/7 проверок</small></span><span class="${h.ok ? 'good' : 'bad'}">§ ${num(db.rules.indexOf(h.rule) + 1)} ${escapeText(h.rule.title)} · ${actions[h.rule.action]}</span></div>`,
    )
    .join('');
}
function journal() {
  modal(
    'journal',
    `Отчёт   /   Серия верных решений: ${streak}`,
    'Журнал смены',
    stats() +
      '<p><small>Верно: 100 очков, +5 за проверку и до +40 за серию. Каждые три верных решения снимают 12 тревоги. Ошибка: +30. Контакт: +18. На 100 смена прервётся.</small></p>' +
      (records() || '<p>В журнале ещё нет записей.</p>'),
    [['Закрыть', closeMenu, true]],
    'file',
  );
}
function end(success) {
  const errors = history.filter((h) => !h.ok).length;
  const { title, line, audio } = ending17(success);
  if (audio) announce17(audio);
  writeLocal(saveId, null);
  const best = Math.max(Number(readLocal('bureau:best2')) || 0, score);
  writeLocal('bureau:best2', best);
  modal(
    'end',
    `${success ? '05:30' : 'ТРЕВОГА 100'}  /  Ошибок: ${errors}  /  Рекорд: ${best}`,
    title,
    `<p>${line}</p>${stats()}<p><button id="again" class="hot">Новая смена →</button></p>${records()}`,
    [],
    'file',
  );
  $('again').onclick = () => begin(false);
}

function nearby() {
  if (outside) return outsideNear17();
  let best = null,
    score = -Infinity;
  for (const [k, s] of Object.entries(stations)) {
    if (room() !== s.room || (outage && k !== 'fuse')) continue;
    const dx = s.x - p.x,
      dz = s.z - p.z,
      dist = Math.hypot(dx, dz);
    const dot = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / Math.max(0.01, dist);
    if (dist < s.range && dot > 0.58 && dot - 0.065 * dist + (target === k ? 0.055 : 0) > score) {
      score = dot - 0.065 * dist + (target === k ? 0.055 : 0);
      best = k;
    }
  }
  if (!outage && room() === 'Зал') {
    const exit = outsideNear17();
    if (exit && (!best || (best === 'fuse' && p.x > 0.87))) return exit;
  }
  return best;
}
function interact() {
  const k = nearby();
  if (newAction17(k)) return;
  if (!k && holding && checked.mirror && target === 'mirror') {
    inspect();
    return;
  }
  if (!k) {
    caption('Подойдите ближе и повернитесь к объекту.', 2);
    return;
  }
  if (k === 'radio') return tuneRadio();
  if (k === 'fuse') return panel();
  if (k === 'give') {
    talk();
    return;
  }
  if (k === 'mirror') {
    if (!holding) {
      caption('Только ваше усталое лицо.');
      return;
    }
    checked.mirror = true;
    if (!item().mirror) whisper(-0.5);
    inspect(true);
    return;
  }
  confirmAt(k);
}
function direction() {
  let { x, z, room: dest } = stations[target];
  const here = room();
  // Route across room portals instead of pointing through a solid wall.
  if (here !== dest) {
    if (here === 'Печь' || (here === 'Подсобка' && dest === 'Печь')) {
      x = -8;
      z = here === 'Печь' ? 0.4 : -0.4;
    } else if (here === 'Склад' || (here === 'Зал' && dest === 'Склад')) {
      x = here === 'Склад' ? 4.66 : 5.34;
      z = 2.4;
    } else {
      x = here === 'Зал' ? -5.34 : -4.66;
      z = 2.4;
    }
  }
  return ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][
    ((Math.round(((Math.atan2(x - p.x, p.z - z) + yaw) * 4) / PI) % 8) + 8) % 8
  ];
}
// Minimise layout work; menu state and keyboard interaction share a single source of truth.
function html(id, s) {
  const el = $(id);
  if (el.dataset.content !== s) {
    el.dataset.content = s;
    el.innerHTML = s;
  }
}
function updateHUD() {
  const k = nearby(),
    close = k === target;
  const label = {
    give: finished() ? 'Закрыть смену' : holding ? 'Выдать вещь' : 'Говорить с посетителем',
    mirror: 'Проверить отражение',
    store: 'Оставить на складе',
    burn: 'Сжечь в печи',
    radio: 'Настроить радио',
    fuse: outage ? 'Восстановить свет' : 'Проверить щиток',
  };
  label.out17 = 'Выйти на перрон · Рейс №17';
  label.return17 = 'Вернуться в бюро';
  if (outside && site17(k)) label[k] = escapeText(site17(k).name);
  html('hint', k ? `<kbd>E</kbd> ${label[k]}` : '');
  $('aim').classList.toggle('focus', !!k);
  html('clock', finished() ? '05:30' : visitor().time);
  html('room', room());
  html('count', `Обслужено: ${index} из ${visits.length} · ${score} очк.`);
  html('level', anxiety + '%');
  $('bar').firstElementChild.style.width = anxiety + '%';
  html(
    'signal',
    outage
      ? 'Нет питания'
      : shield > 0
        ? `Защита: ${Math.ceil(shield)} с`
        : haunt
          ? '<span class="bad">Шаги на складе</span>'
          : beam
            ? 'Фонарик включён'
            : 'Тихо',
  );
  const choose = holding && checked.mirror && target === 'mirror';
  const s = stations[target];
  const task = choose
    ? 'I · Выберите решение'
    : target === 'give'
      ? finished()
        ? 'Закройте смену у стойки'
        : holding
          ? 'Выдайте вещь у стойки'
          : 'Поговорите с пассажиром'
      : target === 'fuse'
        ? 'Верните свет · Щиток'
        : target === 'mirror'
          ? 'Проверьте отражение · Подсобка'
          : s.label;
  const note = holding
    ? `${escapeText(item().name)} · ${Object.keys(checked).length}/7 · I — осмотр`
    : outage
      ? 'Зал · Стена напротив стойки'
      : target === 'give'
        ? 'Зал · Окно выдачи'
        : s.room;
  html(
    'task',
    `<div class="arrow">${choose ? '✓' : close ? '◆' : direction()}</div><div><small>${note}</small><strong>${task}</strong></div>`,
  );
  if (outside) yardHUD17();
  $('panic').style.opacity = anxiety / 190 + (opts.flicker ? flash * 0.4 : 0);
}

function canStand(x, z) {
  if (outside) return floor17(x, z);
  if (z < -4.87 || z > 4.87 || x < -10.87 || x > 13.87) return false;
  return !solids.some(([a, b, c, d]) => x > a - 0.24 && x < b + 0.24 && z > c - 0.24 && z < d + 0.24);
}
const down = (key) => (keys.has(key) ? 1 : 0);
function tick(dt) {
  playTime += dt;
  ambience17();
  flash = Math.max(0, flash - dt * 0.82);
  safe -= dt;
  if ((captionTime -= dt) <= 0) $('caption').textContent = '';
  yaw += (down('ArrowLeft') - down('ArrowRight')) * dt * 2.22;
  pitch = clamp(pitch + (down('ArrowUp') - down('ArrowDown')) * dt * 1.5, -1.18, 1.12);
  const f = down('KeyW') - down('KeyS'),
    r = down('KeyD') - down('KeyA');
  const speed =
    (dt * (down('ShiftLeft') || down('ShiftRight') ? 4.48 : 3.25)) / Math.max(1, Math.hypot(r, f));
  const x = p.x + speed * (Math.cos(yaw) * r - Math.sin(yaw) * f),
    z = p.z - speed * (Math.cos(yaw) * f + Math.sin(yaw) * r);
  const oldX = p.x,
    oldZ = p.z;
  if (canStand(x, p.z)) p.x = x;
  if (canStand(p.x, z)) p.z = z;
  const motion = Math.hypot(p.x - oldX, p.z - oldZ);
  if (Math.floor((walk + motion) / 1.19) !== Math.floor(walk / 1.19)) step(0.057);
  walk += motion;
  p.y = 1.61 + Math.sin(walk * 5.28) * 0.022 + Math.sin(t * 1.9) * 0.004;
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  if (holding)
    carried[index].position.set(
      0.307 + 0.009 * Math.cos(walk * 2.6),
      -0.29 + 0.009 * Math.sin(walk * 5.28),
      -0.658,
    );
  if (hiss)
    hiss.gain.value =
      0.007 + (0.085 * (0.68 + random() * 0.52)) / (1 + Math.hypot(p.x + 2.28, p.z - 0.3));
  if (playTime > nextScare) {
    nextScare = playTime + 8 + random() * 10;
    if (random() > 0.5) whisper(random() * 2 - 1);
    else creak(random() * 2 - 1);
  }
  shield = Math.max(0, shield - dt);
  if (haunt && shield === 0) {
    prowl(dt, playTime);
    const dx = shade.position.x - p.x,
      dz = shade.position.z - p.z,
      dist = Math.hypot(dx, dz);
    if (playTime > nextFoley) {
      nextFoley = playTime + 0.63;
      shadeSound17(dx, dz, dist);
    }
    if (dist < 1.42 && safe <= 0 && (room() === 'Склад' || outside)) {
      safe = 5;
      flash = 1;
      anxiety = Math.min(100, anxiety + 18);
      whisper(0);
      sound(180, 32, 0.73, 0.28);
      caption('Оно рядом. Отойдите!  +18', 2.8);
      if (anxiety >= 100) end(false);
      else checkpoint();
    }
  }
  updateHUD();
}
function resize() {
  const aspect = innerWidth / innerHeight,
    h = Math.round(
      opts.quality === 'fine'
        ? clamp(innerHeight * 0.78, 420, 842)
        : clamp(innerHeight * 0.44, 280, 420),
    ),
    w = Math.round(h * aspect);
  renderer.setSize(w, h, false);
  camera.aspect = aspect;
  if (!running) {
    camera.fov = 50;
    camera.setViewOffset(w, h, -w * 0.203, 0, w, h);
  }
  camera.updateProjectionMatrix();
}
function render(t, dt) {
  if (!running) {
    p.set(1.05 + Math.sin(t * 0.21) * 0.056, 1.57, 1.91);
    camera.rotation.set(-0.032, 0.365, 0, 'YXZ');
  }
  const flicker = opts.flicker && Math.sin(t * 1.83) > 0.91 && Math.sin(t * 32) > 0.09 ? 0.38 : 1;
  hallLight.intensity =
    (9.6 + (opts.flicker ? random() * 0.7 : 0)) * flicker * (1 - (opts.flicker ? flash * 0.82 : 0));
  storeLight.intensity = haunt ? 6.6 + 3.8 * Math.sin(t * 3.8) : 12;
  bulb.color.setScalar(flicker);
  rain.position.y = -((t * 2.3) % 0.86);
  flameLight.intensity = opts.flicker ? 10 + random() * 4 + flash * 14 : 12;
  coals.forEach((b, i) => {
    b.scale.y = 0.23 + 0.29 * random() + 0.095 * Math.sin(3 * t + i);
    b.position.y = 0.67 + b.scale.y * 0.5;
  });
  torch.position.copy(p);
  camera.getWorldDirection(torch.target.position);
  torch.target.position.add(p);

  alarmGlass.color.set(haunt ? '#ff3909' : '#401d0c');
  if (!finished()) {
    const head = customers[index].getObjectByName('head');
    head.rotation.y = clamp(Math.atan2(p.x, p.z + 0.92), -0.62, 0.62);
    head.rotation.z = 0.045 * Math.sin(t * 0.59) + (index % 4) * 0.027;
    head.position.y = 1.69 + (index % 4) * 0.017 + 0.008 * Math.sin(t * 1.96);
  }
  atmosphere(t, flicker);
  expression17(t);
  exteriorFrame17(t);
  draw17(t);
}
const grain = $('snow').getContext('2d'),
  pixels = grain.createImageData(240, 140),
  rgba = new Uint32Array(pixels.data.buffer);
let last = 0,
  lastGrain = 0;
function loop(now) {
  // Do not redraw the world behind opaque dialogs. The turntable has its own renderer.
  if (screen !== 'play' && screen !== 'title' && now - last < 32) {
    requestAnimationFrame(loop);
    return;
  }
  const dt = clamp((now - last) / 1000, 0, 0.075);
  last = now;
  t += dt;
  if (screen === 'play') tick(dt);
  if (now - lastGrain > 87) {
    lastGrain = now;
    for (let i = 0; i < rgba.length; i++) rgba[i] = 0xff000000 + 0x10101 * ((Math.random() * 225) | 0);
    grain.putImageData(pixels, 0, 0);
  }
  if (
    screen === 'play' ||
    screen === 'title' ||
    screen === 'outage' ||
    screen === 'end' ||
    screen === 'options'
  )
    render(t, dt);
  else if (screen === 'clue17') viewClue17(dt);
  else if (screen === 'inspect') showModel(index, dt, $('viewer').dataset.mirror === 'yes');
  requestAnimationFrame(loop);
}
$('start').onclick = resumable ? askRestart : () => begin(false);
$('continue').onclick = () => begin(true);
$('options').onclick = settings;
$('guide').onclick = guide;
world.onmousedown = (e) => {
  if (screen === 'play' && e.button === 0) {
    dragLook = true;
    if (!document.pointerLockElement) grab();
  }
};
window.onmouseup = () => (dragLook = false);
document.addEventListener('mousemove', (e) => {
  if (screen !== 'play' || (!dragLook && document.pointerLockElement !== world)) return;
  yaw -= e.movementX * 0.00255 * opts.sensitivity;
  pitch = clamp(pitch - e.movementY * 0.0024 * opts.sensitivity, -1.18, 1.12);
});
document.addEventListener('pointerlockchange', () => {
  if (lockedBefore && !document.pointerLockElement && screen === 'play')
    caption('Клик — захватить мышь · P — пауза', 2.8);
  lockedBefore = document.pointerLockElement === world;
});
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const k = e.code;
  if (k === 'KeyB' && ['case17', 'clue17', 'play'].includes(screen)) {
    if (screen === 'case17') closeMenu();
    else {
      chosen17 = screen === 'clue17' ? current17 : null;
      caseFile17();
    }
    return;
  }
  if (screen === 'inspect' && k === 'KeyR') {
    rules();
    return;
  }
  if (screen === 'journal' && k === 'KeyJ') {
    closeMenu();
    return;
  }
  if (screen !== 'play') {
    if (k === 'Escape' && ['uv', 'decision', 'rules'].includes(screen) && holding) {
      inspect();
      return;
    }
    if (
      k === 'Escape' ||
      (k === 'KeyP' && screen === 'guide') ||
      (k === 'KeyQ' && screen === 'map') ||
      (k === 'KeyR' && screen === 'rules') ||
      (k === 'KeyI' && screen === 'inspect')
    )
      closeMenu();
    return;
  }
  keys.add(k);
  if (k === 'KeyJ') journal();
  else if (k === 'KeyF') {
    beam = !beam;
    sound(1900, 560, 0.095, 0.11, 0, true);
    caption(beam ? 'Фонарик включён' : 'Фонарик выключен', 1.2);
  } else if (k === 'KeyE') interact();
  else if (k === 'KeyI') inspect();
  else if (k === 'KeyR') rules();
  else if (k === 'KeyQ') mapPage();
  else if (k === 'KeyP' || k === 'Escape') guide();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => {
  keys.clear();
  if (screen === 'play') guide();
});
window.addEventListener('resize', resize);
applyPrefs();
updateActors();
resize();
requestAnimationFrame(loop);
