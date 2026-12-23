// ─── INITIALIZATION ───
function init() {
  TOOLS_BY_ID = new Map(TOOLS.map(t => [t.id, t]));
  const countByCat = new Map();
  for (const t of TOOLS) {
    countByCat.set(t.category, (countByCat.get(t.category) || 0) + 1);
  }

  document.querySelectorAll('#all-cf .cf').forEach(btn => {
    const c = btn.getAttribute('data-c');
    const count = c === 'All' ? TOOLS.length : (countByCat.get(c) || 0);
    btn.textContent = `${c === 'All' ? 'All' : c} (${count})`;
  });

  document.getElementById('tgrid').addEventListener('click', (e) => {
    const card = e.target.closest('.mc');
    if (!card) return;
    const toolId = parseInt(card.getAttribute('data-id'), 10);
    if (toolId) openToolModal(toolId);
  });

  document.getElementById('rmeta').textContent = `Loaded ${TOOLS.length} tools · Ready`;
  renderGrid('All');

  document.getElementById('bgt').addEventListener('input', function () {
    const v = +this.value;
    document.getElementById('bgt-lbl').textContent = v === 0 ? 'Free only' : v >= 200 ? '$200+/mo' : `$${v}/mo`;
  });

  document.querySelectorAll('.rbtn').forEach(b => {
    b.addEventListener('click', function () {
      this.closest('[id$="-g"]').querySelectorAll('.rbtn').forEach(x => x.classList.remove('act'));
      this.classList.add('act');
    });
  });

  document.querySelectorAll('.chi input').forEach(cb => {
    cb.addEventListener('change', function () {
      this.closest('.chi').classList.toggle('act', this.checked);
    });
  });

  document.getElementById('ft-cb').addEventListener('change', function () {
    this.closest('.tog').classList.toggle('act', this.checked);
  });

  document.getElementById('kw').addEventListener('keydown', e => {
    if (e.key === 'Enter') runSearch();
  });

  document.querySelectorAll('#all-cf .cf').forEach(b => {
    b.addEventListener('click', function () {
      document.querySelectorAll('#all-cf .cf').forEach(x => x.classList.remove('act'));
      this.classList.add('act');
      renderGrid(this.dataset.c);
    });
  });

  document.querySelector('.btn-find').addEventListener('click', runSearch);
  document.querySelector('.btn-reset').addEventListener('click', resetAll);

  const modal = document.getElementById('tool-modal');
  if (modal) {
    modal.querySelector('.modal-close').addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
      const rect = modal.getBoundingClientRect();
      const isInDialog = (rect.top <= e.clientY && e.clientY <= rect.top + rect.height && rect.left <= e.clientX && e.clientX <= rect.left + rect.width);
      if (!isInDialog) modal.close();
    });
  }
}
