const $ = s => document.querySelector(s), cv = $('#c'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, PER = 12;
const LOCK = '<svg class="lk" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0110 0v3"/><rect x="5" y="11" width="14" height="10" rx="2"/></svg>', BACK = '<path d="M15 5l-7 7 7 7"/>', GEAR = '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>';
const STAR = 'M12 2.5l2.9 6.2 6.8.8-5 4.6 1.3 6.7-6-3.4-6 3.4 1.3-6.7-5-4.6 6.8-.8z', starRow = n => '<span class="st">' + [1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'f' : ''}"><path d="${STAR}"/></svg>`).join('') + '</span>';
let save = { best: {}, days: {}, rush: 0, fin: 0, seen: 0, snd: true, mus: true, vib: true }; try { save = { ...save, ...JSON.parse(localStorage.levelHeaded2 || '{}') }; } catch { }
const store = () => { try { localStorage.levelHeaded2 = JSON.stringify(save); } catch { } };
const buzz = p => { if (save.vib) try { navigator.vibrate?.(p); } catch { } };
const total = () => Object.values(save.best).reduce((a, b) => a + b, 0), done = () => Object.keys(save.best).length, openTo = () => Math.min(LEVELS.length - 1, done() + 2), nextUp = () => { const i = LEVELS.findIndex((_, i) => !save.best[i]); return i >= 0 ? i : LEVELS.findIndex((_, i) => save.best[i] < 3); }, finished = () => done() === LEVELS.length;
// ---- days
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, dayAdd = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dailyOf = d => DAILY[((Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 5)) / 864e5)) % 364 + 364) % 364], dayRoom = d => ROOMS[[0, 1, 2, 3, 4, 5, 6][(d.getDay() + 6) % 7]];
function streak() { let n = 0, d = new Date(); if (!save.days[dayKey(d)]?.on) d = dayAdd(d, -1); while (save.days[dayKey(d)]?.on) { n++; d = dayAdd(d, -1); } return n; }

const HOME = { arms: [{ hooks: [-3, -1], drop: 2.5 }, { parent: 0, x: 2, hooks: [-2, 1], drop: 2.7 }, { parent: 1, x: 2, hooks: [-1, 1], drop: 2.4 }], pieces: [], fixed: [{ a: 0, x: -3, w: 5 }, { a: 0, x: -1, w: -1 }, { a: 1, x: -2, w: 3 }, { a: 1, x: 1, w: 2 }, { a: 2, x: -1, w: 1 }, { a: 2, x: 1, w: 1 }] };
let W, H, screen = 'home', mode = 'level', idx = 0, day = null, L, slots, room, S, u, cx, top_, shelfY, ceil = 66, last = 0, solCache, rush = null, bits = [];
const turned = matchMedia('(max-height:460px) and (orientation:landscape)');      // the Turn your phone screen stops the clock
const cat = { mood: 'calm', until: 0, hop: 0, look: [0, 0], x: 0, y: 0, s: 60 };

function load(level, r) {
  L = level; room = r; slots = Core.slotsOf(L); solCache = null; bits = [];
  S = { place: L.pieces.map(() => -1), mid: Core.mid0(L), mv: Core.mid0(L), hist: [], moves: 0, hints: 0, th: L.arms.map(() => 0), v: L.arms.map(() => 0), off: L.pieces.map(() => [0, 0]), pos: [], sw: slots.map(() => [0, 0]), tag: slots.map(() => 0), drag: null, slide: null, sel: -1, cur: -1, calmT: 0, won: false, yaw: 0, spin: 0, t: 0, even: [], slid: false };
  const s = document.body.style; s.setProperty('--wall', r.wall); s.setProperty('--floor', r.floor); s.setProperty('--ink', r.ink); s.setProperty('--on', r.on);
  $('meta[name=theme-color]').content = r.wall; layout(); render();
}
function layout() {
  const d = Math.min(2.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
  if (screen !== 'game') { const wide = W > 900, free = wide ? H : H - $('.foot').offsetHeight; u = Math.min(wide ? (W - 640) / 9.2 : W / 6.6, free / 10.2, 92); cx = wide ? W - 5.8 * u : W * .43; top_ = wide ? H * .04 : 0; shelfY = H + 99; return; }
  ceil = $('#tip').textContent ? 66 + $('#tip').offsetHeight + 6 : 66;
  const b = Core.bounds(L), sh = Math.min(200, Math.max(118, H * .185)); shelfY = H - 64 - sh;
  const A0 = L.arms[0], sl = A0.slide ? 1 : 0, span = sl + Math.max(...A0.hooks.map(Math.abs), ...L.arms.filter(a => a.parent === 0).map(a => Math.abs(a.x))), rise = Math.max(0, span * Math.sin(Core.MAX) + (L.pieces.concat(L.fixed || []).some(p => p.w < 0) ? 2.3 : A0.caps ? 1 : .55) - A0.drop);
  u = Math.min(W / 2 / b.w, (shelfY - ceil - 6) / (b.h + rise), 84); cx = W / 2; top_ = ceil + rise * u + Math.max(0, shelfY - ceil - 6 - (b.h + rise) * u) * .35;
  cat.s = Math.min(78, Math.max(46, H * .068)); cat.x = W - cat.s * .75; cat.y = shelfY + 2;
}
const armSpin = a => S.yaw * (a % 2 ? -1 : 1);
function pose() {
  const piv = [], hook = [], at = (a, x) => { const t = S.th[a], d = (x - S.mv[a]) * u; return { x: piv[a].x + Math.cos(t) * d * Math.cos(armSpin(a)), y: piv[a].y + Math.sin(t) * d }; };
  L.arms.forEach((A, a) => { if (!a) piv[0] = { x: cx, y: top_ + A.drop * u }; else { const q = at(A.parent, A.x); piv[a] = { x: q.x, y: q.y + A.drop * u }; } });
  slots.forEach((s, i) => hook[i] = at(s.a, s.x)); return { piv, hook, at };
}
function hang(h, s, p, i) {                       // centre of a piece hung on a hook, with its swing
  const r = Core.pieceR(p) * u, f = p.w < 0 && !p.sealed ? -1 : 1, len = (f < 0 ? .6 : Core.string(s.x)) * u, a = S.sw[i][0] * f;
  return { x: h.x + Math.sin(a) * (len + r), y: h.y + f * Math.cos(a) * (len + r), tx: h.x + Math.sin(a) * len, ty: h.y + f * Math.cos(a) * len, rot: -a * f };
}
const shelfH = () => H - 64 - shelfY;
function shelfSpot(i) {                            // big things get more room, so neighbours never overlap
  const wide = L.pieces.map(p => 2 * Math.max(.5, Core.pieceR(p))), sum = wide.reduce((a, b) => a + b, 0), n = wide.length, k = Math.min(Math.max(u, 48), (shelfH() - 26) / 1.9, (W - 16 - 6 * n) / sum), pad = Math.min((W - 16 - sum * k) / n, Math.max(24, u * .7)), full = sum * k + pad * n;
  let x = (W - full) / 2; for (let j = 0; j < i; j++) x += wide[j] * k + pad; return { x: x + (wide[i] * k + pad) / 2, y: shelfY + shelfH() / 2, k };
}
const weighNow = () => Core.weigh(L, slots, S.place, S.mid);

function step(dt) {
  S.t += dt; const w = weighNow(); let busy = 0;
  L.arms.forEach((_, a) => {
    const breeze = calm ? 0 : Math.sin(S.t * .8 + a * 2) * .004, goal = Core.tilt(w.tor[a], w.tot[a]) + (screen === 'home' ? breeze * 6 : 0), acc = (goal - S.th[a]) * 26 - S.v[a] * (calm ? 9 : S.drag?.moved ? 8 : S.waiting ? (mode === "rush" ? 9 : 7.5) : 2.3);
    if (mode === 'rush' && S.drag?.moved) S.v[a] = 0; else S.v[a] += acc * dt; S.th[a] += S.v[a] * dt;   // in Rush the bar holds still while you aim
    if (!S.slide || S.slide.a !== a) S.mv[a] += (S.mid[a] - S.mv[a]) * (1 - Math.exp(-dt * 18)); busy = Math.max(busy, Math.abs(S.v[a]), Math.abs(goal - S.th[a]) * 2, Math.abs(S.mid[a] - S.mv[a]));
    slots.forEach((s, i) => { if (s.a === a) { const q = S.sw[i]; q[1] += (-30 * q[0] - 2 * q[1] - acc * .22 * Math.sign(s.x - S.mid[a] || 1) + breeze * 3) * dt; q[0] = Math.max(-.6, Math.min(.6, q[0] + q[1] * dt)); } });
    const even = ticked(a, w); if (even && !S.even[a] && screen === 'game' && S.moves) { S.even[a] = true; Snd.even(); } if (!even) S.even[a] = false;
  });
  S.tag.forEach((q, i) => S.tag[i] = Math.max(0, q - dt * 2)); S.off.forEach(o => { const k = Math.exp(-dt * 16); o[0] *= k; o[1] *= k; });
  bits = bits.filter(b => { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; return (b.t -= dt) > 0; });
  if (screen === 'game' && !S.won && !S.drag && !S.slide && (S.moves || S.slid) && S.place.every(p => p >= 0) && w.tor.every(t => t === 0)) { S.calmT = busy < (mode === 'rush' ? .4 : .12) ? S.calmT + dt : 0; S.waiting = (S.waiting || 0) + dt; if (S.calmT > (mode === 'rush' ? .03 : .12) || S.waiting > .6) win(); } else S.waiting = 0;
  if (S.won && S.spin < 1 && !calm && mode !== 'rush') { S.spin = Math.min(1, S.spin + dt / 4.2); const e = S.spin < .5 ? 2 * S.spin ** 2 : 1 - (-2 * S.spin + 2) ** 2 / 2; S.yaw = e * Math.PI * 4; }
  if (screen === 'home' && !calm) S.yaw = Math.sin(S.t * .25) * .5;
  if (rush && screen === 'game' && !S.won && !rush.over && rush.go && !turned.matches) { const b = Math.ceil(rush.left); rush.left -= dt; const c = Math.ceil(rush.left); if (c !== b) { clockText(); if (c <= 5 && c > 0) Snd.tick(); } if (rush.left <= 0) rushOver(); }
  // Plumb follows whatever is moving
  const d = S.drag?.moved ? S.drag : null, lo = L.arms.length - 1, tx = d ? d.x : cx, ty = d ? d.y : top_ + 200, a = Math.atan2(ty - (cat.y - cat.s * .76), tx - cat.x), k = 1 - Math.exp(-dt * 9); cat.look[0] += (Math.cos(a) - cat.look[0]) * k; cat.look[1] += (Math.sin(a) - cat.look[1]) * k;
  if (S.t > cat.until) cat.mood = 'calm'; cat.hop = cat.mood === 'happy' && !calm ? Math.abs(Math.sin(S.t * 7)) * Math.max(0, Math.min(1, (cat.until - S.t) / 1.5)) * .5 : 0;
}
const feel = (m, s) => { cat.mood = m; cat.until = S.t + s; };
// The tick is a promise: everything is hung, this bar is level, and it has stopped leaning.
const ticked = (a, w) => S.won || S.place.every(p => p >= 0) && w.tor[a] === 0 && Math.abs(S.th[a]) < .035;
const tooBig = (i, p) => i >= 0 && !p.sealed && !Core.holds(slots[i], p.w);
function render() {
  wallLight(g, W, H, room); const game = screen === 'game';
  if (game) { g.fillStyle = room.floor; g.fillRect(0, shelfY, W, H - shelfY); plumb(g, cat.x, cat.y, cat.s, { look: cat.look, mood: cat.mood, t: calm ? 1 : S.t, hop: cat.hop }, room); }
  const P = pose(), w = weighNow(), ink = room.ink, thin = Math.max(1.6, u * .035), rod = Math.max(4, u * .11);
  const hung = []; (L.fixed || []).forEach(f => { const i = slots.findIndex(s => s.a === f.a && s.x === f.x); hung.push({ i, p: f, bolt: true }); });
  S.place.forEach((s, k) => { if (s >= 0 && !(S.drag && S.drag.k === k && S.drag.moved)) hung.push({ i: s, p: L.pieces[k], k }); });
  const held = S.drag?.moved ? S.drag.k : S.sel, mate = held >= 0 ? Core.partner(L, held) : -1, far = i => mate >= 0 && S.place[mate] >= 0 && !Core.beside(L, slots[i], slots[S.place[mate]]);   // hooks the rope cannot reach fade while you aim
  const depth = h => (slots[h.i].x - S.mv[slots[h.i].a]) * Math.sin(armSpin(slots[h.i].a)); hung.sort((a, b) => depth(a) - depth(b));
  for (const sh of ['rgba(20,22,26,.13)', null]) {
    g.save(); if (sh) { g.beginPath(); g.rect(0, 0, W, Math.min(H, shelfY)); g.clip(); g.translate(u * .55, u * .5); }
    L.arms.forEach((A, a) => { const p = P.piv[a], q = a ? P.at(A.parent, A.x) : { x: p.x, y: game ? ceil : -40 }; line(g, q.x, q.y, p.x, p.y, sh || ink, thin); });
    for (const h of hung) { const c = hang(P.hook[h.i], slots[h.i], h.p, h.i), o = h.k == null ? [0, 0] : S.off[h.k]; h.c = { x: c.x + o[0], y: c.y + o[1] }; line(g, P.hook[h.i].x, P.hook[h.i].y, c.tx + o[0], c.ty + o[1], sh || ink, thin); }
    L.arms.forEach((A, a) => { const kids = L.arms.filter(k => k.parent === a).map(k => k.x), xs = A.hooks.concat(kids, A.slide || 0), l = P.at(a, Math.min(...xs)), r = P.at(a, Math.max(...xs)); line(g, l.x, l.y, r.x, r.y, sh || ink, rod); if (!sh && game && !S.won) for (let x = Math.min(...xs) + 1; x < Math.max(...xs); x++) if (!A.hooks.includes(x) && !kids.includes(x)) { const q = P.at(a, x), n = S.th[a], k = Math.max(5, u * .13); line(g, q.x + Math.sin(n) * k, q.y - Math.cos(n) * k, q.x - Math.sin(n) * k, q.y + Math.cos(n) * k, ink, Math.max(2, u * .05)); } });   // a mark at every step, so distances can be counted
    if (!sh && game && !S.won) slots.forEach((s, i) => {
      if (Core.fixedAt(L, s)) return; const h = P.hook[i], free = !S.place.some((q, k) => q === i && !(S.drag && S.drag.k === k)), hot = S.drag && S.drag.hot === i || S.cur === i, open = S.drag?.moved || S.sel >= 0, no = hot && S.drag && tooBig(i, L.pieces[S.drag.k]);
      if (!free && !hot) return; g.globalAlpha = far(i) && !hot ? .55 : 1; const r = Math.max(5.5, u * .15) * (hot && !no ? 2 : mate >= 0 && S.place[mate] >= 0 && !far(i) ? 1.8 : open ? 1.35 : 1); const reach = !hot && mate >= 0 && S.place[mate] >= 0 && !far(i); g.fillStyle = hot && !no ? ink : reach ? '#E3A33C' : room.wall; g.strokeStyle = ink; g.lineWidth = Math.max(2.5, u * .06); if (s.cap) { g.lineCap = 'butt'; g.setLineDash([r * .5, r * .42]); } g.beginPath(); g.arc(h.x, h.y, r, 0, 7); g.fill(); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    });
    if (!sh && game) { L.pieces.forEach((p, k) => { if (S.place[k] < 0) { const s = shelfSpot(k); S.pos[k] = { x: s.x + S.off[k][0], y: s.y + S.off[k][1], k: s.k }; } }); hung.forEach(h => { if (h.k != null) S.pos[h.k] = { ...h.c, k: u }; }); ropes(false); }
    for (const h of hung) drawPiece(g, h.c.x, h.c.y, u, h.p, room, { shadow: sh, rot: hang(P.hook[h.i], slots[h.i], h.p, h.i).rot, sx: Math.cos(armSpin(slots[h.i].a)), open: S.won, ring: !sh && S.sel === h.k && h.k != null, grow: S.drag && h.k != null && S.drag.k === h.k ? 1.1 : 1 });
    if (!sh && game) {
      for (const h of hung) if (h.bolt) { const q = P.hook[h.i], z = Math.max(5, u * .13); g.fillStyle = ink; g.fillRect(q.x - z, q.y - z, z * 2, z * 2); }
      L.arms.forEach((A, a) => bubble(g, P.piv[a].x, P.piv[a].y, u, S.th[a], ticked(a, w), room, A.slide && !S.won && [S.mid[a] < 1, S.mid[a] > -1], S.slide?.a === a));
      if (!S.won) slots.forEach((s, i) => { if (s.cap) { const no = S.drag?.hot === i && tooBig(i, L.pieces[S.drag.k]); tag(g, P.hook[i].x, P.hook[i].y, s.cap, room, u, calm ? 0 : S.tag[i] * Math.sin(S.t * 45) * .3 + (no ? Math.sin(S.t * 30) * .12 : 0)); } });
      line(g, cx - 18, ceil, cx + 18, ceil, ink, 6);
    }
    g.restore();
  }
  hung.forEach(h => { if (h.k != null) S.pos[h.k] = { ...h.c, k: u }; });
  if (game) L.pieces.forEach((p, k) => {
    if (S.drag && S.drag.k === k && S.drag.moved || S.place[k] >= 0) return;
    const s = shelfSpot(k), x = s.x + S.off[k][0], y = s.y + S.off[k][1]; S.pos[k] = { x, y, k: s.k }; g.fillStyle = 'rgba(20,22,26,.13)'; g.beginPath(); g.ellipse(s.x, s.y + Core.pieceR(p) * s.k + 7, Core.pieceR(p) * s.k * .8, 4, 0, 0, 7); g.fill(); drawPiece(g, x, y, s.k, p, room, { ring: S.sel === k, grow: S.drag && S.drag.k === k ? 1.1 : 1 });
  });
  if (game) ropes(true);
  if (S.drag?.moved) { const d = S.drag, p = L.pieces[d.k]; if (d.hot >= 0 && !tooBig(d.hot, p)) line(g, P.hook[d.hot].x, P.hook[d.hot].y, d.x, d.y, ink, thin); drawPiece(g, d.x + u * .3, d.y + u * .4, u, p, room, { shadow: 'rgba(20,22,26,.13)' }); drawPiece(g, d.x, d.y, u, p, room); S.pos[d.k] = { x: d.x, y: d.y, k: u }; }
  for (const b of bits) { g.save(); g.globalAlpha = Math.min(1, b.t * 2); g.translate(b.x, b.y); g.rotate(b.r); g.fillStyle = b.c; g.fillRect(-b.s, -b.s * .35, b.s * 2, b.s * .7); g.restore(); }
  if (game && mode === 'level' && !S.drag && !S.slide && S.sel < 0) {     // the first level of a new move shows it instead of explaining it
    const t = calm ? .5 : (S.t % 2.6) / 2.6, e = Math.min(1, Math.max(0, (t - .15) / .5)), k = e * e * (3 - 2 * e); let a, b;
    if (idx === 0 && !S.moves) { a = shelfSpot(0); const h = P.hook[slots.findIndex(s => s.x === 2)]; b = { x: h.x, y: h.y + u }; }
    else if (idx === 60 && !S.slid && S.place.every(p => p >= 0)) { const d = Math.sign(S.mid[0] - (solve()[0]?.mid[0] ?? 0)) || 1; a = { ...P.piv[0] }; b = { x: a.x + d * u, y: a.y }; }
    if (a) { if (calm) { g.setLineDash([3, 10]); line(g, a.x, a.y, b.x, b.y, ink, 4); g.setLineDash([]); } g.globalAlpha = t > .85 ? (1 - t) / .15 : .8; g.fillStyle = ink; g.beginPath(); g.arc(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + 8, 15, 0, 7); g.fill(); g.strokeStyle = room.on; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1; }
  }
}
function ropes(knots) {
  const top = k => { const p = L.pieces[k], q = S.drag?.moved && S.drag.k === k ? { x: S.drag.x, y: S.drag.y, k: u } : S.pos[k]; return { x: q.x, y: q.y - Core.pieceR(p) * q.k * .92 }; };
  L.pieces.forEach((p, k) => { const j = Core.partner(L, k); if (j > k) rope(g, top(k), top(j), u, knots); });
}
let acc = 0; function frame(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (screen === 'home' || screen === 'game') { acc += dt; while (acc > 1 / 120) { step(1 / 120); acc -= 1 / 120; } render(); } if (!window.FILM) requestAnimationFrame(frame); }

const solve = () => solCache ||= Core.solve(L).solutions;
const name = p => (p.tie ? 'tied ' : '') + (p.sealed ? 'gift box, weight hidden' : p.w < 0 ? `balloon that lifts ${-p.w}` : `${SETS[room.set][p.w - 1].n}, weight ${p.w}`);
const hookName = i => { const s = slots[i]; return `${Math.abs(s.x)} ${s.x < 0 ? 'left' : 'right'}${L.arms.length > 1 ? `, bar ${s.a + 1}` : ''}${s.cap ? `, holds ${s.cap} at most` : ''}`; }, say = t => $('#say').textContent = t;
function toast(t) { const q = $('#toast'); q.textContent = t; q.hidden = false; clearTimeout(q.t); q.t = setTimeout(() => q.hidden = true, 2200); }
function report() { const w = weighNow(); say(L.arms.map((_, a) => `Bar ${a + 1} ${w.tor[a] === 0 ? 'is level' : 'leans ' + (w.tor[a] < 0 ? 'left' : 'right')}`).join('. ') + `. ${S.place.filter(p => p < 0).length} left to hang.`); }
const remember = () => S.hist.push({ place: S.place.slice(), mid: S.mid.slice(), moves: S.moves }), started = () => { if (rush) rush.go = true; };
function burst(x, y, n, cols, pow = 260) { if (calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = pow * (.4 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - pow * .7, r: a, vr: (Math.random() - .5) * 14, s: 3 + Math.random() * 5, c: cols[i % cols.length], t: .7 + Math.random() * .7 }); } }
function put(k, to, from) {
  started(); const old = S.place[k], p = L.pieces[k]; if (old === to) { settleFrom(k, from); return; }
  if (to >= 0 && !Core.holds(slots[to], p.w)) {   // too heavy: the hook lets go, nothing is counted against you
    const h = pose().hook[to]; S.tag[to] = 1; settleFrom(k, from || h); Snd.snap(); buzz([15, 40, 25]); burst(h.x, h.y, 8, ['#FFD84A', room.ink]); feel('shock', 1.3); S.v[slots[to].a] += Math.sign(slots[to].x) * 1.4; S.sel = S.cur = -1; S.held = false; toast(`Too heavy. Holds ${slots[to].cap}. Try a lighter one.`); say(`Too heavy. That hook holds ${slots[to].cap}.`); return;
  }
  remember(); const other = to >= 0 ? S.place.indexOf(to) : -1, op = other >= 0 && { ...S.pos[other] }; S.place[k] = to; if (other >= 0) S.place[other] = old >= 0 && Core.holds(slots[old], L.pieces[other].w) ? old : -1;
  let slip = -1; if (Core.apart(L, slots, S.place, k)) slip = Core.partner(L, k); if (other >= 0 && slip !== other && Core.apart(L, slots, S.place, other)) S.place[other] = -1;
  const sp = slip >= 0 && { ...S.pos[slip] }; if (slip >= 0) { S.place[slip] = -1; toast('Tied together. Use the next hook along.'); }
  settleFrom(k, from || S.pos[k]); if (op) settleFrom(other, op); if (sp && slip !== other) settleFrom(slip, sp);
  if (to >= 0) { S.moves++; Snd.hang(p.sealed ? 3 : p.w); S.sw[to][1] += 1.2; buzz(8 + (p.sealed ? 3 : Math.abs(p.w)) * 3); } else Snd.miss();
  S.sel = S.cur = -1; tools(); report();
}
function setMid(a, m, past) { if (m === past) return; S.hist.push({ place: S.place.slice(), mid: S.mid.map((q, i) => i === a ? past : q), moves: S.moves }); S.mid[a] = m; S.slid = true; started(); tools(); report(); }
function settleFrom(k, from) { if (!from) return; const i = S.place[k], t = i >= 0 ? hang(pose().hook[i], slots[i], L.pieces[k], i) : shelfSpot(k); S.off[k] = [from.x - t.x, from.y - t.y]; }
function tools() { $('#undo').disabled = !S.hist.length || S.won; $('#again').disabled = S.place.every(p => p < 0) && !S.slid || S.won; $('#hint').disabled = S.won; if (mode !== 'rush') $('#hint').innerHTML = `Hint<small>${(S.hints + 1) * 2 > L.pieces.length ? '1 star' : '2 stars'} max</small>`; }
function near(x, y, r = 0, max = Math.max(44, u * 1.05), p = null) {     // any part of the piece near a hook counts, so aiming high or low both work
  const h = pose().hook, m = p?.tie ? S.place[Core.partner(L, L.pieces.indexOf(p))] ?? -1 : -1; let b = -1, d = max; slots.forEach((s, i) => { if (Core.fixedAt(L, s)) return; const up = p && p.w < 0 && !p.sealed, rest = h[i].y + (up ? -1 : 1) * ((up ? .6 : Core.string(s.x)) * u + r), q = Math.min(Math.hypot(h[i].x - x, Math.max(0, Math.abs(h[i].y - y) - r)), p ? Math.hypot(h[i].x - x, rest - y) + u * .1 : 1e9) + Math.abs(h[i].x - x) * .01 + (m >= 0 && !Core.beside(L, s, slots[m]) ? u * .9 : 0); if (q < d) { d = q; b = i; } }); return b; }
function grab(x, y) { let b = -1, d = 1e9; S.pos.forEach((p, k) => { const q = Math.hypot(p.x - x, p.y - y), r = Math.max(28, Core.pieceR(L.pieces[k]) * p.k + 8); if (q < r && q < d) { d = q; b = k; } }); return b; }
function grabBar(x, y) { const P = pose(); return L.arms.findIndex((A, a) => { if (!A.slide) return false; const xs = A.hooks.concat(L.arms.filter(k => k.parent === a).map(k => k.x)), l = P.at(a, Math.min(...xs)), r = P.at(a, Math.max(...xs)), t = Math.max(0, Math.min(1, (x - l.x) / (r.x - l.x))); return x > l.x - 20 && x < r.x + 20 && Math.abs(y - (l.y + (r.y - l.y) * t)) < 26; }); }   // the whole bar can be dragged, not only its middle
function grabMid(x, y) { const P = pose().piv, h = Math.max(u < 32 ? 20 : 25, u * .66); return L.arms.findIndex((A, a) => { if (!A.slide) return false; const t = S.th[a], dx = x - P[a].x, dy = y - P[a].y, p = dx * Math.cos(t) + dy * Math.sin(t), q = dy * Math.cos(t) - dx * Math.sin(t); return Math.abs(p) < Math.max(48, u * .95) && q > -h * 1.4 && q < Math.max(24, u * .45); }); }   // covers the block and the arrows above it
const onArrow = (x, y) => { const a = grabMid(x, y); if (a < 0) return false; const P = pose().piv[a], t = S.th[a], h = Math.max(u < 32 ? 20 : 25, u * .66); return (y - P.y) * Math.cos(t) - (x - P.x) * Math.sin(t) < -h * .6; };
cv.addEventListener('pointerdown', e => {
  Snd.wake(); const x = e.clientX, y = e.clientY;
  if (screen === 'home') { S.v[0] += (x < cx ? -1 : 1) * .9; S.v[1] -= (x < cx ? -1 : 1) * 1.3; Snd.hang(1 + Math.floor(Math.random() * 6)); return; }
  if (Math.abs(x - cat.x) < cat.s * .5 && y < cat.y && y > cat.y - cat.s * 1.15 && grab(x, y) < 0 && !S.drag) { feel('happy', 1.4); Snd.purr(); buzz(30); return; }
  if (S.won || S.drag || S.slide || rush?.over) return; const cap = () => { try { cv.setPointerCapture(e.pointerId); } catch { } };
  if (S.sel >= 0 && !onArrow(x, y)) { const h = near(x, y, 0, 40); if (h >= 0 && grab(x, y) < 0) { put(S.sel, h); return; } }   // a chosen piece goes on the hook you tap, even beside a sliding middle
  let m = grabMid(x, y); if (m < 0 && S.sel < 0 && grab(x, y) < 0) m = grabBar(x, y); if (m >= 0) { cap(); if (!onArrow(x, y)) S.sel = -1; S.slide = { id: e.pointerId, a: m, sx: x, from: S.mid[m], v0: S.mv[m], moved: false, side: grabMid(x, y) < 0 ? 0 : (x - pose().piv[m].x) * Math.cos(S.th[m]) + (y - pose().piv[m].y) * Math.sin(S.th[m]) < 0 ? -1 : 1 }; return; }
  const k = grab(x, y); if (S.sel >= 0 && k !== S.sel) { const h = near(x, y, 0, 40); if (h >= 0) { put(S.sel, h); return; } if (k < 0) { if (y > shelfY && S.place[S.sel] >= 0) put(S.sel, -1); else S.sel = -1; return; } }
  if (k < 0) return; cap();
  S.drag = { id: e.pointerId, k, sx: x, sy: y, x: S.pos[k].x, y: S.pos[k].y, ox: S.pos[k].x - x, oy: S.pos[k].y - y, touch: e.pointerType === 'touch', moved: false, hot: -1 };
});
const notch = (a, v) => L.arms[a].slide.reduce((p, q) => Math.abs(q - v) < Math.abs(p - v) ? q : p);
cv.addEventListener('pointermove', e => {
  const q = S.slide; if (q && e.pointerId === q.id) { const dx = e.clientX - q.sx, sl = L.arms[q.a].slide; if (Math.abs(dx) > 6) q.moved = true; if (!q.moved) return; S.mv[q.a] = Math.max(sl[0] - .15, Math.min(sl[sl.length - 1] + .15, q.v0 - dx / u)); const m = notch(q.a, S.mv[q.a]); if (m !== S.mid[q.a]) { S.mid[q.a] = m; Snd.slide(); buzz(8); } return; }
  const d = S.drag; if (!d || e.pointerId !== d.id) return; const far = Math.hypot(e.clientX - d.sx, e.clientY - d.sy); if (!d.moved && far > 7) { d.moved = true; S.sel = -1; Snd.pick(); } if (!d.moved) return;
  const lift = d.touch ? Math.min(46, far) : 0, p = L.pieces[d.k], r = Core.pieceR(p) * u, was = d.hot; d.x = e.clientX + d.ox; d.y = e.clientY + d.oy - lift; d.hot = near(d.x, d.y, r, undefined, p); if (d.hot >= 0 && d.hot !== was) buzz(4);
});
function drop(e) {
  const q = S.slide; if (q && e.pointerId === q.id) { S.slide = null; let m = S.mid[q.a]; if (!q.moved && e.type === 'pointerup') { m = Math.max(-1, Math.min(1, m - q.side)); if (m !== q.from) Snd.slide(); else Snd.miss(); } setMid(q.a, m, q.from); return; }
  const d = S.drag; if (!d || e.pointerId !== d.id) return; S.drag = null;
  if (e.type === 'pointercancel') { if (d.moved) settleFrom(d.k, d); return; }
  if (!d.moved) { S.sel = S.sel === d.k ? -1 : d.k; Snd.pick(); return; }
  put(d.k, d.hot >= 0 ? d.hot : d.y > shelfY - 30 || S.place[d.k] < 0 ? -1 : S.place[d.k], { x: d.x, y: d.y });
}
cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
cv.addEventListener('keydown', e => {
  if (screen !== 'game' || S.won) return; const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = L.pieces.length;
  if (dir && e.shiftKey) { const a = L.arms.findIndex(A => A.slide); if (a < 0) return; e.preventDefault(); const m = Math.max(-1, Math.min(1, S.mid[a] - dir)); if (m !== S.mid[a]) { Snd.slide(); setMid(a, m, S.mid[a]); } }
  else if (dir) { e.preventDefault(); if (S.held) { do S.cur = (S.cur + dir + slots.length) % slots.length; while (Core.fixedAt(L, slots[S.cur])); say('Hook ' + hookName(S.cur)); } else { S.sel = S.sel < 0 ? 0 : (S.sel + dir + n) % n; say(name(L.pieces[S.sel]) + (S.place[S.sel] >= 0 ? ' on ' + hookName(S.place[S.sel]) : ' on the shelf')); } }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (S.sel < 0) return; if (S.held) { S.held = false; const c = S.cur; put(S.sel, c); } else { S.held = true; S.cur = slots.findIndex(s => !Core.fixedAt(L, s)); say('Picked up. Hook ' + hookName(S.cur)); } }
  else if (e.key === 'Escape' && S.sel >= 0) { if (S.held) { S.held = false; S.cur = -1; } else if (S.place[S.sel] >= 0) put(S.sel, -1); else S.sel = -1; }
});
function moveAll(to, mid) { const was = S.pos.map(p => ({ ...p })); S.place = to; S.mid = mid; to.forEach((_, k) => settleFrom(k, was[k])); S.sel = S.cur = -1; S.held = false; tools(); report(); }
$('#undo').onclick = () => { if (S.hist.length && !S.won) { const h = S.hist.pop(); S.moves = h.moves ?? S.moves; moveAll(h.place, h.mid); Snd.pick(); } };
$('#again').onclick = () => { remember(); moveAll(L.pieces.map(() => -1), Core.mid0(L)); S.moves = 0; S.slid = false; Snd.miss(); };
$('#hint').onclick = () => {                      // one step toward the nearest solution: slide a bar, or hang one piece
  if (mode === 'rush') { if (rush.over || S.won) return; rush.left = Math.max(.5, rush.left - 5); rush.go = true; clockText(); Snd.miss(); nextRush(); return; }
  const same = s => s.place.filter((p, k) => p === S.place[k]).length * 2 + s.mid.filter((m, a) => m === S.mid[a]).length, best = solve().slice().sort((a, b) => same(b) - same(a))[0], m = best.mid.findIndex((q, a) => q !== S.mid[a]); S.hints++; tools();
  if (m >= 0) { Snd.slide(); setMid(m, best.mid[m], S.mid[m]); return; } const k = best.place.findIndex((p, i) => p !== S.place[i]); if (k >= 0) put(k, best.place[k]);
};
// ---- winning
const panel = (head, row, note, next, alt) => { $('#wh').textContent = head; $('#stars').innerHTML = row; $('#note').textContent = note; $('#next').textContent = next; $('#replay').textContent = alt; setTimeout(() => { if (screen === 'game' && (S.won || rush?.over)) { $('#tools').hidden = true; $('#won').hidden = false; $('#next').focus({ preventScroll: true }); } }, calm ? 200 : 250); };
function win() {
  S.won = true; S.sel = -1; feel('happy', 3); const p = pose().piv[0]; tools();
  if (mode === 'rush') { rush.n++; const add = Math.max(3, 2 * L.pieces.length - Math.floor(rush.n / 10)); rush.left = Math.min(60, rush.left + add); Snd.quick(rush.n); buzz(25); burst(p.x, p.y, 12, ['#D6E04B', room.ink, '#fff']); clockText('+' + add); setTimeout(() => { if (mode === 'rush' && screen === 'game' && !rush.over) nextRush(); }, 520); return; }
  delete save.wip[wipKey()]; Snd.win(); buzz([20, 60, 30]); const n = Core.stars(L, S.moves, S.hints), par = Core.par(L); for (let i = 0; i < n; i++) setTimeout(() => Snd.star(i), 420 + i * 150);
  const how = n === 3 ? (S.moves <= L.pieces.length ? 'Clean work.' : 'Three stars.') : S.hints ? (n === 1 ? 'Hints did most of the lifting. Solve it yourself for more stars.' : `Solved with a hint. No hint and ${par} hangs or fewer earns three stars.`) : `${S.moves} hangs. ${par === 1 ? 'Doing it in one' : par + ' or fewer'} earns three stars.`;
  $('#stars').setAttribute('aria-label', n + ' of 3 stars'); say(`Level. ${n} of 3 stars.`);
  if (mode === 'daily') {
    const k = dayKey(day), now = k === dayKey(new Date()), old = save.days[k]; save.days[k] = { s: Math.max(n, old?.s || 0), m: Math.min(S.moves, old?.m || 99), on: old?.on || now }; store(); const s = streak();
    panel('Level.', starRow(n), now ? (s > 1 ? `${s} days in a row. ` : 'First day of a streak. ') + how : how, 'Share', 'Done'); return;
  }
  const was = total(), before = finished(), end = idx === LEVELS.length - 1; save.best[idx] = Math.max(save.best[idx] || 0, n); store(); const f = FIN.findIndex(q => q[1] > was && q[1] <= total()), roomDone = LEVELS.slice(idx - idx % PER, idx - idx % PER + PER).every((_, j) => save.best[idx - idx % PER + j]);
  if (n === 3) burst(p.x, p.y, 26, ['#D6E04B', room.ink, '#fff', '#D3222B'], 330);
  if (finished() && !before) { finale(n); return; }
  panel('Level.', starRow(n), f > 0 ? `New finish: ${FIN[f][0]}. Find it under Finishes.` : end ? 'That was the last one. Steady hands.' : roomDone && idx % PER === PER - 1 ? `Room finished. Next up: ${ROOMS[Math.floor(idx / PER) + 1].name}.` : how, end ? 'All levels' : 'Next', 'Replay');
}
function finale(n) {                               // every level solved: a proper send-off
  feel('happy', 12); for (let i = 0; i < 9; i++) setTimeout(() => { if (screen !== 'game') return; burst(W * (.12 + .76 * ((i * 5) % 9) / 8), H * (.16 + .05 * (i % 4)), 30, ['#D6E04B', '#E3A33C', '#D3222B', '#fff', room.ink], 380); Snd.quick(i); buzz(20); }, 300 + i * 260); setTimeout(() => { if (screen === 'game') Snd.win(); }, 2700);
  const t = total(), left = LEVELS.length * 3 - t; end120 = true;
  panel('All level.', starRow(n), `You finished all ${LEVELS.length} levels with ${t} stars. ${left ? `${left} more to find, and a` : 'That is every star. A'} new puzzle is waiting every day.`, 'Play today', 'All levels');
}
let end120 = false;
// ---- rush
const clockText = add => { $('#num').textContent = `Rush: ${rush.n} solved`; $('#name').textContent = `${Math.max(0, Math.ceil(rush.left))}s${add ? ' ' + add : ''}`; };
function startRush() { mode = 'rush'; rush = { left: 45, n: 0, at: 0, over: false, go: false, seen: [], r: Math.floor(Math.random() * 10) }; openGame(); nextRush(); }
function nextRush() { let i; do i = Math.min(RUSH.length - 60, rush.at * 6) + Math.floor(Math.random() * (rush.at * 6 > RUSH.length - 60 ? 60 : 12)); while (rush.seen.includes(i)); rush.seen.push(i); if (rush.seen.length > 40) rush.seen.shift(); const l = RUSH[i]; $('#tip').textContent = rush.at ? '' : 'The clock starts on your first move.'; load(l, ROOMS[(rush.r + Math.floor(rush.at / 4)) % 10]); rush.at++; clockText(); tools(); }
function rushOver() { rush.over = true; S.drag = S.slide = null; const best = rush.n > save.rush; if (best) { save.rush = rush.n; store(); feel('happy', 3); } Snd.over(); buzz([40, 60, 40]); panel(`${rush.n} solved.`, '', best ? 'That is your best run.' : `Your best is ${save.rush}.`, 'Go again', 'Done'); say(`Time. ${rush.n} solved.`); }
// ---- screens
const SCREENS = ['home', 'map', 'game', 'daily', 'finish', 'settings'];
let guard = false, skip = false, popping = false;      // the phone's Back button goes up one screen and only leaves from home
addEventListener('popstate', () => { if (skip) { skip = false; return; } guard = false; if (screen === 'home') return; popping = true; back(); popping = false; });
if (!save.wip || 'k' in save.wip) save.wip = {};      // half-built boards, one per level or day
const wipKey = () => mode === 'level' ? 'L' + idx : mode === 'daily' ? dayKey(day) : null;
function keep() { if (screen !== 'game' || !wipKey()) return; if (!S.won && (S.slid || S.hints || S.hist.length || S.place.some(p => p >= 0))) save.wip[wipKey()] = { place: S.place, mid: S.mid, moves: S.moves, hints: S.hints, hist: S.hist.slice(-40) }; else delete save.wip[wipKey()]; store(); }
function resume() { const w = save.wip[wipKey()]; if (!w || w.place.length !== L.pieces.length || w.mid.length !== L.arms.length || w.place.some((p, k) => p >= slots.length || Core.apart(L, slots, w.place, k) || p >= 0 && (Core.fixedAt(L, slots[p]) || !Core.holds(slots[p], L.pieces[k].w)))) return; S.place = w.place.slice(); S.mid = w.mid.slice(); S.mv = w.mid.slice(); S.moves = w.moves; S.hints = w.hints; S.hist = (w.hist || []).slice(); S.slid = true; render(); tools(); }
addEventListener('pagehide', () => keep()); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
function go(s) {
  if (screen === 'game' && s !== 'game') keep();
  if (s !== 'home' && !guard) { guard = true; try { history.pushState(1, ''); } catch { } } else if (s === 'home' && guard) { guard = false; if (!popping) { skip = true; history.back(); } }
  screen = s; document.body.dataset.screen = s; for (const x of SCREENS) $('#' + x).hidden = x !== s; cv.style.visibility = s === 'home' || s === 'game' ? '' : 'hidden'; $('#toast').hidden = true; if (s !== 'game') { rush = null; Snd.song('day'); }
  if (s === 'home') { finish = Snd.mat = save.fin; $('#play').textContent = nextUp() < 0 ? 'Play today\u2019s puzzle' : finished() ? `Get 3 stars on ${nextUp() + 1}` : done() ? `Play level ${nextUp() + 1}` : 'Play'; $('#dSub').textContent = save.days[dayKey(new Date())]?.on ? 'Done today' : streak() ? `${streak()} day streak` : 'New today'; $('#rSub').textContent = save.rush ? `Best ${save.rush}` : 'Beat the clock'; load(HOME, ROOMS[1]); }
  if (s === 'map') map(); if (s === 'daily') week(); if (s === 'finish') finishes(); if (s === 'settings') sets();
  if (s !== 'home' && s !== 'game') $('#' + s).scrollTop = 0; if (s === 'map') $('#rooms .now')?.scrollIntoView({ block: 'center' });
}
function openGame() { end120 = false; go('game'); $('#won').hidden = true; $('#tools').hidden = false; $('#hint').innerHTML = mode === 'rush' ? 'Skip<small>costs 5s</small>' : 'Hint<small>2 stars max</small>'; if (mode === 'rush') Snd.song('rush'); }
function start(i) { mode = 'level'; rush = null; idx = i; openGame(); const r = ROOMS[Math.floor(i / PER)]; $('#num').textContent = `Level ${i + 1}`; $('#name').textContent = LEVELS[i].name; $('#tip').textContent = r.tip[i % PER] || ''; load(LEVELS[i], r); Snd.song(r.ink === INK ? 'day' : 'night'); tools(); resume(); }
function startDay(d) { mode = 'daily'; rush = null; day = d; openGame(); const r = dayRoom(d); $('#num').textContent = 'Daily'; $('#name').textContent = d.toLocaleDateString(undefined, { month: 'long', day: 'numeric' }); $('#tip').textContent = r.tip.find(Boolean) || ''; load(dailyOf(d), r); Snd.song(r.ink === INK ? 'day' : 'night'); tools(); resume(); }
const vars = r => `--wall:${r.wall};--floor:${r.floor};--ink:${r.ink};--on:${r.on}`;
function map() {
  $('#total').textContent = `${total()} of ${LEVELS.length * 3}`; const now = nextUp();
  $('#rooms').innerHTML = ROOMS.map((r, k) => { const got = LEVELS.slice(0, PER).reduce((a, _, j) => a + (save.best[k * PER + j] || 0), 0); return `<section class="room" style="${vars(r)}"><h3>${r.name}</h3><small>${got} of 36 stars</small><div>${LEVELS.slice(k * PER, k * PER + PER).map((l, j) => { const i = k * PER + j, b = save.best[i] || 0, shut = i > openTo() && !b; return `<button data-i="${i}" class="${i === now ? 'now' : ''}" ${shut ? 'aria-disabled="true"' : ''} aria-label="Level ${i + 1}, ${l.name}${b ? `, ${b} of 3 stars` : shut ? ', locked' : ''}">${i + 1}${b ? starRow(b) : shut ? LOCK : ''}</button>`; }).join('')}</div></section>`; }).join('');
}
$('#rooms').onclick = e => { const b = e.target.closest('button'); if (!b) return; Snd.wake();
  if (b.getAttribute('aria-disabled')) { Snd.miss(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); const n = +b.dataset.i - openTo(); toast(`Solve ${n} more to open this`); return; }
  Snd.pick(); start(+b.dataset.i); };
function week() {
  const t = new Date(), s = streak(), r = dayRoom(t); $('#daily').style.cssText = vars(r); const d0 = save.days[dayKey(t)];
  $('#dBig').textContent = t.toLocaleDateString(undefined, { weekday: 'long' }); $('#dNote').textContent = d0 ? `Solved in ${d0.m} ${d0.m === 1 ? 'hang' : 'hangs'}. Come back tomorrow for a new one.` : ['A gentle one to start the week.', 'Two bars.', 'One gift, one secret.', 'Something floats.', 'Mind the weak hook.', 'The middle moves.', 'The big one.'][(t.getDay() + 6) % 7]; $('#dPlay').textContent = d0 ? 'Play it again' : 'Play today';
  $('#dStreak').textContent = s ? `${s} day streak` : 'No streak yet'; $('#dShare').hidden = !d0;
  $('#week').innerHTML = [6, 5, 4, 3, 2, 1].map(n => { const d = dayAdd(t, -n), q = save.days[dayKey(d)]; return `<button data-n="${n}" aria-label="${d.toLocaleDateString(undefined, { weekday: 'long' })}${q ? `, ${q.s} of 3 stars` : ', not played'}">${d.toLocaleDateString(undefined, { weekday: 'short' })}${q ? starRow(q.s) : ''}</button>`; }).join('');
}
$('#week').onclick = e => { const b = e.target.closest('button'); if (b) { Snd.wake(); Snd.pick(); startDay(dayAdd(new Date(), -b.dataset.n)); } };
async function share(d) {
  const q = save.days[dayKey(d)]; if (!q) return; const s = streak(), t = `Level Headed, ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}\n${'★'.repeat(q.s)}${'☆'.repeat(3 - q.s)} in ${q.m} ${q.m === 1 ? 'hang' : 'hangs'}${s > 1 ? `\n${s} days in a row` : ''}`;
  try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); toast('Copied. Paste it anywhere.'); } } catch (e) { if (e.name !== 'AbortError') toast('Could not share from here.'); }
}
function finishes() {
  const n = total(), nx = FIN.find(f => f[1] > n); $('#fNote').textContent = nx ? `${nx[1] - n} more ${nx[1] - n === 1 ? 'star' : 'stars'} for ${nx[0]}. Every finish has its own sound.` : 'You have every finish.';
  $('#fins').innerHTML = FIN.map((f, i) => `<button data-i="${i}" class="${i === save.fin ? 'now' : ''}" ${f[1] > n ? 'aria-disabled="true"' : ''} aria-pressed="${i === save.fin}"><canvas width="240" height="200"></canvas><b>${f[0]}</b><span>${f[1] > n ? LOCK + f[1] + ' stars' : i === save.fin ? 'In use' : 'Tap to use'}</span></button>`).join('');
  document.querySelectorAll('#fins canvas').forEach((c, i) => { finish = i; const x = c.getContext('2d'); drawPiece(x, 66, 112, 78, { w: 4 }, ROOMS[1]); drawPiece(x, 172, 108, 92, { w: 6 }, ROOMS[0]); }); finish = save.fin;
}
$('#fins').onclick = e => { const b = e.target.closest('button'); if (!b) return; Snd.wake(); const i = +b.dataset.i; if (FIN[i][1] > total()) { Snd.miss(); toast(`Opens at ${FIN[i][1]} stars`); return; } save.fin = finish = Snd.mat = i; store(); Snd.hang(4); finishes(); };
function sets() { for (const [id, k] of [['oSnd', 'snd'], ['oMus', 'mus'], ['oVib', 'vib']]) { const b = $('#' + id); b.setAttribute('aria-checked', save[k]); b.querySelector('i').textContent = save[k] ? 'On' : 'Off'; } $('#wipe').textContent = 'Erase progress'; $('#wipe').dataset.sure = ''; }
for (const [id, k] of [['oSnd', 'snd'], ['oMus', 'mus'], ['oVib', 'vib']]) $('#' + id).onclick = () => { save[k] = !save[k]; store(); Snd.on = save.snd; Snd.music = save.mus; Snd.wake(); sets(); Snd.pick(); if (k === 'vib') buzz(30); };
$('#wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to erase everything'; return; } save = { ...save, best: {}, days: {}, rush: 0, fin: 0, wip: {} }; finish = Snd.mat = 0; store(); sets(); toast('Progress erased.'); };
$('#play').onclick = () => { Snd.wake(); Snd.hang(4); nextUp() < 0 ? startDay(new Date()) : start(nextUp()); }; $('#levels').onclick = () => go('map'); $('#bDaily').onclick = () => { Snd.wake(); go('daily'); }; $('#bRush').onclick = () => { Snd.wake(); Snd.hang(2); startRush(); }; $('#bFin').onclick = () => go('finish');
$('#dPlay').onclick = () => { Snd.wake(); startDay(new Date()); }; $('#dShare').onclick = () => share(new Date());
document.querySelectorAll('.back').forEach(b => { b.innerHTML = svg(BACK); b.onclick = () => back(); }); document.querySelectorAll('.gear').forEach(b => { b.innerHTML = svg(GEAR); b.onclick = () => { Snd.wake(); go('settings'); }; });
function back() { if (screen === 'game') go(mode === 'level' ? 'map' : mode === 'daily' ? 'daily' : 'home'); else go('home'); }
$('#next').onclick = () => end120 ? startDay(new Date()) : mode === 'rush' ? startRush() : mode === 'daily' ? share(day) : idx === LEVELS.length - 1 ? go('map') : start(idx + 1); $('#replay').onclick = () => end120 ? go('map') : mode === 'rush' ? go('home') : mode === 'daily' ? go('daily') : start(idx);
Snd.on = save.snd; Snd.music = save.mus; $('#mute').onclick = () => { const v = !(save.snd || save.mus); save.snd = save.mus = v; store(); Snd.on = Snd.music = v; Snd.wake(); mute(); }; 
function mute() { const v = save.snd || save.mus; $('#mute').innerHTML = svg('<path d="M4 9v6h4l5 4V5L8 9z"/>' + (v ? '<path d="M17 9c1.5 1.7 1.5 4.3 0 6M19.6 6.5c3 3 3 8 0 11"/>' : '<path d="M17 9.5l5 5M22 9.5l-5 5"/>')); $('#mute').setAttribute('aria-pressed', v); }
addEventListener('resize', () => { layout(); }); mute(); go('home'); requestAnimationFrame(frame); document.fonts?.ready.then(() => layout());
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
