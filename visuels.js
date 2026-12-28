/* Dessins d'Unanime : maillots, ballons et petits schémas qui montrent ce que dit un pari.
   Tout est en SVG ou en blocs HTML, dans la couleur du texte autour (currentColor) ; --hole est la couleur du fond. */
const SHIRT = { foot: 'M35 9C41 18 59 18 65 9L80 15L98 40L82 52L77 46V93H23V46L18 52L2 40L20 15Z', basket: 'M24 6H36C36 27 64 27 64 6H76C76 24 80 35 88 40V94H12V40C20 35 24 24 24 6Z' };
const turn = f => [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a} 24 24)">${f}</g>`).join('');
const PICTOS = {
  foot: `<circle cx="24" cy="24" r="22"/><g fill="var(--hole)" stroke="var(--hole)" stroke-width="1.8"><path stroke-linejoin="round" d="M24 16.8L30.8 21.8L28.2 29.8H19.8L17.2 21.8Z"/>${turn('<path fill="none" d="M24 17V9.5"/><path stroke="none" d="M18.6 5.6L24 9.8L29.4 5.6A19.4 19.4 0 0 0 18.6 5.6Z"/><path fill="none" d="M29.4 5.6L34.6 9.6M18.6 5.6L13.4 9.6"/>')}</g>`,
  basket: '<circle cx="24" cy="24" r="22"/><path fill="none" stroke="var(--hole)" stroke-width="2.6" d="M24 2V46M2 24H46M8.4 8.6C18 17 18 31 8.4 39.4M39.6 8.6C30 17 30 31 39.6 39.4"/>',
  passe: '<path d="M5 9L19 7C21 16 27 20 35 22C42 24 45 28 45 34H5Z"/><path d="M8 36h6v6H8zM20 36h6v6h-6zM35 36h6v6h-6z"/><path fill="none" stroke="var(--hole)" stroke-width="2.4" d="M19 17l6-4M23 21l6-4M28 24l5-4"/>',
  chrono: '<path d="M19 2h10v5H19z"/><circle cx="24" cy="27" r="17" fill="none" stroke="currentColor" stroke-width="4"/><path d="M24 27V15a12 12 0 0 1 0 24z"/>',
  coupe: '<path d="M13 5h22v13a11 11 0 0 1-22 0z"/><path fill="none" stroke="currentColor" stroke-width="4" d="M13 9H5c0 8 3 12 9 13M35 9h8c0 8-3 12-9 13"/><path d="M21 28h6v8h7v7H14v-7h7z"/>',
  ecart: '<path d="M2 24L14 12V20H34V12L46 24L34 36V28H14V36Z"/>',
  contre: '<path d="M2 15H26V6L42 20H2ZM46 33H22V42L6 28H46Z"/>',
  deux: '<circle cx="13" cy="24" r="11"/><circle cx="36" cy="24" r="9" fill="none" stroke="currentColor" stroke-width="4"/>',
  maillot: `<path transform="scale(.48)" d="${SHIRT.foot}"/>`,
  ticket: '<path d="M3 11H45V19A5 5 0 0 0 45 29V37H3V29A5 5 0 0 0 3 19Z"/><path stroke="var(--hole)" stroke-width="3" stroke-dasharray="4 3" d="M31 12V37"/>',
  flamme: '<path d="M26 2C27 12 39 16 39 30A15 15 0 0 1 9 30C9 23 13 19 15 14C17 17 19 19 21 20C24 14 24 8 26 2Z"/><path fill="var(--hole)" d="M24 44A7 7 0 0 1 17 37C17 32 22 31 24 25C27 30 31 32 31 37A7 7 0 0 1 24 44Z"/>',
  absent: '<path d="M17 4h14v13h13v14H31v13H17V31H4V17h13z"/>',
  forme: '<path d="M4 30h10v14H4zM19 19h10v25H19zM34 6h10v38H34z"/>',
  cote: '<circle cx="24" cy="24" r="22"/><path fill="none" stroke="var(--hole)" stroke-width="4" d="M32 15a11 11 0 1 0 0 18M10 21h15M10 27h15"/>',
  info: '<circle cx="24" cy="24" r="22"/><path stroke="var(--hole)" stroke-width="6" d="M24 21V36M24 11V17"/>',
  scores: '<path d="M3 3h12v12H3zM18 3h12v12H18zM33 3h12v12H33zM3 18h12v12H3zM33 18h12v12H33zM18 33h12v12H18zM33 33h12v12H33z" opacity=".45"/><path d="M18 18h12v12H18zM3 33h12v12H3z"/>',
};
// Posé une seule fois dans la page : les dessins s'y réfèrent ensuite.
const defs = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(SHIRT).map(([k, d]) => `<clipPath id="cut-${k}"><path d="${d}"/></clipPath>`).join('')}${Object.entries(PICTOS).map(([k, s]) => `<symbol id="i-${k}" viewBox="0 0 48 48">${s}</symbol>`).join('')}</defs></svg>`;
const icon = (k, c = '') => `<svg class="ico ${c}" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true"><use href="#i-${k}"/></svg>`;

// Le maillot d'une équipe, à ses couleurs et avec son motif, cerné comme une vignette à coller.
function shirt(m, i, badge = '') {
  const sport = m.sport === 'basket' ? 'basket' : 'foot', name = i ? m.away : m.home, k = kit(name, sport, !i), two = duo(m);
  let [a, b] = k.known ? [k.main, k.trim] : (i ? ['#3b3f46', '#ffffff'] : ['#ffffff', '#3b3f46']);
  // Deux maillots trop proches : l'extérieur joue avec ses couleurs inversées, comme en vrai.
  if (i && k.known) { const h = kit(m.home, sport, true); if (h.known && apart(h.main, a) < 95) [a, b] = [b, a]; }
  const x = (at, w) => `<path fill="${b}" d="M${at} 0h${w}v100h-${w}z"/>`, y = at => `<path fill="${b}" d="M0 ${at}h100v11H0z"/>`;
  const pat = { s: x(29, 9) + x(45.5, 9) + x(62, 9), h: y(26) + y(48) + y(70), v: x(50, 50), c: x(36, 28) }[k.pat] || '';
  const edge = sport === 'foot' ? `<path fill="none" stroke="${b}" stroke-width="7" d="M35 9C41 18 59 18 65 9M2 40L18 52M98 40L82 52"/>` : `<path fill="none" stroke="${b}" stroke-width="8" d="M36 6C36 27 64 27 64 6M24 6C24 24 20 35 12 40M76 6C76 24 80 35 88 40"/>`;
  const mark = badge ? `<circle cx="80" cy="76" r="27" fill="var(--hole)"/><svg x="58" y="54" width="44" height="44" viewBox="0 0 48 48" fill="currentColor"><use href="#i-${badge}"/></svg>` : '';
  return `<svg class="shirt" viewBox="-4 0 112 104" aria-hidden="true"><path d="${SHIRT[sport]}" fill="${a}" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/><g clip-path="url(#cut-${sport})"><path fill="${a}" d="M0 0h100v100H0z"/>${pat}${edge}<path fill="#000" opacity=".16" d="M66 0H100V100H58C70 70 70 40 66 0Z"/></g>${mark}</svg>`;
}
const both = m => `<span class="both">${shirt(m, 0)}${shirt(m, 1)}</span>`;

// Les paris sûrs contenus dans un avis : un combiné « nul ou mieux et moins de 3,5 buts » en montre deux.
function atoms(p, m) { if (p.market !== 'other') return [p]; const r = reads(p, m); return r && r.full ? r.all : []; }
const badgeOf = (p, m) => (m.sport === 'basket' ? 'basket' : /pass/i.test(p.stat || '') ? 'passe' : 'foot');
// L'image qui va avec un pari : qui est concerné.
function art(p, m) {
  if (!p) return both(m);
  const i = favours(p, m);
  if (p.market === 'player') return i === null ? icon(badgeOf(p, m), 'large') : shirt(m, i, badgeOf(p, m));
  const list = atoms(p, m), res = list.find(q => q.market === '1x2');
  if (list.some(q => q.market === 'score')) { const s = list.find(q => q.market === 'score'); return `<span class="tableau"><b>${s.h}</b><b>${s.a}</b></span>`; }
  if (p.market === 'btts') return '';
  if (res && favours(res, m) !== null) return shirt(m, favours(res, m)) + (res.side.length > 1 ? '<span class="nul">ou nul</span>' : '');
  if (/mi-temps|quart/i.test(p.label || '')) return i === null ? icon('chrono', 'large') : shirt(m, i, 'chrono');
  if (i !== null) return shirt(m, i);
  return p.market === 'other' && !list.length ? icon('ticket', 'large') : both(m);
}
// Une rangée de ballons, du match sans but au festival : pleins, le pari passe ; vides, il rate.
function balls(p, m) {
  const last = p.line > 4 ? Math.ceil(p.line) + 1 : 5;
  return `<span class="balls">${Array.from({ length: last + 1 }, (_, n) => { const on = p.side === 'over' ? n > p.line : n < p.line; return `<span class="${on ? 'on' : ''}">${on ? icon('foot') : '<i></i>'}<b>${n}${n === last ? '+' : ''}</b></span>`; }).join('')}</span>`;
}
// Une échelle coupée par la ligne du pari : la partie pleine est celle où il passe.
const scale = (cut, right, mark, ends = ['', '']) => `<span class="scale">${ends[0]}<span class="rail" style="--x:${cut.toFixed(1)}%"><i class="${right ? '' : 'on'}"></i><i class="${right ? 'on' : ''}"></i><b>${mark}</b></span>${ends[1]}</span>`;
function scheme(p, m) {
  if (!p) return '';
  if (p.market === 'btts') return `<span class="buteurs">${[0, 1].map(i => `<span>${shirt(m, i)}${p.side === 'yes' ? icon('foot') : i ? '<i></i>' : icon('foot')}</span>`).join(p.side === 'yes' ? '<b>+</b>' : '<b>ou</b>')}</span>`;
  const t = atoms(p, m).find(q => q.market === 'total' || q.market === 'handicap') || (p.market === 'player' && p.side !== 'yes' && p.line !== null ? p : null);
  if (!t || t.line === null) return '';
  if (t.market === 'total' && m.sport !== 'basket') return t.line > 6.5 ? '' : balls(t, m);
  if (t.market === 'handicap') {
    // L'équipe à domicile est à gauche : plus elle domine, plus on va vers la gauche.
    const home = t.side === 'home', max = Math.max(m.sport === 'basket' ? 20 : 4, Math.abs(t.line) * 1.7), at = home ? t.line : -t.line;
    return scale(50 + at / max * 50, !home, fr(Math.abs(t.line)), [shirt(m, 0), shirt(m, 1)]);
  }
  return scale(50, t.side === 'over', fr(t.line), ['<small>0</small>', '<small>+</small>']);
}
const needOf = (p, m) => { const t = p && (atoms(p, m).find(q => q.market === 'total' || q.market === 'handicap') || (p.market === 'player' ? p : null)); return t ? need(t, m) : ''; };
// Une cote dite en ballons : sur dix paris comme celui-ci, combien doivent passer pour ne pas perdre d'argent.
function tries(o) {
  const n = 10 / o;
  return `<span class="tries" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i style="--p:${Math.round(Math.max(0, Math.min(1, n - i)) * 100)}%"></i>`).join('')}</span>`;
}
// Une icône par question posée, pour les titres et les listes.
const iconOf = (p, m) => (p.market === '1x2' ? 'coupe' : p.market === 'total' ? (m.sport === 'basket' ? 'basket' : 'foot') : p.market === 'btts' ? 'deux' : p.market === 'handicap' ? 'ecart' : p.market === 'player' ? 'maillot' : /mi-temps|quart/i.test(p.label || '') ? 'chrono' : 'ticket');
const factIcon = t => (/confrontation|face[- ]à[- ]face|affront/i.test(t) ? 'contre' : /bless|absen[tc]|forfait|suspend|indisponible|incertain|priv[ée]e?s? d|expuls/i.test(t) || /\b[Ss]ans [A-Z]/.test(t) ? 'absent' : /\bcotes?\b|favori/i.test(t) ? 'cote' : /victoire|défaite|série|forme|invaincu|gagn|perdu|marqu|encaiss|moyenne|dernier|classement|\d+(?:e|er)\b/i.test(t) ? 'forme' : 'info');

// Tous les avis d'un match en une image. Foot : les scores ; basket : l'écart final.
// Un titre et son explication, rangée derrière un « ? ». Reste ouverte si la page se redessine.
function tip(title, text, k) {
  const was = typeof document !== 'undefined' && document.querySelector(`details[data-k="${k}"]`);
  return `<details class="tip" data-k="${k}"${was && was.open ? ' open' : ''}><summary>${title}<span class="q" aria-hidden="true">?</span><span class="vh">, explication</span></summary><p>${text}</p></details>`;
}
function heat(m) {
  const r = scoreMap(m); if (r.of < 2 || !r.best) return '';
  const top = r.cells.filter(c => c.n === r.best), say = `${r.best} site${r.best > 1 ? 's' : ''} sur ${r.of}`;
  const lvl = n => (n ? 1 + Math.round((n / r.best) * 4) : 0);
  const list = top.slice(0, 3).map(c => `${c.h}-${c.a}`);
  return `<section class="stack">${tip(`<h2>${icon('scores')}Les scores que les sites voient</h2>`, 'Plus une case est foncée, plus il y a de sites dont les avis collent à ce score.', 'scores')}
    <div class="heat" role="img" aria-label="${esc2(`Les scores qui collent au plus d’avis : ${list.join(', ')}, ${say}.`)}"><span class="hx">${shirt(m, 1)}${esc2(m.away)}</span><span class="hy">${shirt(m, 0)}</span><span class="cells">${r.cells.map(c => `<span class="l${lvl(c.n)}">${c.h}-${c.a}</span>`).join('')}</span></div>
    <p><b>${top.length > 3 ? `${top.length} scores` : list.join(', ')}</b> ${top.length > 1 ? 'collent' : 'colle'} aux avis de ${say}. Ce n’est pas une probabilité.</p></section>`;
}
function margins(m) {
  const r = gapMap(m); if (r.of < 2 || !r.best) return '';
  const two = duo(m), name = b => (Math.abs(b.lo) >= 16 || Math.abs(b.hi) >= 16 ? '16+' : `${Math.min(Math.abs(b.lo), Math.abs(b.hi))}-${Math.max(Math.abs(b.lo), Math.abs(b.hi))}`);
  return `<section class="stack">${tip(`<h2>${icon('ecart')}L’écart que les sites voient</h2>`, 'Plus une barre est haute, plus il y a de sites dont les avis collent à cet écart de points.', 'ecart')}
    <div class="gaps" role="img" aria-label="${esc2(r.bars.map(b => `${b.lo > 0 ? m.home : m.away} de ${name(b)} points : ${b.n} site${b.n > 1 ? 's' : ''}`).join('. '))}">${r.bars.map((b, i) => `<span><b>${b.n || ''}</b><i style="height:${b.n / r.best * 104 + 3}px;background:${two[i < 4 ? 0 : 1].c}"></i><small>${name(b)}</small></span>`).join('')}</div>
    <div class="ends"><span>${shirt(m, 0)}${esc2(m.home)} devant</span><span>${esc2(m.away)} devant${shirt(m, 1)}</span></div></section>`;
}
const esc2 = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
