// Integration tests: the real page with a small catalog, driven through clicks, input and the search button.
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

test('the page loads the catalog, counts it and shows the grouped grid', async () => {
  const { $, $$ } = await openPage({ tools });
  assert.equal($('#rmeta').textContent, 'Loaded 11 tools · Ready');
  assert.equal($('#all-cf .cf').textContent, 'All (11)');
  assert.equal($$('#all-cf .cf').find((b) => b.dataset.c === 'Coding').textContent, 'Coding (1)');
  assert.equal($$('#all-cf .cf').find((b) => b.dataset.c === 'Audio/Voice').textContent, 'Audio/Voice (0)');
  assert.ok($$('.cat-group').length >= 3);
  await wait(80);
  assert.ok($$('.cat-group').length >= 6, 'later groups arrive on animation frames, with the unknown category last');
});

test('a failed or late catalog load reports itself, and a loading page waits for the DOM', async () => {
  const failed = await openPage({ status: 500 });
  assert.match(failed.$('#rmeta').textContent, /Could not load data\/tools\.json \(500\)\./);
  const waiting = await openPage({ tools, readyState: 'loading' });
  waiting.document.dispatchEvent(new waiting.window.Event('DOMContentLoaded'));
  await wait(20);
  assert.equal(waiting.$('#rmeta').textContent, 'Loaded 11 tools · Ready');
});

test('the budget slider label reads Free, a price, or $200+', async () => {
  const { $, window } = await openPage({ tools });
  for (const [value, label] of [['0', 'Free only'], ['45', '$45/mo'], ['200', '$200+/mo']]) {
    $('#bgt').value = value;
    $('#bgt').dispatchEvent(new window.Event('input'));
    assert.equal($('#bgt-lbl').textContent, label);
  }
});

test('radio buttons, category chips and the free toggle keep their highlight in step', async () => {
  const { $, $$, window } = await openPage({ tools });
  click($$('#lat-g .rbtn').find((b) => b.dataset.v === 'Low'));
  assert.deepEqual($$('#lat-g .act').map((b) => b.dataset.v), ['Low']);
  const chip = $('#cat-g .chi input');
  chip.checked = false;
  chip.dispatchEvent(new window.Event('change'));
  assert.equal(chip.closest('.chi').classList.contains('act'), false);
  $('#ft-cb').checked = true;
  $('#ft-cb').dispatchEvent(new window.Event('change'));
  assert.ok($('#ft-cb').closest('.tog').classList.contains('act'));
});
