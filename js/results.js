// ─── RENDER RESULTS ───
const RNKS = ['', '#1 BEST', '#2', '#3', '#4', '#5', '#6', '#7', '#8', '#9', '#10'];
const RCLS = ['', 'rank-gold', 'rank-silver', 'rank-silver', 'rank-bronze', 'rank-bronze', 'rank-bronze', '', '', '', ''];

function renderResults(scored, C) {
  const el = document.getElementById('results');
  document.getElementById('mc').textContent = scored.length;
  document.getElementById('rmeta').textContent = `Scored ${TOOLS.length} tools · top ${scored.length} matches shown · ${new Date().toLocaleTimeString()}`;

  if (!scored.length) {
    el.innerHTML = `<div class="placeholder"><div class="ph-icon">⚠️</div><div class="ph-txt">No tools match your strict criteria. Try relaxing budget or category filters.</div></div>`;
    return;
  }

  const top = scored[0].s;
  const kw = C.kw.toLowerCase();
  el.innerHTML = `<div class="cards" id="clist"></div>`;
  const list = document.getElementById('clist');

  scored.forEach(({ t, s }, i) => {
    const rank = i + 1;
    const pct = Math.round((s / top) * 100);
    const budget = t.budget === 0 ? 'Free' : `$${t.budget}/mo`;
    const keywords_list = [t.category, t.latency, t.teamSize + ' Team'];
    const ucs = keywords_list.map(u => `<span class="uc${kw && u.toLowerCase().includes(kw) ? ' hit' : ''}">${u}</span>`).join('');
    const revHTML = buildReviews(t.reviews);

    const card = document.createElement('div');
    card.className = `card ${getCategoryClass(t.category)}`;
    card.setAttribute('data-id', t.id);
    card.innerHTML = `
  <div class="card-bar" style="width:${pct}%"></div>
  <div class="card-body">
    <div class="card-l">
      <div class="card-top">
        <span class="rank-badge ${RCLS[rank]}">${RNKS[rank]}</span>
        <span class="card-name">${t.name}</span>
        <span class="cat-pill ${getCategoryClass(t.category)}">${t.category}</span>
      </div>
      <div class="card-desc">${formatDescHTML(t.desc)}</div>
      <div class="uc-row">${ucs}</div>
      <a class="card-link" href="${t.url}" target="_blank" rel="noopener" onclick="event.stopPropagation();">↗ ${t.url.replace('https://', '')}</a>
    </div>
    <div class="card-r">
      <span class="match-score">${pct}%</span>
      <span class="match-lbl">Match</span>
      <div class="card-meta">
        <div class="meta-row"><span class="meta-k">Budget</span><span class="meta-v">${budget}</span></div>
        <div class="meta-row"><span class="lat-dot ${t.latency}"></span><span class="meta-k">${t.latency} latency</span></div>
        ${t.freeTier ? '<span class="free-badge">✓ Free tier</span>' : ''}
      </div>
    </div>
  </div>
  <button class="reviews-toggle" onclick="event.stopPropagation(); toggleRevs(this);">
    <span>📣 User Reviews (${t.reviews.length})</span>
    <span class="rev-arrow">▾</span>
  </button>
  <div class="reviews-body">${revHTML}</div>`;
    card.addEventListener('click', () => openToolModal(t.id));
    list.appendChild(card);
  });
}

function buildReviews(revs) {
  if (!revs || !revs.length) return `<div class="no-rev">No reviews found for this tool.</div>`;
  return revs.map(r => `
<div class="review ${r.type === 'positive' ? 'pos' : 'neg'}">
  <div class="rev-meta">
    <span class="rev-type ${r.type === 'positive' ? 'pos' : 'neg'}">${r.type === 'positive' ? '✓ Positive' : '✗ Negative'}</span>
    <span class="rev-source">· ${r.source}</span>
  </div>
  <div class="rev-text">"${r.text}"</div>
</div>`).join('');
}

window.toggleRevs = function (btn) {
  const body = btn.nextElementSibling;
  const arrow = btn.querySelector('.rev-arrow');
  const open = body.classList.toggle('show');
  arrow.classList.toggle('open', open);
};
