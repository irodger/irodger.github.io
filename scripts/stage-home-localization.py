"""Assemble only reviewed localization files on top of current live HTML."""
import hashlib
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import re
import subprocess
import sys

PAGES = ["index.html","a8t0m4t/index.html","a8t0m4t/demo/index.html","comic-nefors/index.html","projects/backlog-defence/index.html","projects/designers-handbook/index.html","projects/omni-pixel-agents/index.html","projects/quarto-tournament/index.html","projects/svg-id-randomizer/index.html","projects/voiti-vaiti/index.html","rukles/index.html","shaft-shift/index.html"]
ASSETS = ["site-language.js","site-language.css","locale/en-embeds.json","locale/en-games.json","locale/en-home.json","locale/en-portfolio.json","tool-cards.js","comic-nefors/card.js"]
LIVE = 'https://irodger.ru/'
TAG = re.compile(rb'<link rel="stylesheet" href="(?:\.\./)*site-language\.css">\n?\s*<script src="(?:\.\./)*site-language\.js" data-catalogs="en-[^"]+\.json" defer></script>')

def read_live(path):
    route = '' if path == 'index.html' else path
    url = LIVE + route + '?locale-baseline=20261221'
    return subprocess.check_output(['curl', '-fsSL', '--retry', '1', '--max-time', '20', url])

def snapshot():
    with ThreadPoolExecutor(max_workers=5) as pool:
        return dict(zip(PAGES, pool.map(read_live, PAGES)))

def sha(data):
    return hashlib.sha256(data).hexdigest()

if sys.argv[1:] == ['--baseline']:
    print(json.dumps({path: sha(data) for path, data in snapshot().items()}, indent=2))
    sys.exit(0)

manifest = Path(sys.argv[1])
expected = json.loads(sys.argv[2])
live = snapshot()
if {path: sha(data) for path, data in live.items()} != expected:
    raise SystemExit('Live pages changed since review; refusing to publish.')
if len(sys.argv) > 3 and sys.argv[3] == '--recheck':
    sys.exit(0)
for path, page in live.items():
    source = Path(path)
    matches = TAG.findall(source.read_bytes())
    if len(matches) != 1 or TAG.search(page) or b'site-language.js' in page:
        raise SystemExit(f'Expected one localization include in source only: {path}')
    include = matches[0].replace(b'site-language.js', b'home-language-20261221.js').replace(b'site-language.css', b'home-language-20261221.css')
    if page.count(b'</head>') == 1:
        updated = page.replace(b'</head>', b'\n' + include + b'\n</head>', 1)
    elif path == 'index.html' and page.count(b'<body>') == 1:
        updated = page.replace(b'<body>', include + b'\n<body>', 1)
    else:
        raise SystemExit(f'Cannot place localization include in {path}')
    source.write_bytes(updated)
catalogs = {f.name: json.loads(f.read_text(encoding="utf-8")) for f in Path("locale").glob("en-*.json")}
if len(catalogs) != 4:
    raise SystemExit("Expected four reviewed language catalogs")
js = Path("site-language.js").read_text(encoding="utf-8")
start = js.index("    const catalogs = await Promise.all")
end = js.index("    dictionary =", start)
js = js[:start] + "    const embeddedCatalogs = " + json.dumps(catalogs, ensure_ascii=False) + ";\n    const catalogs = urls.map(file => embeddedCatalogs[file]);\n" + js[end:]
Path("home-language-20261221.js").write_text(js, encoding="utf-8")
Path("home-language-20261221.css").write_bytes(Path("site-language.css").read_bytes())
for path in ASSETS:
    if not Path(path).is_file() or not Path(path).stat().st_size:
        raise SystemExit(f'Missing localization asset {path}')
manifest.write_text('\n'.join(PAGES + ASSETS) + '\n', encoding='utf-8')

