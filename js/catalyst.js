/* Midas Catalyst: the badge that unlocks market creation. Shared by Points, Portfolio and Create. */
window.Catalyst = (() => {
  const { $, $$, S, LS, toast } = Shell;
  const today = () => new Date().toISOString().slice(0, 10);
  const get = () => { const c = LS.get('cat', { streak: 0, last: null, community: false, x: false, vol: 0 }); const tv = S.pos.reduce((a, p) => a + (p.cost || 0), 0);
    // a missed day resets the streak
    if (c.last) { const gap = Math.round((new Date(today()) - new Date(c.last)) / 864e5); if (gap > 1) c.streak = 0; }
    return { ...c, vol: Math.max(c.vol || 0, 0), tv }; };
  const tasks = c => [
    { k: 'streak', t: '7-day peck-in streak', d: 'Check in every day for a week', p: Math.min(1, c.streak / 7), v: `${Math.min(7, c.streak)} / 7 days`, done: c.streak >= 7, act: c.last === today() ? null : 'Peck in' },
    { k: 'community', t: 'Join the Midas community', d: 'Telegram and X', p: c.community ? 1 : 0, v: c.community ? 'Joined' : 'Not yet', done: c.community, act: c.community ? null : 'Join' },
    { k: 'x', t: 'Verify your X account', d: 'Link X to your Midas profile', p: c.x ? 1 : 0, v: c.x ? 'Verified' : 'Not linked', done: c.x, act: c.x ? null : 'Link X' },
    { k: 'vol', t: 'Trade challenge', d: '$10,000 on testnet or $500 on mainnet', p: Math.min(1, c.vol / 1e4), v: '$' + Math.round(c.vol).toLocaleString('en-US') + ' / $10,000', done: c.vol >= 1e4, act: null },
  ];
  const done = () => { if (!S.wallet) return false; return tasks(get()).every(t => t.done); };
  const peck = () => { const c = LS.get('cat', {}); if (c.last === today()) return; c.streak = (get().streak || 0) + 1; c.last = today(); LS.set('cat', c); toast('Pecked in', `Day ${Math.min(7, c.streak)} of 7 \u00b7 +1 MP`); Shell.emit(); };
  const act = k => { if (!S.wallet) return Shell.connect(); const c = LS.get('cat', {});
    if (k === 'streak') return peck();
    if (k === 'community') { c.community = true; window.open('https://t.me/midashandxyz', '_blank', 'noopener'); toast('Community joined', 'Welcome in'); }
    if (k === 'x') { c.x = true; toast('X account verified', 'Linked to your Midas profile'); }
    LS.set('cat', c); Shell.emit(); };
  const badge = `<svg viewBox="216 132 822 931"><use href="#mk"/></svg>`;
  const render = (el, o = {}) => {
    if (!S.wallet) { el.innerHTML = `<div class="badge"><span class="badge__m">${badge}</span><div><b>Midas Catalyst</b><span class="mono">Unlocks market creation</span></div></div>
      <div class="cat">${tasks({ streak: 0, community: false, x: false, vol: 0 }).map(t => item(t, true)).join('')}</div>
      <div style="padding-top:18px">${UI.btn('Connect wallet to start', '', 'btn--sm', 'data-connect style="width:100%"')}</div>`; return; }
    const c = get(), T = tasks(c), n = T.filter(t => t.done).length;
    el.innerHTML = `<div class="badge"><span class="badge__m" style="${n === 4 ? '' : 'filter:grayscale(.6);opacity:.75'}">${badge}</span><div><b>${n === 4 ? 'Catalyst earned' : 'Midas Catalyst'}</b><span class="mono">${n} of 4 tasks done${n === 4 ? ' \u00b7 create forever' : ''}</span></div></div>
      <div class="cat">${T.map(t => item(t)).join('')}</div>${o.link ? `<p style="padding-top:16px"><a class="tlink" href="create.html">${n === 4 ? 'Create a market' : 'How creation works'}</a></p>` : ''}`;
    $$('[data-cat]', el).forEach(b => b.addEventListener('click', () => act(b.dataset.cat)));
  };
  const item = (t, off) => `<div class="cat__i ${t.done ? 'is-done' : ''}"><span class="ck">${UI.ICON.check}</span><div><b>${t.t}</b><p>${off ? t.d : t.v}</p>${!off && t.k === 'vol' ? `<div class="cat__prog"><i style="width:${t.p * 100}%"></i></div>` : ''}</div>${!off && t.act ? UI.btn(t.act, '', 'btn--ghost', `data-cat="${t.k}"`) : ''}</div>`;
  return { get, tasks, done, peck, render, today };
})();
