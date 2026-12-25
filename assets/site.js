/* The page: tells the stage where the scroll is, lets the finger hold the sun, turns the pages of the notebook, opens the doors. */
(() => {
  const d = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], base = $('script[src$="site.js"]').getAttribute('src').replace('assets/site.js', '');
  const sc = $$('.sc'), rtl = d.dir === 'rtl', X = rtl ? -1 : 1, m = window.motion, INK = ['#3b0c45', '#fff', '#4a0d2c', '#4a0d2c', '#4a0d2c', '#4a0d2c', '#2e0517', '#320434', '#fff3dc', '#06303a'];
  const bar = $('.bar'); let was = 0, stage = null, tops = [], vh = innerHeight, now = -1;
  try { stage = Stage.start($('#stage'), { base, rtl, calm: !m.on, ready: () => d.classList.add('lit') }); } catch (e) { console.warn(e); }
  if (!stage) d.classList.remove('gl');
  window.stage = stage;

  // ---- the scroll is the hour
  const dial = $('.dial'), hour = dial.querySelector('b'), sun = dial.querySelector('circle'), hours = hour.dataset.h.split('|'), quick = $('.quick'), dunePlace = sc.length - 1;
  const measure = () => { vh = innerHeight; tops = sc.map(s => [s.offsetTop, s.offsetHeight]); read(); };
  function read() {
    const y = scrollY; let at = 0; const q = tops.map(([t, h]) => Math.max(0, Math.min(1, (y - t) / Math.max(1, h - vh))));
    for (let i = 1; i < tops.length; i++) { const f = 1 - (tops[i][0] - y) / vh; if (f > 0) at = i - 1 + Math.min(1, f); }
    stage && stage.to(at, q); const near = Math.round(at), p = Math.max(0, Math.min(1, y / (d.scrollHeight - vh))), a = Math.PI * (1 - p);
    sun.setAttribute('cx', 60 + 54 * Math.cos(a)); sun.setAttribute('cy', 34 - 30 * Math.sin(a)); dial.style.setProperty('--p', p * 100);
    if (near !== now) { if (now >= 0 && stage && stage.calm) { d.classList.add('blink'); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove('blink'))); } now = near; hour.textContent = hours[near]; d.style.setProperty('--now', INK[near]); }
    if (Math.abs(y - was) > 6) { bar.classList.toggle('away', y > was && at > dunePlace - .01 && y > tops[dunePlace][0] + vh * .3); was = y; }
    quick.classList.toggle('up', y > vh * .7 && at < dunePlace - .35);
  }
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', measure); addEventListener('load', measure); document.fonts && document.fonts.ready.then(measure); measure();

  // ---- the finger holds the sun; the wind of the finger parts the grains
  if (stage) {
    let px = null; const hero = $('.hero');
    addEventListener('pointermove', e => { stage.touch(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / $('#stage').clientHeight * 2); if (px !== null && scrollY < vh * .5) stage.sun((e.clientX - px) / innerWidth * 150); px = e.clientX; }, { passive: true });
    hero.addEventListener('pointerdown', e => { px = e.clientX; }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (e.pointerType !== 'mouse') px = null; });
  }

  // ---- movement on or off
  const mv = $('.move'), lab = mv.querySelector('span'), film = $('.d1 video');
  const apply = () => { const on = m.on; lab.textContent = on ? mv.dataset.off : mv.dataset.on; mv.setAttribute('aria-label', lab.textContent); if (stage) stage.calm = !on; d.classList.toggle('moves', on); play(); };
  mv.addEventListener('click', () => m.set(!m.on)); $('.wake .btn').addEventListener('click', () => { m.set(true); mv.focus({ preventScroll: true }); });

  // ---- words settle
  const look = (els, f, o) => { const io = new IntersectionObserver(es => es.forEach(e => f(e.target, e.isIntersecting)), o); els.forEach(e => io.observe(e)); };
  const lines = $$('.sc h2, .sc .txt h3, .sc blockquote, .says li'); lines.forEach(h => { const w = h.textContent.trim().split(/\s+/); h.textContent = ''; w.forEach((t, i) => { const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--n', i); s.textContent = t; h.append(s, i < w.length - 1 ? ' ' : ''); }); });
  look(lines, (e, on) => { if (on) e.classList.add('in-w'); }, { rootMargin: '0px 0px -8% 0px' });
  look($$('.sc:not(.hero):not(.doors):not(.souk) .txt, .says'), (e, on) => { if (on) e.classList.add('on'); else if (e.getBoundingClientRect().top > vh * .5) e.classList.remove('on'); }, { rootMargin: '0px 0px -46% 0px' });
  look($$('.souk .txt'), (e, on) => { if (on) e.classList.add('on'); else if (e.getBoundingClientRect().top > vh * .29) e.classList.remove('on'); }, { rootMargin: '0px 0px -70% 0px' }); // white words wait for the blue sky

  // ---- the photograph: what the stage shows, on paper
  const shoot = $('.shoot'); let shots = 0;
  shoot.addEventListener('click', () => { if (!stage) return; const f = $('.finder'), r = f.getBoundingClientRect(), c = stage.photo(Math.max(0, r.left), Math.max(0, r.top), Math.min(r.width, innerWidth - Math.max(0, r.left)), r.height, 640), box = $('.prints');
    f.classList.remove('snap'); void f.offsetWidth; f.classList.add('snap'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', shoot.dataset.alt); c.style.setProperty('--r', [-5, 4, -2, 7][shots++ % 4] + 'deg'); box.append(c); while (box.children.length > 3) box.firstChild.remove(); $('.done').textContent = shoot.dataset.done; });

  // ---- the notebook
  const pages = $$('.pages article'), dots = $$('.turn li'); let pg = 0; const turn = n => { n = (n + pages.length) % pages.length; d.style.setProperty('--turn', n > pg ? 1 : -1); pg = n; pages.forEach((p, i) => p.classList.toggle('here', i === n)); dots.forEach((p, i) => p.classList.toggle('here', i === n)); stage && stage.page(n); };
  $('.next').addEventListener('click', () => turn(pg + 1)); $('.prev').addEventListener('click', () => turn(pg - 1)); turn(0);
  { let x0 = 0, y0 = 0; const l = $('.leaves'); l.style.touchAction = 'pan-y'; l.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; }); l.addEventListener('pointerup', e => { const x = e.clientX - x0; if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(e.clientY - y0) * 1.5) turn(pg + (x * X < 0 ? 1 : -1)); }); }

  // ---- the doors
  let seen = false; const play = () => { if (!film) return; if (seen && m.on) { if (!film.childElementCount) { const v = navigator.connection && navigator.connection.saveData; if (v) return; for (const [t, k] of [['.av1.mp4', 'video/mp4; codecs="av01.0.05M.08"'], ['.mp4', 'video/mp4']]) { const s = document.createElement('source'); s.src = film.dataset.src + t; s.type = k; film.append(s); } } const p = film.play(); p && p.catch(() => {}); } else film.pause(); };
  look($$('.door:not(.shut)'), (e, on) => { if (on) e.classList.add('open'); }, { threshold: .35 }); look([$('.doors')], (e, on) => { if (on && film && !film.poster) film.poster = base + 'assets/game.webp'; }, {}); look([$('.d1 .arch')], (e, on) => { seen = on; play(); }, { threshold: .2 });
  addEventListener('motion', apply); apply();
  for (const k of ['pagereveal', 'pageswap']) addEventListener(k, e => { const v = e.viewTransition; if (v) for (const q of [v.ready, v.finished]) q && q.catch(() => {}); });
})();
