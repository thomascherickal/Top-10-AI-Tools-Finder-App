// ─── UI HELPERS ───
const CATEGORY_CLASS_MAP = {
  'LLM/Chat': 'cat-llm-chat',
  'Coding': 'cat-coding',
  'AI Agents': 'cat-ai-agents',
  'Image Gen': 'cat-image-gen',
  'Video Gen': 'cat-video-gen',
  'Audio/Voice': 'cat-audio-voice',
  'Writing': 'cat-writing',
  'Knowledge & Docs': 'cat-knowledge-docs',
  'Research': 'cat-research',
  'Productivity': 'cat-productivity',
  'Design': 'cat-design',
  '3D & Spatial': 'cat-3d-spatial',
  'Data/Analytics': 'cat-data-analytics',
  'LLMOps & RAG': 'cat-llmops-rag',
  'DevOps & Testing': 'cat-devops-testing',
  'Automation': 'cat-automation',
  'SEO/Marketing': 'cat-seo-marketing',
  'Sales & Support': 'cat-sales-support',
  'Security & Safety': 'cat-security-safety',
  'Legal, Fin & Med': 'cat-legal-fin-med'
};

const CATEGORY_ORDER = Object.keys(CATEGORY_CLASS_MAP);

function getCategoryClass(cat) {
  return CATEGORY_CLASS_MAP[cat] || '';
}

function formatDescHTML(desc) {
  if (!desc) return '';
  const parts = desc.split('•').map(s => s.trim()).filter(Boolean);
  if (parts.length <= 1) return desc;
  return `<ul class="desc-bullets">${parts.map(p => `<li>${p}</li>`).join('')}</ul>`;
}

function getRadio(id) {
  for (const b of document.querySelectorAll(`#${id} .rbtn`)) {
    if (b.classList.contains('act')) return b.dataset.v;
  }
  return 'Any';
}

function getCats() {
  const all = document.querySelectorAll('#cat-g input');
  const a = [];
  all.forEach(cb => { if (cb.checked) a.push(cb.value); });
  return a.length === all.length ? [] : a;
}

let TOOLS_BY_ID = null;
