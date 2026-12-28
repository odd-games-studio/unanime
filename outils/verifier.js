// Contrôle un data.json proposé avant de le mettre en ligne. Usage : node verifier.js <proposé> <actuel>
// Refuse tout champ inconnu, tout lien qui n'est pas en https, un fichier plus ancien ou anormalement court.
const fs = require('fs');
const [, , next, cur] = process.argv;
const stop = t => { console.error('Refusé : ' + t); process.exit(1); };
const raw = fs.readFileSync(next, 'utf8');
if (raw.length > 3e6) stop('fichier trop gros');
let d, old = { updated: 0, matches: [] };
try { d = JSON.parse(raw); } catch { stop('JSON illisible'); }
try { old = JSON.parse(fs.readFileSync(cur, 'utf8')); } catch {}
const only = (o, keys, where) => { if (!o || typeof o !== 'object' || Array.isArray(o)) stop(where + ' : objet attendu'); for (const k of Object.keys(o)) if (!keys.includes(k)) stop(`${where} : champ inconnu ${k}`); };
const flat = (o, where) => { for (const [k, v] of Object.entries(o)) { if (v !== null && !['string', 'number'].includes(typeof v)) stop(`${where} : type inattendu pour ${k}`); if (typeof v === 'string' && v.length > 400) stop(`${where} : ${k} trop long`); if (k === 'url' && v && !/^https:\/\/[^\s"'<>]+$/.test(v)) stop(`${where} : lien refusé`); } };
const PICK = ['id', 'site', 'market', 'side', 'line', 'scope', 'player', 'stat', 'team', 'label', 'odds', 'why', 'url', 'res'];
only(d, ['updated', 'matches'], 'racine');
if (!Number.isFinite(d.updated) || d.updated > Date.now() + 36e5) stop('date de mise à jour invalide');
if (d.updated < old.updated) stop('plus ancien que la version en ligne');
if (!Array.isArray(d.matches) || !d.matches.length) stop('aucun match');
if (d.matches.length < old.matches.length * .7) stop(`${d.matches.length} matchs contre ${old.matches.length} en ligne`);
for (const m of d.matches) {
  const w = String(m && m.id);
  only(m, ['id', 'sport', 'home', 'away', 'comp', 'date', 'time', 'score', 'picks', 'bold', 'facts'], w);
  const { score, picks, bold, facts, ...rest } = m;
  flat(rest, w); if (!m.home || !m.away) stop(w + ' : équipe manquante');
  if (score !== null) { only(score, ['h', 'a', 'url'], w); flat(score, w); }
  for (const l of [picks, bold, facts]) if (!Array.isArray(l)) stop(w + ' : liste attendue');
  for (const p of [...picks, ...bold]) { only(p, PICK, w); flat(p, w); }
  for (const f of facts) { only(f, ['text', 'url'], w); flat(f, w); }
}
console.log(`Accepté : ${d.matches.length} matchs.`);
