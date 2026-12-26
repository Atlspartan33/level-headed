// Rules shared by the game, the level maker and the tests. Everything is whole numbers.
// Level: {name, arms:[{hooks:[x..], drop, parent?, x?, caps?:{x:most}, slide?:[p..]}], fixed:[{a,x,w}], pieces:[{w,sealed?,tie?}]}   two pieces with the same tie number are roped together
// A parent bar always comes before its children. Negative w is a balloon. caps: the most a weak hook can hold.
// slide: places the middle of that bar can sit. mid[a] is where it sits now.
(function (root) {
  const MAX = 24 * Math.PI / 180, LEAN = 7 * Math.PI / 180;       // any imbalance leans at least LEAN, so a near miss never looks level
  const slotsOf = L => L.arms.flatMap((A, a) => A.hooks.map(x => ({ a, x, cap: A.caps && A.caps[x] || 0 })));
  const fixedAt = (L, s) => (L.fixed || []).find(f => f.a === s.a && f.x === s.x);
  const holds = (s, w) => !s.cap || w <= s.cap;
  const beside = (L, s, t) => {                   // next to each other on one bar, with no other hook or bar between them
    if (s.a !== t.a || s.x === t.x) return false; const lo = Math.min(s.x, t.x), hi = Math.max(s.x, t.x);
    return !L.arms[s.a].hooks.concat(L.arms.filter(k => k.parent === s.a).map(k => k.x)).some(x => x > lo && x < hi); };
  const partner = (L, k) => L.pieces[k].tie ? L.pieces.findIndex((p, i) => i !== k && p.tie === L.pieces[k].tie) : -1;
  const apart = (L, slots, place, k) => { const j = partner(L, k); return j >= 0 && place[k] >= 0 && place[j] >= 0 && !beside(L, slots[place[k]], slots[place[j]]); };
  const mid0 = L => L.arms.map(A => A.slide ? A.start || 0 : 0);
  function weigh(L, slots, place, mid) {
    const n = L.arms.length, tot = new Array(n).fill(0), tor = new Array(n).fill(0);
    for (const f of L.fixed || []) { tot[f.a] += f.w; tor[f.a] += f.w * f.x; }
    for (let i = 0; i < place.length; i++) if (place[i] >= 0) { const s = slots[place[i]], w = L.pieces[i].w; tot[s.a] += w; tor[s.a] += w * s.x; }
    for (let a = n - 1; a >= 0; a--) {            // a lifted bar just goes slack, it cannot push up
      const A = L.arms[a]; if (mid) tor[a] -= mid[a] * tot[a];
      if (a) { const t = Math.max(0, tot[a]); tot[A.parent] += t; tor[A.parent] += t * A.x; }
    }
    return { tot, tor };
  }
  const tilt = (tor, tot) => tor ? Math.sign(tor) * (LEAN + (MAX - LEAN) * Math.tanh((Math.abs(tor) - 1) / (1.6 + .35 * Math.abs(tot)))) : 0;
  const solved = (L, slots, place, mid) => place.every((p, k) => p >= 0 && !apart(L, slots, place, k)) && weigh(L, slots, place, mid).tor.every(t => t === 0);
  const same = (p, q) => p.w === q.w && !p.sealed === !q.sealed && p.tie === q.tie;
  function solve(L, cap = Infinity) {             // every way to hang everything; returns [{place, mid}] and how many arrangements there are
    const slots = slotsOf(L), n = L.pieces.length, m = L.arms.length, free = slots.map((s, i) => i).filter(i => !fixedAt(L, slots[i]));
    const T = new Int32Array(m), Q = new Int32Array(m), t2 = new Int32Array(m), q2 = new Int32Array(m), used = new Uint8Array(slots.length), place = new Array(n).fill(-1), out = []; let space = 0;
    for (const f of L.fixed || []) { T[f.a] += f.w; Q[f.a] += f.w * f.x; }
    const twin = L.pieces.map((p, i) => { for (let j = i - 1; j >= 0; j--) if (same(p, L.pieces[j])) return j; return -1; });
    const mate = L.pieces.map((_, i) => { const j = partner(L, i); return j < i ? j : -1; });
    const slides = L.arms.reduce((k, A) => k * (A.slide ? A.slide.length : 1), 1);
    (function go(i) {
      if (out.length >= cap) return;
      if (i === n) {
        space++; t2.set(T); q2.set(Q); const mid = new Array(m).fill(0);
        for (let a = m - 1; a >= 0; a--) { const A = L.arms[a];
          if (A.slide) { const p = A.slide.find(p => q2[a] === p * t2[a]); if (p === undefined) return; mid[a] = p; } else if (q2[a]) return;
          if (a) { const t = Math.max(0, t2[a]); t2[A.parent] += t; q2[A.parent] += t * A.x; } }
        out.push({ place: place.slice(), mid }); return;
      }
      const w = L.pieces[i].w, lo = twin[i] < 0 ? -1 : place[twin[i]];
      for (const s of free) if (!used[s] && s > lo && holds(slots[s], w) && (mate[i] < 0 || beside(L, slots[s], slots[place[mate[i]]]))) { const S = slots[s]; used[s] = 1; place[i] = s; T[S.a] += w; Q[S.a] += w * S.x; go(i + 1); T[S.a] -= w; Q[S.a] -= w * S.x; used[s] = 0; }
      place[i] = -1;
    })(0);
    return { solutions: out, space: space * slides };
  }
  const radius = w => w < 0 ? .5 + .1 * -w : .2 + .27 * Math.sqrt(w);
  const pieceR = p => p.sealed ? .56 : radius(p.w);
  const string = x => Math.abs(x) % 2 ? .55 : 1.4;
  function rest(L, mid) { const piv = []; L.arms.forEach((A, a) => { piv[a] = a ? { x: piv[A.parent].x + A.x - (mid ? mid[A.parent] : 0), y: piv[A.parent].y + A.drop } : { x: 0, y: A.drop }; }); return piv; }
  function overlaps(L, place, mid) {              // does the finished mobile look clean?
    const slots = slotsOf(L), piv = rest(L, mid), c = [], m = a => mid ? mid[a] : 0;
    const add = (s, p) => { const r = pieceR(p), y = piv[s.a].y; c.push({ x: piv[s.a].x + s.x - m(s.a), y: p.w < 0 && !p.sealed ? y - .6 - r : y + string(s.x) + r, r, a: s.a }); };
    (L.fixed || []).forEach(f => add(f, f)); place.forEach((s, i) => s >= 0 && add(slots[s], L.pieces[i]));
    for (const s of slots) if (s.cap) { const tx = piv[s.a].x + s.x - m(s.a), ty = piv[s.a].y - .6; if (c.some(q => Math.abs(q.x - tx) < q.r + .5 && Math.abs(q.y - ty) < q.r + .22) || L.arms.some((A, a) => a && a !== s.a && Math.abs(piv[a].x - tx) < .55 && piv[a].y > ty && piv[A.parent].y < ty)) return true; }   // a tag must stay readable
    for (let i = 0; i < c.length; i++) {
      for (let j = i + 1; j < c.length; j++) if (Math.hypot(c[i].x - c[j].x, c[i].y - c[j].y) < c[i].r + c[j].r + .04) return true;
      for (let a = 0; a < L.arms.length; a++) {
        const all = L.arms[a].hooks.concat(L.arms.filter(k => k.parent === a).map(k => k.x)), lo = piv[a].x - m(a) + Math.min(0, ...all), hi = piv[a].x - m(a) + Math.max(0, ...all);
        if (a !== c[i].a && c[i].x + c[i].r > lo - .1 && c[i].x - c[i].r < hi + .1 && Math.abs(c[i].y - piv[a].y) < c[i].r + .3) return true;
        if (a && Math.abs(c[i].x - piv[a].x) < c[i].r + .06 && c[i].y > piv[L.arms[a].parent].y && c[i].y < piv[a].y) return true;
      }
    }
    return false;
  }
  function bounds(L) {                            // room to hang and swing anything anywhere
    const low = [], wide = []; let w = 0, h = 0; const piv = rest(L);
    L.arms.forEach((A, a) => { const P = A.parent, sl = A.slide ? Math.max(...A.slide.map(Math.abs)) : 0, up = a && L.arms[P].slide ? Math.max(...L.arms[P].slide.map(Math.abs)) : 0;
      low[a] = a ? low[P] + (Math.abs(A.x) + up) * Math.sin(MAX) : 0; wide[a] = a ? wide[P] + up : 0;
      for (const x of A.hooks) { w = Math.max(w, Math.abs(piv[a].x + x) + wide[a] + sl); h = Math.max(h, piv[a].y + string(x) + 1.72 + low[a] + (Math.abs(x) + sl) * Math.sin(MAX)); } });
    return { w: w + .85, h: h + .6 };
  }
  const par = L => L.pieces.length + 2 * L.pieces.filter(p => p.sealed).length;
  const stars = (L, moves, hints) => hints ? (hints * 2 > L.pieces.length ? 1 : 2) : moves <= par(L) ? 3 : 2;   // solving it yourself always beats leaning on hints
  const Core = { MAX, LEAN, slotsOf, fixedAt, holds, beside, partner, apart, mid0, weigh, tilt, solved, solve, radius, pieceR, string, rest, overlaps, bounds, par, stars };
  if (typeof module !== 'undefined') module.exports = Core; else root.Core = Core;
})(this);
