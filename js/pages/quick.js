(() => {
  const { $, $$, S } = Shell; const M = MIDAS;
  const st = { asset: 'all', frame: 'all', marks: false };
  $('#assets').innerHTML = [['all', 'All assets'], ...M.assets.map(a => [a.id, a.name])].map(([v, l]) => `<button class="chip ${v === 'all' ? 'is-on' : ''}" data-v="${v}">${l}</button>`).join('');
  $('#frames').innerHTML = [['all', 'All'], ...M.frames.map(f => [f[0], f[1].replace(' min', 'm').replace(' hours', 'h').replace(' hour', 'h')])].map(([v, l]) => `<button data-v="${v}" class="${v === 'all' ? 'is-on' : ''}">${l}</button>`).join('');
  $$('#assets .chip').forEach(b => b.addEventListener('click', () => { st.asset = b.dataset.v; $$('#assets .chip').forEach(x => x.classList.toggle('is-on', x === b)); draw(); }));
  $$('#frames button').forEach(b => b.addEventListener('click', () => { st.frame = b.dataset.v; $$('#frames button').forEach(x => x.classList.toggle('is-on', x === b)); draw(); }));
  $('#onlyMk').addEventListener('click', e => { e.preventDefault(); st.marks = !st.marks; e.currentTarget.classList.toggle('is-on', st.marks); draw(); });
  document.addEventListener('marks', () => st.marks && draw());

  const R = 82, C = 95;
  const ticks = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * Math.PI * 2 - Math.PI / 2, mj = i % 5 === 0, r1 = mj ? R - 9 : R - 5;
    return `<line class="qd__t ${mj ? 'mj' : ''}" x1="${C + Math.cos(a) * r1}" y1="${C + Math.sin(a) * r1}" x2="${C + Math.cos(a) * R}" y2="${C + Math.sin(a) * R}"/>`; }).join('');
  const fmtP = (a, v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: a.dp, maximumFractionDigits: a.dp });
  const card = q => { const a = M.asset(q.asset), url = 'market.html?m=' + q.id;
    return `<article class="qc" data-q="${q.id}">
      <a class="mc__lnk" href="${url}" aria-label="${a.name} up or down, ${q.frameName}"></a>
      <div class="qc__h"><b>${a.name}</b><span class="pill pill--live">${q.frameName}</span>${UI.bm(q.id)}</div>
      <p class="qc__s mono">Up or down \u00b7 ${a.sym}</p>
      <div class="qc__dial"><svg viewBox="0 0 190 190" aria-hidden="true">${ticks}<circle cx="${C}" cy="${C}" r="${R + 8}" fill="none" stroke="rgba(236,226,206,.07)"/>
        <path class="qd__arc" data-arc d=""/><circle class="qd__dot" data-dot r="2.6" cx="${C}" cy="${C - R - 8}"/></svg>
        <div class="qc__mid"><span class="qc__cd" data-cd>00:00</span><span class="qc__lab mono">Round closes</span></div></div>
      <div class="qc__px"><div><span class="mono">Live price</span><span class="qc__now" data-now></span></div><div><span class="mono" style="text-align:right">Price to beat</span><span class="qc__beat" data-beat></span></div></div>
      <div class="qc__split"><span class="up" data-up></span><span class="dn" data-dn></span></div>
      <div class="qbar"><i data-bu></i><i data-bd></i></div>
      <div class="mc__btns">${UI.btn('Up', url + '&side=up', 'btn--xs')}${UI.btn('Down', url + '&side=down', 'btn--xs btn--ghost')}</div>
      <p class="qc__f mono"><span>Pool ${M.money(q.vol)}</span><span>USDC</span></p>
    </article>`; };
  let shown = [];
  function draw() {
    shown = M.quick.filter(q => (st.asset === 'all' || q.asset === st.asset) && (st.frame === 'all' || q.frame === st.frame) && (!st.marks || S.marks.includes(q.id)));
    $('#qgrid').innerHTML = shown.length ? shown.map(card).join('') : '<div class="empty"><b>Nothing here yet</b>Bookmark a round and it will show up here.</div>';
    $('#qLive').textContent = M.quick.length; tick();
  }
  const arc = f => { if (f <= 0) return ''; f = Math.min(.9999, f); const r = R + 8, a0 = -Math.PI / 2, a1 = a0 + f * Math.PI * 2;
    return `M${C + Math.cos(a0) * r} ${C + Math.sin(a0) * r} A${r} ${r} 0 ${f > .5 ? 1 : 0} 1 ${C + Math.cos(a1) * r} ${C + Math.sin(a1) * r}`; };
  function tick() {
    const now = Date.now() / 1000;
    shown.forEach(q => { const el = $(`[data-q="${q.id}"]`); if (!el) return; const a = M.asset(q.asset), rd = M.round(q.secs, now, q.off), f = (now - rd.start) / q.secs;
      const beat = M.priceAt(a.id, rd.start), cur = M.priceAt(a.id, now), left = Math.max(0, Math.ceil(rd.end - now));
      const h = Math.floor(left / 3600), mi = Math.floor(left % 3600 / 60), se = left % 60;
      $('[data-cd]', el).textContent = h ? `${h}:${String(mi).padStart(2, '0')}:${String(se).padStart(2, '0')}` : `${String(mi).padStart(2, '0')}:${String(se).padStart(2, '0')}`;
      $('[data-arc]', el).setAttribute('d', arc(f)); const ang = -Math.PI / 2 + f * Math.PI * 2; $('[data-dot]', el).setAttribute('cx', C + Math.cos(ang) * (R + 8)); $('[data-dot]', el).setAttribute('cy', C + Math.sin(ang) * (R + 8));
      const up = cur >= beat, n = $('[data-now]', el); n.textContent = fmtP(a, cur); n.className = 'qc__now ' + (up ? 'up' : 'dn');
      $('[data-beat]', el).textContent = fmtP(a, beat);
      const u = M.lean(q, cur, beat);
      $('[data-up]', el).textContent = 'Up ' + Shell.fmtOdds(u); $('[data-dn]', el).textContent = 'Down ' + Shell.fmtOdds(100 - u);
      $('[data-bu]', el).style.flex = u; $('[data-bd]', el).style.flex = 100 - u;
    });
  }
  draw(); setInterval(() => { if (!document.hidden) tick(); }, 1000);
  Shell.on(tick);
})();
