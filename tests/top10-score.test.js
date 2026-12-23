// Unit tests for scoreTool: every filter, bonus and penalty.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openPage, tool } = require('./top10-harness');

const base = { budget: 20, latency: 'Any', cats: [], kw: '', team: 'Any', freeOnly: false };
const score = async (t, C = {}) => {
  const page = await openPage();
  return page.run('scoreTool')(t, { ...base, ...C });
};

test('free-only drops tools without a free tier', async () => {
  assert.equal(await score(tool(1, { freeTier: false }), { freeOnly: true }), null);
});

test('a tool over budget is dropped unless it has a free tier, which costs 5 points', async () => {
  assert.equal(await score(tool(1, { budget: 50, freeTier: false })), null);
  assert.equal(await score(tool(1, { budget: 50 })), 34);
});

test('price fit scores 30 when equal, 25 within 20 dollars under, 18 otherwise', async () => {
  const fit = async (price, budget) => (await score(tool(1, { budget: price, freeTier: false }), { budget })) - 14 - 20;
  assert.equal(await fit(20, 20), 30);
  assert.equal(await fit(10, 20), 25);
  assert.equal(await fit(0, 100), 18);
  assert.equal(await fit(500, 200), 18, 'budget of 200 or more never drops a tool');
});

test('latency: same +25, faster +14, slower -10, unknown counts as High', async () => {
  const lat = async (tl, wl) => (await score(tool(1, { latency: tl, freeTier: false }), { latency: wl })) - 30 - 20;
  assert.equal(await lat('Low', 'Low'), 25);
  assert.equal(await lat('Low', 'High'), 14);
  assert.equal(await lat('High', 'Low'), -10);
  assert.equal(await lat('Weird', 'Low'), -10);
  assert.equal(await lat('Low', 'Weird'), 14);
});

test('categories filter the list, and an empty list allows all', async () => {
  assert.equal(await score(tool(1), { cats: ['Writing'] }), null);
  assert.ok(await score(tool(1), { cats: ['Coding'] }));
});

test('keywords score by hit count (capped), cache the search text and ignore one letter', async () => {
  const t = tool(1, { name: 'alpha alpha', desc: 'alpha', costs: '', freeTier: false });
  const none = await score(t);
  const miss = await score(tool(2, { freeTier: false }), { kw: 'zzz' });
  assert.equal(miss, none - 20);
  assert.equal(await score(t, { kw: 'ALPHA' }), none + 24);
  assert.equal(await score(tool(3, { name: 'aa aa aa aa aa', freeTier: false }), { kw: 'aa' }), none + 30);
  assert.equal(await score(t, { kw: 'a' }), none);
  const page = await openPage();
  const fn = page.run('scoreTool');
  fn(t, { ...base, kw: 'alpha' });
  assert.ok(t._hay.includes('alpha'));
  assert.equal(fn(t, { ...base, kw: 'alpha' }), none + 24);
});

test('team size: any +10, match +15, other -5, and the free bonus applies at 20 dollars or less', async () => {
  const team = async (size, want) => (await score(tool(1, { teamSize: size, freeTier: false }), { team: want })) - 30 - 14 - 20;
  assert.equal(await team('Any', 'Solo'), 10);
  assert.equal(await team('Solo', 'Solo'), 15);
  assert.equal(await team('Large', 'Solo'), -5);
  assert.equal(await score(tool(1), { budget: 20 }), 30 + 14 + 20 + 5);
  assert.equal(await score(tool(1), { budget: 50 }), 18 + 14 + 20);
});

test('the score never drops below 1', async () => {
  const t = tool(1, { freeTier: true, budget: 50, latency: 'High' });
  assert.equal(await score(t, { budget: 20, latency: 'Low', kw: 'zzzz', team: 'Solo' }), 1);
});
