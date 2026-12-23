// Model lookup and advice. Runs in the page and in test.js; nothing is sent anywhere.
const BRANDS = {
  Ricoh: /\bricoh\b/i, Brother: /\bbrother\b/i, 'Konica Minolta': /\bkonica([ -]?minolta)?\b|\bminolta\b/i,
  Kyocera: /\bkyocera([ -]?mita)?\b/i, Epson: /\bepson\b/i, Xerox: /\b(?<!fuji )xerox\b/i, HP: /\bhp\b|\bhewlett[ -]?packard\b/i,
  Canon: /\bcanon\b/i, Sharp: /\bsharp\b/i, Lexmark: /\blexmark\b/i, Toshiba: /\btoshiba\b/i, Fujifilm: /\bfuji ?(film|xerox)\b/i,
};
// Family names that only one maker uses, so they also tell us the maker.
const FAMILY = {
  'Konica Minolta': /\b(bizhub|accurio(press|print)|pagepro)\b/i, Kyocera: /\b(taskalfa|ecosys)\b/i, Xerox: /\b(versalink|altalink|workcentre|phaser)\b/i,
  HP: /\b(laserjet|officejet|pagewide)\b/i, Canon: /\b(image ?runner|imageforce|i-?sensys|imageclass|maxify|pixma)\b|\bir-?adv/i,
  Epson: /\b(workforce|ecotank)\b/i, Brother: /\b(mfc|dcp|hl|ads)-?[a-z]*\d/i, Ricoh: /\baficio\b/i, Toshiba: /\be-?studio/i,
  Fujifilm: /\bapeos/i,
};
const key = s => s.toUpperCase().replace(/[^A-Z0-9+]/g, '');
const FILLER = /\b(aficio|workforce( pro)?|ecotank( pro)?|colou?r|multifunction|printer|copier|scanner|series|mfp)\b/gi;
const SHORT = /^(bizhub PRO|bizhub|AccurioPress|AccurioPrint|pagepro|TASKalfa|ECOSYS|VersaLink|AltaLink) /;

function findBrand(text) {
  for (const set of [BRANDS, FAMILY]) for (const b in set) if (set[b].test(text)) return b;
  return '';
}

// -> {brand, model, rows} for one clear match, else {brand, near: [[brand, model]...]}
function find(text, rows, brandHint = '') {
  const brand = findBrand(text) || brandHint;
  let q = text;
  if (brand && BRANDS[brand]) q = q.replace(BRANDS[brand], ' ');
  q = key(q.replace(FILLER, ' '));
  const pool = brand ? rows.filter(r => r[0] === brand) : rows;
  const pick = test => [...new Map(pool.filter(r => q && test(key(r[1]), key(r[1].replace(SHORT, '')))).map(r => [r[0] + '|' + r[1], [r[0], r[1]]])).values()];
  const hit = m => ({brand: m[0], model: m[1], rows: rows.filter(r => r[0] === m[0] && r[1] === m[1]), near: []});
  const full = pick(k => k === q);
  if (full.length === 1) return hit(full[0]);
  const ends = q.length > 2 ? pick(k => k.endsWith(q)) : [];
  const short = pick((k, s) => s === q);
  if (short.length === 1 && ends.length === 1) return hit(short[0]);
  if (ends.length) return {brand, near: ends.slice(0, 8)};
  // The label often carries more letters than the maker's list (MP C3004SP, MFC-L2750DWR): offer, never assume.
  const near = q.length < 3 ? [] : [
    ...pick((k, s) => (s.length > 3 && q.startsWith(s)) || (k.length > 3 && q.startsWith(k))).sort((a, b) => b[1].length - a[1].length),
    ...pick((k, s) => k.startsWith(q) || s.startsWith(q))];
  return {brand, near: near.slice(0, 8)};
}

// can: yes | update | check (only with a firmware this machine may never get) | maybe | no | unknown
const VERDICT = {yes: 'yes', update: 'update', planned: 'maybe', blocked: 'maybe', no: 'no'};

// What a maker says about a machine that is not on its list.
function unlisted(brand, text) {
  if (brand === 'Brother') return 'no';
  if (brand === 'Konica Minolta') return 'no';
  if (brand === 'HP') return /laserjet pro/i.test(text) ? 'no' : /enterprise|managed|\bflow\b/i.test(text) ? 'check' : 'unknown';
  if (brand === 'Canon') return /adv/i.test(text) ? 'check' : 'unknown';
  return 'unknown';
}

// Which ways are left when the copier itself cannot sign in. who: in | out. ip: yes | no.
function routes(can, who, ip, brand) {
  if (can === 'check') return ['oauth', ...routes('no', who, ip, brand)];
  if (can === 'yes' || can === 'update') return ['oauth', 'exempt'];
  const r = ['exempt'];
  if (brand === 'Kyocera') r.push('kyocera');
  if (brand === 'HP') r.push('hpcloud');
  if (who === 'in') r.push('hve');
  if (ip === 'yes') r.push('relay');
  if (who === 'out') r.push('service');
  if (who === 'in' && ip !== 'yes') r.push('service');
  r.push('folder');
  return r;
}

// Dates from Microsoft's posts of 16 and 23 December 2026. day: YYYY-MM-DD
function phase(day) {
  if (day < '2027-01-25') return 'before';
  if (day <= '2027-03-31') return 'rolling';
  return 'after';
}

if (typeof module !== 'undefined') module.exports = {find, findBrand, unlisted, routes, phase, key, VERDICT};
