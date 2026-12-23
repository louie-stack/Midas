/* Midas shell: nav, menus, wallet, settings, faucet, toasts and the gold-flood buttons. Shared by every page. */
window.Shell = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LS = {
    get: (k, d) => { try { const v = localStorage.getItem('midas.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem('midas.' + k, JSON.stringify(v)); } catch (e) {} },
  };
  const subs = [];
  const emit = () => subs.forEach(f => { try { f(); } catch (e) { console.warn(e); } });
  const S = {
    get wallet() { return LS.get('wallet', null); },
    get bal() { return LS.get('bal', { USDC: 0, zkLTC: 0 }); },
    get set() { return Object.assign({ odds: 'pct', slip: '1', token: 'USDC', alerts: true, calm: false }, LS.get('set', {})); },
    get pos() { return LS.get('pos', []); },
    get marks() { return LS.get('marks', ['crypto-cap-2-5t', 'ltc-100-2026']); },
    get acts() { return LS.get('acts', []); },
  };
  const short = a => a.slice(0, 6) + '\u2026' + a.slice(-4);
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  /* monogram avatar: initials in gold on a dark tile, a faint warm tint per person */
  /* identicon: a mirrored 5x5 pixel sigil per trader, two tones from the category palette on black (cypherpunk ID) */
  const IDP = [['#e8c27a', '#7a5f2c'], ['#5fdcb8', '#23624f'], ['#8ea6ff', '#34427a'], ['#b98cff', '#4c3478'], ['#ffae57', '#7a4c1c'], ['#ff97b8', '#7a3a50']];
  const idSvg = seed => { let h = hash(seed || 'midas'); const [c1, c2] = IDP[h % IDP.length]; let d1 = '', d2 = '';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) { h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; const on = h % 100;
      if (on < 38 && !(x === 2 && y === 2)) continue; const r = (xx => `M${xx + 1} ${y + 1}h1v1h-1z`); const seg = r(x) + (x < 2 ? r(4 - x) : '');
      if (on < 82) d1 += seg; else d2 += seg; }
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 7 7' shape-rendering='crispEdges'><rect width='7' height='7' fill='#0d0c0a'/><path fill='${c1}' d='${d1}'/><path fill='${c2}' d='${d2}'/></svg>`)}") center / cover`; };
  const avatar = (el, seed) => { seed = seed || 'midas'; el.textContent = ''; el.dataset.idd = '1'; el.classList.add('av--id'); el.style.background = idSvg(seed); };
  new MutationObserver(() => { document.querySelectorAll('.av.av--txt:not([data-idd])').forEach(el => { const host = el.closest('.who, .cm, .pd__who, .mh__by'); const nm = host ? (host.querySelector('b') || host).textContent : el.textContent; avatar(el, (nm || el.textContent).trim()); }); }).observe(document.documentElement, { childList: true, subtree: true });
  const avatarOld = (el, seed) => { seed = seed || 'midas'; const h = hash(seed);
    const raw = /^0x/i.test(seed) ? seed.slice(2, 4) : seed.replace(/[^A-Za-z0-9]/g, '').slice(0, 2);
    if (!el.classList.contains('av--xs')) el.textContent = (raw || 'MI').toUpperCase(); el.classList.add('av--txt', 'av--mono');
    el.style.background = el.classList.contains('av--xs') ? `radial-gradient(circle at 35% 30%, #ffeab0, hsl(${34 + h % 14} 55% 42%) 60%, #3a2c14)` : `radial-gradient(120% 120% at 30% 0%, hsl(${28 + h % 22} 45% ${16 + (h >> 5) % 8}%), #100e0b 70%)`; };
  const fmtOdds = p => S.set.odds === 'cents' ? Math.round(p) + '\u00a2' : Math.round(p) + '%';

  /* ---------- toasts ---------- */
  const toast = (title, sub, kind = 'ok') => {
    const t = document.createElement('div'); t.className = 'toast2 toast2--' + kind;
    t.innerHTML = `<i></i><div><b></b>${sub ? '<span class="mono"></span>' : ''}</div>`;
    $('b', t).textContent = title; if (sub) $('span', t).textContent = sub;
    $('#toasts').appendChild(t); requestAnimationFrame(() => t.classList.add('in'));
    setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 600); }, 3800);
  };

  /* ---------- modals ---------- */
  let openM = null, lastFocus = null;
  const open = id => { close(true); const m = $('#m-' + id); if (!m) return; lastFocus = document.activeElement; openM = m; m.hidden = false; $('#scrim').hidden = false;
    requestAnimationFrame(() => { m.classList.add('in'); $('#scrim').classList.add('in'); }); document.documentElement.classList.add('is-modal'); window.__lenis && window.__lenis.stop();
    const f = m.querySelector('button:not([data-close]), a, input'); f && f.focus({ preventScroll: true }); };
  const close = quick => { if (!openM) return; const m = openM; openM = null; m.classList.remove('in'); $('#scrim').classList.remove('in');
    const done = () => { m.hidden = true; if (!openM) $('#scrim').hidden = true; }; quick === true ? done() : setTimeout(done, 350);
    document.documentElement.classList.remove('is-modal'); window.__lenis && window.__lenis.start(); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); };

  /* ---------- wallet ---------- */
  let pending = null;
  const connect = then => { if (S.wallet) { then && then(); return; } pending = then || null; $('#wlList').hidden = false; $('#wlBusy').hidden = true; open('wallet'); };
  const finish = name => {
    const hex = '0123456789abcdef'; let a = '0x'; const h = hash(name + Date.now()); let x = h; for (let i = 0; i < 40; i++) { x = Math.imul(x ^ (x >>> 13), 1103515245) + 12345 >>> 0; a += hex[x % 16]; }
    LS.set('wallet', { addr: a, name }); if (!LS.get('balInit', false)) { LS.set('bal', { USDC: 1240.5, zkLTC: 0.4 }); LS.set('balInit', true);
      const now = Date.now(), d = 864e5;
      LS.set('pos', [
        { id: 'ltc-100-2026', kind: 'bin', side: 'yes', label: 'Yes', shares: 210, cost: 176.4, avg: .84, t: now - 9 * d, q: 'Will Litecoin hit $100 before the end of 2026?', img: 'img/t-ltc.webp', token: 'USDC', end: '2026-12-31T23:59:00Z' },
        { id: 'haaland-ballon-dor', kind: 'bin', side: 'yes', label: 'Yes', shares: 95, cost: 55.1, avg: .58, t: now - 21 * d, q: "Will Erling Haaland win the 2026 Ballon d'Or?", img: 'img/t-stadium.webp', token: 'USDC', end: '2026-12-31T23:59:00Z' },
        { id: 'gpt-6-2026', kind: 'bin', side: 'no', label: 'No', shares: 120, cost: 57.6, avg: .48, t: now - 4 * d, q: 'Will OpenAI release GPT-6 before January 1, 2027?', img: 'img/t-chip.webp', token: 'USDC', end: '2026-12-31T23:59:00Z' }]);
      LS.set('acts', [{ t: now - 4 * d, type: 'Buy', q: 'Will OpenAI release GPT-6 before January 1, 2027?', id: 'gpt-6-2026', label: 'No', shares: 120, amt: 57.6 },
        { t: now - 9 * d, type: 'Buy', q: 'Will Litecoin hit $100 before the end of 2026?', id: 'ltc-100-2026', label: 'Yes', shares: 210, amt: 176.4 },
        { t: now - 21 * d, type: 'Buy', q: "Will Erling Haaland win the 2026 Ballon d'Or?", id: 'haaland-ballon-dor', label: 'Yes', shares: 95, amt: 55.1 }]);
      LS.set('cat', { streak: 4, last: new Date(now - d).toISOString().slice(0, 10), community: true, x: false, vol: 6240 }); }
    close(true); renderWallet(); emit(); toast('Wallet connected', name + ' \u00b7 ' + short(a));
    const p = pending; pending = null; p && setTimeout(p, 50);
  };
  const disconnect = () => { LS.set('wallet', null); close(); renderWallet(); emit(); toast('Wallet disconnected', null, 'info'); };
  const renderWallet = () => {
    const w = S.wallet;
    $$('[data-wallet]').forEach(b => { const t = $('.btn__t', b); if (w) { b.classList.add('is-conn'); t.innerHTML = `<span class="av av--xs"></span>${short(w.addr)}`; avatar($('.av', t), w.addr); } else { b.classList.remove('is-conn'); t.textContent = matchMedia('(max-width: 760px)').matches ? 'Connect' : 'Connect wallet'; } });
    if (w) { $$('[data-addr]').forEach(e => e.textContent = short(w.addr)); $$('[data-wname]').forEach(e => e.textContent = w.name + ' \u00b7 LitVM testnet'); $$('[data-av]').forEach(e => avatar(e, w.addr));
      const b = S.bal; $$('[data-bal]').forEach(e => { const k = e.dataset.bal; e.textContent = (b[k] || 0).toLocaleString('en-US', { minimumFractionDigits: k === 'USDC' ? 2 : 4, maximumFractionDigits: k === 'USDC' ? 2 : 4 }); }); }
    document.documentElement.classList.toggle('is-conn', !!w);
  };
  const addBal = (k, v) => { const b = S.bal; b[k] = Math.max(0, (b[k] || 0) + v); LS.set('bal', b); renderWallet(); };

  /* ---------- faucet ---------- */
  let ftok = 'USDC';
  const FA = { USDC: [1000, '1,000'], zkLTC: [1, '1.0000'] };
  const faucetView = () => { const last = LS.get('faucet', {})[ftok] || 0, wait = last + 864e5 - Date.now();
    $$('[data-ftok]').forEach(e => e.textContent = ftok); $$('[data-famt]').forEach(e => e.textContent = FA[ftok][1]);
    const b = $('[data-claim]'); const t = $('.btn__t', b);
    if (!S.wallet) { t.textContent = 'Connect wallet to claim'; b.disabled = false; $('[data-fcd]').textContent = 'Once every 24 hours'; }
    else if (wait > 0) { const h = Math.floor(wait / 36e5), m = Math.floor(wait % 36e5 / 6e4); t.textContent = 'Claimed'; b.disabled = true; $('[data-fcd]').textContent = `Next claim in ${h}h ${String(m).padStart(2, '0')}m`; }
    else { t.textContent = 'Claim ' + FA[ftok][1] + ' ' + ftok; b.disabled = false; $('[data-fcd]').textContent = 'Once every 24 hours'; } };
  const faucet = tok => { ftok = tok; faucetView(); open('faucet'); };

  /* ---------- settings ---------- */
  const setView = () => { const s = S.set;
    $$('[data-set]').forEach(el => { const k = el.dataset.set; if (el.classList.contains('seg')) $$('button', el).forEach(b => b.classList.toggle('is-on', b.dataset.v === String(s[k]))); else el.classList.toggle('is-on', !!s[k]), el.setAttribute('aria-checked', !!s[k]); });
    document.documentElement.classList.toggle('calm', !!s.calm); };

  /* ---------- init ---------- */
  const init = () => {
    const page = document.body.dataset.page;
    $$('[data-nav]').forEach(el => { if (el.dataset.nav === page) { el.classList.add('is-cur'); const dd = el.closest('.dd'); dd && dd.classList.add('is-cur'); } });
    // phone tab bar: the leaderboard lives under Rewards; on the homepage the bar waits until the hero has scrolled away
    if (page === 'leaderboard') { const t = $('.tabbar [data-nav="points"]'); t && t.classList.add('is-cur'); }
    const hero = $('#hero');
    if (hero && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => document.body.classList.toggle('tab-hide', e.intersectionRatio > .35), { threshold: [0, .35, 1] }).observe(hero);

    // dropdowns: open on hover (with a short grace period) or click, close on Escape / outside
    const dds = $$('.dd'); let tmr = null;
    const show = dd => { clearTimeout(tmr); dds.forEach(d => { const on = d === dd; d.classList.toggle('is-open', on); $('.dd__t', d).setAttribute('aria-expanded', on); }); };
    const hideAll = () => dds.forEach(d => { d.classList.remove('is-open'); $('.dd__t', d).setAttribute('aria-expanded', false); });
    dds.forEach(dd => {
      dd.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(dd); });
      dd.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { clearTimeout(tmr); tmr = setTimeout(hideAll, 180); } });
      $('.dd__t', dd).addEventListener('click', () => dd.classList.contains('is-open') ? hideAll() : show(dd));
      $$('.dd__i, .dd__l', dd).forEach(a => a.addEventListener('click', hideAll));
    });
    document.addEventListener('click', e => { if (!e.target.closest('.dd')) hideAll(); });

    // nav: solid once scrolled, hides on the way down, returns on the way up
    const nav = $('#nav'); let ly = 0;
    const onS = () => { const y = scrollY; nav.classList.toggle('is-solid', y > 40); if (y > 500 && y > ly + 4 && !$('.dd.is-open')) nav.classList.add('is-hidden'); else if (y < ly - 4 || y < 500) nav.classList.remove('is-hidden'); ly = y; };
    addEventListener('scroll', onS, { passive: true }); onS();

    // phone menu
    const burger = $('#burger'), menu = $('#menu');
    const setMenu = on => { document.body.classList.toggle('menu-open', on); burger.setAttribute('aria-expanded', on); menu.setAttribute('aria-hidden', !on); window.__lenis && (on ? window.__lenis.stop() : window.__lenis.start()); };
    burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    $$('a, button', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

    // gold-flood buttons
    const at = (b, e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', (e.clientX - r.left) + 'px'); b.style.setProperty('--y', (e.clientY - r.top) + 'px'); b.style.setProperty('--d', Math.hypot(r.width, r.height) * 2.3 + 'px'); };
    document.addEventListener('pointerover', e => { const b = e.target.closest('.btn'); if (!b || b.disabled || b.contains(e.relatedTarget)) return; at(b, e); b.classList.add('is-in'); });
    document.addEventListener('pointerout', e => { const b = e.target.closest('.btn'); if (!b || b.contains(e.relatedTarget)) return; at(b, e); b.classList.remove('is-in'); });

    // modals and actions (delegated, so page scripts can add triggers freely)
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-wallet],[data-open],[data-faucet],[data-close],[data-disconnect],[data-copy],[data-claim],.wl__i,[data-connect]');
      if (!t) { if (e.target.id === 'scrim') close(); return; }
      if (t.matches('[data-wallet]')) { S.wallet ? (renderWallet(), open('account')) : connect(); }
      else if (t.matches('[data-connect]')) connect();
      else if (t.matches('[data-open]')) { setView(); open(t.dataset.open); }
      else if (t.matches('[data-faucet]')) faucet(t.dataset.faucet);
      else if (t.matches('[data-close]')) close();
      else if (t.matches('[data-disconnect]')) disconnect();
      else if (t.matches('[data-copy]')) { navigator.clipboard && navigator.clipboard.writeText(S.wallet.addr).catch(() => {}); toast('Address copied', short(S.wallet.addr), 'info'); }
      else if (t.matches('.wl__i')) { $('#wlName').textContent = t.dataset.w; $('#wlList').hidden = true; $('#wlBusy').hidden = false; setTimeout(() => finish(t.dataset.w), 1100); }
      else if (t.matches('[data-claim]')) {
        if (!S.wallet) { close(true); connect(() => faucet(ftok)); return; }
        const b = t; b.disabled = true; $('.btn__t', b).innerHTML = '<span class="spin spin--sm"></span>Sending';
        setTimeout(() => { const f = LS.get('faucet', {}); f[ftok] = Date.now(); LS.set('faucet', f); addBal(ftok, FA[ftok][0]); faucetView(); emit();
          toast(FA[ftok][1] + ' ' + ftok + ' sent', 'Tx 0x' + (hash(String(Date.now())) .toString(16)).padStart(8, '0') + '\u2026 confirmed in 0.4s'); }, 1300);
      }
    });
    document.addEventListener('click', e => { const b = e.target.closest('[data-set] button, button.tog[data-set]'); if (!b) return;
      const s = S.set; if (b.classList.contains('tog')) s[b.dataset.set] = !s[b.dataset.set]; else s[b.parentElement.dataset.set] = b.dataset.v; LS.set('set', s); setView(); emit(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); hideAll(); setMenu(false); } });

    // footer block height ticks along
    const blk = $('#blk'); if (blk) { let n = 1284551 + Math.floor((Date.now() / 1000 - 1.7663e9) / 2.4) % 90000; blk.textContent = n.toLocaleString('en-US');
      setInterval(() => { if (document.hidden) return; n += 1; blk.textContent = n.toLocaleString('en-US'); }, 2400); }

    renderWallet(); setView();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  return { $, $$, LS, S, short, avatar, fmtOdds, toast, open, close, connect, addBal, renderWallet, on: f => subs.push(f), emit };
})();
