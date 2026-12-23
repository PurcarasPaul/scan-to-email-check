const rows = JSON.parse(document.getElementById('data').textContent);
const out = document.getElementById('out'), q = document.getElementById('q'), form = document.getElementById('f');
const esc = s => s.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const link = (url, text) => `<a href="${url}">${text}</a>`;
const LEARN = 'https://learn.microsoft.com/en-us/exchange/mail-flow-best-practices/how-to-set-up-a-multifunction-device-or-application-to-send-email-using-microsoft-365-or-office-365';
const HVE = 'https://learn.microsoft.com/en-us/exchange/mail-flow-best-practices/high-volume-mails-m365';
const RICOH_TLS = 'https://www.ricoh.com/info/2025/1105_1';
const SRC = {
  Ricoh: ['https://www.ricoh.com/info/2025/0526_1', 'Ricoh list, updated 6 Feb 2026'],
  Brother: ['https://support.brother.com/g/b/oscontents.aspx?c=eu_ot&lang=en&ossid=42', 'Brother list'],
  'Konica Minolta': ['https://www.konicaminolta.com/global-en/security/notices/pdf/OAuth2.0_support_notice_for_SMTP_authentication.pdf', 'Konica Minolta notice, updated 9 Mar 2026 (PDF)'],
  Kyocera: ['https://www.kyoceradocumentsolutions.co.uk/en/about-us/contact-us/press/kyocera-oauth2-authentication-support.html', 'Kyocera list'],
  Epson: ['https://www.epson.eu/en_EU/faq/KA-02047', 'Epson list'],
  Xerox: ['https://www.support.xerox.com/en-us/article/KB0431245', 'Xerox support article'],
  HP: ['https://kaas.hpcloud.hp.com/pdf-public/pdf_14857364_en-US-1.pdf', 'HP white paper, May 2026 (PDF)'],
  Canon: ['https://oip.manual.canon/USRMA-7377-zz-CSPS-enUS/contents/devu-func-mail_cloud.html', 'Canon manual'],
  Sharp: ['https://global.sharp/restricted/products/copier/downloads/manuals/bp70m65/en/contents_08-03_004.html', 'Sharp manual for the BP-70M65'],
  Fujifilm: ['https://www.fujifilm.com/fb/en/news/12500e', 'Fujifilm notice on older models'],
};
const xeroxArticle = m => 'https://www.support.xerox.com/en-us/article/' + (/^AltaLink|^EC/.test(m) ? 'KB0431230' : /B70|C70|C80|C9000/.test(m) ? 'KB0431243' : /^VersaLink/.test(m) ? 'KB0431245' : 'KB0431231');
const LOOK = `Open the copier's own web page (type its IP address in a browser), sign in as administrator and find the email or SMTP settings. If the sign-in method there offers "OAuth 2.0", it can switch. If not, look again after a firmware update.`;

// -> {can, head, tone, text, src}
function judge(f, text) {
  const b = f.brand, s = SRC[b];
  if (f.model) {
    const r = f.rows, st = r[0][2], can = VERDICT[st];
    const src = b === 'Xerox' ? [xeroxArticle(f.model), 'Xerox support article'] : s;
    const fw = r.map(x => (x[4] ? x[4] + ': ' : '') + x[3]).join('; ');
    if (st === 'yes') return {can, tone: 'yes', head: 'Yes, it can switch', text: `${b} lists it as able to use OAuth 2.0, the new sign-in. ${b === 'Brother' ? 'No firmware update is needed, only' : 'It still needs'} new settings.`, src};
    if (st === 'planned') return {can, tone: 'mid', head: 'Not yet', text: `${b} had an update "under planning" for this machine and gave no date. Ask your dealer if it is out. Until then treat it as a machine that can't switch.`, src};
    if (st === 'no') return {can, tone: 'no', head: "No, it can't switch", text: `${b} says no update is planned for this machine. Scanning to email can go on, but not by signing in to Microsoft 365 with a password.`, src};
    if (st === 'blocked') return {can, tone: 'mid', head: "Don't count on it", text: `Ricoh's two notices disagree. One lists firmware ${esc(fw)} with OAuth 2.0 for this machine. The other, on encryption, doesn't list it and says unlisted machines can't use Exchange Online at all, OAuth or not. Test it before you rely on it, or ask your dealer.`, src, more: [RICOH_TLS, 'Ricoh encryption notice, updated 30 Jan 2026']};
    const t = r.map(x => x[5]).find(x => /20\d\d/.test(x));
    return {can, tone: 'yes', head: 'Yes, after a firmware update', fw: fw === 'latest' ? 'the latest firmware' : fw ? `firmware ${esc(fw)}${b === 'Xerox' ? '' : ' or newer'}` : 'the firmware with OAuth 2.0',
      text: `${b} lists it as able to use OAuth 2.0, the new sign-in, once it has ${fw === 'latest' ? 'the latest firmware, the copier\'s own software' : fw ? `firmware <b>${esc(fw)}</b>${b === 'Xerox' ? '' : ' or newer'}. Firmware is the copier's own software` : 'the right firmware. Kyocera in Australia planned these updates for the end of March 2026'}.` +
        (t ? ` This model also needed an encryption update, which Ricoh planned for ${t.toLowerCase().replace(/(january|february|march|april)/, m => m[0].toUpperCase() + m.slice(1))}. Take the newest version there is.` : ''), src, more: t ? [RICOH_TLS, 'Ricoh encryption notice'] : null};
  }
  const can = unlisted(b, text), base = {can, src: s};
  if (b === 'Brother') return {...base, tone: 'no', head: "Not on Brother's list, so probably no", text: `Check the spelling first. Brother says a machine that is not listed doesn't support OAuth 2.0, the new sign-in. We used its European and US lists.`};
  if (b === 'Konica Minolta') return {...base, tone: 'no', head: "Not on Konica Minolta's list, so probably no", text: `Check the spelling first. Konica Minolta says no update is planned for machines that are not listed.`};
  if (b === 'HP' && can === 'no') return {...base, tone: 'no', head: "No, LaserJet Pro can't switch", text: `HP wrote in May 2026 that LaserJet Pro multifunction printers don't support OAuth 2.0 for sending mail through Microsoft 365.`};
  if (b === 'HP' && can === 'check') return {can, tone: 'mid', head: 'Only with FutureSmart 5.7 or newer', fw: 'HP FutureSmart 5.7 or newer', text: `An HP setup guide says multifunction printers that run FutureSmart 5 can use OAuth 2.0, the new sign-in, from version 5.7. The version is on the machine's configuration page. If yours stays on FutureSmart 4 or older, use one of the other ways below.`, src: ['https://www.appliedinnovation.com/wp-content/uploads/2025/06/O365BasicAuth_HP.pdf', 'HP guide, copy on a dealer site (PDF)']};
  if (b === 'Canon' && can === 'check') return {...base, tone: 'mid', head: 'Only with platform version 3.18 or newer', fw: 'platform version 3.18 or newer', text: `Canon's manual for the imageRUNNER ADVANCE and ADVANCE DX describes OAuth 2.0, the new sign-in, from version 3.18. It has no list of models, so ask your dealer if yours can get that version. If it can't, use one of the other ways below.`};
  if (b === 'Kyocera') return {...base, tone: 'mid', head: "Not on Kyocera's list, but there is a way", text: `The machine itself isn't listed for OAuth 2.0. Kyocera offers a program, the Exchange Online Connector, for machines like this.`};
  if (b === 'Ricoh' || b === 'Epson' || b === 'Xerox') return {...base, tone: 'mid', head: `Unknown: not on ${b}'s list`, text: `We found no ${b} page that says this machine can use OAuth 2.0, the new sign-in. Check for a typing mistake, then check the machine itself. ${LOOK}`,
    ...(b === 'Xerox' ? {src: [SRC.Xerox[0], 'Xerox support article for the VersaLink family']} : {})};
  if (b === 'HP') return {...base, tone: 'mid', head: 'Unknown: it depends on the HP family', text: `HP LaserJet Pro can't switch. LaserJet Enterprise and Managed with FutureSmart 5.7 or newer can. For others we found no HP statement. ${LOOK}`};
  const some = b === 'Sharp' ? 'Sharp describes OAuth 2.0 in the manual of the BP-70M65, but we found no list of models.' : SRC[b] || BRANDS[b] ? `We found no ${b} list of models.` : "We don't have this maker or model.";
  return {...base, tone: 'mid', head: 'Unknown: check it on the machine', text: `${some} ${LOOK}`};
}

function step(id, j, ip) {
  return {
    oauth: ['Switch the copier to OAuth 2.0', `${j.fw ? `Install ${j.fw}, or have your dealer do it. ` : ''}Then on the copier's web page set server <code>smtp.office365.com</code>, port <code>587</code>, TLS on, sign-in method OAuth 2.0, and sign in with the mailbox that sends the scans. Microsoft may ask your administrator to approve it once. Send a test scan.`],
    exempt: ['Get extra time until 31 March 2027', `Your administrator can keep the password working for this mailbox while you fix it. <a href="#more-time">How to ask</a>. It is done in the admin center.`],
    kyocera: ['Use Kyocera\'s Connector program', `Kyocera's Exchange Online Connector sits between the copier and Microsoft 365, so the firmware stays as it is. ${link(SRC.Kyocera[0], 'Kyocera page with the download')}`],
    hpcloud: ['Use HP\'s cloud for scan to email', `HP suggests this for LaserJet Pro: the scan goes out through HP's servers, so the copier doesn't sign in to Microsoft. You set it up in the HP Smart Admin Portal. HP says it is not offered in every region or for every model. ${link(SRC.HP[0], 'HP guide, option 1 (PDF)')}`],
    hve: ['Use a High Volume Email account', `Made by Microsoft for mail that stays inside the company, and it still takes a password. Server <code>smtp.hve.mx.microsoft</code>, port <code>587</code>, TLS on. It costs $42 per million recipients, billed through an Azure subscription. It can't send to anyone outside. ${link(HVE, 'Microsoft guide')}`],
    relay: ['Use a Microsoft 365 relay', `Your administrator adds a connector that recognises the office by its IP address, which must be fixed and not shared with another company. The copier then sends without a password: server = your own MX address (it ends in <code>mail.protection.outlook.com</code>), port <code>25</code>. It reaches people outside too. Your internet provider must allow port 25. ${link(LEARN, 'Microsoft guide, option 3')}`],
    service: ['Send through another mail service', `The copier signs in to an email relay service with a password, and your scans go out from there. It works without a fixed IP address. One example is SMTP2GO, free up to 1,000 emails a month according to ${link('https://www.smtp2go.com/pricing/', 'its price page')}. Your administrator has to allow the service to send for your domain. Scans pass through that company, so check that this is fine for your documents.`],
    folder: ['Or stop emailing scans', 'Let the copier save to a shared folder instead, and mail the file from your computer. This needs no sign-in to Microsoft 365.'],
  }[id];
}

// ?day=2027-02-10 shows the page as it will read on that day
const day = (new URLSearchParams(location.search).get('day') || '').match(/^\d{4}-\d\d-\d\d$/)?.[0] || new Date().toISOString().slice(0, 10);

function when() {
  const p = phase(day);
  return p === 'before' ? 'It works as before until your organisation is switched, from late January to mid-March 2027.'
    : p === 'rolling' ? 'Microsoft is switching organisations now, one at a time. If scans still arrive, yours may simply not have had its turn.'
    : 'Microsoft planned to be finished by mid-March 2027. If password sign-in still works for you, it can stop any day. The extra time Microsoft offered ended on 31 March.';
}

function show(html, move) {
  out.innerHTML = html;
  out.classList.remove('new'); void out.offsetWidth; out.classList.add('new');
  if (move) out.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start'});
}

// The two questions only change the ways round a machine that can't switch, so they appear with those.
const office = {who: 'out', ip: 'ask'};
const ask = (name, title, opts) => `<fieldset><legend>${title}</legend><div class="opts">${opts.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${office[name] === v ? ' checked' : ''}>${t}</label>`).join('')}</div></fieldset>`;
const questions = () => ask('who', 'Who gets the scans?', [['in', 'Only people in our company'], ['out', 'Clients or others outside too']]) +
  ask('ip', 'Does the office have a fixed (static) public IP address?', [['yes', 'Yes'], ['no', 'No'], ['ask', "Don't know"]]);

function answer(f, text, move) {
  const j = judge(f, text), {who, ip} = office;
  const ids = routes(j.can, who, ip, f.brand).filter(id => id !== 'exempt' || phase(day) !== 'after');
  const unknown = j.can === 'unknown' && f.brand !== 'Kyocera';
  const steps = ids.map(id => step(id, j, ip));
  const isp = ip === 'ask' && ids.includes('service') ? `<p>Ask your internet provider: "Do we have a static public IP address, and is outgoing port 25 open?" If both are yes, choose Yes above. You then get one more way, with no other company in between.</p>` : '';
  show(`<p class="model">${esc(f.model ? f.brand + ' ' + f.model : text)}</p><h2 class="v-${j.tone}">${j.head}</h2><p>${j.text}</p>` +
    (j.src ? `<p class="src">Source: ${link(j.src[0], j.src[1])}${j.more ? ' and ' + link(j.more[0], j.more[1]) : ''}</p>` : '') +
    `<h3>${unknown ? "If it can't" : 'What to do'}</h3><p>${when()}</p><p><button type="button" class="plain" id="copy">Copy this for your IT person or dealer</button></p>${ids.includes('folder') ? questions() : ''}<ol class="do">${steps.map(s => `<li><b>${s[0]}</b>${s[1]}</li>`).join('')}</ol>${isp}`, move);
  document.getElementById('copy').onclick = e => {
    const text = [...out.querySelectorAll('.model,h2,h3,p:not(.model),ol.do>li')].filter(n => !n.contains(e.target)).map(n => n.innerText.trim()).join('\n') + (j.src ? '\n' + j.src[0] : '');
    navigator.clipboard.writeText(text).then(() => e.target.textContent = 'Copied', () => e.target.textContent = "Couldn't copy. Select the text instead.");
  };
}

function choose(title, items, none, text, move) {
  show(`<h2>${title}</h2><div class="chips">${items.map((x, i) => `<button type="button" data-i="${i}">${esc(x)}</button>`).join('')}${none ? '<button type="button" data-i="-1">None of these</button>' : ''}</div>`, move);
}

let last = null;
function run(move, skipNear, hint) {
  const text = q.value.trim();
  if (!text) { last = null; return show('<p>Type the model first, for example <b>Brother MFC-L2750DW</b>.</p>', move); }
  last = {skipNear, hint};
  const f = find(text, rows, hint);
  if (f.model) return answer(f, text, move);
  const pick = (title, items, fn, none) => { choose(title, items, none, text, move); out.querySelectorAll('.chips button').forEach(b => b.onclick = () => fn(+b.dataset.i)); };
  if (f.near.length && !skipNear) return pick('Is it one of these?', f.near.map(n => n.join(' ')), i => { if (i >= 0) q.value = f.near[i].join(' '); run(true, i < 0, hint); }, true);
  if (!f.brand) { const makers = Object.keys(BRANDS); return pick('Who makes it?', [...makers, 'Another maker'], i => run(true, skipNear, makers[i] || 'Other')); }
  answer(f, (findBrand(text) || f.brand === 'Other' ? '' : f.brand + ' ') + text, move);
}
// Two numbers per day, never the text. Test views (?day=...) and other addresses don't count.
const count = word => location.hostname === 'scan-to-email-check.pages.dev' && !location.search.includes('day=') && fetch('/n', {method: 'POST', body: word}).catch(() => {});
let checked = false;
count('open');
form.addEventListener('submit', e => { e.preventDefault(); q.blur(); run(true); if (!checked && q.value.trim()) { checked = true; count('check'); } });
out.addEventListener('change', e => {
  const {name, value} = e.target;
  office[name] = value;
  run(false, last.skipNear, last.hint);
  out.querySelector(`input[name=${name}][value=${value}]`).focus();
});
