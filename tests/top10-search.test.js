// Search tests: Find, keyword hits, review toggles, Reset and opening a ranked card.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openPage, tool } = require('./top10-harness');

const tools = [
  tool(1, { name: 'Alpha Coder', desc: '• Writes code. • Reviews code.' }),
  tool(2, { category: 'Writing', budget: 0, latency: 'High', desc: 'Plain text', reviews: [], freeTier: false }),
  tool(3, { category: 'Brand New', budget: 99, latency: 'Medium', teamSize: 'Large', desc: '' }),
  ...[4, 5, 6, 7, 8, 9, 10, 11].map((id) => tool(id, { category: ['LLM/Chat', 'Research', 'Productivity', 'Image Gen'][id % 4] })),
];
const click = (el) => el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent('click', { bubbles: true }));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test('Find ranks the best matches, and Enter in the box also searches', async () => {
  const { $, $$, window } = await openPage({ tools });
  $('#kw').value = 'coder';
  $('#kw').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'a' }));
  assert.equal($('#mc').textContent, '—');
  $('#kw').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter' }));
  assert.equal($('#mc').textContent, '10');
  assert.equal($$('#clist .card').length, 10);
  assert.equal($('#clist .rank-badge').textContent, '#1 BEST');
  assert.match($('#rmeta').textContent, /^Scored 11 tools · top 10 matches shown/);
  assert.match($('#clist').innerHTML, /Alpha Coder/);
  $('.btn-find').click();
  assert.equal($$('#clist .card').length, 10);
});

test('keyword hits are highlighted and empty results explain themselves', async () => {
  const { $, $$ } = await openPage({ tools });
  $('#kw').value = 'coding';
  $('.btn-find').click();
  assert.equal($$('.uc.hit').length, 1);
  $('#ft-cb').checked = true;
  $('#kw').value = 'zzzzzz';
  $$('#cat-g input').forEach((cb) => (cb.checked = cb.value === 'Writing'));
  $('.btn-find').click();
  assert.match($('#results').textContent, /No tools match your strict criteria/);
  assert.equal($('#mc').textContent, '0');
});

test('review toggles open and close, and a tool with no reviews says so', async () => {
  const { $, $$, window } = await openPage({ tools: [tools[0], tools[1]] });
  $('.btn-find').click();
  const toggles = $$('.reviews-toggle');
  window.toggleRevs(toggles[0]);
  assert.ok(toggles[0].nextElementSibling.classList.contains('show'));
  window.toggleRevs(toggles[0]);
  assert.equal(toggles[0].nextElementSibling.classList.contains('show'), false);
  assert.match($('#clist').innerHTML, /No reviews found for this tool\./);
});

test('Reset restores every control and the placeholder', async () => {
  const { $, $$ } = await openPage({ tools });
  $('#bgt').value = 90;
  $('#kw').value = 'x';
  $('#ft-cb').checked = true;
  $$('#cat-g input').forEach((cb) => (cb.checked = false));
  $('.btn-find').click();
  $('.btn-reset').click();
  assert.equal($('#bgt').value, '20');
  assert.equal($('#bgt-lbl').textContent, '$20/mo');
  assert.equal($('#kw').value, '');
  assert.equal($('#ft-cb').checked, false);
  assert.deepEqual($$('.rbtn.act').map((b) => b.dataset.v), ['Any', 'Any']);
  assert.ok($$('#cat-g input').every((cb) => cb.checked));
  assert.match($('#results').textContent, /Find Top 10/);
  assert.equal($('#mc').textContent, '—');
});

test('a ranked card opens the dialog, and with no latency button selected the search treats it as Any', async () => {
  const { $, $$ } = await openPage({ tools });
  $$('#lat-g .rbtn').forEach((b) => b.classList.toggle('act', false));
  $('.btn-find').click();
  click($('#clist .card'));
  assert.equal($('#tool-modal').open, true);
});
