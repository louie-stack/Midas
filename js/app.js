/* Midas home: smooth scroll, the film growing to full width, the questions. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isM = innerWidth <= 860;
  const M = window.MIDAS, ltc = M.byId('ltc-100-2027');
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ lerp: .09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); window.__lenis = lenis;
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); const t = id === '#top' ? 0 : $(id); if (t === null) return;
    e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.6 }) : (t === 0 ? scrollTo(0, 0) : t.scrollIntoView());
  }));

  /* ---------- the category bar takes over from the menu once the header has gone ---------- */
  Cats.start(() => $('#hero').offsetHeight - 90);

  /* ---------- questions: one answer at a time; a click on the open one closes it ---------- */
  const qs = $$('#qas .fr'), dollars = v => '$' + v.toLocaleString('en-US', { maximumFractionDigits: v < 10 ? 2 : 0 });
  const ask = q => qs.forEach(x => { const on = x === q; x.classList.toggle('is-on', on); $('.fr__q', x).setAttribute('aria-expanded', on); });
  // the page never moves when a question is pressed. One exception, for small screens: if a long answer folding away above would
  // carry the pressed question off the top, the page eases just far enough to keep it in view
  const keep = q => { const i = qs.indexOf(q), o = qs.findIndex(x => x.classList.contains('is-on')); if (o < 0 || o >= i) return; const top = q.getBoundingClientRect().top - $('.fr__a', qs[o]).offsetHeight, d = top - 84; if (d >= 0) return; lenis ? lenis.scrollTo(scrollY + d, { duration: .65 }) : scrollBy({ top: d, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  qs.forEach(q => $('.fr__q', q).addEventListener('click', () => { keep(q); ask(q.classList.contains('is-on') ? null : q); }));
  const slide = (el, draw) => { const f = () => { el.style.setProperty('--f', (el.value - el.min) / (el.max - el.min) * 100 + '%'); draw(+el.value); }; el.addEventListener('input', f); f(); };
  const px = Math.round(ltc.pct);
  slide($('#wS'), v => { $('#wP').textContent = dollars(v); $('#wW').textContent = dollars(v / (px / 100)); $('#wQ').textContent = `At ${px}\u00a2 a share, before fees: ${ltc.q}`; $('#wS').setAttribute('aria-valuetext', dollars(v)); });
  slide($('#fee'), v => { $('#feeP').textContent = v.toFixed(1) + '%'; $('#feeE').textContent = '$' + Math.round(v * 100); $('#fee').setAttribute('aria-valuetext', v.toFixed(1) + '%'); });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
