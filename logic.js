// Règles d’Unanime : lecture des pronos, accord entre sites, correction après match, bilan.
// Aucun accès à la page ici, pour pouvoir tester ce fichier seul.

const SITES = [
  { name: 'Rue des Joueurs', tag: 'RJ', host: 'ruedesjoueurs.com', re: /rue\s*des\s*joueurs/i },
  { name: 'Sportytrader', tag: 'ST', host: 'sportytrader.com', re: /sporty\s*trader/i },
  { name: 'Scores24', tag: 'S24', host: 'scores24.live', re: /scores?\s*24/i },
  { name: 'Sports Mole', tag: 'SM', host: 'sportsmole.co.uk', re: /sports?\s*mole/i },
  { name: 'The Playoffs', tag: 'TP', host: 'theplayoffs.news', re: /the\s*playoffs/i },
  { name: 'Dailysports', tag: 'DS', host: 'dailysports.net', re: /daily\s*sports/i },
  { name: 'Football Whispers', tag: 'FW', host: 'footballwhispers.com', re: /football\s*whispers/i, sport: 'foot' },
  { name: 'The Football Faithful', tag: 'FF', host: 'thefootballfaithful.com', re: /football\s*faithful/i, sport: 'foot' },
  { name: 'Covers', tag: 'CV', host: 'covers.com', re: /^covers\b/i, sport: 'basket' },
];
const sitesFor = sport => SITES.filter(s => !s.sport || s.sport === sport);

const MARKETS = { '1x2': 'Vainqueur', total: 'Total', btts: 'Les deux équipes marquent', handicap: 'Handicap', player: 'Joueur', other: 'Autre pari' };
const SIDES = {
  '1x2': ['1', 'X', '2', '1X', 'X2', '12'],
  total: ['over', 'under'],
  btts: ['yes', 'no'],
  handicap: ['home', 'away'],
  player: ['over', 'under', 'yes'],
  other: [],
};

const str = (v, n = 80) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim().slice(0, n) : '');

function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(String(v).replace(',', '.').replace(/^\+/, ''));
  return Number.isFinite(n) ? n : null;
}

function odds(v) {
  const n = num(v);
  return n !== null && n > 1 && n < 1000 ? n : null;
}

const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '');
const isTime = t => /^\d{2}:\d{2}$/.test(t || '');

function siteName(v) {
  const s = str(v, 40);
  const known = SITES.find(k => k.re.test(s) || s.toLowerCase().includes(k.host));
  return known ? known.name : s;
}

function hostSite(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') return null;
    return SITES.find(s => u.hostname === s.host || u.hostname.endsWith('.' + s.host)) || null;
  } catch { return null; }
}

function dayGap(a, b) {
  return Math.abs(Date.UTC(...ymd(a)) - Date.UTC(...ymd(b))) / 864e5;
}
function ymd(d) { const [y, m, j] = d.split('-').map(Number); return [y, m - 1, j]; }

// Un total de tirs, de rebonds ou de corners, ou un pari sur une période, ne se juge pas avec le score final.
const NOT_SCORE = /tirs?\b|(3|trois)[ -]points?\b|paniers?\b|rebonds?|passes?\b|contres\b|interceptions?|corners?|cartons?|fautes?|quart|mi-temps|période|prolongation seule/i;

// Met un prono lu par Claude (ou saisi) dans une forme sûre, ou renvoie null.
function cleanPick(p) {
  if (!p || typeof p !== 'object') return null;
  const site = siteName(p.site);
  if (!site) return null;
  let market = str(p.market, 12).toLowerCase();
  let side = str(p.side, 6);
  if (market === '1x2') side = side.toUpperCase().replace('2X', 'X2').replace('X1', '1X').replace('21', '12');
  else side = side.toLowerCase();
  const line = num(p.line);
  const player = str(p.player, 60), stat = str(p.stat, 40);
  let label = str(p.label, 140);
  const ok = SIDES[market] && SIDES[market].includes(side)
    && (market !== 'total' || line !== null)
    && (market !== 'handicap' || line !== null)
    && (market !== 'player' || (player && (side === 'yes' || line !== null)));
  if (!ok || (market !== 'player' && NOT_SCORE.test(label))) { market = 'other'; side = ''; }
  if (market === 'other' && !label) return null;
  return {
    site, market, side,
    line: ['total', 'handicap', 'player'].includes(market) ? line : null,
    scope: market === 'total' && ['home', 'away'].includes(p.scope) ? p.scope : 'match',
    player: market === 'player' ? player : '', stat: market === 'player' ? stat : '',
    team: market === 'player' && ['home', 'away'].includes(p.team) ? p.team : '',
    label, odds: odds(p.odds), why: str(p.why, 260), url: hostSite(p.url) ? p.url : '',
    res: ['win', 'loss', 'push'].includes(p.res) ? p.res : null,
  };
}

const fr = n => String(n).replace('.', ',');
const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + fr(Math.abs(n));
const unit = m => (m.sport === 'basket' ? 'points' : 'buts');

function pickLabel(p, m) {
  switch (p.market) {
    case '1x2': return {
      1: `Victoire ${m.home}`, X: 'Match nul', 2: `Victoire ${m.away}`,
      '1X': `${m.home} ou nul`, X2: `${m.away} ou nul`, 12: `Pas de match nul`,
    }[p.side];
    case 'total': {
      // « Plus de 0,5 but pour Porto » se dit plus simplement « Porto marque ».
      if (m.sport !== 'basket' && p.line === .5) return p.scope === 'match' ? (p.side === 'over' ? 'Au moins un but' : 'Aucun but') : `${p.scope === 'home' ? m.home : m.away} ${p.side === 'over' ? 'marque' : 'ne marque pas'}`;
      const who = p.scope === 'home' ? ` pour ${m.home}` : p.scope === 'away' ? ` pour ${m.away}` : '';
      return `${p.side === 'over' ? 'Plus' : 'Moins'} de ${fr(p.line)} ${unit(m)}${who}`;
    }
    case 'btts': return p.side === 'yes' ? 'Les deux équipes marquent' : 'Une équipe ne marque pas';
    case 'handicap': return `${p.side === 'home' ? m.home : m.away} ${signed(p.line)}`;
    case 'player': return p.side === 'yes'
      ? `${p.player} : ${p.stat || 'oui'}`
      : `${p.player} : ${p.side === 'over' ? 'plus' : 'moins'} de ${fr(p.line)} ${p.stat}`.trim();
    default: return p.label;
  }
}

function groupKey(p) {
  if (p.market === 'total') return 'total:' + p.scope;
  if (p.market === 'player') return 'player:' + (p.player + ':' + p.stat).toLowerCase();
  if (p.market === 'other') return 'other:' + p.label.toLowerCase();
  return p.market;
}

function groupTitle(p, m) {
  if (p.market === 'total') {
    if (p.scope === 'match') return `Total de ${unit(m)}`;
    return `${unit(m) === 'buts' ? 'Buts' : 'Points'} de ${p.scope === 'home' ? m.home : m.away}`;
  }
  if (p.market === 'player') return p.player;
  return MARKETS[p.market];
}

const ORDER = ['1x2', 'total', 'btts', 'handicap', 'player', 'other'];

function groups(m) {
  const map = new Map();
  for (const p of m.picks || []) {
    const k = groupKey(p);
    if (!map.has(k)) map.set(k, { key: k, market: p.market, title: groupTitle(p, m), picks: [] });
    map.get(k).picks.push(p);
  }
  return [...map.values()].sort((a, b) => ORDER.indexOf(a.market) - ORDER.indexOf(b.market));
}

// Que disent les sites entre eux sur un même marché ?
function verdict(g) {
  const sites = [...new Set(g.picks.map(p => p.site))];
  const n = sites.length;
  if (n < 2) return { kind: 'solo', n, text: 'Un seul avis' };
  if (g.market === 'other') return { kind: 'agree', n, text: `${n} sites d’accord` };
  const outcomes = g.market === '1x2' ? ['1', 'X', '2'] : SIDES[g.market];
  const covers = (site, o) => g.picks.filter(p => p.site === site)
    .every(p => (g.market === '1x2' ? p.side.includes(o) : p.side === o));
  const count = outcomes.map(o => sites.filter(s => covers(s, o)).length);
  const best = Math.max(...count);
  // « 1X » et « X2 » se recoupent sur le nul sans que personne ne l'annonce : ce n'est pas un accord.
  const firm = g.market !== '1x2'
    || g.picks.some(p => p.side.length === 1)
    || new Set(g.picks.map(p => p.side)).size === 1;
  if (best === n && firm) return { kind: 'agree', n, text: n === 2 ? 'Les 2 sites vont dans le même sens' : `Les ${n} sites vont dans le même sens` };
  if (best > n / 2 && firm) return { kind: 'split', n, text: `${best} contre ${n - best}` };
  return { kind: 'split', n, text: 'Avis partagés' };
}

/* ---------- prono général ----------
   Chaque avis est ramené à une position sur deux axes : qui gagne (+1 domicile, −1 extérieur)
   et le rythme du match (+1 beaucoup de buts ou de points, −1 peu). Une voix par site.
   Le pari retenu est le plus prudent que les sites d'accord soutiennent tous. */
function lean(p, m) {
  const foot = m.sport !== 'basket';
  switch (p.market) {
    case '1x2': {
      const v = { 1: 1, '1X': .5, X: 0, X2: -.5, 2: -1 }[p.side];
      return v === undefined ? null : { axis: 'win', v };
    }
    // Un handicap positif (« +8,5 ») dit que l'équipe limite l'écart, pas qu'elle gagne : il ne vote pas.
    case 'handicap': {
      if (p.line > .5) return null;
      const s = p.side === 'home' ? 1 : -1;
      return { axis: 'win', v: s * (p.line > 0 || (p.line === 0 && foot) ? .5 : 1) };
    }
    case 'total': {
      const s = p.side === 'over' ? 1 : -1;
      if (p.scope !== 'match') return { axis: 'pace', v: s * .5 };
      // En foot, « plus de 0,5 » ou « moins de 4,5 » ne dit presque rien du match.
      if (foot && (s > 0 ? p.line < 1.5 : p.line > 3.5)) return null;
      return { axis: 'pace', v: s * (foot && (s > 0 ? p.line < 2.5 : p.line > 2.5) ? .5 : 1) };
    }
    case 'btts': return { axis: 'pace', v: p.side === 'yes' ? .5 : -.5 };
    default: return null;
  }
}

// Vrai si le pari a ne peut pas gagner sans que b gagne aussi : conseiller a, c'est donc soutenir b.
function implies(a, b) {
  if (b.market === 'btts') {
    if (a.market === 'btts') return a.side === b.side;
    if (a.market !== 'total' || b.side !== 'no' || a.side !== 'under') return false;
    return a.scope === 'match' ? a.line < 2 : a.line < 1;
  }
  if (b.market !== 'total') return false;
  if (a.market === 'btts') return a.side === 'yes' && b.side === 'over' && b.scope === 'match' && b.line < 2;
  if (a.market !== 'total' || a.side !== b.side) return false;
  if (a.side === 'under') return a.scope === b.scope && a.line <= b.line;
  return (a.scope === b.scope || b.scope === 'match') && a.line >= b.line;
}

// Un combiné ou un score exact ne peut passer que si l'issue annoncée passe aussi : il la soutient donc.
// On ne lit que des libellés sans ambiguïté, et jamais à la place d'un avis que le site donne déjà.
const plainName = t => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
function hidden(p, m) {
  if (p.market !== 'other') return [];
  const t = p.label.trim(), mk = o => ({ ...p, line: null, scope: 'match', label: '', ...o }), out = [];
  const s = /^score exact\s*:?\s*(\d+)\s*[-–]\s*(\d+)$/i.exec(t);
  if (s) return [mk({ market: '1x2', side: +s[1] > +s[2] ? '1' : +s[1] < +s[2] ? '2' : 'X' })];
  const [head, tail, more] = t.replace(/\s+(dans le|en|au) temps réglementaire$/i, '').split(/\s+et\s+/i);
  if (more) return [];
  const goals = tail && /^(plus|moins) de (\d+(?:[.,]\d+)?) (?:buts?|points?)$/i.exec(tail);
  if (tail && !goals) return [];
  const team = x => { const n = plainName(x); return n === plainName(m.home) ? '1' : n === plainName(m.away) ? '2' : ''; };
  const win = /^victoire (?:de la |de l[’']|de |des |du |d[’'])?(.+)$/i.exec(head), safe = /^(.+) ou (?:match )?nul$/i.exec(head);
  const side = win ? team(win[1]) : safe ? { 1: '1X', 2: 'X2' }[team(safe[1])] : '';
  if (!side) return [];
  out.push(mk({ market: '1x2', side }));
  if (goals) out.push(mk({ market: 'total', side: goals[1].toLowerCase() === 'plus' ? 'over' : 'under', line: num(goals[2]) }));
  return out;
}
function stances(m) {
  const own = m.picks || [], axis = p => (lean(p, m) || {}).axis, seen = new Set(own.map(p => p.site + axis(p)));
  return [...own, ...own.flatMap(p => hidden(p, m)).filter(p => { const k = p.site + axis(p); return axis(p) && !seen.has(k) && seen.add(k); })];
}

function axisVote(m, axis) {
  const by = new Map();
  for (const p of stances(m)) {
    const l = lean(p, m);
    if (l && l.axis === axis) (by.get(p.site) || by.set(p.site, []).get(p.site)).push({ p, v: l.v });
  }
  const votes = [...by].map(([site, l]) => ({ site, picks: l.map(x => x.p), v: l.reduce((t, x) => t + x.v, 0) / l.length }));
  const plus = votes.filter(x => x.v > 0), minus = votes.filter(x => x.v < 0), draw = votes.filter(x => x.v === 0);
  const [side, best] = [[1, plus], [-1, minus], [0, draw]].sort((a, b) => b[1].length - a[1].length)[0];
  const against = votes.filter(x => !best.includes(x));
  if (!best.length || best.length <= against.length) return { axis, votes, side: null, sites: [], against: votes.map(x => x.site) };
  const pro = best.flatMap(x => x.picks).filter(p => { const v = lean(p, m).v; return side ? v * side > 0 : v === 0; });
  let pick, exact = best.map(x => x.site);
  if (axis === 'win') {
    if (side === 0) { if (!pro.some(p => p.side === 'X')) return { axis, votes, side: null, sites: [], against: votes.map(x => x.site) }; pick = { market: '1x2', side: 'X' }; }
    else {
      // Une seule prudence ne doit pas effacer plusieurs victoires franches : à partir de trois, et si elles dominent, on garde la victoire.
      const firm = best.filter(x => x.picks.some(p => lean(p, m).v === side)).map(x => x.site);
      const soft = m.sport !== 'basket' && pro.some(p => Math.abs(lean(p, m).v) < 1);
      const win = !soft || (firm.length >= 3 && firm.length * 2 > best.length);
      pick = { market: '1x2', side: win ? (side > 0 ? '1' : '2') : (side > 0 ? '1X' : 'X2') };
      if (soft && win) exact = firm;
    }
  } else {
    // Parmi les paris conseillés, celui que soutiennent vraiment le plus de sites ; à égalité, un total du match.
    const back = c => best.filter(x => x.picks.some(p => implies(p, c))).map(x => x.site);
    const whole = p => (p.market === 'total' && p.scope === 'match' ? 2 : p.market === 'btts' ? 1 : 0);
    const c = pro.map(p => ({ p, by: back(p) })).sort((x, y) => y.by.length - x.by.length || whole(y.p) - whole(x.p))[0];
    pick = { market: c.p.market, side: c.p.side, line: c.p.line, scope: c.p.scope };
    exact = c.by;
  }
  return { axis, votes, side, sites: best.map(x => x.site), exact, near: best.filter(x => !exact.includes(x.site)).map(x => ({ site: x.site, pick: x.picks.find(p => pro.includes(p)) })), against: against.map(x => x.site), pick: { player: '', stat: '', label: '', ...pick } };
}

// Les handicaps positifs : « cette équipe limite l'écart ». Une victoire annoncée de la même équipe les soutient aussi.
function gapVote(m) {
  const picks = stances(m);
  const found = ['home', 'away'].map(side => {
    const lines = picks.filter(p => p.market === 'handicap' && p.side === side && p.line > .5).map(p => p.line);
    if (!lines.length) return null;
    const line = Math.max(...lines), wins = side === 'home' ? ['1', '1X'] : ['2', 'X2'];
    const sites = f => [...new Set(picks.filter(f).map(p => p.site))];
    const by = sites(p => (p.market === 'handicap' && p.side === side && p.line <= line) || (p.market === '1x2' && wins.includes(p.side)));
    const against = sites(p => p.market === 'handicap' && p.side !== side && p.line <= -line).filter(x => !by.includes(x));
    return by.length > against.length && { axis: 'gap', votes: [], side, sites: by, exact: by, near: [], against, pick: { player: '', stat: '', label: '', scope: 'match', market: 'handicap', side, line } };
  }).filter(Boolean).sort((a, b) => b.sites.length - a.sites.length);
  return found[0] || { axis: 'gap', votes: [], sites: [], against: [] };
}

// Le prono général d'un match, ou ce qui empêche d'en donner un.
function synthesis(m) {
  const all = [...new Set((m.picks || []).map(p => p.site))];
  const axes = [...['win', 'pace'].map(a => axisVote(m, a)), gapVote(m)];
  const ok = axes.filter(a => a.pick).sort((a, b) => b.exact.length - a.exact.length || a.against.length - b.against.length || b.sites.length - a.sites.length);
  const clash = axes.filter(a => !a.pick && a.votes.length > 1).map(a => a.axis);
  if (!ok.length) return { kind: clash.length ? 'clash' : 'none', all, clash };
  const [main, second] = ok;
  return { kind: main.sites.length > 1 ? 'common' : 'single', all, clash, main, second: second || null };
}

/* ---------- les paris d'un match, un par un ----------
   Chaque pari conseillé reçoit les sites qui le soutiennent (leur conseil ne peut pas passer sans lui) et ceux
   qui pensent le contraire. Une étoile par site d'accord, cinq au maximum. */
// Les issues (1, X, 2) que laisse possibles un avis sur le vainqueur ; vide si l'avis n'en dit rien.
function outcomes(p) {
  if (p.market === '1x2') return p.side;
  if (p.market !== 'handicap' || p.line > .5) return '';
  return (p.side === 'home' ? '1' : '2') + (p.line <= -.5 ? '' : 'X');
}
/* Ce qu'un avis implique, vérifié sur tous les scores possibles : si « Porto gagne » passe, « Porto marque » passe
   forcément aussi. Chaque avis devient l'ensemble des scores qui le font passer ; soutenir un pari, c'est avoir un
   ensemble contenu dans le sien, le contredire, c'est n'avoir aucun score en commun. */
const GRID = { foot: [], basket: [] };
for (let h = 0; h < 10; h++) for (let a = 0; a < 10; a++) GRID.foot.push([h, a]);
for (let h = 72; h < 152; h++) for (let a = 72; a < 152; a++) if (h !== a) GRID.basket.push([h, a]);
const passes = (p, h, a) => {
  if (p.market === '1x2') return p.side.includes(h > a ? '1' : h < a ? '2' : 'X');
  if (p.market === 'btts') return (h > 0 && a > 0) === (p.side === 'yes');
  if (p.market === 'handicap') return (p.side === 'home' ? h - a : a - h) + p.line > 0;
  if (p.market === 'score') return h === p.h && a === p.a;
  const t = p.scope === 'home' ? h : p.scope === 'away' ? a : h + a;
  return p.side === 'over' ? t > p.line : t < p.line;
};
// Lit un libellé libre. { all: conditions sûres, full: elles disent tout du pari }, ou null si rien n'est sûr.
function reads(p, m) {
  if (['1x2', 'btts', 'handicap', 'total'].includes(p.market)) return { all: [p], full: true };
  const foot = m.sport !== 'basket', goal = (scope, line = .5) => ({ market: 'total', side: 'over', scope, line });
  // Un buteur ou un passeur dont on connaît l'équipe : cette équipe marque.
  if (p.market === 'player') return foot && p.team && p.side !== 'under' && /^(buteur|marque|buts?|passeur|passes? d[ée]cisives?|but ou passe)/i.test(p.stat) ? { all: [goal(p.team)], full: false } : null;
  if (p.market !== 'other') return null;
  // Au basket, gagner « dans le temps réglementaire » est plus strict que gagner : l'avis soutient la victoire, pas l'inverse.
  const strict = !foot && /temps réglementaire/i.test(p.label);
  const t = p.label.trim().replace(/\s+(dans le|en|au) temps réglementaire$/i, '').replace(/\s+dans le match$/i, '');
  const s = /^score exact\s*:?\s*(\d+)\s*[-–]\s*(\d+)$/i.exec(t);
  if (s) return { all: [{ market: 'score', h: +s[1], a: +s[2] }], full: true };
  const team = x => { const n = plainName(String(x).replace(/^(de la |de l[’']|de |des |du |d[’']|les |le |la )/i, '')); return n === plainName(m.home) ? 'home' : n === plainName(m.away) ? 'away' : ''; };
  const side = (k, o) => ({ market: '1x2', side: o ? (k === 'home' ? '1X' : 'X2') : k === 'home' ? '1' : '2' });
  const atom = x => {
    let r, k;
    if (/^match nul$/i.test(x)) return { all: [{ market: '1x2', side: 'X' }], full: true };
    if ((r = /^les deux [ée]quipes marquent(?:\s*:?\s*(oui|non))?$/i.exec(x))) return { all: [{ market: 'btts', side: /non/i.test(r[1] || '') ? 'no' : 'yes' }], full: true };
    if ((r = /^(plus|moins) de (\d+(?:[.,]\d+)?) (?:buts?|points?)(?: pour (.+))?$/i.exec(x)) && (!r[3] || team(r[3]))) return { all: [{ market: 'total', side: /plus/i.test(r[1]) ? 'over' : 'under', line: num(r[2]), scope: r[3] ? team(r[3]) : 'match' }], full: true };
    if ((r = /^(.+) ou (?:match )?nul$/i.exec(x)) && (k = team(r[1]))) return { all: [side(k, true)], full: true };
    if ((r = /^(?:victoire (.+)|(.+) gagne|(.+) vainqueur)$/i.exec(x)) && (k = team(r[1] || r[2] || r[3]))) return { all: [side(k)], full: true };
    if ((r = /^(.+?) (?:gagne|l[’']emporte) sans encaisser(?: de but)?$/i.exec(x)) && (k = team(r[1]))) return { all: [side(k), { market: 'btts', side: 'no' }], full: true };
    if ((r = /^(.+?) ne marque pas$/i.exec(x)) && (k = team(r[1]))) return { all: [{ market: 'total', side: 'under', line: .5, scope: k }], full: true };
    if ((r = /^(.+?)(?: marque| *:) *(plus|moins) de (\d+(?:[.,]\d+)?) (?:buts?|points?)$/i.exec(x)) && (k = team(r[1]))) return { all: [{ market: 'total', side: /plus/i.test(r[2]) ? 'over' : 'under', line: num(r[3]), scope: k }], full: true };
    if ((r = /^(.+?) marque(?: (?:au moins )?(?:un|1) but)?$/i.exec(x)) && (k = team(r[1]))) return { all: [goal(k)], full: true };
    // Une mi-temps ne dit pas le score final, mais gagner une mi-temps ou y marquer demande au moins un but.
    if (foot && (r = /^(.+?) marque dans (?:les deux|chaque) mi-temps$/i.exec(x)) && (k = team(r[1]))) return { all: [goal(k, 1.5)], full: false };
    if (foot && (r = /^(.+?) (?:gagne|remporte|marque)(?: plus de 0[.,]5 but)?(?: en| dans| à)? ?(?:la |l[’'])?(?:premi[èe]re|deuxi[èe]me|seconde|1re|1ère|2e|2nde)[ -]mi-temps$/i.exec(x)) && (k = team(r[1]))) return { all: [goal(k)], full: false };
    return null;
  };
  const parts = t.split(/\s+(?:et|\+)\s+/i).map(atom);
  if (parts.length > 1 && parts.some(x => !x)) return null; // un combiné à moitié compris ne prouve rien
  return parts[0] ? { all: parts.flatMap(x => x.all), full: !strict && parts.every(x => x.full) } : null;
}
const MASKS = new Map();
function mask(p, m) {
  const key = [m.sport, p.market, p.side, p.line, p.scope, p.team, p.stat, p.market === 'other' ? [p.label, m.home, m.away] : ''].join('|');
  if (MASKS.has(key)) return MASKS.get(key);
  const r = reads(p, m), hit = r && GRID[m.sport === 'basket' ? 'basket' : 'foot'].map(([h, a]) => r.all.every(q => passes(q, h, a)));
  const v = hit && hit.includes(true) ? { hit, full: r.full } : null;
  if (MASKS.size > 4000) MASKS.clear();
  MASKS.set(key, v); return v;
}
const inside = (x, y) => x.hit.every((v, i) => !v || y.hit[i]), apartOf = (x, y) => !x.hit.some((v, i) => v && y.hit[i]);
function backs(p, b, m) {
  if (b.market === 'player') return p.market === 'player' && groupKey(p) === groupKey(b) && p.side === b.side && (p.side === 'yes' || p.line === null || b.line === null ? p.line === b.line : p.side === 'over' ? p.line >= b.line : p.line <= b.line);
  const x = mask(p, m), y = mask(b, m);
  if (x && y && y.full) return inside(x, y);
  return p.market === 'other' && b.market === 'other' && groupKey(p) === groupKey(b);
}
function opposes(p, b, m) {
  if (p.market === 'player' && b.market === 'player') return groupKey(p) === groupKey(b) && p.side !== b.side;
  const x = mask(p, m), y = mask(b, m);
  if (x && y && apartOf(x, y)) return true;
  // Paris qui pourraient passer ensemble de justesse, mais qui racontent l'inverse : « 1 ou nul » contre « nul ou 2 »,
  // « plus de 2,5 » contre « moins de 3,5 ».
  if (p.market === '1x2' && b.market === '1x2') return [p.side, b.side].sort().join() === '1X,X2';
  return p.market === 'total' && b.market === 'total' && p.scope === b.scope && p.side !== b.side
    && Math.abs(p.line - b.line) <= (m.sport === 'basket' ? 5 : 1);
}
// La sorte de pari, pour varier le classement.
const kind = p => (['1x2', 'handicap'].includes(p.market) ? 'win' : p.market === 'total' && p.scope !== 'match' ? 'team' : ['total', 'btts'].includes(p.market) ? 'goals' : p.market);
const T = (side, line, scope = 'match') => ({ market: 'total', side, line, scope });
// Les lignes courantes, proposées même si personne ne les écrit, dès que trois sites les impliquent.
const USUAL = [T('over', 1.5), T('over', 2.5), T('under', 2.5), T('under', 3.5), { market: 'btts', side: 'yes' }, { market: 'btts', side: 'no' }, T('over', 1.5, 'home'), T('over', 1.5, 'away')];
const family = p => (p.market === '1x2' ? 'win:' + (p.side === '12' ? '12' : p.side.replace(/(?<=.)X|X(?=.)/, '')) : groupKey(p) + ':' + p.side);
function weigh(m) {
  const own = m.picks || [], said = [...own, ...stances(m).filter(p => !own.includes(p))], all = [...new Set(own.map(p => p.site))], seen = new Map();
  const bare = { scope: 'match', line: null, player: '', stat: '', team: '', label: '' };
  // Un handicap « −6,5 » annonce aussi une victoire : elle devient un pari à part entière.
  const tried = [...said, ...said.filter(p => p.market === 'handicap' && outcomes(p).length === 1).map(p => ({ market: '1x2', side: outcomes(p) })), ...(m.sport === 'basket' ? [] : USUAL.map(p => ({ ...p, usual: true })))];
  for (const p of tried) {
    const pick = { ...bare, market: p.market, side: p.side, line: p.line ?? null, scope: p.scope || 'match', player: p.player || '', stat: p.stat || '', team: p.team || '', label: p.label || '' };
    const label = pickLabel(pick, m); if (seen.has(label)) continue;
    const sites = all.filter(s => own.some(q => q.site === s && backs(q, pick, m)));
    const against = all.filter(s => !sites.includes(s) && own.some(q => q.site === s && opposes(q, pick, m)));
    if (!sites.length || (p.usual && sites.length < 3)) continue;
    const odds = Math.max(0, ...own.filter(q => q.odds && pickLabel(q, m) === label).map(q => q.odds)) || null;
    seen.set(label, { pick, label, sites, against, odds, of: all.length, stars: Math.min(5, sites.length), kind: kind(pick) });
  }
  return [...seen.values()];
}
function bets(m) {
  const fam = new Map();
  for (const b of weigh(m)) if (b.sites.length > b.against.length) { const k = family(b.pick); (fam.get(k) || fam.set(k, []).get(k)).push(b); }
  const g = synthesis(m), main = g.main ? pickLabel(g.main.pick, m) : '';
  const one = l => {
    l.sort((a, b) => b.sites.length - a.sites.length || a.against.length - b.against.length || backs(b.pick, a.pick, m) - backs(a.pick, b.pick, m));
    // Comme pour le prono général : au moins trois victoires franches ne s'effacent pas devant un « ou nul ».
    const firm = l.find(x => x.pick.market === '1x2' && x.pick.side.length === 1 && x.sites.length >= 3 && x.sites.length * 2 > l[0].sites.length);
    return firm || l[0];
  };
  // « Porto marque » n'ajoute rien à « Victoire Porto » quand ce sont les mêmes sites : on garde le plus précis.
  const echo = (b, l) => ['goals', 'team'].includes(b.kind) && l.some(a => a !== b && a.kind !== 'other' && a.sites.join() === b.sites.join() && a.against.length <= b.against.length && backs(a.pick, b.pick, m) && !backs(b.pick, a.pick, m));
  return [...fam.values()].map(one).filter((b, _, l) => !echo(b, l)).sort((a, b) => betOrder(a, b) || (b.label === main) - (a.label === main));
}
// Le pari exactement inverse, quand il existe.
function reverse(p, m) {
  const flip = { over: 'under', under: 'over', yes: 'no', no: 'yes', home: 'away', away: 'home' }[p.side];
  if (p.market === '1x2') return { ...p, side: m.sport === 'basket' ? { 1: '2', 2: '1' }[p.side] : { 1: 'X2', X: '12', 2: '1X', '1X': '2', X2: '1', 12: 'X' }[p.side] };
  if (p.market === 'total' || p.market === 'btts') return { ...p, side: flip };
  return p.market === 'handicap' && p.line ? { ...p, side: flip, line: -p.line } : null;
}
// Les questions sur lesquelles les sites s'opposent : une par sorte de pari, la plus disputée, avec ce que dit l'autre camp.
function clashes(m) {
  const best = new Map(), list = weigh(m);
  for (const b of list) {
    if (!b.against.length || !['win', 'goals', 'team', 'player'].includes(b.kind)) continue;
    const no = (m.picks || []).filter(q => b.against.includes(q.site) && opposes(q, b.pick, m)), tally = new Map();
    for (const q of no) { const t = pickLabel(q, m); tally.set(t, (tally.get(t) || 0) + 1); }
    const inv = reverse(b.pick, m), all = inv && b.against.every(n => m.picks.some(q => q.site === n && backs(q, inv, m)));
    // Sinon, un pari que tout l'autre camp soutient, le plus précis possible.
    const shared = list.filter(x => x.kind !== 'other' && b.against.every(n => x.sites.includes(n)) && opposes(x.pick, b.pick, m)).sort((x, y) => x.sites.length - y.sites.length)[0];
    const said = [...tally].sort((x, y) => y[1] - x[1])[0][0];
    const c = { ...b, other: all ? pickLabel(inv, m) : shared ? shared.label : said, rival: all ? inv : shared ? shared.pick : no.find(q => pickLabel(q, m) === said) }, old = best.get(b.kind);
    const tight = x => Math.min(x.sites.length, x.against.length);
    if (!old || tight(c) > tight(old) || (tight(c) === tight(old) && c.sites.length > old.sites.length)) best.set(b.kind, c);
  }
  return [...best.values()].sort((a, b) => b.against.length - a.against.length || b.sites.length - a.sites.length);
}
/* ---------- de quoi dessiner ---------- */
// Ce qu'il faut pour que le pari passe, en clair : « plus de 1,5 buts », c'est à partir de 2 buts.
function need(p, m) {
  const u = unit(m), l = p.line, whole = l !== null && l % 1 === 0, some = n => `${n} ${n > 1 ? u : u.slice(0, -1)}`;
  if (l !== null && l % .5) return ''; // lignes en ,25 et ,75 : gain partagé, une phrase courte serait fausse
  const back = n => (whole ? `, remboursé à ${n}` : '');
  if (p.market === 'total') {
    const who = p.scope === 'home' ? m.home : p.scope === 'away' ? m.away : '', n = p.side === 'over' ? Math.floor(l) + 1 : Math.ceil(l) - 1;
    if (n < 0) return '';
    if (p.side === 'under' && !n) return (who ? `Gagné si ${who} ne marque pas` : 'Gagné si personne ne marque') + back(l);
    return (p.side === 'over' ? `Gagné à partir de ${some(n)}` : `Gagné jusqu’à ${some(n)}`) + (who ? ` de ${who}` : '') + back(l);
  }
  if (p.market === 'handicap') {
    if (!l) return 'Gagné en cas de victoire, remboursé en cas de nul';
    if (l < 0) return `Gagné avec ${some(Math.floor(-l) + 1)} d’avance ou plus` + back(-l);
    const n = Math.ceil(l) - 1;
    return (n ? `Gagné même en perdant de ${some(n)}` : m.sport === 'basket' ? 'Gagné en cas de victoire' : 'Gagné en cas de victoire ou de nul') + back(l);
  }
  if (p.market === 'player' && l !== null && p.side !== 'yes') return (p.side === 'over' ? `Gagné à partir de ${Math.floor(l) + 1}` : `Gagné jusqu’à ${Math.ceil(l) - 1}`) + back(l);
  return '';
}
// Foot : pour chaque score, combien de sites ont des avis qui le laissent possible. Sans avis lisible, un site ne compte pas.
function scoreMap(m, size = 5) {
  const by = [...new Set((m.picks || []).map(p => p.site))].map(s => m.picks.filter(p => p.site === s).map(p => mask(p, m)).filter(Boolean)).filter(l => l.length);
  const cells = GRID.foot.map(([h, a], i) => ({ h, a, n: by.filter(l => l.every(x => x.hit[i])).length })).filter(c => c.h < size && c.a < size);
  return { of: by.length, cells, best: Math.max(0, ...cells.map(c => c.n)) };
}
// Basket : combien de sites laissent possible chaque tranche d'écart. Un écart négatif, c'est l'extérieur devant.
const GAPS = [[16, 40], [11, 15], [6, 10], [1, 5], [-5, -1], [-10, -6], [-15, -11], [-40, -16]];
function gapMap(m) {
  const by = [...new Set((m.picks || []).map(p => p.site))].map(s => m.picks.filter(p => p.site === s).flatMap(p => (reads(p, m) || { all: [] }).all).filter(q => ['1x2', 'handicap'].includes(q.market))).filter(l => l.length);
  const bars = GAPS.map(([lo, hi]) => ({ lo, hi, n: by.filter(l => { for (let d = lo; d <= hi; d++) if (l.every(q => passes(q, 100 + d, 100))) return true; return false; }).length }));
  return { of: by.length, bars, best: Math.max(0, ...bars.map(b => b.n)) };
}
// À accord égal, on alterne les sortes de paris pour ne pas aligner que des résultats. rows : [{ m, b }], déjà triées.
function vary(rows) {
  const out = [], left = [...rows];
  while (left.length) {
    const n = left[0].b.sites.length, last = out.length ? out[out.length - 1].b.kind : '';
    const i = left.findIndex(r => r.b.sites.length === n && r.b.kind !== last);
    out.push(...left.splice(Math.max(0, i), 1));
  }
  return out;
}

/* ---------- paris osés ----------
   Un joueur ou une cote plus haute, toujours avec un fait et sa source. Ce ne sont pas des avis partagés : aucune étoile. */
const BOLD_ODDS = 1.9;
function cleanBold(x, i) {
  const p = cleanPick({ ...x, site: x && x.site || 'Presse', url: '' }), url = safeUrl(x && x.url), why = str(x && x.why, 260);
  if (!p || !url || !why || !['player', 'other'].includes(p.market) || (p.odds && p.odds < BOLD_ODDS)) return null;
  return { ...p, id: str(x.id, 40) || 'b' + i, url, why, site: str(x.site, 40) || new URL(url).hostname.replace(/^www\./, '') };
}
function webBold(list, date) {
  return (Array.isArray(list) ? list : []).slice(0, 4).filter(x => { const d = urlDay(x && x.url) || str(x && x.pageDate, 10); return isDate(date) && isDate(d) && dayGap(d, date) <= 1; }).map(cleanBold).filter(Boolean);
}
function daring(m) {
  const own = (m.picks || []).filter(p => p.why && (p.market === 'player' ? !p.odds || p.odds >= 1.85 : p.market === 'other' && p.odds >= 2));
  const who = p => (p.player || p.label).toLowerCase(), seen = new Set();
  const rank = p => (p.market === 'player' ? 0 : 4) + (p.why ? 0 : 2) + (p.odds ? 0 : 1) + (p.odds > 6 ? 3 : 0);
  return [...own, ...(m.bold || [])].sort((a, b) => rank(a) - rank(b)).filter(p => !seen.has(who(p)) && seen.add(who(p))).slice(0, 2).map(p => ({ ...p, title: pickLabel(p, m) }));
}
const betOrder = (a, b) => b.sites.length - a.sites.length || a.against.length - b.against.length || a.of - b.of;

/* ---------- intérêt d'un match ----------
   Le nombre de sites d'accord sur un même pari passe avant tout. À égalité : ceux qui vont dans le même sens,
   puis le moins d'avis contraires ou muets, et seulement ensuite l'affiche (compétition, grands clubs). */
const CUPS = [
  [/champions|ligue des champions|\bc1\b/i, 22], [/coupe du monde|world cup|\beuro\b|ligue des nations|nations league/i, 20],
  [/national league|regional|\bu ?\d\d\b|amical/i, 0], [/ligue 2/i, 10], [/ligue 1(?! *tunis)/i, 20], [/\bnba\b/i, 18],
  [/europa|conf[ée]rence|conference/i, 14], [/euroligue|euroleague/i, 14], [/betclic|pro ?a\b/i, 12],
  [/liga portugal|primeira|eredivisie|jupiler|s[üu]per lig/i, 8], [/premier league|la ?liga|\bliga\b|serie a|bundesliga/i, 17],
];
const STARS = /\b(psg|paris sg|paris saint-germain|marseille|om|lyon|monaco|lille|real madrid|barcelone|barcelona|atl[ée]tico|bayern|dortmund|liverpool|arsenal|chelsea|manchester \w+|tottenham|juventus|inter|milan|naples|napoli|porto|benfica|france|lakers|warriors|celtics|knicks|spurs|thunder|nuggets|bucks|76ers|mavericks|timberwolves)\b/i;
function interest(m) {
  const g = synthesis(m), cup = (CUPS.find(([re]) => re.test(m.comp || '')) || [0, 5])[1];
  let n = cup + 8 * Math.min(6, g.all.length) + 4 * [m.home, m.away].filter(t => STARS.test(t)).length;
  if (g.kind === 'common') n += 1000 * g.main.exact.length + 100 * g.main.near.length - 80 * g.main.against.length
    - 40 * (g.all.length - g.main.sites.length - g.main.against.length); // à accords égaux, l'unanimité d'abord
  if (g.kind === 'common' && g.second && g.second.sites.length > 1) n += 6;
  if (g.kind === 'none') n -= 6;
  return n;
}

// Corrige un prono à partir du score. null : à juger à la main.
function grade(p, score) {
  const h = num(score && score.h), a = num(score && score.a);
  if (h === null || a === null) return null;
  const cmp = x => (Math.abs(x) === 0.25 ? null : x > 0 ? 'win' : x < 0 ? 'loss' : 'push');
  switch (p.market) {
    case '1x2': return p.side.includes(h > a ? '1' : h < a ? '2' : 'X') ? 'win' : 'loss';
    case 'btts': return (h > 0 && a > 0) === (p.side === 'yes') ? 'win' : 'loss';
    case 'total': {
      const t = p.scope === 'home' ? h : p.scope === 'away' ? a : h + a;
      return cmp(p.side === 'over' ? t - p.line : p.line - t);
    }
    case 'handicap': return cmp((p.side === 'home' ? h - a : a - h) + p.line);
    default: return null;
  }
}

/* ---------- pourquoi ce pari ----------
   Les arguments les plus concrets des sites qui le soutiennent, puis ce qui peut le faire rater. */
const COUNTS = 'deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt';
const FIGURE = new RegExp(`\\d+(?:[,.-]\\d+)*(?:\\s?%|(?:ers?|res?|es?)(?![\\p{L}]))?|(?<![\\p{L}])(?!(?<=des )deux)(?:${COUNTS})(?![\\p{L}])`, 'giu');
const ABSENT = /absent|absence|priv[ée]e?s? d|forfait|bless|incertain|suspendu|manque à|d[ée]plore|back-to-back|deuxi[èe]me soir|deux soirs/i;
// Un argument chiffré ou un vrai fait vaut mieux que « le site conseille cette victoire ».
function weight(t) {
  if (!t) return -9;
  const hollow = /\b(conseille|pronostic|mod[èe]le|loto foot|le site|projection|jug[ée]s|cote|valeur|devrai\w*|attendue?|prolongation comprise)\b/i.test(t);
  return Math.min(4, 2 * (t.match(FIGURE) || []).length) + (ABSENT.test(t) ? 2 : 0) + (/domicile|ext[ée]rieur|s[ée]rie|dernier|derni[èe]re|invaincu|encaiss|victoires?|d[ée]faites?|fatigu|repos/i.test(t) ? 1 : 0) - (hollow ? 4 : 0);
}
const words = t => new Set((t.toLowerCase().match(/[\p{L}\d]{4,}/gu) || []));
function alike(a, b) { const x = words(a), y = words(b), n = [...x].filter(w => y.has(w)).length; return n / Math.max(1, Math.min(x.size, y.size)) >= .6; }
const fresh = l => l.filter((x, i) => !l.slice(0, i).some(y => alike(x.text, y.text)));
// De quel côté penche un avis : une équipe, ou plus et moins de points.
function leaning(p, m) {
  if (p.market === '1x2') return { 1: 'home', '1X': 'home', 2: 'away', X2: 'away' }[p.side] || '';
  if (p.market === 'handicap') return p.side;
  return p.market === 'total' && p.scope === 'match' ? p.side : '';
}
function reasons(m, b) {
  const said = (m.picks || []).filter(p => p.why).map(p => ({ p, site: p.site, text: p.why, n: weight(p.why) })), rank = l => l.sort((x, y) => y.n - x.n);
  const once = new Set(), pro = fresh(rank(said.filter(x => b.sites.includes(x.site) && backs(x.p, b.pick, m) && x.n > 0))).filter(x => !once.has(x.site) && once.add(x.site)).slice(0, 3);
  const way = leaning(b.pick, m), flip = { home: 'away', away: 'home', over: 'under', under: 'over' }[way];
  const con = flip ? rank(said.filter(x => leaning(x.p, m) === flip && x.n > -2)).slice(0, 1) : [];
  const out = fresh((m.facts || []).filter(f => ABSENT.test(f.text))).slice(0, 2);
  return { pro, con, out };
}

/* ---------- résultats, jour par jour ----------
   La nuit appartient à la soirée d'avant : un match NBA de 3 h compte avec les matchs de la veille au soir. */
function evening(date, time) {
  if (!time || +time.slice(0, 2) >= 6) return date;
  return new Date(Date.UTC(...ymd(date)) - 864e5).toISOString().slice(0, 10);
}
// 0 : la journée en cours, 1 : la veille. Négatif : à venir.
const ago = (m, now) => (isDate(m.date) ? Math.round((Date.UTC(...ymd(now)) - Date.UTC(...ymd(evening(m.date, m.time)))) / 864e5) : 99);
// Les paris qui étaient au classement : au moins deux sites d'accord, aucun contre, trois par match au plus.
const ranked = m => bets(m).filter(b => !b.against.length && b.stars > 1).slice(0, 3);
// Les journées qui ont un résultat, la plus récente d'abord, sur une semaine.
function recap(matches, now, span = 7) {
  const days = new Map();
  for (const m of matches) {
    const d = ago(m, now); if (!m.score || d < 0 || d >= span) continue;
    for (const b of ranked(m)) {
      const hand = (m.picks || []).find(p => p.man && p.res && pickLabel(p, m) === b.label), res = hand ? hand.res : grade(b.pick, m.score);
      const day = days.get(d) || days.set(d, { d, rows: [], blind: 0 }).get(d);
      if (res) day.rows.push({ m, b, res }); else day.blind++; // un pari combiné ne se juge pas avec le seul score final
    }
  }
  const at = r => r.m.date + (r.m.time || '');
  return [...days.values()].filter(x => x.rows.length).sort((a, b) => a.d - b.d).map(x => {
    const win = x.rows.filter(r => r.res === 'win').length;
    return { ...x, win, n: win + x.rows.filter(r => r.res === 'loss').length, rows: x.rows.sort((p, q) => betOrder(p.b, q.b) || at(q).localeCompare(at(p))) };
  });
}

const MIN_SITES = 3;
function stats(matches, sport) {
  const bySite = new Map();
  const both = { win: 0, loss: 0 }, general = { win: 0, loss: 0 };
  // Réussite des paris du classement selon leur nombre d'étoiles (rang 0 : une étoile).
  const byStars = [1, 2, 3, 4, 5].map(stars => ({ stars, win: 0, loss: 0, priced: 0, need: 0 }));
  for (const m of matches) {
    if (sport !== 'tous' && m.sport !== sport) continue;
    // Avec un ou deux avis, un pari ne peut pas dépasser deux étoiles : ces matchs fausseraient la comparaison.
    const ranked = m.score && new Set((m.picks || []).map(p => p.site)).size >= MIN_SITES ? bets(m).filter(b => !b.against.length) : [], g = ranked[0];
    for (const b of ranked) {
      const r = grade(b.pick, m.score), s = byStars[b.stars - 1];
      if (r !== 'win' && r !== 'loss') continue;
      s[r]++; if (b.odds) { s.priced++; s.need += 1 / b.odds; }
    }
    if (g && g.sites.length > 1) { const r = grade(g.pick, m.score); if (r === 'win' || r === 'loss') general[r]++; }
    const same = new Map();
    for (const p of m.picks || []) {
      if (!bySite.has(p.site)) bySite.set(p.site, { site: p.site, win: 0, loss: 0, push: 0, wait: 0, need: 0, priced: 0, gain: 0, markets: {} });
      const s = bySite.get(p.site);
      if (!p.res) { s.wait++; continue; }
      s[p.res]++;
      if (p.odds) {
        s.gain += p.res === 'win' ? p.odds - 1 : p.res === 'loss' ? -1 : 0;
        if (p.res !== 'push') { s.priced++; s.need += 1 / p.odds; }
      }
      if (p.res !== 'push') {
        const k = s.markets[p.market] ||= { win: 0, n: 0 };
        k.n++; if (p.res === 'win') k.win++;
        const id = pickLabel(p, m).toLowerCase();
        if (!same.has(id)) same.set(id, { sites: new Set(), res: p.res });
        same.get(id).sites.add(p.site);
      }
    }
    for (const x of same.values()) if (x.sites.size > 1) both[x.res]++;
  }
  const rows = [...bySite.values()].map(s => ({
    ...s, n: s.win + s.loss,
    rate: s.win + s.loss ? s.win / (s.win + s.loss) : null,
    need: s.priced ? s.need / s.priced : null,
  }));
  rows.sort((a, b) => (b.rate ?? -1) - (a.rate ?? -1) || b.n - a.n);
  const steps = byStars.map(s => ({ ...s, n: s.win + s.loss, rate: s.win + s.loss ? s.win / (s.win + s.loss) : null, need: s.priced ? s.need / s.priced : null }));
  return { rows, both, general, steps };
}

// La date écrite dans l'adresse d'une page (28-12-2026, ou 12-28-2026 à l'américaine), sinon vide.
function urlDay(url) {
  const x = /[-/](\d{2})-(\d{2})-(20\d{2})(?=[-/.?]|$)/.exec(url || '');
  if (!x) return '';
  const [d, m] = +x[2] > 12 ? [x[2], x[1]] : [x[1], x[2]];
  return +m >= 1 && +m <= 12 && +d >= 1 && +d <= 31 ? `${x[3]}-${m}-${d}` : '';
}
// Garde-fou de la recherche web : la page doit venir d'un des sites suivis et parler du bon jour.
// Un jour d'écart est toléré, car un match NBA du 25 au soir se joue le 26 en France.
function webPicks(list, date) {
  const kept = []; let dropped = 0;
  for (const raw of Array.isArray(list) ? list : []) {
    const site = hostSite(raw && raw.url);
    const day = urlDay(raw && raw.url) || str(raw && raw.pageDate, 10);
    const p = site && isDate(date) && isDate(day) && dayGap(day, date) <= 1 ? cleanPick({ ...raw, site: site.name }) : null;
    if (p) kept.push(p); else dropped++;
  }
  return { kept, dropped };
}

// Ajoute sans doublon : même site, même pari.
function mergePicks(m, add, newId) {
  const picks = [...(m.picks || [])]; let n = 0;
  for (const p of add) {
    const same = picks.find(q => q.site === p.site && pickLabel(q, m).toLowerCase() === pickLabel(p, m).toLowerCase());
    if (same) { same.odds ??= p.odds; same.why ||= p.why; same.url ||= p.url; continue; }
    picks.push({ ...p, id: newId() }); n++;
  }
  return { picks, n };
}

// Remet d'aplomb un match lu dans la base, quel que soit ce qui l'a écrit. null : inutilisable.
function safeUrl(u) { try { return new URL(u).protocol === 'https:' ? String(u) : ''; } catch { return ''; } }
function cleanMatch(x, id) {
  const home = str(x && x.home, 40), away = str(x && x.away, 40);
  if (!home || !away) return null;
  const h = num(x.score && x.score.h), a = num(x.score && x.score.a);
  const list = v => (Array.isArray(v) ? v : []);
  return {
    ...x, id, home, away, sport: x.sport === 'basket' ? 'basket' : 'foot', comp: str(x.comp, 60),
    date: isDate(x.date) ? x.date : '', time: isTime(x.time) ? x.time : '',
    score: h !== null && a !== null ? { h, a, url: safeUrl(x.score.url) } : null,
    picks: list(x.picks).map((p, i) => {
      const c = cleanPick(p);
      if (c && c.market === 'other' && p.market !== 'other' && !p.man) c.res = null; // reclassé : l'ancienne correction ne vaut rien
      return c && { ...c, id: str(p.id, 40) || 'p' + i, man: !!p.man, mine: odds(p.mine) };
    }).filter(Boolean),
    bold: list(x.bold).map(cleanBold).filter(Boolean).slice(0, 4),
    facts: list(x.facts).map(f => ({ text: str(f && f.text, 240), url: safeUrl(f && f.url) })).filter(f => f.text),
  };
}

if (typeof module !== 'undefined') module.exports = { reasons, weight, FIGURE, evening, ago, ranked, recap, need, scoreMap, gapMap, SITES, sitesFor, urlDay, interest, hidden, reads, bets, weigh, clashes, vary, daring, webBold, kind, betOrder, implies, synthesis, cleanMatch, cleanPick, pickLabel, groups, verdict, grade, stats, webPicks, mergePicks, siteName, hostSite, odds, num };
