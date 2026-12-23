// node test.js   (checks the lookup against facts read on the makers' pages on 23 December 2026)
const assert = require('assert'), fs = require('fs'), path = require('path');
const {find, unlisted, routes, phase, VERDICT} = require('./check.js');
const rows = JSON.parse(fs.readFileSync(path.join(__dirname, 'models.json'), 'utf8'));
const is = (text, model, status) => {
  const f = find(text, rows);
  assert.equal(f.model, model, text + ' -> ' + JSON.stringify(f).slice(0, 200));
  assert.equal(f.rows[0][2], status, text);
  return f;
};
is('Ricoh MP C3004', 'MP C3004', 'update');
is('ricoh aficio mp 6002', 'MP 6002', 'update');
is('RICOH IM C3000', 'IM C3000', 'update');
is('Ricoh SP C840DN', 'SP C840DN', 'blocked');         // on the OAuth list, missing from Ricoh's encryption list
assert.equal(is('mp c3003', 'MP C3003', 'update').rows.length, 2); // with and without the Smart Operation Panel
is('Konica Minolta C258', 'bizhub C258', 'update');
is('bizhub C754e', 'bizhub C754e', 'no');
is('konica bizhub 226', 'bizhub 226', 'no');
is('AccurioPress 7136', 'AccurioPress 7136', 'planned');
is('AccurioPress C6100', 'AccurioPress C6100', 'planned'); // last page of the notice, missed in the first version
is('Brother MFC-L2750DW', 'MFC-L2750DW', 'update');
is('MFC-J5010DW', 'MFC-J5010DW', 'yes');
is('Kyocera TASKalfa 3554ci', 'TASKalfa 3554ci', 'update');
is('ecosys ma4000x', 'ECOSYS MA4000x', 'yes');
is('Epson WorkForce Pro WF-C5790', 'WF-C5790', 'update');
is('Xerox VersaLink C405', 'VersaLink C405', 'update');
is('xerox altalink c8045'.replace('8045', '8145'), 'AltaLink C8145', 'update');
// Never guess: more letters, fewer letters or an unknown machine gives choices or nothing.
for (const [t, want] of [['Ricoh MP C3004SP', 'MP C3004'], ['C3004', 'MP C3004'], ['Brother L2750DW', 'MFC-L2750DW']]) {
  const f = find(t, rows);
  assert(!f.model && f.near.some(n => n[1] === want), t + ' ' + JSON.stringify(f));
}
for (const t of ['Ricoh MP C3001', 'Xerox WorkCentre 7845', 'Brother MFC-9340CDW', 'Canon iR-ADV C5535', 'HP LaserJet Pro M428', '', '  ', '<img src=x>'])
  assert(!find(t, rows).model, t);
assert.equal(find('Xerox WorkCentre 7845', rows).brand, 'Xerox');
assert.equal(unlisted('Brother', 'MFC-9340CDW'), 'no');
assert.equal(unlisted('Ricoh', 'MP C3001'), 'unknown');
assert.equal(unlisted('HP', 'LaserJet Pro M428'), 'no');
assert.equal(unlisted('HP', 'LaserJet Enterprise M528'), 'check');
assert.equal(unlisted('Canon', 'iR-ADV C5535'), 'check');
assert.equal(unlisted('', 'Zorblax 9000'), 'unknown');
// In-house-only routes must never be offered to someone who mails scans outside.
assert(!routes('no', 'out', 'yes').includes('hve') && routes('no', 'out', 'yes').includes('relay'));
assert(!routes('no', 'out', 'no').includes('relay'));
assert(routes('no', 'in', 'no').includes('hve') && routes('unknown', 'out', 'no', 'Kyocera').includes('kyocera'));
assert.deepEqual(routes('check', 'out', 'no', 'Canon'), ['oauth', 'exempt', 'service', 'folder']);
assert(routes('no', 'out', 'no', 'HP').includes('hpcloud'));
assert.deepEqual(['2026-12-24', '2027-01-29', '2027-03-31', '2027-04-01'].map(phase), ['before', 'rolling', 'rolling', 'after']);
for (const r of rows) assert(r.length === 6 && VERDICT[r[2]] && (r[2] !== 'update' || r[3] || r[0] === 'Kyocera'), r.join());
for (const r of rows) assert.equal(find(r[0] + ' ' + r[1], rows).model, r[1], 'every listed model must find itself: ' + r[1]);
console.log('ok', rows.length, 'rows');
