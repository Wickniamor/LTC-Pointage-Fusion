'use strict';

(() => {
  const picker = document.getElementById('formatPicker');
  const tiles = document.getElementById('formatTiles');
  const gated = [...document.querySelectorAll('[data-needs-data]')];
  const sessionControls = new Set(['report', 'exportScans', 'reset', 'undo', 'closeSession']);
  let loaded = null;
  let previousTiles = '';

  function syncGate() {
    const ready = Boolean(d);
    if (loaded === ready) return;
    loaded = ready;
    for (const control of gated) {
      // The pointage engine controls session-specific availability after import.
      if (ready && sessionControls.has(control.id)) continue;
      control.disabled = !ready;
      if (!ready) control.title = 'Importez un inventaire ou ouvrez l’exemple.';
      else control.removeAttribute('title');
    }
  }

  function refreshTiles() {
    if (!d || document.getElementById('formatBox').hidden) {
      tiles.replaceChildren();
      previousTiles = '';
      return;
    }
    const options = [...picker.options];
    const signature = JSON.stringify([picker.value, options.map(item => item.value), document.getElementById('formatCounts').textContent]);
    if (signature === previousTiles) return;
    previousTiles = signature;
    const counts = new Map();
    const records = byCons.get(selected) || [];
    const confirmed = confirmedIds(selected);
    for (const r of records) {
      if (kind(r) !== 'expected') continue;
      const name = lotFormat(r), tally = counts.get(name) || [0, 0];
      tally[1]++;
      if (confirmed.has(r.id)) tally[0]++;
      counts.set(name, tally);
    }
    const fragment = document.createDocumentFragment();
    for (const opt of options) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.lotFormat = opt.value;
      button.setAttribute('aria-pressed', String(opt.value === picker.value));
      button.textContent = opt.value ? opt.textContent + ' · ' + (counts.get(opt.value) || [0, 0]).join('/') : 'Tous les formats';
      if(opt.value){
        const [done,total]=counts.get(opt.value)||[0,0];
        const gauge=document.createElement('progress');
        gauge.max=total||1;gauge.value=done;gauge.setAttribute('aria-label','Progression '+opt.value);
        const detail=document.createElement('small');detail.textContent=(total-done)+' restant(s) · '+(total?Math.round(done*1000/total)/10:0).toLocaleString('fr-FR')+' %';
        button.append(gauge,detail);
      }
      fragment.append(button);
    }
    tiles.replaceChildren(fragment);
  }

  tiles.addEventListener('click', event => {
    const btn = event.target.closest('[data-lot-format]');
    if (!btn) return;
    picker.value = btn.dataset.lotFormat;
    picker.dispatchEvent(new Event('change', { bubbles: true }));
  });
  picker.addEventListener('change', () => {
    refreshTiles();
    if (d) { page = 0; grid(); }
  });

  document.getElementById('firstImport').onclick = () => document.getElementById('importBtn').click();
  document.addEventListener('click', event => {
    for (const menu of document.querySelectorAll('.actionMenu[open]')) {
      if (!menu.contains(event.target) || event.target.closest('button,a')) menu.open = false;
    }
  });

  function refreshLayout() { syncGate(); refreshTiles(); }
  document.addEventListener('ltc:update', refreshLayout);
  document.addEventListener('ltc:mode', refreshLayout);
  new MutationObserver(refreshLayout).observe(document.getElementById('formatPicker'), {childList:true});
  new MutationObserver(syncGate).observe(document.getElementById('empty'), {attributes:true, attributeFilter:['hidden']});
  refreshLayout();
})();

