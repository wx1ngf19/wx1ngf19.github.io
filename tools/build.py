"""Build the static site in place with Python 3 and esbuild 0.25.12 on PATH.

ESBUILD may also point to a local binary. No runtime server or npm install is
required by the published site. Commit the updated index and assets together.
"""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
out = Path('assets/dist')
binary = os.environ.get('ESBUILD', 'esbuild')
if subprocess.check_output([binary, '--version'], text=True).strip() != '0.25.12':
    raise SystemExit('Use esbuild 0.25.12 for reproducible filenames.')

with tempfile.TemporaryDirectory(dir='assets') as tmp:
    metadata = Path(tmp) / 'build.json'
    subprocess.run([
        binary, 'src/app.js', 'src/world/history-worker.js', 'src/scene/render-worker.js', '--bundle', '--splitting',
        '--minify', '--format=esm', '--target=es2020', '--charset=utf8',
        '--entry-names=[name]-[hash]', '--chunk-names=[name]-[hash]',
        f'--outdir={out}', f'--metafile={metadata}',
    ], check=True)
    outputs = json.loads(metadata.read_text())['outputs']

entries = {v['entryPoint']: name for name, v in outputs.items() if 'entryPoint' in v}
app = entries['src/app.js']
worker = entries['src/world/history-worker.js']
scene = entries['src/scene/render-worker.js']
# The entrance uses only one third of the atlas points.
points = json.loads(Path('assets/data/earth.json').read_text())[::3]
data = json.dumps(points, separators=(',', ':')).encode()
orb = out / ('earth-' + hashlib.sha256(data).hexdigest()[:12] + '.json')
orb.write_bytes(data)

preloads = {}
def preload(name):
    for edge in outputs[name]['imports']:
        target = edge['path']
        if edge['kind'] == 'import-statement' and target not in preloads:
            preloads[target] = True
            preload(target)

preload(app)
tags = [f'<link rel="modulepreload" href="./{name}">' for name in preloads]
tags.append(f'<script type="module" src="./{app}" data-history="./{worker}" data-scene="./{scene}" data-orb="./{orb}"></script>')
page = Path('index.html')
html, replacements = re.subn(r'<!-- build -->.*?<!-- /build -->',
    '<!-- build -->\n    ' + '\n    '.join(tags) + '\n    <!-- /build -->', page.read_text(), flags=re.S)
if replacements != 1:
    raise SystemExit('Missing build section in index.html')
page.write_text(html)
for asset in out.iterdir():
    if (asset.as_posix() not in outputs and asset != orb and
            re.fullmatch(r'[\w-]+-(?:[A-Z0-9]{8}\.js|[a-f0-9]{12}\.json)', asset.name)):
        asset.unlink()
