(() => {
  const { $, $$, S } = Shell; const M = MIDAS;
  const st = { asset: 'all', frame: 'all', marks: false };
  $('#assets').innerHTML = [['all', 'All assets'], ...M.assets.map(a => [a.id, a.name])].map(([v, l]) => `<button class="chip ${v === 'all' ? 'is-on' : ''}" data-v="${v}">${l}</button>`).join('');
  $('#frames').innerHTML = [['all', 'All'], ...M.frames.map(f => [f[0], f[1]])].map(([v, l]) => `<button data-v="${v}" class="${v === 'all' ? 'is-on' : ''}">${l}</button>`).join('');
  $$('#assets .chip').forEach(b => b.addEventListener('click', () => { st.asset = b.dataset.v; $$('#assets .chip').forEach(x => x.classList.toggle('is-on', x === b)); draw(); }));
  $$('#frames button').forEach(b => b.addEventListener('click', () => { st.frame = b.dataset.v; $$('#frames button').forEach(x => x.classList.toggle('is-on', x === b)); draw(); }));
  $('#onlyMk').addEventListener('click', e => { e.preventDefault(); st.marks = !st.marks; e.currentTarget.classList.toggle('is-on', st.marks); draw(); });
  document.addEventListener('marks', () => st.marks && draw());
  function draw() {
    const L = M.quick.filter(q => (st.asset === 'all' || q.asset === st.asset) && (st.frame === 'all' || q.frame === st.frame) && (!st.marks || S.marks.includes(q.id)));
    $('#qgrid').innerHTML = L.length ? L.map(UI.qcard).join('') : '<div class="empty"><b>Nothing here yet</b>Bookmark a round and it will show up here.</div>';
    $('#qLive').textContent = M.quick.length; UI.qtick($('#qgrid'));
  }
  draw(); setInterval(() => { if (!document.hidden) UI.qtick($('#qgrid')); }, 1000);
  Shell.on(() => UI.qtick($('#qgrid')));
})();
