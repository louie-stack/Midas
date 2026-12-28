/* Midas home: live markets board (tabs over the real markets, photo-free cards) */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!$('#homeGrid')) return;
  /* ---------- markets: tabs over real markets ---------- */
  const M = window.MIDAS, grid = $('#homeGrid');
  const byVol = k => [...M.open()].sort((a, b) => b[k] - a[k]);
  const pick = ids => ids.map(M.byId).filter(m => m && M.isLive(m));
  const lists = {
    featured: () => pick(['ltc-over-sol', 'litvm-mainnet', 'altcoin-season', 'mars-2030', 'madrid-city', 'btc-250k-2027', 'trump-impeached', 'eth-3112-may']),
    trending: () => byVol('vol24'),
    closing: () => [...M.open()].filter(m => new Date(m.end) - Date.now() > 36e5).sort((a, b) => new Date(a.end) - new Date(b.end)),
    quick: () => ['q-btc-15m', 'q-ltc-15m', 'q-gold-1h', 'q-btc-1h', 'q-oil-1d', 'q-silver-1h'].map(id => M.quick.find(q => q.id === id)).filter(Boolean),
  };
  let cur = 'featured';
  const draw = () => {
    const quick = cur === 'quick', L = lists[cur]().slice(0, innerWidth <= 860 ? 4 : 6);
    grid.innerHTML = L.map(x => quick ? UI.qcard(x) : UI.card(x)).join('');
    if (quick) UI.qtick(grid);
    const more = $('.hx__more .btn'); more.href = quick ? 'quick.html' : 'markets.html'; $('.btn__t', more).textContent = quick ? 'View all quick markets' : 'View all markets';
    if (!reduce) gsap.fromTo(grid.children, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'expo.out', stagger: .04 });
  };
  $$('#homeTabs button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.t === cur) return; cur = b.dataset.t;
    $$('#homeTabs button').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); }); draw();
  }));
  draw(); setInterval(() => { if (!document.hidden && cur === 'quick') UI.qtick(grid); }, 1000);
  if (!reduce && window.gsap && window.ScrollTrigger) gsap.from('.live .hx__more', { autoAlpha: 0, y: 22, duration: 1.1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.live', start: 'top 82%' } });
})();
