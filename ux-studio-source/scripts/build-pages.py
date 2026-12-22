from pathlib import Path
import json,re,shutil,argparse,urllib.request,urllib.error
parser=argparse.ArgumentParser();parser.add_argument('--base-path',default='');parser.add_argument('--output',default='docs');parser.add_argument('--refresh-catalogue',action='store_true');args=parser.parse_args()
root=Path(__file__).resolve().parents[1];base='/'+args.base_path.strip('/') if args.base_path.strip('/') else '';out=root/args.output
if out.resolve() in [root.resolve(),(root/'assets').resolve(),(root/'src').resolve()]:raise ValueError('Unsafe output path')
catalogue=json.loads((root/'data/catalogue-snapshot.json').read_text())
if args.refresh_catalogue:
 try:
  with urllib.request.urlopen('https://next-ux-prototypes.rn-whitehead.chatgpt.site/api/catalogue',timeout=20) as r:fresh=json.loads(r.read())
  if not isinstance(fresh.get('items'),list):raise ValueError('Invalid source catalogue')
  catalogue=fresh
 except Exception:
  previous=out/'data/catalogue.json'
  if previous.exists():catalogue=json.loads(previous.read_text());print('Keeping the last published selection; update source unavailable.')
  else:print('Using the checked-in public selection snapshot; update source unavailable.')
known={p['id']:p for p in json.loads((root/'src/catalogue.json').read_text())};public=[]
for p in catalogue['items']:
 if p['id'] not in known:continue
 if not re.fullmatch(r'[a-z0-9-]+',p['id']):raise ValueError('Invalid prototype ID')
 q={k:known[p['id']][k] for k in ['id','title','bucket','description','path']};q['path']=base+q['path'];public.append(q)
shutil.rmtree(out,ignore_errors=True);out.mkdir(parents=True);(out/'data/demos').mkdir(parents=True);(out/'assets').mkdir()
# These are the only top-level assets included; no Workers, studio data, admin or credentials.
for f in (root/'assets').iterdir():
 if f.is_file():shutil.copy(f,out/'assets'/f.name)
def rewrite_html(text):
 def attr(m):
  prefix,quote,url=m.groups()
  if url.startswith('/') and not url.startswith('//'):return prefix+quote+base+url+quote
  return m.group(0)
 return re.sub(r'((?:href|src|action)\s*=\s*)([\"\'])(/[^\"\']*)\2',attr,text)
for name in ['index.html','demo.html']:
 t=rewrite_html((root/'src'/name).read_text())
 if name=='index.html':(out/name).write_text(t)
 else:demo_html=t
for name in ['gallery.css','studio.css']:(out/name).write_text((root/'src'/name).read_text())
t=(root/'src/gallery.js').read_text().replace("fetch('/api/catalogue')","fetch(SITE_BASE+'/data/catalogue.json')");(out/'gallery.js').write_text('const SITE_BASE='+json.dumps(base)+';\n'+t)
t=(root/'src/demo.js').read_text();t=t.replace("fetch('/api/demo/'+id)","fetch(SITE_BASE+'/data/demos/'+id+'.json')").replace("location.pathname.split('/').pop()","location.pathname.split('/').filter(Boolean).pop()");t=t.replace("fetch('/api/products?category=sofas')","fetch(SITE_BASE+'/data/products-sofas.json')");t=t.replace('Refresh live catalogue','Load catalogue examples').replace('Checking catalogue…','Loading examples…').replace('Live catalogue','Saved catalogue').replace('Live Next catalogue checked ','Catalogue examples captured ');t=t.replace('new Date(d.checked).toLocaleTimeString()',"new Date(d.checked).toLocaleDateString('en-GB')");(out/'demo.js').write_text('const SITE_BASE='+json.dumps(base)+';\n'+t)
models=json.loads((root/'src/demos.json').read_text());visible_ids={p['id'] for p in public}
for p in public:
 original=known[p['id']]['path']
 if original.startswith('/p/'):
  src=root/'assets/prototypes'/p['id'];dest=out/'p'/p['id'];shutil.copytree(src,dest)
  for f in dest.rglob('*.html'):f.write_text(rewrite_html(f.read_text()))
 elif original.startswith('/demo/'):
  id=p['id'];folder=out/'demo'/id;folder.mkdir(parents=True);(folder/'index.html').write_text(demo_html);(out/'data/demos'/f'{id}.json').write_text(json.dumps(models[id],ensure_ascii=False))
 else:raise ValueError('Unknown prototype path')
(out/'data/catalogue.json').write_text(json.dumps({'revision':catalogue.get('revision',0),'items':public},ensure_ascii=False,indent=2))
if (root/'data/products-sofas.json').exists():shutil.copy(root/'data/products-sofas.json',out/'data/products-sofas.json')
else:(out/'data/products-sofas.json').write_text(json.dumps({'source':'unavailable','products':[],'cards':[]}))
(out/'robots.txt').write_text('User-agent: *\nDisallow: /\n');(out/'.nojekyll').touch();(out/'404.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><title>Prototype unavailable</title><h1>This prototype is unavailable</h1><p><a href="'+base+'/">Return to the prototype gallery</a></p></html>')
print('Built',len(public),'static prototypes at',str(out),'with base path',base or '/')
