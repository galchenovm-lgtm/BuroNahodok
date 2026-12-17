// Entire soundtrack generated locally. Audio starts only after a user gesture.
let ctx,
  master,
  hiss,
  buffer,
  quiet = false;
function startSound() {
  if (ctx) {
    ctx.resume();
    return;
  }
  if (!window.AudioContext) return;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = quiet ? 0 : 0.63;
  master.connect(ctx.destination);
  buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let j = 0; j < samples.length; j++) samples[j] = Math.random() * 2 - 1;
  for (const freq of [49, 50.4, 97]) {
    const src = ctx.createOscillator(),
      g = ctx.createGain();
    src.frequency.value = freq;
    g.gain.value = 0.022;
    src.connect(g).connect(master);
    src.start();
  }
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  src.buffer = buffer;
  src.loop = true;
  filter.type = 'bandpass';
  filter.frequency.value = 1440;
  hiss = ctx.createGain();
  hiss.gain.value = 0.022;
  src.connect(filter).connect(hiss).connect(master);
  src.start();
}
function sound(freq, end, duration, vol, delay = 0, noise = false, pan = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const g = ctx.createGain(),
    p = typeof pan === 'object' ? panner17(pan) : ctx.createStereoPanner();
  if (typeof pan === 'number') p.pan.value = clamp(pan, -1, 1);
  g.gain.setValueAtTime(0.00001, t);
  g.gain.linearRampToValueAtTime(vol, t + Math.min(duration / 4, 0.045));
  g.gain.exponentialRampToValueAtTime(0.00001, t + duration);
  g.connect(p).connect(master);
  let src, mod;
  if (noise) {
    src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    mod = ctx.createBiquadFilter();
    mod.type = 'bandpass';
    mod.Q.value = 2;
    src.connect(mod).connect(g);
  } else {
    src = mod = ctx.createOscillator();
    src.connect(g);
  }
  mod.frequency.setValueAtTime(freq, t);
  mod.frequency.exponentialRampToValueAtTime(end, t + duration);
  src.start(t);
  src.stop(t + duration + 0.03);
}
function step(vol, pan = 0) {
  sound(99, 33, 0.29, vol, 0, false, pan);
  sound(580, 135, 0.32, vol, 0.025, true, pan);
}
function chime() {
  sound(988, 976, 1.7, 0.09);
  sound(1482, 1464, 1.3, 0.04, 0.04);
}
function creak(pan) {
  for (let i = 0; i < 9; i++) sound(200 + i * 26, 250 + i * 18, 0.32, 0.019, 0.067 * i, false, pan);
}
function whisper(pan) {
  // Overlapping consonant bursts and breathy formants, repeated as a distant echo.
  for (let j = 0; j < 2; j++)
    for (const [delay, freq, end, len, vol] of [
      [0, 5100, 3200, 0.22, 0.13],
      [0.09, 610, 330, 0.44, 0.23],
      [0.1, 2320, 1700, 0.32, 0.105],
      [0.36, 3000, 4900, 0.61, 0.14],
      [0.63, 740, 460, 0.44, 0.17],
      [0.68, 1720, 800, 0.58, 0.11],
    ])
      sound(
        freq,
        end,
        len,
        vol / (j * 3 + 1),
        delay + j * 0.38,
        true,
        typeof pan === 'object' ? pan : pan * (j ? -1 : 1),
      );
}
function listen(type) {
  if (extraSound(type)) return;
  if (type === 'voice') whisper(0.15);
  else if (type === 'water') {
    for (let i = 0; i < 7; i++) sound(330 + i * 51, 820, 0.18, 0.048, i * 0.087);
    sound(310, 220, 1.3, 0.32, 0, true);
  } else {
    sound(2500, 900, 0.13, 0.29, 0, true);
    sound(1590, 330, 0.15, 0.28, 0.19, true);
  }
}
function extraSound(type) {
  if (type === 'tick') {
    for (let j = 0; j < 6; j++) sound(j % 2 ? 730 : 1250, 310, 0.094, 0.18, j * 0.31, true);
    return true;
  }
  if (type === 'ring') {
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 6; k++) sound(1030 + (k % 2) * 315, 783, 0.22, 0.07, 0.08 * k + j * 0.84);
    return true;
  }
  if (type === 'paper') {
    for (let i = 0; i < 4; i++) sound(3400, 800, 0.28, 0.14, 0.12 * i, true);
    return true;
  }
  return false;
}
