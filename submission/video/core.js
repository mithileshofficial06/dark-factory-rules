/* Core: timing helpers, text effects, lamps, camera, HUD, captions, transitions, render loop. */
const W = 1920, H = 1080;
const S = {}; TL.scenes.forEach((s, i) => { S[s.id] = s; s.index = i; });
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const P = (t, a, d) => clamp((t - a) / d);
const E = {
  lin: t => t,
  outCubic: t => 1 - Math.pow(1 - t, 3),
  inCubic: t => t * t * t,
  inOutCubic: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  outQuint: t => 1 - Math.pow(1 - t, 5),
  outExpo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
  inOutExpo: t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
  outBack: t => { const c1 = 1.6, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
const rnd = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const fmt = n => Math.round(n).toLocaleString('en-US');

/* word cue: absolute time of the nth word in a scene that starts with `word` */
const norm = w => w.toLowerCase().replace(/[^\w'-]/g, '');
function at(id, word, n = 1, end = false) {
  let c = 0;
  for (const w of S[id].words) {
    if (norm(w.w).startsWith(word.toLowerCase())) { c++; if (c === n) return end ? w.t + w.d : w.t; }
  }
  throw new Error(`cue not found: ${id} / ${word} / ${n}`);
}

/* sound cues collected for the audio mix */
const CUES = [];
function cue(t, type, g = 1) { CUES.push({ t: +t.toFixed(3), type, g }); }

/* DOM helpers */
function h(tag, cls, html, style) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  if (style) e.style.cssText = style;
  return e;
}
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
function css(e, o) { for (const k in o) e.style[k] = o[k]; }
function show(e, a) { e.style.opacity = a; e.style.visibility = a <= 0.001 ? 'hidden' : 'visible'; }

/* split a text element into character spans */
function split(e) {
  if (e._ch) return e._ch;
  const nodes = [...e.childNodes];
  e.textContent = '';
  const spans = [];
  for (const nd of nodes) {
    const txt = nd.textContent;
    const cls = nd.nodeType === 1 ? nd.className : '';
    for (const c of txt) {
      const s = h('span', 'ch' + (cls ? ' ' + cls : ''));
      s.textContent = c === ' ' ? ' ' : c;
      e.appendChild(s); spans.push(s);
    }
  }
  e._ch = spans;
  return spans;
}
/* characters rise from a mask line */
function rise(e, t, t0, o = {}) {
  const { dur = .7, stagger = .028, y = 110, out = null, outDur = .35 } = o;
  const ch = split(e);
  ch.forEach((s, i) => {
    let p = E.outExpo(P(t, t0 + i * stagger, dur));
    let ty = (1 - p) * y;
    if (out !== null) { const q = E.inCubic(P(t, out + i * stagger * .4, outDur)); ty -= q * y; p *= 1 - q; }
    s.style.transform = `translateY(${ty}%)`;
    s.style.opacity = p > 0.001 ? 1 : 0;
  });
}
/* characters fade and slide in (no mask) */
function fadeChars(e, t, t0, o = {}) {
  const { dur = .5, stagger = .02, dx = 0, dy = 18 } = o;
  split(e).forEach((s, i) => {
    const p = E.outCubic(P(t, t0 + i * stagger, dur));
    s.style.opacity = p; s.style.transform = `translate(${(1 - p) * dx}px, ${(1 - p) * dy}px)`;
  });
}
/* typewriter */
function type(e, text, t, t0, cps = 38, caret = true) {
  const n = Math.floor(clamp((t - t0) * cps, 0, text.length));
  const blink = caret && (n < text.length || Math.floor(t * 2.2) % 2 === 0) && t >= t0;
  e.textContent = text.slice(0, n) + (blink ? '█' : '');
  return n >= text.length;
}
/* split-flap board */
const FLAPSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/%-+';
function flap(e, text, t, t0, o = {}) {
  const { per = .045, spin = .5 } = o;
  if (!e._cells || e._text !== text) {
    e.innerHTML = ''; e._text = text;
    e._cells = [...text].map(() => { const d = h('span', 'flap'); e.appendChild(d); return d; });
  }
  [...text].forEach((c, i) => {
    const st = t0 + i * per, cell = e._cells[i];
    if (c === ' ') { cell.textContent = ' '; cell.style.visibility = 'hidden'; return; }
    cell.style.visibility = 'visible';
    if (t < st) { cell.textContent = ' '; cell.classList.remove('spin'); cell.style.opacity = .35; return; }
    cell.style.opacity = 1;
    if (t >= st + spin) { cell.textContent = c; cell.classList.remove('spin'); }
    else { const k = Math.floor((t - st) * 34); cell.textContent = FLAPSET[(k * 7 + i * 11) % FLAPSET.length]; cell.classList.add('spin'); }
  });
}
/* stamp slam */
function stamp(e, t, t0, rot = -8) {
  const p = P(t, t0, .22);
  if (t < t0) { show(e, 0); return; }
  const sc = lerp(2.6, 1, E.outCubic(p));
  const settle = t > t0 + .22 ? 1 + Math.sin((t - t0 - .22) * 40) * Math.exp(-(t - t0 - .22) * 14) * .03 : 1;
  show(e, clamp(p * 1.6));
  e.style.transform = `rotate(${rot}deg) scale(${sc * settle})`;
}
/* number counter */
function count(e, to, t, t0, dur = 1.2, f = fmt) { e.textContent = f(to * E.outExpo(P(t, t0, dur))); }

/* lamps: intensity with ignition flicker and sodium warm-up */
function makeLamp(x, rgb, color, wire = 40, cone = 900) {
  const l = h('div', 'lamp', '<div class="wire"></div><div class="cone"></div><div class="pool"></div><div class="shade"></div><div class="lip"></div><div class="bulb"></div>');
  l.style.left = x + 'px';
  l.style.setProperty('--wire', wire + 'px'); l.style.setProperty('--cone', cone + 'px');
  l.style.setProperty('--rgb', rgb); l.style.setProperty('--c', color);
  l._parts = { bulb: $('.bulb', l), cone: $('.cone', l), pool: $('.pool', l), shade: $('.shade', l) };
  return l;
}
function lampLevel(t, ton, toff = Infinity, seed = 0) {
  if (t < ton) return 0;
  let v;
  const d = t - ton;
  if (d < .55) v = rnd(Math.floor(d * 26), seed + 3) > .42 ? (.55 + .45 * rnd(Math.floor(d * 26), seed)) : .06;
  else v = Math.min(1, .82 + d * .5) * (.97 + .03 * Math.sin(t * 37 + seed));
  if (t >= toff) { const q = t - toff; v *= q < .12 ? (rnd(Math.floor(q * 60), seed) > .5 ? .6 : .2) : 0; }
  return v;
}
function setLamp(l, v) {
  const p = l._parts;
  p.bulb.style.opacity = .08 + .92 * v;
  p.bulb.style.filter = `saturate(${.6 + .4 * v}) brightness(${.5 + .7 * v})`;
  p.cone.style.opacity = v;
  p.pool.style.opacity = v;
  p.shade.style.filter = `brightness(${.7 + .6 * v})`;
}

/* camera over a footage still: keys [{t, r:[x,y,w,h], d}] in image pixels */
function camRect(t, keys) {
  let r = keys[0].r;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (t < k.t) break;
    const p = E.inOutCubic(P(t, k.t, k.d || 1.1));
    const a = keys[i - 1].r;
    // interpolate zoom in log space for an even feel
    const s0 = Math.log(a[2]), s1 = Math.log(k.r[2]);
    const wv = Math.exp(lerp(s0, s1, p));
    const hv = a[3] / a[2] * (1 - p) + k.r[3] / k.r[2] * p;
    const cx = lerp(a[0] + a[2] / 2, k.r[0] + k.r[2] / 2, p), cy = lerp(a[1] + a[3] / 2, k.r[1] + k.r[3] / 2, p);
    r = [cx - wv / 2, cy - wv * hv / 2, wv, wv * hv];
  }
  return r;
}
function applyCam(img, iw, ih, pw, ph, r) {
  const s = Math.min(pw / r[2], ph / r[3]);
  const vw = pw / s, vh = ph / s;
  let cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
  cx = vw >= iw ? iw / 2 : clamp(cx, vw / 2, iw - vw / 2);
  cy = vh >= ih ? ih / 2 : clamp(cy, vh / 2, ih - vh / 2);
  const ox = pw / 2 - cx * s, oy = ph / 2 - cy * s;
  img.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`;
  return { s, ox, oy, map: (x, y) => [ox + x * s, oy + y * s] };
}
function placeSpot(spot, cam, r, pad = 8) {
  const [x, y] = cam.map(r[0], r[1]);
  css(spot, { left: (x - pad) + 'px', top: (y - pad) + 'px', width: (r[2] * cam.s + 2 * pad) + 'px', height: (r[3] * cam.s + 2 * pad) + 'px' });
}
function corners(parent, x, y, w, hgt, size = 26, wgt = 3, color = 'var(--sodium)') {
  const out = [];
  [[0, 0, 'Top', 'Left'], [1, 0, 'Top', 'Right'], [0, 1, 'Bottom', 'Left'], [1, 1, 'Bottom', 'Right']].forEach(([cx, cy, v, hz]) => {
    const c = h('div', 'corner');
    css(c, { left: (x + cx * w - (cx ? size : 0)) + 'px', top: (y + cy * hgt - (cy ? size : 0)) + 'px', width: size + 'px', height: size + 'px', borderColor: color });
    c.style['border' + v + 'Width'] = wgt + 'px'; c.style['border' + hz + 'Width'] = wgt + 'px';
    parent.appendChild(c); out.push(c);
  });
  return out;
}

/* images used by scenes: preloaded and decoded before rendering */
const IMG = {};
function img(src) {
  if (!IMG[src]) { const i = new Image(); i.src = src; IMG[src] = i; }
  return IMG[src];
}

/* scene registry */
const SCENES = [];
function scene(id, build) {
  const s = S[id];
  const root = h('div', 'scene'); root.id = 'sc-' + id;
  $('#scenes').appendChild(root);
  const update = build(root, s);
  SCENES.push({ id, s, root, update });
}

/* chapter tag */
function chapter(root, n, title) {
  const c = h('div', 'chap', `<div class="n">${n}</div><div class="t">${title}</div><div class="rule"></div>`);
  root.appendChild(c);
  const nEl = $('.n', c), tEl = $('.t', c), rule = $('.rule', c);
  return (t, t0) => {
    rise(nEl, t, t0, { y: 100, dur: .6 });
    fadeChars(tEl, t, t0 + .12, { dx: -14, dy: 0, stagger: .025 });
    rule.style.transform = `scaleX(${E.outExpo(P(t, t0 + .1, 1.2))})`;
  };
}

/* ---------- HUD ---------- */
const CHAPTERS = { brief: '01 / THE BRIEF', crew: '02 / THE CREW', line: '03 / THE LINE', room: '04 / THE ROOM',
  caught: '05 / CAUGHT', output: '06 / THE OUTPUT', bill: '07 / THE BILL' };
const SEATCOL = [['LEAD', 'var(--sodium)'], ['BUILDER', 'var(--halide)'], ['EXAMINER', 'var(--verd)'], ['BREAKER', 'var(--ember)'], ['ANALYST', 'var(--mercury)']];
(function buildHud() {
  const hud = $('#hud');
  hud.innerHTML = `<div class="brand"><span class="s">EXPOSURE FACTORY</span><span class="m">LIGHTS-OUT LINE · RUN 7</span></div>
    <div class="seats">${SEATCOL.map(([n, c]) => `<span style="--c:${c}"><i></i>${n}</span>`).join('')}</div>
    <div class="chapter"></div><div class="prog">${'<b></b>'.repeat(7)}</div>`;
  corners(hud, 24, 24, 1872, 1032, 18, 2, 'rgba(255,158,27,.45)');
})();
function updateHud(t) {
  const hud = $('#hud');
  const inA = E.outCubic(P(t, S.brief.start + .3, .8));
  const outA = 1 - P(t, S.outro.start - .2, .4);
  show(hud, Math.min(inA, outA));
  const cur = TL.scenes.find(s => t >= s.start && t < s.end) || TL.scenes[0];
  $('.chapter', hud).textContent = CHAPTERS[cur.id] || '';
  const order = Object.keys(CHAPTERS);
  const idx = order.indexOf(cur.id);
  $$('.prog b', hud).forEach((b, i) => b.classList.toggle('on', i <= idx));
}

/* ---------- captions ---------- */
const PHRASES = TL.scenes.flatMap(s => s.phrases.map(p => ({ ...p, id: s.id })));
let capCurrent = null;
function updateCaptions(t) {
  const cap = $('#cap'), bar = $('#capbar');
  const p = PHRASES.find(q => t >= q.t - .08 && t < q.e + .28);
  if (!p) { show(cap, 0); bar.style.width = '0px'; capCurrent = null; return; }
  if (capCurrent !== p) {
    cap.innerHTML = p.words.map(w => `<span class="w">${w.w.replace(/&/g, '&amp;')}</span> `).join('');
    capCurrent = p;
  }
  const spans = $$('.w', cap);
  p.words.forEach((w, i) => {
    const s = spans[i];
    s.classList.toggle('said', t >= w.t + w.d * .6);
    s.classList.toggle('now', t >= w.t && t < w.t + Math.max(w.d, .12));
  });
  const a = Math.min(E.outCubic(P(t, p.t - .08, .14)), 1 - P(t, p.e + .14, .14));
  show(cap, a);
  cap.style.transform = `translateX(-50%) translateY(${(1 - a) * 8}px)`;
  bar.style.width = (cap.offsetWidth * clamp((t - p.t) / (p.e - p.t))) + 'px';
  show(bar, a);
}

/* ---------- transitions ---------- */
(function buildShutter() {
  const sh = $('#shutter');
  sh.innerHTML = '<div class="slat"></div>'.repeat(13) + '<div class="hz"></div>';
})();
const BOUNDS = TL.scenes.slice(1).map(s => ({ t: s.start, kind: s.id === 'caught' ? 'hazard' : 'shutter' }));
BOUNDS.forEach(b => {
  if (b.kind === 'shutter') { cue(b.t - .44, 'shutter'); cue(b.t, 'clunk', .9); }
  else { cue(b.t - .55, 'whoosh', 1.1); cue(b.t, 'clunk', .6); }
});
function updateTransitions(t) {
  let y = -1130, hx = -3200;
  for (const b of BOUNDS) {
    if (b.kind === 'shutter' && t > b.t - .45 && t < b.t + .7) {
      if (t < b.t) y = lerp(-1130, -40, E.inCubic(P(t, b.t - .45, .45)));
      else if (t < b.t + .1) y = -40;
      else y = lerp(-40, -1130, E.inOutCubic(P(t, b.t + .1, .6)));
    }
    if (b.kind === 'hazard' && t > b.t - .6 && t < b.t + .6) hx = lerp(-3200, 2100, E.inOutCubic(P(t, b.t - .6, 1.2)));
  }
  $('#shutter').style.transform = `translateY(${y}px)`;
  $('#hazard').style.transform = `translateX(${hx}px)`;
  const end = TL.duration;
  $('#black').style.opacity = Math.max(1 - P(t, 0, .35), P(t, end - .9, .85));
}

/* ---------- dust and grain ---------- */
const dust = $('#dust').getContext('2d');
const DUST = Array.from({ length: 110 }, (_, i) => ({
  x: rnd(i, 1) * W, y: rnd(i, 2) * H, vx: (rnd(i, 3) - .5) * 9, vy: -4 - rnd(i, 4) * 10, r: .6 + rnd(i, 5) * 1.8, a: .05 + rnd(i, 6) * .18, f: rnd(i, 7) * 6 }));
function updateDust(t) {
  dust.clearRect(0, 0, W, H);
  for (const d of DUST) {
    const x = ((d.x + d.vx * t + Math.sin(t * .3 + d.f) * 14) % W + W) % W;
    const y = ((d.y + d.vy * t) % H + H) % H;
    dust.fillStyle = `rgba(255,190,110,${d.a * (.6 + .4 * Math.sin(t * 1.3 + d.f))})`;
    dust.beginPath(); dust.arc(x, y, d.r, 0, Math.PI * 2); dust.fill();
  }
}
const gctx = $('#grain').getContext('2d');
const gimg = gctx.createImageData(960, 540);
function updateGrain(frame) {
  let s = (frame * 2654435761) >>> 0 || 1;
  const d = gimg.data;
  for (let i = 0; i < d.length; i += 4) {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    const v = s & 255;
    d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
  }
  gctx.putImageData(gimg, 0, 0);
}

/* ---------- render ---------- */
let pendingDecode = [];
function needDecode(p) { pendingDecode.push(p); }
window.__render = async function (t, frame) {
  for (const sc of SCENES) {
    const vis = t >= sc.s.start && t < sc.s.end;
    sc.root.style.display = vis ? 'block' : 'none';
    if (vis) sc.update(t);
  }
  updateHud(t); updateCaptions(t); updateTransitions(t); updateDust(t); updateGrain(frame == null ? Math.floor(t * 60) : frame);
  if (pendingDecode.length) { const p = pendingDecode; pendingDecode = []; await Promise.all(p).catch(() => {}); }
  return true;
};
window.__ready = async function () {
  const want = ['800 40px Stencil', '900 40px Shoulders', '400 20px Plex', '600 20px Plex', '400 20px Bahn'];
  await Promise.all(want.map(f => document.fonts.load(f).catch(() => [])));
  await document.fonts.ready;
  const fonts = want.map(f => [f, document.fonts.check(f) && [...document.fonts].some(ff => ff.status === 'loaded' && f.includes(ff.family))]);
  const imgs = await Promise.all(Object.entries(IMG).map(([k, i]) => i.decode().then(() => [k, true]).catch(() => [k, false])));
  const bad = [...fonts, ...imgs].filter(x => !x[1]).map(x => x[0]);
  return { duration: TL.duration, fps: TL.fps, cues: CUES, bad };
};
