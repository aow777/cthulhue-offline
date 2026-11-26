#!/usr/bin/env python3
"""Build index.html and sw.js from the files in src/.

Usage:  python3 build.py

The app is plain JavaScript with no build tools: this script pastes the
source files into src/app.html where its <!--CORE-->, <!--TEMPLATE--> and
<!--APP--> markers are, then writes sw.js from src/sw.js with a cache version
and the list of files the service worker stores for offline use. Libraries
load from ./lib, so the page makes no requests to other sites. Serve the
folder with any static web server, e.g. `python3 -m http.server`, and open
http://localhost:8000/. Service workers run on localhost and on HTTPS, not
from a file:// URL.
"""
import hashlib
import json
import os

ROOT = os.path.dirname(os.path.abspath(__file__))


def read(*parts):
    with open(os.path.join(ROOT, 'src', *parts), encoding='utf-8') as f:
        return f.read()


page = read('app.html')
core = read('js', 'core.js')
app = read('js', 'app.js')
mixer = read('js', 'mixer.js') + '\n' + read('js', 'sample.js')
data = read('data', 'bambu-measured-mixes.js') + '\n' + read('data', 'swatch-tiles.js')
catalog = read('data', 'catalog-polymaker.js') + '\n' + read('data', 'catalog-bambu.js')
templates = read('data', 'template-bambu.js') + '\n' + read('data', 'template-snorca.js')

# A literal "</script" inside a script would end the inlined <script> tag early.
for name, s in [('core', core), ('app', app), ('mixer', mixer), ('data', data), ('catalog', catalog), ('templates', templates)]:
    assert '</script' not in s.lower(), name

page = (page
        .replace('<!--CORE-->', '<script id="coreSrc">\n' + core + '\n</script>\n<script>\n' + data + '</script>\n<script>\n' + catalog + '</script>\n<script>\n' + mixer + '\n</script>')
        .replace('<!--TEMPLATE-->', '<script>\n' + templates + '</script>')
        .replace('<!--APP-->', '<script type="module">\n' + app + '\n</script>'))

# src/ is written for the Claude-hosted copy, which loads libraries from CDNs and
# large files from artifact storage (/_blob/...). The public site serves its own copies.
LOCAL = {
    'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js': './lib/three/three.module.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/': './lib/three/addons/',
    'https://cdn.jsdelivr.net/npm/three-mesh-bvh@0.8.3/build/index.module.js': './lib/three-mesh-bvh/index.module.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js': './lib/jszip/jszip.min.js',
    "['/_blob/fc0e6c54b04e1c9bef016373001a4fb5', 'swatches/CthulHue-swatch-prints.zip']": "['swatches/CthulHue-swatch-prints.zip']",
    "['/_blob/220e57c94cc6b0ca291e464433ece6c5', 'samples/octopus.zip']": "['samples/octopus.zip']",
}
for cdn, local in LOCAL.items():
    assert cdn in page, cdn
    page = page.replace(cdn, local)
assert 'cdn.jsdelivr' not in page and 'cdnjs' not in page and '/_blob/' not in page

with open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8') as f:
    f.write(page)
print('index.html', len(page), 'characters')


# Files the running app can request. src/ is already inlined into index.html.
# sw.js is left out: the browser updates that file itself.
PRECACHE_FILES = ['index.html', 'manifest.webmanifest', 'apple-touch-icon.png']
PRECACHE_DIRS = ['icons', 'lib', 'samples', 'swatches']
REQUIRED = PRECACHE_FILES + [
    'src/sw.js',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'icons/icon-maskable-512.png',
    'samples/octopus.zip',
    'swatches/CthulHue-swatch-prints.zip',
    'lib/three/three.module.min.js',
    'lib/three-mesh-bvh/index.module.js',
    'lib/jszip/jszip.min.js',
]


def precache_paths():
    paths = []
    for name in PRECACHE_FILES:
        paths.append(name)
    for folder in PRECACHE_DIRS:
        base = os.path.join(ROOT, folder)
        for dirpath, dirnames, filenames in os.walk(base):
            dirnames.sort()
            for fn in sorted(filenames):
                if fn.startswith('.'):
                    continue
                full = os.path.join(dirpath, fn)
                paths.append(os.path.relpath(full, ROOT).replace(os.sep, '/'))
    return sorted(set(paths))


def write_service_worker():
    for rel in REQUIRED:
        if not os.path.isfile(os.path.join(ROOT, rel)):
            raise SystemExit('missing ' + rel + ' (needed for the offline cache)')
    template_path = os.path.join(ROOT, 'src', 'sw.js')
    with open(template_path, encoding='utf-8') as f:
        template = f.read()
    if '__CACHE_VERSION__' not in template or '__PRECACHE__' not in template:
        raise SystemExit('src/sw.js is missing its build markers')
    paths = precache_paths()
    urls = ['./'] + ['./' + rel for rel in paths]
    digest = hashlib.sha256()
    digest.update(template.encode('utf-8'))
    for rel in paths:
        digest.update(rel.encode('utf-8'))
        with open(os.path.join(ROOT, rel), 'rb') as f:
            digest.update(f.read())
    version = digest.hexdigest()[:16]
    sw = template.replace('__CACHE_VERSION__', version).replace('__PRECACHE__', json.dumps(urls, indent=2))
    if '__CACHE_VERSION__' in sw or '__PRECACHE__' in sw:
        raise SystemExit('service worker markers were not replaced')
    with open(os.path.join(ROOT, 'sw.js'), 'w', encoding='utf-8') as f:
        f.write(sw)
    print('sw.js', version, len(urls), 'urls')


write_service_worker()
