"""Build the offline page and a redistributable source archive using Python 3."""
import json, zipfile, base64
from pathlib import Path
root = Path(__file__).resolve().parent
def read(name):
    return (root / name).read_text(encoding='utf-8')

data = {p.stem:json.loads(read(p)) for p in sorted((root/'data').glob('*.json')) if p.stem != 'route17'}
for v in data['visitors']:
    assert v['item'] in data['items'] and v['visit'] in ('drop','claim')
assert not data['rules'][-1]['if']
assert all(r['action'] in ('store','give','burn') for r in data['rules'])
assert all(v['item'] in data['items'] and data['items'][v['item']]['uv'] in ('lock','loop','clean') for v in data['visitors'])
assert len(set(event['after'] for event in data['events']))==len(data['events'])
for event in data['events']:
    assert 0 < event['after'] < len(data['visitors'])
    assert event['code'] and all(x in [1,2,3,4] for x in event['code'])
# Retain the font and engine licences in the single-file distribution, too.
licences='\n'.join(read(f) for f in sorted((root/'vendor').glob('*.txt')))
def inline(s):
    return s.replace('</script', r'<\/script')
page = read('src/page.html').replace('/*CSS*/',read('src/style.css'))
for face in ['oswald','golostext']:
    page=page.replace('@'+face+'@',base64.b64encode((root/'vendor'/(face+'.woff2')).read_bytes()).decode())
page = page.replace('/*ENGINE*/',inline(read('vendor/three.min.js')))
page = page.replace('/*DATA*/',inline(json.dumps(data,ensure_ascii=False,indent=2)))
# Route 17 is deliberately outside db: byte-for-byte identical 2.0 save signatures.
route=json.loads(read('data/route17.json'))
assert all(len(link['pair'])==2 and set(link['pair']) <= {o['id'] for o in route['sites']} for link in route['links'])
assets={f.stem:'data:'+('image/webp' if f.suffix=='.webp' else 'audio/wav')+';base64,'+base64.b64encode(f.read_bytes()).decode() for f in sorted((root/'art').iterdir()) if f.suffix in ('.wav','.webp')}
addon='const dossier='+inline(json.dumps(route,ensure_ascii=False))+';const media17='+json.dumps(assets)+';\n'
page = page.replace('/*GAME*/',addon+'\n'.join(read('src/'+m+'.js') for m in ['scene','models','decor','sound','finish17','platform17','game']))
page=page.replace('</body>', '<!--\n'+licences.replace('--','- -')+'\n-->\n</body>')
(root/'index.html').write_text(page,encoding='utf-8')
with zipfile.ZipFile(root/'LostFound.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
    for mask in ('index.html','README.md','build.py','src/*','vendor/*','data/*','art/*'):
        for f in sorted(root.glob(mask)):
            z.write(f,'LostFound/'+str(f.relative_to(root)))
