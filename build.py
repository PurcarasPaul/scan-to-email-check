"""python -I build.py : puts models.json, check.js and app.js into template.html and writes site/index.html."""
import html, json
from pathlib import Path
H = Path(__file__).parent
rd = lambda n: (H / n).read_text(encoding='utf8')
rows = json.loads(rd('models.json'))
SAY = {'yes': 'Yes', 'update': 'After update', 'planned': 'Planned, no date', 'blocked': 'Unclear, see notice', 'no': 'No'}
lists = ''
for b in dict.fromkeys(r[0] for r in rows):
    groups = {}
    for _, m, s, fw, n, t in (r for r in rows if r[0] == b):
        groups.setdefault((s, fw, n), []).append(m)
    trs = ''.join(f"<tr><td>{html.escape(', '.join(ms))}{' (' + html.escape(n) + ')' if n else ''}</td><td>{SAY[s]}{': ' + html.escape(fw) if fw else ''}</td></tr>" for (s, fw, n), ms in groups.items())
    lists += f"<details><summary>{b}: {len({r[1] for r in rows if r[0] == b})} models</summary><table><tr><th scope=\"col\">Model</th><th scope=\"col\">OAuth 2.0</th></tr>{trs}</table></details>\n"
page = rd('template.html')
for mark, text in [('<!--LISTS-->', lists), ('/*DATA*/', json.dumps(rows, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')), ('/*CHECK*/', rd('check.js')), ('/*APP*/', rd('app.js'))]:
    assert page.count(mark) == 1, mark
    page = page.replace(mark, text)
(H / 'site' / 'index.html').write_text(page, encoding='utf8', newline='\n')
print('site/index.html', len(page) // 1024, 'KB,', len(rows), 'rows')
