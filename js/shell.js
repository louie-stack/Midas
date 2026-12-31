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
    get marks() { return LS.get('marks', ['ltc-100-2027', 'litvm-mainnet']); },
    get acts() { return LS.get('acts', []); },
  };
  const short = a => a.slice(0, 6) + '\u2026' + a.slice(-4);
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  /* avatar: two letters on a quiet disc; a faint warm tint per person tells neighbours apart */
  const avatar = (el, seed) => { seed = seed || 'midas'; const h = hash(seed), raw = /^0x/i.test(seed) ? seed.slice(2, 4) : seed.replace(/[^A-Za-z0-9]/g, '').slice(0, 2);
    el.textContent = (raw || 'MI').toUpperCase(); el.classList.add('av--txt'); el.style.setProperty('--h', 26 + h % 26); };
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
      const P = [['ltc-100-2027', 'yes', 240, .72, 9], ['parthenon-marbles', 'yes', 150, .66, 21], ['mars-2030', 'no', 120, .55, 4]].map(([id, side, shares, avg, ago]) => { const m = MIDAS.byId(id);
        return { id, kind: 'bin', side, label: side === 'yes' ? 'Yes' : 'No', shares, cost: Math.round(shares * avg * 100) / 100, avg, t: now - ago * d, q: m.q, token: 'USDC', end: m.end }; });
      LS.set('pos', P); LS.set('acts', [...P].sort((x, y) => y.t - x.t).map(p => ({ t: p.t, type: 'Buy', q: p.q, id: p.id, label: p.label, shares: p.shares, amt: p.cost })));
      LS.set('cat', { streak: 4, last: new Date(now - d).toISOString().slice(0, 10), community: true, x: false, vol: 6240 }); }
    close(true); renderWallet(); emit(); toast('Wallet connected', name + ' ' + short(a));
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

    // newsletter: checks the address. NOT CONNECTED to a mailing list yet, so nothing is sent or stored
    const news = $('#news'), nm = $('#newsM'), ne = $('#fmail');
    news && news.addEventListener('submit', e => { e.preventDefault(); const ok = !!ne.value.trim() && ne.checkValidity(); news.classList.toggle('is-bad', !ok); news.classList.toggle('is-done', ok); ne.setAttribute('aria-invalid', !ok);
      nm.textContent = ok ? 'You\u2019re on the list.' : 'Enter an email address, like you@domain.com.'; if (!ok) ne.focus(); });
    ne && ne.addEventListener('input', () => { if (news.classList.contains('is-bad')) { news.classList.remove('is-bad'); nm.textContent = ''; ne.removeAttribute('aria-invalid'); } });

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


    renderWallet(); setView();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  return { $, $$, LS, S, short, avatar, fmtOdds, toast, open, close, connect, addBal, renderWallet, on: f => subs.push(f), emit };
})();
