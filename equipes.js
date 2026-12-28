// Couleurs des équipes : "maillot,couleur d'accompagnement[,motif]".
// Motifs : s rayures, h cerceaux, c bande centrale, d écharpe, v moitié-moitié. Une équipe inconnue reçoit un maillot neutre.
const KIT = {
basket: {
'hawks|atlanta':'#c8102e,#fdb927','celtics|boston':'#007a33,#ffffff','nets|brooklyn':'#141414,#ffffff','hornets|charlotte':'#00788c,#ffffff','bulls|chicago':'#ce1141,#141414',
'cavaliers|cavs|cleveland':'#6f263d,#ffb81c','mavericks|mavs|dallas':'#0053bc,#bbc4ca','nuggets|denver':'#0e2240,#fec524','pistons|detroit':'#1d42ba,#ee3245','warriors|golden state':'#1d428a,#ffc72c',
'rockets|houston':'#ce1141,#d9dde0','pacers|indiana':'#002d62,#fdbb30','clippers':'#c8102e,#1d428a','lakers':'#552583,#fdb927','grizzlies|memphis':'#12173f,#7d9bc7',
'heat|miami':'#98002e,#f9a01b','bucks|milwaukee':'#00471b,#eee1c6','timberwolves|wolves|minnesota':'#0c2340,#78be20','pelicans|new orleans':'#0c2340,#c9a86a','knicks|new york':'#006bb6,#f58426',
'thunder|oklahoma city|oklahoma':'#007ac1,#ef6024','magic|orlando':'#0077c0,#c4ced4','76ers|sixers|philadelphia|philadelphie':'#006bb6,#ed174c','suns|phoenix':'#3b2272,#e56020','trail blazers|blazers|portland':'#141414,#e03a3e,d',
'kings|sacramento':'#5a2d81,#b9c0c6','spurs|san antonio':'#141414,#c4ced4','raptors|toronto':'#ce1141,#141414','jazz|utah':'#3e2680,#f9a01b','wizards|washington':'#002b5c,#e31837,h',
'monaco':'#d5122b,#ffffff','asvel|villeurbanne|lyon villeurbanne':'#1b1b1b,#ffffff','paris basketball|paris basket|paris':'#14213d,#e8b7a0','olympiakos|olympiacos':'#d5122b,#ffffff,s','panathinaikos':'#00704a,#ffffff',
'fenerbahce':'#12284c,#ffe000,s','anadolu efes|efes':'#0b3b8c,#ffffff','olimpia milan|milan|milano':'#d5122b,#ffffff','virtus bologne|bologne|bologna':'#141414,#ffffff','zalgiris|kaunas':'#00694b,#ffffff',
'partizan':'#141414,#ffffff,s','etoile rouge|crvena zvezda':'#d5122b,#ffffff,s','maccabi tel aviv|maccabi':'#ffd200,#0b3b8c','hapoel tel aviv':'#d5122b,#ffffff','valence|valencia':'#f26a1b,#141414','baskonia':'#0b2f6b,#d5122b','dubai':'#1f2a44,#c9a86a',
'strasbourg|sig':'#d5122b,#ffffff','bourg|jl bourg|bourg en bresse':'#d5122b,#141414','cholet':'#d5122b,#ffffff','limoges':'#006b3f,#ffd200','le mans':'#d9531e,#141414','nanterre':'#00864b,#ffffff','dijon':'#d5122b,#ffffff','nancy':'#d5122b,#ffffff','boulazac':'#d5122b,#141414','chalon':'#d5122b,#ffffff','gravelines':'#0b3b8c,#f58426','le portel':'#00864b,#141414'},
foot: {
'psg|paris sg|paris saint germain':'#0b1f4b,#da291c,c','paris fc':'#0f2050,#7fc4ee','marseille|om|olympique de marseille':'#ffffff,#2faee0','lyon|ol|olympique lyonnais':'#ffffff,#d5122b,c','monaco':'#ffffff,#e0132c,v','lille|losc':'#e01e13,#20325f','rennes':'#e13327,#141414','nice':'#c8102e,#141414,s','lens':'#ec1c24,#fff200,s','brest':'#ed1c24,#ffffff',
'strasbourg':'#009fe3,#ffffff','nantes':'#fcd405,#00764a','toulouse':'#4a2c84,#ffffff','auxerre':'#ffffff,#1f4fa3','angers':'#141414,#ffffff,s','le havre':'#6fb7e6,#12284c','lorient':'#f58113,#141414','metz':'#6e0f12,#ffffff','saint etienne|asse|st etienne':'#009640,#ffffff','reims':'#d5122b,#ffffff','montpellier':'#12284c,#f58113','bordeaux':'#12203f,#ffffff,c','guingamp':'#d5122b,#141414','caen':'#0b3b8c,#d5122b,s','bastia':'#0b56a4,#ffffff','troyes':'#0b56a4,#ffffff','nancy':'#ffffff,#d5122b','le mans':'#d5122b,#fcd405','red star':'#00794a,#ffffff','grenoble':'#0b56a4,#ffffff','dunkerque':'#0b56a4,#ffffff','amiens':'#ffffff,#8a8f94','clermont':'#c8102e,#12284c','annecy':'#d5122b,#ffffff','pau':'#fcd405,#12284c','laval':'#f58113,#141414','rodez':'#d5122b,#fcd405','boulogne':'#d5122b,#141414',
'arsenal':'#ef0107,#ffffff','aston villa':'#670e36,#95bfe5','bournemouth':'#da291c,#141414,s','brentford':'#e30613,#ffffff,s','brighton':'#0057b8,#ffffff,s','burnley':'#6c1d45,#99d6ea','chelsea':'#034694,#ffffff','crystal palace':'#1b458f,#c4122e,s','everton':'#003399,#ffffff','fulham':'#ffffff,#141414','leeds':'#ffffff,#1d428a','liverpool':'#c8102e,#f6eb61','manchester city|man city':'#6cabdd,#1c2c5b','manchester united|man united|man utd':'#da291c,#141414','newcastle':'#141414,#ffffff,s','nottingham forest|nottingham':'#dd0000,#ffffff','sunderland':'#eb172b,#ffffff,s','tottenham':'#ffffff,#132257','west ham':'#7a263a,#8fc8ea','wolverhampton|wolves':'#fdb913,#231f20','leicester':'#003090,#fdbe11','southampton':'#d71920,#ffffff,s','ipswich':'#0044a9,#ffffff',
'real madrid':'#ffffff,#b99a3a','barcelone|barcelona|barca|fc barcelone':'#a50044,#004d98,s','atletico madrid|atletico':'#cb3524,#ffffff,s','athletic bilbao|athletic club|bilbao':'#ee2523,#ffffff,s','real sociedad|sociedad':'#0067b1,#ffffff,s','betis|real betis':'#00954c,#ffffff,s','seville|sevilla|fc seville':'#ffffff,#d5122b','villarreal':'#ffe667,#005187','valence|valencia':'#ffffff,#ee3524','celta vigo|celta':'#8ac3ee,#d5122b','osasuna':'#d91a21,#0a346f','getafe':'#005999,#ffffff','gerone|girona':'#cd2534,#ffffff,s','majorque|mallorca':'#e20613,#141414','rayo vallecano|rayo':'#ffffff,#e53027,d','alaves':'#0761af,#ffffff,s','espanyol':'#007fc8,#ffffff,s','levante':'#b4053f,#005ca5,s','elche':'#ffffff,#05642c','oviedo':'#0b4ea2,#ffffff',
'juventus|juve':'#ffffff,#141414,s','inter|inter milan':'#0068a8,#141414,s','ac milan|milan ac|milan':'#fb090b,#141414,s','naples|napoli':'#12a0d7,#ffffff','as rome|rome|roma|as roma':'#8e1f2f,#f0bc42','lazio':'#87d8f7,#15366f','atalanta':'#1e71b8,#141414,s','fiorentina':'#482e92,#ffffff','bologne|bologna':'#1a2f48,#a21c26,s','torino':'#8a1e03,#ffffff','genoa':'#ad1919,#002039,v','udinese':'#ffffff,#141414,s','sassuolo':'#00a752,#141414,s','parme|parma':'#ffffff,#1b4094','lecce':'#ffed00,#db2b2f,s','cagliari':'#b01028,#002350,v','verone|hellas verone|verona':'#003f8a,#ffe500','come|como':'#0a4fa0,#ffffff','cremonese':'#d5122b,#9aa0a5,s','pise|pisa':'#0b2f6b,#141414,s',
'bayern|bayern munich':'#dc052d,#ffffff','dortmund|borussia dortmund':'#fde100,#141414','leverkusen|bayer leverkusen':'#e32221,#141414','leipzig|rb leipzig':'#ffffff,#dd0741','francfort|eintracht francfort|frankfurt':'#141414,#e1000f','stuttgart':'#ffffff,#e32219,h','fribourg|freiburg':'#d5122b,#141414','wolfsburg':'#65b32e,#ffffff','monchengladbach|gladbach':'#ffffff,#00844a','hoffenheim':'#1961b5,#ffffff','union berlin':'#eb1923,#ffd400','werder|breme|werder breme':'#1d9053,#ffffff','mayence|mainz':'#c3141e,#ffffff','augsbourg|augsburg':'#ffffff,#ba3733','cologne|koln':'#ffffff,#ed1c24','hambourg|hamburg':'#ffffff,#0a3f86','heidenheim':'#e2001a,#003b79','st pauli':'#624839,#ffffff',
'porto|fc porto':'#0a3f9b,#ffffff,s','benfica':'#e30613,#ffffff','sporting|sporting cp|sporting portugal':'#008057,#ffffff,h','braga|sc braga|sporting braga':'#d5122b,#ffffff','maritimo':'#00754a,#d5122b,s','nacional':'#ffffff,#141414,s','gil vicente':'#d5122b,#12284c','arouca':'#ffdf1b,#12449b','guimaraes|vitoria guimaraes':'#ffffff,#141414','famalicao':'#0b3b8c,#ffffff','rio ave':'#00864b,#ffffff,s','casa pia':'#141414,#ffffff','estoril':'#ffdf1b,#12449b','moreirense':'#00864b,#ffffff','santa clara':'#d5122b,#ffffff','alverca':'#d5122b,#12449b','tondela':'#00864b,#ffdf1b',
'ajax':'#ffffff,#d2122e,c','psv|psv eindhoven':'#ed1c24,#ffffff,s','feyenoord':'#d5122b,#ffffff,v','bruges|club bruges':'#0b56a4,#141414,s','anderlecht':'#53257f,#ffffff','standard|standard de liege':'#d5122b,#ffffff','union saint gilloise':'#ffdf1b,#0b3b8c','galatasaray':'#a90432,#fdb912,v','fenerbahce':'#12284c,#ffe000,s','besiktas':'#ffffff,#141414,s','trabzonspor':'#7a1f3d,#62b5e5,s','celtic':'#018749,#ffffff,h','rangers':'#1b458f,#ffffff','olympiakos|olympiacos':'#d5122b,#ffffff,s','panathinaikos':'#00704a,#ffffff','salzbourg':'#ffffff,#d5122b','copenhague':'#ffffff,#0b3b8c',
'france':'#1b2f6e,#ef4135','espagne':'#c60b1e,#ffc400','allemagne':'#ffffff,#141414','angleterre':'#ffffff,#12284c','italie':'#0a5cb8,#ffffff','portugal':'#c8102e,#046a38','bresil':'#ffdc02,#19803d','argentine':'#75aadb,#ffffff,s','pays bas':'#f36c21,#ffffff','belgique':'#e30613,#fdda24','croatie':'#d5122b,#ffffff,s','maroc':'#c1272d,#006233','senegal':'#ffffff,#00853f','algerie':'#ffffff,#006233','cote d ivoire':'#f77f00,#ffffff','cameroun':'#007a5e,#ce1126','suisse':'#d5122b,#ffffff','pologne':'#ffffff,#dc143c','danemark':'#c60c30,#ffffff','serbie':'#c6363c,#0c4076','turquie':'#e30a17,#ffffff','grece':'#0d5eaf,#ffffff','etats unis':'#ffffff,#1f2742'}};
const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const KEYS = Object.fromEntries(Object.entries(KIT).map(([s, o]) => [s, Object.entries(o).flatMap(([k, v]) => k.split('|').map(a => [a, v])).sort((a, b) => b[0].length - a[0].length)]));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + rgb(a).map((x, i) => Math.round(x * t + rgb(b)[i] * (1 - t)).toString(16).padStart(2, '0')).join('');
const light = h => { const [r, g, b] = rgb(h); return (r * 299 + g * 587 + b * 114) / 255000; };
const apart = (a, b) => Math.hypot(...rgb(a).map((x, i) => x - rgb(b)[i]));
function kit(name, sport, home) {
  const n = ` ${plain(name)} `;
  for (const s of [sport, sport === 'basket' ? 'foot' : 'basket']) {
    const hit = KEYS[s].find(([k]) => n.includes(` ${k} `));
    if (hit) { const [main, trim, pat = ''] = hit[1].split(','); return { main, trim, pat, known: true }; }
  }
  return home ? { main: '#6b4760', trim: '#dcc6d4', pat: '', known: false } : { main: '#f6f0f4', trim: '#9b8093', pat: '', known: false };
}
/* ---------- couleurs des affiches ---------- */
const lum = h => { const [r, g, b] = rgb(h).map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const on = c => (contrast(c, '#ffffff') >= 4.5 || contrast(c, '#ffffff') > contrast(c, '#111111') ? '#ffffff' : '#111111');
// La couleur qui représente une équipe en grand : jamais de blanc sur blanc, et une NBA moins bleu nuit.
function tone(k, sport, home) {
  if (!k.known) return home ? '#565b63' : '#a9aeb6';
  if (light(k.main) > .85 && light(k.trim) <= .85) return k.trim;
  if (sport === 'basket' && light(k.main) < .17 && light(k.trim) < .9) return k.trim;
  return k.main;
}
function duo(m) {
  const kh = kit(m.home, m.sport, true), ka = kit(m.away, m.sport, false), h = tone(kh, m.sport, true); let a = tone(ka, m.sport, false);
  if (apart(h, a) < 95) a = [ka.trim, ka.main, '#111111', '#e9eaec'].find(c => apart(h, c) >= 95 && light(c) < .95);
  return [h, a].map(c => ({ c, t: on(c) }));
}
// Quelle équipe un pari met-il en avant ? 0 à domicile, 1 à l'extérieur, null pour un pari sur le match.
function favours(p, m) {
  if (!p) return null;
  if (p.market === '1x2') return { 1: 0, '1X': 0, 2: 1, X2: 1 }[p.side] ?? null;
  if (p.market === 'handicap') return p.side === 'home' ? 0 : 1;
  if (p.market === 'total') return { home: 0, away: 1 }[p.scope] ?? null;
  if (p.market === 'player') return { home: 0, away: 1 }[p.team] ?? null;
  if (p.market === 'other') return p.label.startsWith(m.home + ' ') ? 0 : p.label.startsWith(m.away + ' ') ? 1 : null;
  return null;
}
function paint(m, p) {
  const two = duo(m), i = favours(p, m);
  if (i === null) { const lit = c => (light(c) < .3 ? mix(c, '#ffffff', .62) : c); return { c: 'var(--mute)', t: '#ffffff', n: 'transparent', a: lit(two[0].c), b: lit(two[1].c) }; }
  const { c, t } = two[i];
  return { c, t, n: light(c) < .2 ? mix(c, '#ffffff', .8) : mix(c, t === '#ffffff' ? '#000000' : '#ffffff', t === '#ffffff' ? .76 : .6) };
}
if (typeof module !== 'undefined') module.exports = { kit, KIT, duo, paint, contrast, tone };
