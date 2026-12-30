/* The category bar. At the top of a page you see the site menu; once you scroll, the bar with the market categories takes
   its place (call with Robbie, 30 Dec). Used on the homepage and every page where you browse markets. */
window.Cats = (() => {
  const { $, $$ } = Shell, M = MIDAS, body = document.body, bar = $('#cb');
  const isLtc = m => /litecoin|\bltc\b|litvm/i.test(m.q);
  const has = (m, c) => c === 'All' || (c === 'Litecoin' ? isLtc(m) : m.cat === c);
  const ORDER = ['Litecoin', 'Crypto', 'Sports', 'Politics', 'Economy', 'Technology', 'Science', 'Culture'], open = M.open();
  const list = ORDER.filter(c => open.some(m => has(m, c))), count = c => open.filter(m => has(m, c)).length;
  const url = c => c === 'Quick' ? 'quick.html' : 'markets.html' + (c === 'All' ? '' : '?c=' + c), subs = [];
  let cur = null, from = Infinity, back = false, atY = 0;

  $$('[data-cats]').forEach(n => { n.innerHTML = ['All', ...list, 'Quick'].map(c => `<a class="cl__i" href="${url(c)}" data-c="${c}">${c === 'All' ? (body.dataset.page === 'home' ? 'Featured' : 'All markets') : c === 'Quick' ? 'Quick rounds' : c}</a>`).join('') + '<i class="cl__u"></i>';
    n.addEventListener('click', e => { const a = e.target.closest('[data-c]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; if (subs.some(f => f(a.dataset.c) !== false)) e.preventDefault(); }); });

  // one gold line slides to the chosen category, in every copy of the list
  const place = quick => $$('[data-cats]').forEach(n => { const u = $('.cl__u', n), a = cur && $(`[data-c="${cur}"]`, n);
    $$('.cl__i', n).forEach(x => { x.classList.toggle('is-on', x === a); x === a ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'); });
    if (!a) { u.style.opacity = 0; return; } const fresh = u.style.opacity !== '1'; if (fresh || quick) u.style.transition = 'none';
    u.style.cssText += `;opacity:1;width:${a.offsetWidth}px;transform:translateX(${a.offsetLeft}px)`; if (fresh || quick) { void u.offsetWidth; u.style.transition = ''; }
    const v = n.parentElement, x = a.offsetLeft - (v.clientWidth - a.offsetWidth) / 2; v.scrollTo({ left: x, behavior: quick || fresh ? 'auto' : 'smooth' }); });
  const set = (c, quick) => { if (c === cur && !quick) return; cur = c; place(quick); };

  $$('.cb__v').forEach(v => v.addEventListener('scroll', () => v.classList.toggle('is-off', v.scrollLeft > 4), { passive: true }));
  const swap = () => { const y = scrollY; if (back && Math.abs(y - atY) > 160) back = false; const on = y > from && !back && !body.classList.contains('menu-open');
    if (on !== body.classList.contains('cats-on')) { body.classList.toggle('cats-on', on); bar.inert = !on; $('#nav').inert = on; } body.classList.toggle('nav-back', back && y > from); };
  const start = f => { const m = () => { from = f(); swap(); }; m(); addEventListener('resize', () => { m(); place(true); }); addEventListener('load', m); };
  addEventListener('scroll', swap, { passive: true });
  new MutationObserver(swap).observe(body, { attributes: true, attributeFilter: ['class'] });     // the phone menu opening or closing
  $('#cbMenu').addEventListener('click', () => { if (innerWidth <= 860) { $('#burger').click(); return; } back = true; atY = scrollY; swap(); const f = $('#nav .nl'); f && f.focus({ preventScroll: true }); });
  document.fonts && document.fonts.ready.then(() => place(true));
  // a single market and the quick rounds: the bar is a way back into the categories
  const page = body.dataset.page, one = M.byId(new URLSearchParams(location.search).get('m') || 'ltc-100-2027');
  if (page !== 'home' && !$('.mx')) { start(() => 60); const q = page === 'quick' || /^q-/.test(new URLSearchParams(location.search).get('m') || ''); if (q) set('Quick', true); else if (one) set(isLtc(one) ? 'Litecoin' : one.cat, true); }
  return { list, has, count, url, set, start, onPick: f => subs.push(f), get cur() { return cur; } };
})();
