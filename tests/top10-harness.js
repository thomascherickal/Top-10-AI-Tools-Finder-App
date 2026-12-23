// Loads the real index.html and js/ modules into jsdom, so tests drive the page like a browser does.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');

const root = join(__dirname, '..');
const ORDER = ['state', 'score', 'categories', 'modal', 'search', 'results', 'grid', 'init', 'main'];
const html = readFileSync(join(root, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
const files = ORDER.map((name) => join(root, 'js', `${name}.js`));
const scripts = files.map((file) => new vm.Script(readFileSync(file, 'utf8'), { filename: file }));

const tool = (id, extra = {}) => ({
  id, name: `Tool ${id}`, category: 'Coding', budget: 20, freeTier: true, latency: 'Low', teamSize: 'Any',
  url: `https://tool${id}.test`, score: 90, costs: 'Costs', desc: '• One. • Two.',
  reviews: [{ type: 'positive', source: 'G2', text: 'Great' }, { type: 'negative', source: 'HN', text: 'Pricey' }], ...extra,
});

/** Opens the page. `tools` is what data/tools.json holds; `status` is the HTTP status it answers with. */
async function openPage({ tools = [], status = 200, readyState } = {}) {
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const { window } = dom;
  const dialog = window.HTMLDialogElement.prototype;
  dialog.showModal = function showModal() { this.open = true; };
  dialog.close = function close() { this.open = false; };
  window.fetch = async () => ({ ok: status === 200, status, json: async () => tools });
  if (readyState) Object.defineProperty(window.document, 'readyState', { get: () => readyState });
  const context = dom.getInternalVMContext();
  scripts.forEach((script) => script.runInContext(context));
  await new Promise((resolve) => window.setTimeout(resolve, 20));
  const $ = (selector) => window.document.querySelector(selector);
  const $$ = (selector) => [...window.document.querySelectorAll(selector)];
  const run = (code) => vm.runInContext(code, context);
  return { window, document: window.document, $, $$, run };
}

module.exports = { openPage, tool };
