// ─── SEARCH & FILTER LOGIC ───
function runSearch() {
  const C = {
    budget: +document.getElementById('bgt').value,
    latency: getRadio('lat-g'),
    team: getRadio('tm-g'),
    cats: getCats(),
    kw: document.getElementById('kw').value.trim(),
    freeOnly: document.getElementById('ft-cb').checked
  };

  const scored = TOOLS
    .map(t => { const s = scoreTool(t, C); return s !== null ? { t, s } : null; })
    .filter(Boolean)
    .sort((a, b) => b.s - a.s)
    .slice(0, 10);

  renderResults(scored, C);
}

function resetAll() {
  document.getElementById('bgt').value = 20;
  document.getElementById('bgt-lbl').textContent = '$20/mo';
  document.getElementById('kw').value = '';
  document.getElementById('ft-cb').checked = false;
  document.getElementById('ft-tog').classList.remove('act');
  document.querySelectorAll('.rbtn').forEach(b => b.classList.toggle('act', b.dataset.v === 'Any'));
  document.querySelectorAll('#cat-g .chi').forEach(c => {
    c.classList.add('act');
    c.querySelector('input').checked = true;
  });
  document.getElementById('results').innerHTML = `
<div class="placeholder">
  <div class="ph-icon">🎯</div>
  <div class="ph-txt">Adjust constraints above and click <strong style="color:var(--cyan)">Find Top 10</strong> for ranked matches — or browse all 1,000 tools grouped by category below.</div>
</div>`;
  document.getElementById('mc').textContent = '—';
  document.getElementById('rmeta').textContent = 'Configure constraints and click Find';
}
