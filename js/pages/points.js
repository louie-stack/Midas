(() => {
  const { $, $$, S } = Shell; const M = MIDAS;
  const end = () => { const n = new Date(); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + 1, 1)).toISOString(); };
  const ep = $('#epLeft'); ep.dataset.left = end(); ep.textContent = M.leftTxt(end());
  $('#epName').textContent = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + ' epoch closes';
  const POOL = 515240, ISSUED = 418.6e6;
  function draw() {
    const w = S.wallet, c = Catalyst.get();
    if (!w) {
      $('#me').innerHTML = `<section class="panel lock"><div class="lock__c"><p class="mono" style="color:var(--g2)">Your points</p><h2>Connect your wallet<br>to view your points.</h2><p>See what you have earned this epoch, your estimated reward and where you rank.</p>${UI.btn('Connect wallet', '', '', 'data-connect')}</div><div class="lock__img"><img src="img/touch-full.webp" alt="" style="object-position:38% 70%"></div></section>`;
    } else {
      const vol = S.pos.reduce((a, p) => a + p.cost, 0) + c.vol, mp = Math.floor(vol + c.streak), share = mp / ISSUED, est = share * POOL;
      $('#me').innerHTML = `<div class="dash">
        <section class="panel tile tile--gold c3"><p class="tile__l mono"><span>Your points</span><span>Testnet preview</span></p><div class="tile__n">${M.num(mp)}<small>MP</small></div><p class="tile__d">From ${M.money(vol)} traded this epoch</p></section>
        <section class="panel tile c3"><p class="tile__l mono"><span>Estimated reward</span></p><div class="tile__n">$${est.toFixed(2)}</div><p class="tile__d">${(share * 100).toFixed(4)}% of the pool</p></section>
        <section class="panel tile c3"><p class="tile__l mono"><span>Rank</span></p><div class="tile__n">#482</div><p class="tile__d">of 262,731 traders</p></section>
        <section class="panel tile c3"><p class="tile__l mono"><span>Streak</span></p><div class="tile__n">${c.streak}<small>days</small></div><p class="tile__d">${c.streak >= 7 ? 'Catalyst streak complete' : 7 - c.streak + ' more for Catalyst'}</p></section></div>`;
    }
    // streak cells
    const today = Catalyst.today(), done = c.last === today; const s = w ? c.streak : 0;
    const base = done ? s - 1 : s; // index of today
    $('#streak').innerHTML = Array.from({ length: 7 }, (_, i) => { const d = new Date(Date.now() + (i - Math.min(base, 6)) * 864e5); const isT = i === Math.min(base, 6);
      return `<div class="sd ${i < s ? 'is-done' : ''} ${isT ? 'is-today' : ''}"><b>${i + 1}</b><span class="mono">${isT ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short' })}</span></div>`; }).join('');
    $('#stkL').textContent = w ? `${Math.min(s, 7)} / 7` : '';
    $('#peckB').innerHTML = !w ? UI.btn('Connect to peck in', '', 'btn--sm', 'data-connect') : done ? '<span class="pill pill--gold">Pecked in today</span>' : UI.btn('Peck in', '', 'btn--sm', 'id="peck"');
    $('#peck') && $('#peck').addEventListener('click', () => Catalyst.peck());
    $('#refL').textContent = w ? 'midashand.xyz/r/' + w.addr.slice(2, 10) : 'Connect a wallet to get your link';
  }
  $('#refC').addEventListener('click', () => { if (!S.wallet) return Shell.connect(); navigator.clipboard && navigator.clipboard.writeText('https://' + $('#refL').textContent).catch(() => {}); Shell.toast('Referral link copied', $('#refL').textContent, 'info'); });
  draw(); Shell.on(draw); UI.reveal();
})();
