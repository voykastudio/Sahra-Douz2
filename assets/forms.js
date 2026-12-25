/* The sculptures. Runs in a worker: every form is a cloud of grains lying on the skin of capsules, balls, rings and plates.
   One grain = 36 bytes: place 3f | normal 3b, chance 1b | colour 3ub, knee 1ub | joint: pivot x, pivot y, swing, phase 4f */
const T = Math.PI * 2;
let rs = 7; const R = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const C = { cloth: hex('#efe0c0'), red: hex('#d8321f'), skin: hex('#8a5230'), jean: hex('#2c4a86'), coat: hex('#e9b25e'), wood: hex('#b5651d'), blue: hex('#1557c0'), white: hex('#fff3dc'), lime: hex('#ffe9c4'), camel: hex('#c98242'), dark: hex('#33203f'), teal: hex('#0f8f8c'), steel: hex('#f3ead9'), gold: hex('#ffb01f'), gaz: hex('#d2793a'), belly: hex('#fff0d8'), green: hex('#2f7d4f'), plum: hex('#6b1f5c') };
const J0 = [0, 0, 0, 0];

function kit() {
  const P = []; let j = J0, knee = 0;                    // j: the joint the next parts hang on
  const add = (area, f, c, w = 1) => { const jj = j, k = knee; P.push({ a: area * w, f, c, j: jj, k }); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(...a), nor = a => { const l = len(a) || 1; return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const K = {
    on(joint, kneeY = 0, back = 0) { j = joint || J0; knee = kneeY ? Math.min(126, Math.round(kneeY / 2.4 * 126)) + (back ? 128 : 0) : 0; return K; },
    cap(a, b, r1, r2, c, w) {
      const d = sub(b, a), L = len(d), z = nor(d), x = nor(cross(z, Math.abs(z[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), y = cross(z, x), side = T * (r1 + r2) / 2 * L, e1 = T * r1 * r1, e2 = T * r2 * r2, all = side + e1 + e2;
      add(all, () => { const q = R() * all, t = R() * T, cs = Math.cos(t), sn = Math.sin(t); let k, r, n, o;
        if (q < side) { k = R(); r = r1 + (r2 - r1) * k; n = [0, 1, 2].map(i => x[i] * cs + y[i] * sn); o = [0, 1, 2].map(i => a[i] + d[i] * k + n[i] * r); }
        else { const top = q > side + e1, u = R(), s = Math.sqrt(1 - u * u), up = top ? u : -u; r = top ? r2 : r1; const p = top ? b : a; n = [0, 1, 2].map(i => x[i] * cs * s + y[i] * sn * s + z[i] * up); o = [0, 1, 2].map(i => p[i] + n[i] * r); }
        return [o, n]; }, c, w); return K; },
    tube(ps, r, c, w) { for (let i = 1; i < ps.length; i++) { const q = Array.isArray(r) ? r : null; K.cap(ps[i - 1], ps[i], q ? q[i - 1] : r, q ? q[i] : r, c, w); } return K; },
    ell(o, r, c, rot = 0, w, top) { const cs = Math.cos(rot), sn = Math.sin(rot), p = 1.6, ar = 2 * T * Math.pow((Math.pow(r[0] * r[1], p) + Math.pow(r[0] * r[2], p) + Math.pow(r[1] * r[2], p)) / 3, 1 / p) * (top ? .5 : 1);
      add(ar, () => { const u = top ? R() : R() * 2 - 1, t = R() * T, s = Math.sqrt(1 - u * u), v = [s * Math.cos(t), u, s * Math.sin(t)], q = [v[0] * r[0], v[1] * r[1], v[2] * r[2]], n = nor([v[0] / r[0], v[1] / r[1], v[2] / r[2]]);
        return [[o[0] + q[0] * cs - q[1] * sn, o[1] + q[0] * sn + q[1] * cs, o[2] + q[2]], [n[0] * cs - n[1] * sn, n[0] * sn + n[1] * cs, n[2]]]; }, c, w); return K; },
    tor(o, rr, r, c, w, a0 = 0, a1 = T) { add((a1 - a0) * rr * T * r, () => { const t = a0 + R() * (a1 - a0), u = R() * T, n = [Math.cos(t) * Math.cos(u), Math.sin(t) * Math.cos(u), Math.sin(u)]; return [[o[0] + Math.cos(t) * rr + n[0] * r, o[1] + Math.sin(t) * rr + n[1] * r, o[2] + n[2] * r], n]; }, c, w); return K; },
    box(o, s, c, rot = 0, w) { const [a, b, d] = s, F = [b * d, a * d, a * b], all = 2 * (F[0] + F[1] + F[2]), cs = Math.cos(rot), sn = Math.sin(rot);
      add(all, () => { let q = R() * all / 2, k = q < F[0] ? 0 : q < F[0] + F[1] ? 1 : 2; const g = R() < .5 ? -1 : 1, v = [(R() - .5) * a, (R() - .5) * b, (R() - .5) * d], n = [0, 0, 0]; v[k] = g * s[k] / 2; n[k] = g; return [[o[0] + v[0] * cs - v[1] * sn, o[1] + v[0] * sn + v[1] * cs, o[2] + v[2]], [n[0] * cs - n[1] * sn, n[0] * sn + n[1] * cs, n[2]]]; }, c, w); return K; },
    // a flat shape with holes, given thickness: rings of [x, y]; the first is the outside
    plate(rings, z0, z1, c, w, faces = 1) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of rings[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const inn = (x, y) => { let k = false; for (const r of rings) for (let i = 0, m = r.length - 1; i < r.length; m = i++) if ((r[i][1] > y) !== (r[m][1] > y) && x < (r[m][0] - r[i][0]) * (y - r[i][1]) / (r[m][1] - r[i][1]) + r[i][0]) k = !k; return k; };
      let A = 0; rings.forEach((r, k) => { let s = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; s += p[0] * q[1] - q[0] * p[1]; }); A += (k ? -1 : 1) * Math.abs(s) / 2; });
      if (faces) add(A * 2, () => { let x, y; do { x = x0 + R() * (x1 - x0); y = y0 + R() * (y1 - y0); } while (!inn(x, y)); const g = R() < .5; return [[x, y, g ? z1 : z0], [0, 0, g ? 1 : -1]]; }, c, w);
      rings.forEach((r, k) => { let s = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; s += p[0] * q[1] - q[0] * p[1]; }); const o = (s > 0 ? 1 : -1) * (k ? -1 : 1);
        r.forEach((p, i) => { const q = r[(i + 1) % r.length], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); if (L > 1e-4) add(L * (z1 - z0), () => { const t = R(); return [[p[0] + dx * t, p[1] + dy * t, z0 + R() * (z1 - z0)], [dy / L * o, -dx / L * o, 0]]; }, c, w); }); });
      return K; },
    raw(n, f, c) { add(n, f, c); return K; },
    get area() { return P.reduce((s, p) => s + p.a, 0); },
    pour(N, o = {}) {
      let sum = 0; const cum = P.map(p => sum += p.a), rows = [];
      for (let i = 0; i < N; i++) { const q = R() * sum; let a = 0, b = cum.length - 1; while (a < b) { const m = (a + b) >> 1; cum[m] < q ? a = m + 1 : b = m; } const p = P[a], [v, n, cc, jj] = p.f(); rows.push([v, n, cc || p.c, jj || p.j, p.k]); }
      rows.sort((a, b) => a[0][0] - b[0][0]);                 // neighbours travel together
      for (let i = 0; i < N; i++) { const k = Math.min(N - 1, i + (R() * N * .12 | 0)), t = rows[i]; rows[i] = rows[k]; rows[k] = t; }
      const B = new ArrayBuffer(N * 36), f = new Float32Array(B), i8 = new Int8Array(B), u8 = new Uint8Array(B), fuzz = o.fuzz ?? .006;
      rows.forEach(([v, n, c, jt, kn], i) => { const g = i * 9, b = i * 36, z = (R() - .3) * fuzz, m = .9 + R() * .2;
        f[g] = v[0] + n[0] * z; f[g + 1] = v[1] + n[1] * z; f[g + 2] = v[2] + n[2] * z; for (let q = 0; q < 3; q++) { i8[b + 12 + q] = Math.max(-127, Math.min(127, n[q] * 127)); u8[b + 16 + q] = Math.min(255, c[q] * m); }
        i8[b + 15] = R() * 127; u8[b + 19] = kn; f[g + 5] = jt[0]; f[g + 6] = jt[1]; f[g + 7] = jt[2]; f[g + 8] = jt[3]; });
      return { buf: B, size: o.size || Math.sqrt(sum / N) * (o.k || 1.7) };
    }
  };
  return K;
}
const mv = (p, d) => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

/* a man: walking towards +x, or sitting */
function man(K, o, { sit = 0, hip = [0, .92, 0], lean = 0, hands, feet, ph = 0, coat = C.coat, cloth = C.red, walk = .5, hat = 1 } = {}) {
  const h = mv(o, hip), top = mv(h, [Math.sin(lean) * .56, Math.cos(lean) * .56, 0]), head = mv(top, [Math.sin(lean) * .1 + .04, .2, 0]);
  K.on().cap(mv(h, [0, .04, 0]), top, .15, .185, coat, 1.2).cap(mv(top, [0, -.03, -.13]), mv(top, [0, -.03, .13]), .09, .09, coat);
  K.cap(top, head, .06, .07, C.skin); K.ell(head, [.105, .125, .095], C.skin); if (hat) { K.ell(mv(head, [-.015, .09, 0]), [.155, .1, .145], cloth, .15, 1.6); K.tor(mv(head, [-.01, .07, 0]), .1, .05, cloth, 1); K.ell(mv(top, [.02, .05, 0]), [.16, .08, .17], cloth, -.2, 1.4); K.tube([mv(top, [-.1, .05, .05]), mv(top, [-.22, -.12, .07]), mv(top, [-.3, -.32, .05])], [.06, .06, .03], cloth, 1.4); }
  for (const s of [-1, 1]) {
    const z = s * .1, hp = mv(h, [0, 0, z]);
    if (feet) { const f = mv(o, feet[(s + 1) / 2]); f[2] += z; const kn = [(hp[0] + f[0]) / 2 + .24, (hp[1] + f[1]) / 2 + .1, o[2] + z * 1.5]; K.on().cap(hp, kn, .095, .075, C.jean).cap(kn, f, .07, .05, C.jean).cap(f, mv(f, [.16, -.02, 0]), .05, .04, C.dark); }
    else { K.on([hp[0], hp[1], walk, ph + (s > 0 ? 0 : Math.PI)], o[1] + .5); K.cap(hp, mv(o, [hip[0], .5, z]), .095, .075, C.jean).cap(mv(o, [hip[0], .5, z]), mv(o, [hip[0], .09, z]), .072, .05, C.jean).cap(mv(o, [hip[0], .05, z]), mv(o, [hip[0] + .17, .035, z]), .05, .04, C.dark); }
    const sh = mv(top, [0, -.03, s * .21]);
    if (hands) { const w = mv(o, hands); w[2] += s * (hands[3] ?? .16); const el = [(sh[0] + w[0]) / 2 - .06, (sh[1] + w[1]) / 2 - .13, (sh[2] + w[2]) / 2 + s * .05]; K.on().cap(sh, el, .065, .055, coat, 1.2).cap(el, w, .052, .042, coat, 1.2).ell(w, [.05, .05, .045], C.skin); }
    else { K.on([sh[0], sh[1], walk * .7, ph + (s > 0 ? Math.PI : 0)]); const el = mv(sh, [-.02, -.29, 0]); K.cap(sh, el, .065, .055, coat, 1.2).cap(el, mv(el, [.07, -.25, 0]), .052, .042, coat, 1.2); }
  }
  K.on(); return head;
}
function wheel(K, o, r, t, spokes, c = C.dark, sp = C.steel, hub = .035) { K.on([o[0], o[1], 6 + 1 / r, 0]); K.tor(o, r, t, c, 1.6); if (spokes) { K.tor(o, r - t * 1.4, t * .5, sp, 1.3); for (let i = 0; i < spokes; i++) { const a = i / spokes * T; K.cap(o, mv(o, [Math.cos(a) * (r - t), Math.sin(a) * (r - t), 0]), .006, .006, sp, 2.2); } } K.cap(mv(o, [0, 0, -.05]), mv(o, [0, 0, .05]), hub, hub, sp); K.on(); }

function camel(K, o, ph, load, s = 1) {
  const p = (x, y, z) => [o[0] + x * s, o[1] + y * s, o[2] + z * s], c = C.camel;
  K.on().ell(p(0, 1.5, 0), [.86 * s, .42 * s, .36 * s], c, .04, 1.1).ell(p(-.08, 1.98, 0), [.4 * s, .42 * s, .24 * s], c, 0, 1);
  K.tube([p(.7, 1.6, 0), p(1.08, 1.5, 0), p(1.34, 1.78, 0), p(1.46, 2.22, 0), p(1.5, 2.42, 0)], [.27 * s, .2 * s, .15 * s, .11 * s, .1 * s], c, 1.2); K.cap(p(1.46, 2.46, 0), p(1.86, 2.36, 0), .125 * s, .07 * s, c, 1.3); K.cap(p(1.42, 2.52, .07), p(1.38, 2.62, .09), .03 * s, .015 * s, c).cap(p(1.42, 2.52, -.07), p(1.38, 2.62, -.09), .03 * s, .015 * s, c);
  K.tube([p(-.84, 1.6, 0), p(-.98, 1.3, 0), p(-.96, 1.02, 0)], [.04 * s, .03 * s, .05 * s], c);
  if (load) { K.ell(p(-.1, 1.86, 0), [.62 * s, .34 * s, .42 * s], load, 0, 1.5); K.ell(p(-.1, 1.62, .4), [.42 * s, .34 * s, .2 * s], load, 0, 1.4).ell(p(-.1, 1.62, -.4), [.42 * s, .34 * s, .2 * s], load, 0, 1.4); K.tor(p(-.1, 1.8, 0), .45 * s, .03 * s, C.white, 2); }
  [[.52, .18, 0, 0], [.52, -.18, Math.PI, 0], [-.6, .18, .5, 1], [-.6, -.18, Math.PI + .5, 1]].forEach(([x, z, f, bk]) => { const h = p(x, 1.42, z), k = p(x + (bk ? -.04 : .02), .78, z), g = p(x, .07, z); K.on([h[0], h[1], .34, ph + f], k[1], 0); K.cap(h, k, .15 * s, .08 * s, c, 1.1).cap(k, g, .07 * s, .055 * s, c, 1.2).ell(g, [.12 * s, .06 * s, .1 * s], c); }); K.on();
}
function gazelle(K, o, ph, s = 1) {
  const p = (x, y, z) => [o[0] + x * s, o[1] + y * s, o[2] + z * s], c = C.gaz;
  K.on([0, 0, 0, ph]); K.ell(p(0, .86, 0), [.48 * s, .19 * s, .15 * s], c, .05, 1.2).ell(p(.02, .76, 0), [.4 * s, .13 * s, .12 * s], C.belly, .03, 1).ell(p(-.4, .88, 0), [.2 * s, .19 * s, .14 * s], c); K.ell(p(-.55, .86, 0), [.05 * s, .12 * s, .1 * s], C.belly);
  K.tube([p(.38, .93, 0), p(.58, 1.16, 0), p(.7, 1.42, 0)], [.13 * s, .085 * s, .065 * s], c, 1.2); K.cap(p(.7, 1.45, 0), p(.95, 1.36, 0), .075 * s, .035 * s, c, 1.4);
  for (const z of [1, -1]) { K.tube([p(.7, 1.5, .035 * z), p(.63, 1.7, .06 * z), p(.52, 1.86, .09 * z), p(.52, 2.0, .06 * z)], [.024 * s, .02 * s, .016 * s, .006 * s], C.dark, 2); K.cap(p(.66, 1.49, .05 * z), p(.55, 1.55, .15 * z), .03 * s, .012 * s, c, 1.5); }
  K.cap(p(-.56, .92, 0), p(-.68, .84, 0), .03 * s, .015 * s, C.dark);
  [[.3, .08, 0, 0], [.3, -.08, .55, 0], [-.38, .08, 2.7, 1], [-.38, -.08, 3.2, 1]].forEach(([x, z, f, bk]) => { const h = p(x, .82, z), k = p(x + (bk ? .1 : .02), .46, z), a = p(x + (bk ? -.06 : 0), .02, z); K.on([h[0], h[1], .85, ph + f], .46 * s, 0); K.cap(h, k, .095 * s, .042 * s, c, 1.1).cap(k, a, .034 * s, .02 * s, c, 1.5); }); K.on();
}
const arcPts = (cx, cy, r, a0, a1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
// a horseshoe opening: legs, then an arc that comes in a little at the foot
const shoe = (cx, y0, w, h) => { const r = w / 2, cy = y0 + h - r, a = .32; return [[cx + r * .92, y0], [cx + r * .92, cy - Math.sin(a) * r], ...arcPts(cx, cy, r, -a, Math.PI + a, 26), [cx - r * .92, cy - Math.sin(a) * r], [cx - r * .92, y0]]; };
const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];

const FORMS = {
  caravan(N) { const K = kit(), L = [C.red, C.gold, C.blue, C.red, C.plum]; for (let i = 0; i < 5; i++) camel(K, [i * 3.5 - 8.4, 0, Math.sin(i * 1.7) * .35], i * 1.9, L[i]); man(K, [8.6, 0, .2], { coat: C.white, cloth: C.white, walk: .42 }); K.cap([8.95, 0, -.1], [8.9, 1.7, -.1], .02, .02, C.wood); return K.pour(N, { k: 1.55 }); },
  souk(N) {
    const K = kit(), w = C.lime, cren = (x0, x1, y, z0, z1) => { for (let x = x0; x < x1 - .3; x += .62) K.box([x + .19, y + .17, (z0 + z1) / 2], [.36, .34, z1 - z0], w); };
    // the gate
    K.plate([[[-2.7, 0], [2.7, 0], [2.7, 6.3], [-2.7, 6.3]], shoe(0, 0, 2.7, 4.1)], -.5, .5, w, 1.25); cren(-2.7, 2.72, 6.3, -.5, .5);
    K.tor([0, 2.75, .52], 1.62, .07, C.blue, 2.2, -.3, Math.PI + .3); for (let i = 0; i < 11; i++) { const a = -.2 + i * .354; K.ell([Math.cos(a) * 1.95, 2.75 + Math.sin(a) * 1.95, .52], [.09, .09, .05], C.blue, 0, 1.6); }
    for (const s of [-1, 1]) { K.plate([rect(s * 2.05 - .28, 3.9, s * 2.05 + .28, 5.3)], .5, .56, C.blue, 1); K.cap([s * 2.7, 0, .1], [s * 2.7, 6.6, .1], .3, .26, w, 1.1).ell([s * 2.7, 6.85, .1], [.34, .4, .34], w); }
    for (let i = -3; i < 4; i++) K.box([i * .62, 5.62, .52], [.3, .3, .08], i % 2 ? C.blue : C.gold, .785, 1.3);
    // the arcades, bent towards the visitor like two arms
    for (const s of [-1, 1]) { const M = kit(), W = 9.6, holes = [0, 1, 2].map(i => shoe(1.75 + i * 3.05, 0, 2.05, 2.75)); M.plate([rect(0, 0, W, 4), ...holes], -.3, .3, w, 1.1); for (let i = 0; i < 3; i++) M.plate([shoe(1.75 + i * 3.05, 0, 1.96, 2.7)], -1.2, -1.1, [C.blue, C.teal, C.blue][i], .9); for (let x = 0; x < W - .3; x += .62) M.box([x + .2, 4.17, 0], [.36, .34, .6], w); for (let i = 0; i < 3; i++) M.tor([1.75 + i * 3.05, 1.72, .31], 1.12, .045, C.gold, 1.6, -.2, Math.PI + .2);
      const a = .5, cs = Math.cos(a), sn = Math.sin(a), one = M.pour(9000); const f = new Float32Array(one.buf), n8 = new Int8Array(one.buf), u8 = new Uint8Array(one.buf); let i = 0;
      K.raw(M.area, () => { i = (i + 1) % 9000; const g = i * 9, b = i * 36, x = f[g], z = f[g + 2], nx = n8[b + 12] / 127, nz = n8[b + 14] / 127, d = (R() - .5) * .05; return [[s * (2.9 + x * cs - z * sn), f[g + 1] + (R() - .5) * .05, x * sn + z * cs + d], [s * (nx * cs - nz * sn), n8[b + 13] / 127, nx * sn + nz * cs], [u8[b + 16], u8[b + 17], u8[b + 18]]]; }); }
    // roofs behind, and a string of flags
    K.ell([-5.4, 3.9, -4], [1.7, 1.6, 1.7], w, 0, .8, 1).ell([5.8, 3.9, -5], [2.1, 1.9, 2.1], w, 0, .7, 1); K.ell([-5.4, 5.6, -4], [.1, .3, .1], C.gold);
    for (const s of [-1, 1]) for (let i = 1; i < 14; i++) { const t = i / 14, x = s * (2.7 + t * 7.6), y = 6.7 - Math.sin(t * Math.PI) * .9 - t * 1.9, z = .3 + t * 4.4; K.plate([[[x - .15, y], [x + .15, y], [x, y - .36]]], z, z + .02, i % 2 ? C.red : C.white, 2.2); }
    return K.pour(N, { k: 2.1, fuzz: .01 });
  },
  porter(N) { const K = kit(); man(K, [0, 0, 0], { hands: [.42, 1.08, 0, .2], lean: -.05 }); const o = [.52, 1.22, 0]; K.on(); for (let i = 0; i < 3; i++) { const y = o[1] - .13 + i * .13; K.box([o[0], y, .24], [.42, .09, .02], C.wood, 0, 1.6).box([o[0], y, -.24], [.42, .09, .02], C.wood, 0, 1.6).box([o[0] + .2, y, 0], [.02, .09, .48], C.wood, 0, 1.6).box([o[0] - .2, y, 0], [.02, .09, .48], C.wood, 0, 1.6); } K.box([o[0], o[1] - .17, 0], [.4, .02, .46], C.wood); for (let i = 0; i < 16; i++) K.ell([o[0] - .15 + (i % 4) * .1, o[1] + .16 + R() * .05, -.17 + (i >> 2) * .11], [.065, .05, .06], i % 3 ? C.gold : C.red, 0, 1.3); return K.pour(N); },
  bike(N) { const K = kit(), r = .345, a = [-.55, r, 0], b = [.56, r, 0], sd = [-.2, .9, 0], bb = [-.08, .3, 0], hd = [.36, .86, 0], c = C.teal; wheel(K, a, r, .02, 14); wheel(K, b, r, .02, 14);
    K.on().tube([a, bb, hd, sd, bb], .02, c, 2.4).tube([a, sd], .014, c, 2.4).tube([hd, mv(hd, [.05, -.16, 0]), b], .018, c, 2.4).tube([hd, [.33, 1.03, 0]], .016, C.steel, 2).cap([.33, 1.03, -.23], [.33, 1.03, .23], .016, .016, C.steel, 2).cap([-.3, .95, 0], [-.08, .95, 0], .055, .03, C.dark, 2);
    K.tor(a, r + .035, .012, c, 2, .6, 2.9).tor(b, r + .035, .012, c, 2, .5, 2.6); K.on([bb[0], bb[1], 6 + 1 / r, 0]).tor(bb, .1, .012, C.steel, 2).cap(mv(bb, [-.16, 0, .1]), mv(bb, [.16, 0, -.1]), .013, .013, C.steel, 2);
    man(K, [0, 0, 0], { hip: [-.2, 1.02, 0], lean: .33, hands: [.3, 1.06, 0, .2], feet: [[-.02, .2, 0], [.06, .42, 0]] }); K.box([-.62, .82, 0], [.34, .22, .3], C.wood, 0, 1.4); return K.pour(N); },
  moped(N) { const K = kit(), r = .31, a = [-.62, r, 0], b = [.66, r, 0], c = C.teal; wheel(K, a, r, .042, 12); wheel(K, b, r, .042, 12);
    K.on().tube([a, [-.1, .36, 0], [.18, .4, 0], [.42, .92, 0]], [.035, .07, .05, .04], c, 2).tube([a, [-.42, .72, 0]], .03, C.dark, 1.6).tube([[-.05, .4, 0], [-.3, .74, 0]], .035, c, 1.6); K.cap([.42, .92, 0], [.42, .92, .001], .05, .05, c); K.tube([[.42, .95, .07], b], .026, C.steel, 1.8).tube([[.42, .95, -.07], b], .026, C.steel, 1.8).cap([.36, 1.06, -.27], [.36, 1.06, .27], .02, .02, C.steel, 1.8).ell([.52, .92, 0], [.09, .1, .1], C.gold, 0, 1.6);
    K.ell([-.02, .42, 0], [.17, .13, .1], C.dark, 0, 1.5).ell([.12, .62, 0], [.2, .09, .1], c, .9, 1.6).cap([-.62, .79, 0], [-.06, .79, 0], .075, .085, C.dark, 1.4).cap([-.1, .27, .13], [-.82, .24, .13], .035, .045, C.steel, 1.5); K.tor(a, r + .075, .035, c, 1.8, .4, 2.8).tor(b, r + .075, .035, c, 1.8, .3, 2.6); K.tube([[-.65, .8, .13], [-1.02, .8, .13], [-1.02, .8, -.13], [-.65, .8, -.13]], .014, C.steel, 2);
    man(K, [0, 0, 0], { hip: [-.24, .94, 0], lean: .1, hands: [.33, 1.1, 0, .24], feet: [[.1, .3, 0], [.1, .3, 0]] }); K.box([-.85, .98, 0], [.34, .32, .34], C.wood, 0, 1.4); return K.pour(N); },
  car(N) { const K = kit(), r = .4, a = [-1.35, r, 0], b = [1.4, r, 0], c = C.white, Z = .84; for (const z of [-Z + .1, Z - .1]) for (const w of [a, b]) { K.on([w[0], w[1], 6 + 1 / r, 0]).tor([w[0], w[1], z], r - .12, .12, C.dark, 1.3); K.cap([w[0], w[1], z - .06], [w[0], w[1], z + .06], .2, .2, C.steel, 1); for (let i = 0; i < 6; i++) K.ell([w[0] + Math.cos(i) * .12, w[1] + Math.sin(i * 1.047) * .12, z + Math.sign(z) * .08], [.03, .03, .03], C.red, 0, 2); K.on(); }
    const wh = (p, R0) => arcPts(p[0], p[1], R0, Math.PI, 0, 16), low = [[-2.25, .48], [-1.35 - .5, .48], ...wh(a, .5), [1.4 - .5, .48], ...wh(b, .5), [2.2, .48], [2.26, .62], [2.24, .98], [2.1, 1.08], [1.05, 1.17], [-2.25, 1.17]];
    for (const s of [-1, 1]) { const z = s * Z; K.plate([low], Math.min(z, z - s * .05), Math.max(z, z - s * .05), c, 1.2); K.plate([[[1.08, 1.17], [.52, 1.82], [-.42, 1.85], [-.5, 1.17]], [[.86, 1.24], [.45, 1.73], [-.3, 1.75], [-.36, 1.24]]], Math.min(z * .97, z * .97 - s * .04), Math.max(z * .97, z * .97 - s * .04), c, 1.6); K.cap([-2.2, .8, z + s * .015], [2.1, .8, z + s * .015], .035, .035, C.red, 1.7); }
    K.box([.05, 1.86, 0], [1.02, .06, Z * 1.92], c, 0, 1.1).box([1.6, 1.11, 0], [1.1, .05, Z * 1.92], c, -.07).box([2.24, .8, 0], [.05, .42, Z * 1.9], c).box([-2.25, .82, 0], [.05, .68, Z * 1.98], c).box([-.52, 1.1, 0], [.05, 1.2, Z * 1.9], c, 0, .8).box([-1.4, .72, 0], [1.7, .05, Z * 1.9], C.wood, 0, .7).box([2.3, .52, 0], [.1, .14, Z * 2.05], C.steel, 0, 1.4); K.cap([1.08, 1.18, Z * .9], [.54, 1.82, Z * .9], .035, .035, c, 1.6).cap([1.08, 1.18, -Z * .9], [.54, 1.82, -Z * .9], .035, .035, c, 1.6);
    for (const z of [-.6, .6]) K.ell([2.27, .84, z], [.05, .12, .12], C.gold, 0, 2); for (let i = 0; i < 4; i++) K.ell([-1.95 + i * .37, 1.3 + (i % 2) * .08, (i % 2 - .5) * .5], [.26, .28, .3], [C.red, C.gold, C.blue, C.gold][i], 0, 1.2); K.box([-1.25, 1.35, .3], [.5, .4, .4], C.wood, 0, 1.2);
    man(K, [0, 0, .32], { hip: [.02, .88, 0], lean: .02, hands: [.55, 1.24, 0, .14], feet: [[.6, .6, 0], [.6, .6, 0]] }); return K.pour(N); },
  gazelles(N) { const K = kit(); [[-2.6, 1.7, 0], [-.7, -.6, 1.3], [1.5, .8, 2.6], [3.1, -2.2, .7], [-3.6, -3, 3.4]].forEach(([x, z, p], i) => gazelle(K, [x, 0, z], p, [1, 1.08, .96, .9, .85][i])); return K.pour(N); },
  slide(N) {                                                 // stands on a slope that falls towards +x (see big() in stage.js)
    const K = kit(), a = -.52, cs = Math.cos(a), sn = Math.sin(a), M = kit(); man(M, [0, .06, 0], { hip: [-.08, .72, 0], lean: .34, walk: 0, feet: [[-.3, .06, 0], [.34, .06, 0]], hands: [.42, 1.22, 0, .55] }); M.box([.04, .02, 0], [1.35, .045, .34], C.red, 0, 1.4).ell([.72, .07, 0], [.12, .03, .17], C.red, .5, 1.4);
    const n = N * .62 | 0, one = M.pour(n), f = new Float32Array(one.buf), n8 = new Int8Array(one.buf), u8 = new Uint8Array(one.buf); let i = 0;
    K.raw(.62, () => { i = (i + 1) % n; const g = i * 9, b = i * 36, x = f[g], y = f[g + 1], nx = n8[b + 12] / 127, ny = n8[b + 13] / 127; return [[x * cs - y * sn, x * sn + y * cs, f[g + 2]], [nx * cs - ny * sn, nx * sn + ny * cs, n8[b + 14] / 127], [u8[b + 16], u8[b + 17], u8[b + 18]]]; });
    K.raw(.38, () => { const t = Math.pow(R(), 1.5) * 5.2, u = R() * T, puff = .55 + .45 * Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1), r = (.06 + Math.sqrt(t) * .34) * Math.pow(R(), .8) * puff, y = Math.abs(Math.sin(u)) * r * (1.9 - t * .16) + R() * .05; return [[(-.35 - t) * cs - y * sn, (-.35 - t) * sn + y * cs, Math.cos(u) * r * .8 + Math.sin(t * 1.3) * t * .09], [Math.cos(u) * .3, .9, Math.sin(u) * .4], C.gold, [0, 0, 0, 9]]; });
    return K.pour(N, { size: one.size * .95, fuzz: .01 });
  }
};
let stars = null;
function page(N, k) {                                        // a drawing of the notebook, as stars in the sky
  const K = kit(), W = 10, H = W * 9 / 16, col = [C.white, hex('#ff8a5c'), hex('#7cc0ff')]; let i = 0;
  if (k < 4) K.raw(1, () => { const j = (k * 4200 + (i++ * 7919) % 4200) * 3; return [[(stars[j] / 255 - .5) * W + (R() - .5) * .02, (1 - stars[j + 1] / 255) * H + (R() - .5) * .02, (R() - .5) * .3], [0, 0, 1], col[stars[j + 2]]]; });
  else K.raw(1, () => { const t = R(), a = R() * T, r = 1.1 + Math.pow(R(), 1.4) * 3.4, q = Math.floor(R() * 4), on = q === 0; return on ? [[Math.cos(a) * r * 1.5, 2.8 + Math.sin(a) * r * .8, (t - .5) * 2], [0, 0, 1], C.white] : [[(R() - .5) * 13, R() * 6.4 - .3, (t - .5) * 3], [0, 0, 1], C.white]; });
  return K.pour(N, { size: .03 });
}
onmessage = async e => {
  const { name, N, url } = e.data; rs = 7 + name.length * 91; let r;
  try {
    if (/^page/.test(name)) { if (!stars) stars = new Uint8Array(await (await fetch(url)).arrayBuffer()); r = page(N, +name[4]); } else r = FORMS[name](N);
    postMessage({ name, N, ...r }, [r.buf]);
  } catch (x) { postMessage({ name, fail: String(x) }); }
};
