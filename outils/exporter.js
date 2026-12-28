// Fabrique data.json, les seules données visibles sur la page web.
// Usage : node exporter.js <fichier de la liste des matchs, un document JSON par ligne> <data.json> [heure en ms]
// Liste blanche stricte : seuls les champs nommés ici sortent.
const fs = require('fs');
const [, , src, out, at] = process.argv;
const txt = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const link = v => (/^https:\/\/[^\s"'<>]+$/.test(v || '') ? v.slice(0, 400) : '');
const list = v => (Array.isArray(v) ? v : []);
const pick = p => ({
  id: txt(p.id, 40), site: txt(p.site, 60), market: txt(p.market, 12), side: txt(p.side, 6), line: num(p.line), scope: txt(p.scope, 6),
  player: txt(p.player, 60), stat: txt(p.stat, 40), team: txt(p.team, 6), label: txt(p.label, 120), odds: num(p.odds), why: txt(p.why, 300), url: link(p.url),
  res: ['win', 'loss', 'push'].includes(p.res) ? p.res : null,
});
const docs = [];
for (const l of fs.readFileSync(src, 'utf8').split('\n')) {
  if (!l.trim().startsWith('{')) continue;
  let d; try { d = JSON.parse(l); } catch { continue; }
  if (d && typeof d.id === 'string' && d.data && d.data.home && d.data.away) docs.push(d);
}
const matches = docs.map(({ id, data: m }) => ({
  id: txt(id, 80), sport: m.sport === 'basket' ? 'basket' : 'foot', home: txt(m.home, 40), away: txt(m.away, 40), comp: txt(m.comp, 60),
  date: /^\d{4}-\d\d-\d\d$/.test(m.date) ? m.date : '', time: /^\d\d:\d\d$/.test(m.time) ? m.time : '',
  score: m.score && num(m.score.h) !== null && num(m.score.a) !== null ? { h: m.score.h, a: m.score.a, url: link(m.score.url) } : null,
  picks: list(m.picks).map(pick), bold: list(m.bold).map(pick),
  facts: list(m.facts).map(f => ({ text: txt(f && f.text, 240), url: link(f && f.url) })).filter(f => f.text && f.url),
})).filter(m => m.picks.length || m.bold.length).sort((a, b) => (a.date + a.time + a.id).localeCompare(b.date + b.time + b.id));
if (!matches.length) { console.error('Aucun match lisible : data.json n’est pas modifié.'); process.exit(1); }
let before = 0; try { before = JSON.parse(fs.readFileSync(out, 'utf8')).matches.length; } catch {}
if (matches.length < before * .7) { console.error(`Seulement ${matches.length} matchs lus contre ${before} avant : lecture incomplète, data.json n’est pas modifié.`); process.exit(1); }
fs.writeFileSync(out, JSON.stringify({ updated: +at || Date.now(), matches }) + '\n');
console.log(`${matches.length} matchs, ${matches.reduce((n, m) => n + m.picks.length, 0)} avis, ${matches.reduce((n, m) => n + m.bold.length, 0)} paris osés.`);
