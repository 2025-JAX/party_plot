/* Scroll-controlled venue tour: the video is stored as frames and drawn on a canvas,
   so scrolling forwards and backwards stays smooth (and works from file:// too).
   Build:  npx esbuild src/journey.js --bundle --minify --format=iife --outfile=assets/journey.js */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.getElementById('journey');
if (!reduced) { smoothScroll(); revealSections(); if (root) tour(); }

/* eased wheel scrolling for the whole page (touch keeps its native feel) */
function smoothScroll() {
  const lenis = new Lenis({ lerp: 0.085, anchors: true, allowNestedScroll: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  const sync = () => document.body.classList.contains('intro-pending') ? lenis.stop() : lenis.start();
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  sync();
}

function revealSections() {
  document.querySelectorAll('.reveal, #booking > .wrap').forEach(el => {
    gsap.fromTo(el,
      { clipPath: 'inset(0% 24% 0% 24% round 40vw 40vw 0px 0px)' },
      { clipPath: 'inset(-6% -6% -6% -6% round 0vw 0vw 0px 0px)', ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 45%', scrub: true } });
  });
}

function tour() {
  root.classList.add('is-tour');
  const stage = root.querySelector('.j-stage'), canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const TOTAL = 480;
  const step = matchMedia('(max-width: 850px)').matches ? 2 : 1;   // phones load half the frames
  const frames = [];
  for (let i = 0; i < TOTAL; i += step) frames.push({ src: `assets/tour/${String(i).padStart(4, '0')}.webp`, img: null, ok: false });
  const N = frames.length;

  // load every 8th frame first so the whole tour is scrubbable early, then fill the gaps
  const queue = [], seen = new Set();
  for (const gap of [8, 4, 2, 1]) for (let i = 0; i < N; i += gap) if (!seen.has(i)) { seen.add(i); queue.push(i); }
  if (!seen.has(N - 1)) queue.push(N - 1);
  let drawn = -1, dirty = true;
  const load = () => {
    const i = queue.shift(); if (i === undefined) return;
    const f = frames[i]; f.img = new Image();
    f.img.onload = () => { f.ok = true; dirty = true; load(); };
    f.img.onerror = load;
    f.img.src = f.src;
  };
  for (let k = 0; k < 6; k++) load();

  const nearest = i => {
    for (let d = 0; d < N; d++) {
      if (frames[i - d]?.ok) return i - d;
      if (frames[i + d]?.ok) return i + d;
    }
    return -1;
  };
  function draw(p) {
    const i = nearest(Math.round(p * (N - 1)));
    if (i < 0 || (i === drawn && !dirty)) return;
    const img = frames[i].img, w = canvas.width, h = canvas.height;
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);   // cover
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    drawn = i; dirty = false;
    canvas.classList.add('ready');
    for (let k = 1; k <= 6; k++) { frames[i + k]?.img?.decode().catch(() => {}); frames[i - k]?.img?.decode().catch(() => {}); }
  }
  function resize() {
    const r = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(stage.clientWidth * r); canvas.height = Math.round(stage.clientHeight * r);
    dirty = true;
  }
  addEventListener('resize', resize); resize();

  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const caps = [...root.querySelectorAll('[data-from]')];
  function captions(p) {
    caps.forEach(el => {
      const a = +el.dataset.from, b = +el.dataset.to;
      const v = (a <= 0 ? 1 : span(p, a, a + .025)) * (b >= 1 ? 1 : 1 - span(p, b - .025, b));
      el.style.opacity = v;
      el.style.visibility = v > .01 ? 'visible' : 'hidden';
    });
  }

  let cur = 0, shown = -1;
  const target = () => {
    const r = root.getBoundingClientRect();
    return clamp(-r.top / (r.height - stage.offsetHeight));
  };
  gsap.ticker.add((time, delta) => {
    const t = target();
    cur += (t - cur) * (1 - Math.exp(-delta / 1000 * 9));
    if (Math.abs(t - cur) < .0004) cur = t;
    if (cur !== shown) { captions(cur); shown = cur; }
    draw(cur);
  });

  const cta = document.getElementById('floatcta'), booking = document.getElementById('booking');
  addEventListener('scroll', () => {
    const r = booking.getBoundingClientRect();
    cta.classList.toggle('show', scrollY > innerHeight * .6 && !(r.top < innerHeight * .7 && r.bottom > 0));
  }, { passive: true });
  window.__tour = { get progress() { return cur; }, get loaded() { return frames.filter(f => f.ok).length; }, total: N };
}
