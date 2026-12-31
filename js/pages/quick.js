/* Quick rounds: one row per asset, one column per round length. Every round of a length closes together, so the countdown sits in the heading.
   On a phone one length shows at a time, picked at the top. "Bookmarked" swaps the board for cards of the rounds you saved.
   Part of the Markets page: Quick.show(true) when its tab is picked. */
window.Quick = (() => {
  const { $, $$, S } = Shell, M = MIDAS, now = () => Date.now() / 1000; let marks = false, on = false;
  const of = (a, f) => M.quick.find(q => q.asset === a.id && q.frame === f[0]);
  const cell = (q, f) => q ? `<div class="qb__c" role="cell" data-f="${f[0]}" data-q="${q.id}"><p class="qb__f"><b>${f[1]}</b><span data-cd></span></p><p class="qb__b"><a href="market.html?m=${q.id}" aria-label="${M.asset(q.asset).name}, ${UI.roundName(q).toLowerCase()}"><span>To beat</span> <b data-beat></b></a>${UI.bm(q.id)}</p>
      <div class="qb__y"><a class="yn yn--y" href="market.html?m=${q.id}&side=up">Up<b data-up>--</b></a><a class="yn yn--n" href="market.html?m=${q.id}&side=down">Down<b data-dn>--</b></a></div></div>` : '<div class="qb__c" role="cell"></div>';
  $('#qb').innerHTML = `<div class="qb__r qb__r--h" role="row"><span role="columnheader">Price now</span>${M.frames.map(f => `<p role="columnheader" data-f="${f[0]}"><b>${f[1]}</b><span data-end="${f[2]}"></span></p>`).join('')}</div>`
    + M.assets.map(a => { const day = of(a, M.frames[M.frames.length - 1]);
      return `<div class="qb__r" role="row"><div class="qb__a" role="rowheader" data-q="${day.id}">${UI.thumb(a)}<div><h2>${a.name}</h2><p><b data-now></b><span data-qs></span></p></div>
        <div class="pm__sp pm__sp--q"><svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true"><path class="pm__beat" data-qb/><path class="pm__sl" data-ql/></svg><i class="pm__dot" data-qd></i></div></div>${M.frames.map(f => cell(of(a, f), f)).join('')}</div>`; }).join('');
  const tick = () => {
    UI.qtick(marks ? $('#qgrid') : $('#qb'));
    if (!marks) $$('#qb [data-end]').forEach(e => { e.textContent = UI.cdTxt(Math.max(0, Math.ceil(M.round(+e.dataset.end, now()).end - now()))); });
  };
  function draw() {
    $('#qb').hidden = marks; $('#qgrid').hidden = !marks;
    if (marks) { const L = M.quick.filter(q => S.marks.includes(q.id)); $('#qgrid').innerHTML = L.length ? L.map(UI.qcard).join('') : '<div class="empty"><b>Nothing here yet</b>Bookmark a round and it will show up here.</div>'; }
    tick();
  }
  $('#onlyQ').addEventListener('click', e => { e.preventDefault(); marks = !marks; e.currentTarget.classList.toggle('is-on', marks); e.currentTarget.setAttribute('aria-checked', marks); draw(); });
  document.addEventListener('marks', () => marks && draw());
  // round length: every length at once on a computer, one at a time on a phone
  const box = $('#qkF'), pick = f => { $$('#qb [data-f]').forEach(c => c.classList.toggle('is-f', c.dataset.f === f)); $$('button', box).forEach(b => { b.classList.toggle('is-on', b.dataset.v === f); b.setAttribute('aria-pressed', b.dataset.v === f); }); };
  box.innerHTML = M.frames.map(f => `<button data-v="${f[0]}">${f[1]}</button>`).join(''); box.addEventListener('click', e => { const b = e.target.closest('[data-v]'); b && pick(b.dataset.v); }); pick('15m');
  setInterval(() => { if (on && !document.hidden) tick(); }, 1000); Shell.on(() => on && tick());
  return { show(v) { on = v; $('#quick').hidden = !v; if (v) draw(); } };
})();
