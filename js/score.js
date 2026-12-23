// ─── SCORING ENGINE ───
function scoreTool(t, C) {
  let s = 0;
  const { budget, latency, cats, kw, team, freeOnly } = C;
  if (freeOnly && !t.freeTier) return null;

  if (budget < 200 && t.budget > budget) {
    if (!t.freeTier) return null;
    s -= 5;
  } else {
    const diff = budget - t.budget;
    s += diff === 0 ? 30 : (diff > 0 && diff <= 20) ? 25 : 18;
  }

  if (latency !== 'Any') {
    const lm = { Low: 3, Medium: 2, High: 1 };
    const tl = lm[t.latency] || 1, wl = lm[latency] || 1;
    if (t.latency === latency) s += 25;
    else if (tl > wl) s += 14;
    else s -= 10;
  } else {
    s += 14;
  }

  if (cats.length > 0 && !cats.includes(t.category)) return null;
  s += 20;

  if (kw && kw.length > 1) {
    const k = kw.toLowerCase();
    if (!t._hay) {
      t._hay = [t.name, t.desc, t.category, t.costs, t.reviews.map(r => r.text).join(' ')].join(' ').toLowerCase();
    }
    let hits = 0, pos = 0;
    while ((pos = t._hay.indexOf(k, pos)) !== -1) {
      hits++;
      pos += k.length;
      if (hits >= 4) break;
    }
    s += hits === 0 ? -20 : Math.min(hits * 8, 30);
  }

  if (team !== 'Any') {
    if (t.teamSize === 'Any') s += 10;
    else if (t.teamSize === team) s += 15;
    else s -= 5;
  }

  if (budget <= 20 && t.freeTier) s += 5;
  return Math.max(s, 1);
}
