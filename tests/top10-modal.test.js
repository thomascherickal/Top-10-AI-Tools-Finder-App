// Tests for the tool grid filter, the detail dialog, and the dialog's close behaviour.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openPage, tool } = require('./top10-harness');

const tools = [
  tool(1, { name: 'Alpha', freeTier: true, budget: 0 }),
  tool(2, { name: 'Beta', category: 'Writing', freeTier: false, costs: '', reviews: [], teamSize: '', desc: 'Plain' }),
];
const click = (el, init = {}) => el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent('click', { bubbles: true, ...init }));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test('a category filter shows just that group, and a newer render cancels an older one', async () => {
  const { $, $$, run } = await openPage({ tools });
  click($$('#all-cf .cf').find((b) => b.dataset.c === 'Writing'));
  assert.equal($$('.cat-group').length, 1);
  assert.match($('.cat-group-title').textContent, /Writing/);
  assert.equal($$('#all-cf .act').length, 1);
  run('renderGrid')();
  run('renderGrid')('Coding');
  await wait(60);
  assert.equal($$('.cat-group').length, 1, 'the abandoned All render adds nothing');
});

test('clicking a grid card opens the dialog with the tool facts and reviews', async () => {
  const { $, $$ } = await openPage({ tools });
  click($$('.mc').find((c) => c.dataset.id === '1'));
  assert.equal($('#tool-modal').open, true);
  assert.equal($('.modal-title').textContent, 'Alpha');
  assert.match($('.modal-subtitle').innerHTML, /Free tier available/);
  assert.match($('.modal-grid').textContent, /Free/);
  assert.match($('#modal-reviews').innerHTML, /✓ Positive/);
  assert.match($('#modal-reviews').innerHTML, /✗ Negative/);
  assert.equal($('.modal-btn-visit').getAttribute('href'), 'https://tool1.test');
});

test('a tool without costs, reviews or team size uses friendly defaults', async () => {
  const { $, $$ } = await openPage({ tools });
  click($$('.mc').find((c) => c.dataset.id === '2'));
  assert.equal($('#modal-costs').textContent, 'No additional costs details provided.');
  assert.match($('#modal-reviews').innerHTML, /No user reviews available yet/);
  assert.match($('.modal-grid').textContent, /Any/);
  assert.match($('.modal-grid').textContent, /\$20\/mo/);
  assert.equal($('.modal-subtitle').innerHTML.includes('free-badge'), false);
});

test('clicks outside any card, on an unknown id, or with no dialog do nothing', async () => {
  const { $, run, document } = await openPage({ tools });
  click($('#tgrid'));
  assert.notEqual($('#tool-modal').open, true);
  run('openToolModal')(999);
  assert.notEqual($('#tool-modal').open, true);
  const card = document.createElement('div');
  card.className = 'mc';
  card.dataset.id = '0';
  $('#tgrid').append(card);
  click(card);
  assert.notEqual($('#tool-modal').open, true);
  $('#tool-modal').replaceWith(document.createComment('gone'));
  run('openToolModal')(1);
});

test('the dialog closes from its button and from a click outside, not from a click inside', async () => {
  const { $, $$ } = await openPage({ tools });
  const modal = $('#tool-modal');
  modal.getBoundingClientRect = () => ({ top: 10, left: 10, height: 100, width: 100 });
  const open = () => click($$('.mc')[0]);
  open();
  click($('.modal-close'));
  assert.equal(modal.open, false);
  open();
  click(modal, { clientX: 50, clientY: 50 });
  assert.equal(modal.open, true);
  click(modal, { clientX: 500, clientY: 500 });
  assert.equal(modal.open, false);
});
