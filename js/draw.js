// All canvas drawing. Sizes are in u, the distance between two hooks.
const INK = '#17191C', BONE = '#FFF6EC';
const R = (name, set, wall, floor, tip, dark) => ({ name, set, wall, floor, tip, ink: dark ? '#FFFFFF' : INK, on: dark ? floor : '#fff' });
const ROOMS = [       // quiet plaster walls; red is kept for balloons and ribbon, yellow-green for the spirit level
  R('One bar', 'gym', '#DDD9D6', '#C8C2BE', ['Hang everything. Make it level.', 'Farther out pulls harder.']),
  R('Two bars', 'kitchen', '#D0D8DD', '#B7C2C9', ['Every bar has to be level.']),
  R('Gifts', 'luggage', '#DDD8CA', '#C7C0AE', ['Gifts hide their weight. Test it against a number you know.']),
  R('Balloons', 'workshop', '#D0DAD2', '#B6C4B9', ['Balloons pull up.']),
  R('Weak hooks', 'music', '#3A332E', '#292320', ['Weak hooks snap. Check the tag.'], 1),
  R('Moving middle', 'sports', '#DFD5CF', '#CABDB5', ['Slide the bar to move its middle.']),
  R('Three bars', 'attic', '#D3D3DC', '#BCBCC9', ['Work from the bottom up.']),
  R('Tied together', 'party', '#2D3743', '#1F2731', ['Tied pieces go on neighboring hooks.'], 1),
  R('Everything', 'odd', '#D8DCCF', '#C1C7B4', []),
  R('Steady hands', 'last', '#33373B', '#24272A', [], 1)
];
// Finishes change what everything is made of. One finish covers every object, so colour never looks like a rule. [name, stars, shine, middle, shade, line, number]
const FIN = [
  ['Cast iron', 0], ['Brass', 40, '#FFF0B8', '#D9A83C', '#8F6414', '#6E4A08', INK], ['Terracotta', 90, '#F6BFA2', '#DB8159', '#A4522F', '#6B2C14', INK],
  ['Jade', 150, '#C9F2DE', '#5DB592', '#22664C', '#17503A', INK], ['Porcelain', 220, '#FFFFFF', '#E9EEF6', '#A9B6CC', '#3A5BA8', '#24408A'], ['Midnight', 300, '#5463BE', '#33409C', '#151A4E', '#A9B4F5', '#FFFFFF']];
let finish = 0;
const mat = light => { const f = FIN[finish]; return finish ? { top: f[2], mid: f[3], lo: f[4], hi: f[5], num: f[6], rim: finish === 5 ? (light ? 0 : '#A9B4F5') : light ? INK : finish === 2 || finish === 3 ? BONE : 0 } : light ? { top: '#666B72', mid: '#2D3135', lo: '#111315', hi: '#7C828A', num: BONE } : { top: '#FFFFFF', mid: '#F6E9DA', lo: '#CDB8A6', hi: '#A8988A', num: INK }; };
function drawPiece(g, x, y, u, p, room, o = {}) {
  const r = Core.pieceR(p) * u, hide = p.sealed && !o.open, sx = Math.max(.1, Math.abs(o.sx ?? 1)), k = o.grow || 1, sh = o.shadow, light = room.ink === INK;
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(sx * k, k); g.lineJoin = g.lineCap = 'round';
  const label = (t, xx, yy, size, c) => { g.fillStyle = c; g.font = `800 ${size}px Unbounded,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(t); g.fillText(t, xx, yy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); };
  if (hide) gift(g, r, u, sh, label, light); else if (p.w < 0) balloon(g, r, u, sh, label, -p.w, light); else thing(g, r, sh, label, p.w, light, room.set);
  if (o.ring) { g.strokeStyle = room.ink; g.lineWidth = 3; g.setLineDash([6, 5]); g.beginPath(); g.arc(0, 0, r + 8, 0, 7); g.stroke(); }
  g.restore();
}
function thing(g, r, sh, label, w, light, set) {   // any object from things.js, cast in one material
  const o = SETS[set][Math.min(6, w) - 1], m = mat(light), body = c => { g.strokeStyle = c; for (const [q, lw] of o.s) { g.lineWidth = lw; g.stroke(q); } };
  g.save(); g.translate(0, r * (o.k - 1)); g.scale(r * o.k, r * o.k);
  if (!sh && m.rim) { g.strokeStyle = m.rim; for (const [q, lw] of o.s) { g.lineWidth = lw + .09; g.stroke(q); } g.lineWidth = .09; for (const q of o.b) g.stroke(q); }
  body(sh || m.mid);
  if (sh) g.fillStyle = sh; else { const f = g.createRadialGradient(-.4, -.1, .05, 0, .3, 1.15); f.addColorStop(0, m.top); f.addColorStop(.42, m.mid); f.addColorStop(1, m.lo); g.fillStyle = f; }
  for (const q of o.b) g.fill(q);
  if (!sh) { g.strokeStyle = m.hi; for (const [q, lw] of o.d) { g.lineWidth = lw; g.stroke(q); } }
  g.restore(); if (!sh) label(w, r * o.k * (o.l[2] || 0), r * (o.k - 1 + o.k * o.l[0]), Math.max(14, r * o.k * o.l[1]), m.num);
}
function balloon(g, r, u, sh, label, n, light) {
  g.fillStyle = sh || '#D3222B'; g.beginPath(); g.moveTo(0, r * .84); g.lineTo(r * .16, r * 1.04); g.lineTo(-r * .16, r * 1.04); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(0, r * .88); g.bezierCurveTo(-r * .5, r * .66, -r * .88, r * .2, -r * .88, -r * .16); g.bezierCurveTo(-r * .88, -r * .68, -r * .46, -r, 0, -r); g.bezierCurveTo(r * .46, -r, r * .88, -r * .68, r * .88, -r * .16); g.bezierCurveTo(r * .88, r * .2, r * .5, r * .66, 0, r * .88); g.closePath();
  g.fill(); if (sh) return; g.strokeStyle = light ? INK : '#fff'; g.lineWidth = Math.max(2, u * .045); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = r * .1; g.beginPath(); g.arc(0, -r * .16, r * .68, Math.PI * 1.08, Math.PI * 1.36); g.stroke();
  label(n, 0, r * .18, r * .68, '#fff'); g.strokeStyle = '#fff'; g.lineWidth = r * .12; g.beginPath(); g.moveTo(-r * .2, -r * .46); g.lineTo(0, -r * .66); g.lineTo(r * .2, -r * .46); g.moveTo(0, -r * .6); g.lineTo(0, -r * .3); g.stroke();
}
function gift(g, r, u, sh, label, light) {
  const red = sh || '#D3222B', edge = Math.max(2, u * .045);
  g.strokeStyle = red; g.lineWidth = r * .17; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -r * .56); g.bezierCurveTo(s * r * .2, -r * 1.12, s * r * .8, -r * 1.02, s * r * .56, -r * .68); g.quadraticCurveTo(s * r * .36, -r * .52, 0, -r * .56); g.stroke(); }
  g.fillStyle = sh || BONE; g.beginPath(); g.roundRect(-r * .84, -r * .3, r * 1.68, r * 1.3, r * .1); g.fill(); if (!sh) { g.strokeStyle = INK; g.lineWidth = edge; g.stroke(); }
  g.beginPath(); g.roundRect(-r * .96, -r * .56, r * 1.92, r * .36, r * .08); g.fillStyle = red; g.fill(); if (sh) return; if (!light) g.strokeStyle = '#fff'; g.stroke();
  label('?', 0, r * .42, r * .82, INK);
}
function rope(g, a, b, u, knots) {                // sags between two tied pieces, behind them so no number is hidden; the knots go on top
  const d = Math.hypot(a.x - b.x, a.y - b.y), sag = Math.max(u * .12, u * .75 - d * .28), w = Math.max(3.5, u * .1);
  for (const [c, k] of [[INK, w + 3], ['#E3A33C', w]]) { g.strokeStyle = g.fillStyle = c; g.lineWidth = k; g.lineCap = 'round'; if (!knots) { g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2, Math.max(a.y, b.y) + sag, b.x, b.y); g.stroke(); } else for (const q of [a, b]) { g.beginPath(); g.arc(q.x, q.y, k * .95, 0, 7); g.fill(); } }
}
function line(g, x1, y1, x2, y2, c, w) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
// The pivot is a real spirit level: a solid block with a coloured vial, so it never reads as one more hook.
function bubble(g, x, y, u, th, even, room, slide, hold) {
  const w = Math.max(u < 32 ? 34 : 44, u * 1.3), h = Math.max(u < 32 ? 20 : 25, u * .66), vw = w * .74, vh = h * .54; g.save(); g.translate(x, y); g.rotate(th); g.scale(hold ? 1.1 : 1, hold ? 1.1 : 1); g.lineCap = g.lineJoin = 'round';
  if (slide) { g.strokeStyle = room.ink; g.lineWidth = Math.max(3.4, h * .15); for (const s of [-1, 1]) { const q = w * .2; g.globalAlpha = slide[s < 0 ? 0 : 1] ? 1 : .25; g.beginPath(); g.moveTo(s * q, -h * 1.28); g.lineTo(s * (q + h * .3), -h * .98); g.lineTo(s * q, -h * .68); g.stroke(); } g.globalAlpha = 1; }
  g.fillStyle = room.ink; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h * .24); g.fill();
  g.fillStyle = even ? '#157A47' : '#D6E04B'; g.beginPath(); g.roundRect(-vw / 2, -vh / 2, vw, vh, vh / 2); g.fill(); if (room.ink !== INK) { g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); }
  if (even) { g.strokeStyle = '#fff'; g.lineWidth = Math.max(2.8, vh * .2); g.beginPath(); g.moveTo(-vh * .36, 0); g.lineTo(-vh * .08, vh * .27); g.lineTo(vh * .42, -vh * .27); g.stroke(); g.restore(); return; }   // a tick, so level never depends on colour
  g.strokeStyle = INK; g.lineWidth = Math.max(1.5, vh * .11); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * vh * .5, -vh / 2); g.lineTo(s * vh * .5, vh / 2); g.stroke(); }
  const k = -Math.sign(th) * Math.sqrt(Math.min(1, Math.abs(th) / (Core.MAX * .75))) * (vw / 2 - vh * .5); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(k, 0, vh * .4, vh * .34, 0, 0, 7); g.fill(); g.stroke(); g.restore();
}
function tag(g, x, y, n, room, u, shake) {        // the paper tag on a weak hook
  const s = Math.max(12, u * .26), w = s * 3.5, h = s * 1.5; g.save(); g.translate(x, y - Math.max(15, u * .4)); g.rotate(shake); g.fillStyle = '#FFD84A'; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.roundRect(-w / 2, -h, w, h, h * .2); g.fill(); g.stroke();
  g.fillStyle = INK; g.font = `700 ${s}px "Instrument Sans",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('max ' + n, 0, -h * .47); g.restore();
}
// Plumb. Sits on the edge of the shelf and watches whatever you are holding.
const CAT = { body: new Path2D('M-.31 0C-.4-.36-.22-.5-.14-.62H.14C.22-.5.4-.36.31 0Z'), head: new Path2D('M-.27-.72C-.28-.84-.26-1-.23-1.06C-.2-1.06-.12-.98-.08-.93Q0-.95.08-.93C.12-.98.2-1.06.23-1.06C.26-1 .28-.84.27-.72C.27-.5-.27-.5-.27-.72Z') };
function plumb(g, x, y, s, o, room) {              // o: look [x,y], mood 'calm'|'happy'|'shock', t, hop
  const dark = room.ink !== INK, fur = dark ? '#F3E7D8' : '#1D1F23', eye = dark ? '#157A47' : '#D6E04B'; g.save(); g.translate(x, y - (o.hop || 0) * s * .55); g.scale(s, s * (1 + Math.sin(o.t * 2.2) * .012)); g.lineCap = g.lineJoin = 'round';
  const sw = Math.sin(o.t * (o.mood === 'happy' ? 5 : 1.6)) * .13; g.strokeStyle = fur; g.lineWidth = .1; g.beginPath(); g.moveTo(.24, -.07); g.bezierCurveTo(.5, -.08, .52, .1, .44 + sw * .4, .26); g.quadraticCurveTo(.4 + sw, .4, .5 + sw, .44); g.stroke();
  g.fillStyle = fur; g.fill(CAT.body); const lx = o.look[0], ly = o.look[1]; g.translate(lx * .035, ly * .03 + (o.mood === 'shock' ? -.03 : 0)); g.rotate(lx * .07); g.fill(CAT.head);
  const blink = o.t % 4.3 < .13, ey = -.76; for (const q of [-1, 1]) { const ex = q * .115;
    if (o.mood === 'happy') { g.strokeStyle = eye; g.lineWidth = .035; g.beginPath(); g.arc(ex, ey + .02, .055, Math.PI, 0); g.stroke(); }
    else { const b = o.mood === 'shock' ? .085 : .066; g.fillStyle = eye; g.beginPath(); g.ellipse(ex, ey, b, blink ? .01 : b * 1.05, 0, 0, 7); g.fill(); if (!blink) { g.fillStyle = dark ? '#fff' : INK; g.beginPath(); g.ellipse(ex + lx * .03, ey + ly * .03, o.mood === 'shock' ? .022 : .03, .045, 0, 0, 7); g.fill(); } } }
  g.fillStyle = dark ? '#C98B7D' : '#8A6A66'; g.beginPath(); g.ellipse(0, ey + .1, .026, .018, 0, 0, 7); g.fill(); g.restore();
}
function wallLight(g, W, H, room) {                // afternoon light through a window
  g.fillStyle = room.wall; g.fillRect(0, 0, W, H); const d = room.ink !== INK, a = d ? .045 : .2, s = Math.max(W, H * .55); g.fillStyle = `rgba(255,255,255,${a})`;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = W * .5 - s * .42 + i * s * .37, y = H * .1 + j * s * .4 + i * s * .1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * .33, y + s * .09); g.lineTo(x + s * .33, y + s * .45); g.lineTo(x, y + s * .36); g.closePath(); g.fill(); }
}
