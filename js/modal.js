// ─── MODAL MANAGER ───
function openToolModal(toolId) {
  const tool = TOOLS_BY_ID.get(toolId);
  if (!tool) return;

  const modal = document.getElementById('tool-modal');
  if (!modal) return;

  modal.querySelector('.modal-title').textContent = tool.name;
  modal.querySelector('.modal-subtitle').innerHTML = `
<span class="cat-pill ${getCategoryClass(tool.category)}">${tool.category}</span>
${tool.freeTier ? '<span class="free-badge">✓ Free tier available</span>' : ''}
  `;
  modal.querySelector('.modal-desc').innerHTML = formatDescHTML(tool.desc);
  modal.querySelector('#modal-costs').textContent = tool.costs || 'No additional costs details provided.';

  const metaGrid = modal.querySelector('.modal-grid');
  metaGrid.innerHTML = `
<div class="modal-meta-item"><span class="modal-meta-label">Base Cost</span><span class="modal-meta-value" style="color:var(--amber)">${tool.budget === 0 ? 'Free' : '$' + tool.budget + '/mo'}</span></div>
<div class="modal-meta-item"><span class="modal-meta-label">Latency</span><span class="modal-meta-value">${tool.latency}</span></div>
<div class="modal-meta-item"><span class="modal-meta-label">Team Support</span><span class="modal-meta-value">${tool.teamSize || 'Any'}</span></div>
<div class="modal-meta-item"><span class="modal-meta-label">Expert Score</span><span class="modal-meta-value" style="color:var(--green)">${tool.score}%</span></div>
  `;

  const reviewsContainer = modal.querySelector('#modal-reviews');
  if (tool.reviews && tool.reviews.length > 0) {
    reviewsContainer.innerHTML = tool.reviews.map(r => `
  <div class="review ${r.type === 'positive' ? 'pos' : 'neg'}">
    <div class="rev-meta">
      <span class="rev-type ${r.type === 'positive' ? 'pos' : 'neg'}">${r.type === 'positive' ? '✓ Positive' : '✗ Negative'}</span>
      <span class="rev-source">· ${r.source}</span>
    </div>
    <div class="rev-text">"${r.text}"</div>
  </div>
`).join('');
  } else {
    reviewsContainer.innerHTML = '<div class="no-rev">No user reviews available yet for this tool.</div>';
  }

  const visitBtn = modal.querySelector('.modal-btn-visit');
  visitBtn.href = tool.url;
  visitBtn.innerHTML = `↗ Visit ${tool.name}`;
  modal.showModal();
}
