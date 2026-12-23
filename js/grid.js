// ─── EXPLORER GRID (GROUPED BY CATEGORY) ───
let gridRenderToken = 0;

function renderCardHTML(t) {
  const bgt = t.budget === 0 ? 'Free' : `$${t.budget}/mo`;
  const pos = t.reviews.filter(r => r.type === 'positive').length;
  const neg = t.reviews.filter(r => r.type === 'negative').length;
  return `<div class="mc ${getCategoryClass(t.category)}" data-id="${t.id}" title="Click to view full explanation, pricing and reviews"><div class="mc-name">${t.name}</div><div class="mc-cat">${t.category}</div><div class="mc-row"><span class="mc-bgt">${bgt}</span><span class="mc-lat"><span class="lat-dot ${t.latency}"></span>${t.latency}</span></div><div class="mc-rev">👍 ${pos} · 👎 ${neg} reviews</div></div>`;
}

function renderGroupHTML(catName, items) {
  const cls = getCategoryClass(catName);
  return `<section class="cat-group ${cls}"><div class="cat-group-hdr"><span class="cat-group-title">${catName}</span><span class="cat-group-count">${items.length} tools</span></div><div class="cat-group-grid">${items.map(renderCardHTML).join('')}</div></section>`;
}

function renderGrid(cat = 'All') {
  const token = ++gridRenderToken;
  const container = document.getElementById('tgrid');

  if (cat !== 'All') {
    const filtered = TOOLS.filter(t => t.category === cat);
    container.innerHTML = renderGroupHTML(cat, filtered);
    return;
  }

  const byCat = new Map();
  for (const c of CATEGORY_ORDER) byCat.set(c, []);
  for (const t of TOOLS) {
    if (!byCat.has(t.category)) byCat.set(t.category, []);
    byCat.get(t.category).push(t);
  }
  const groups = Array.from(byCat.entries()).filter(([, arr]) => arr.length > 0);

  const INITIAL_GROUPS = 3;
  container.innerHTML = groups.slice(0, INITIAL_GROUPS).map(([c, arr]) => renderGroupHTML(c, arr)).join('');
  let idx = INITIAL_GROUPS;
  const appendNextGroup = () => {
    if (token !== gridRenderToken) return;
    const end = Math.min(idx + 3, groups.length);
    container.insertAdjacentHTML('beforeend', groups.slice(idx, end).map(([c, arr]) => renderGroupHTML(c, arr)).join(''));
    idx = end;
    if (idx < groups.length) requestAnimationFrame(appendNextGroup);
  };
  if (idx < groups.length) requestAnimationFrame(appendNextGroup);
}
