from pathlib import Path
import json,re,shutil,argparse
from install_legacy import apply_legacy
parser=argparse.ArgumentParser();parser.add_argument('--base-path',default='');parser.add_argument('--output',default='docs');args=parser.parse_args()
root=Path(__file__).resolve().parents[1];base='/'+args.base_path.strip('/') if args.base_path.strip('/') else '';out=root/args.output
if out.resolve() in [root.resolve(),(root/'assets').resolve(),(root/'src').resolve()]:raise ValueError('Unsafe output path')
# GitHub settings are the sole authority. Never overwrite them from the old Sites feed.
known={p['id']:p for p in json.loads((root/'src/catalogue.json').read_text())}
settings=json.loads((root/'data/gallery-settings.json').read_text())
if settings.get('version') != 1 or type(settings.get('revision')) is not int:raise ValueError('Invalid gallery settings')
visible=settings.get('visible')
if not isinstance(visible,list) or any(not isinstance(id,str) or id not in known for id in visible) or len(set(visible)) != len(visible):raise ValueError('Unreviewed or duplicate prototype ID')
for id in known:
 if not re.fullmatch(r'[a-z0-9-]+',id):raise ValueError('Invalid prototype ID')
public=[]
for id in visible:
 if not re.fullmatch(r'[a-z0-9-]+',id):raise ValueError('Invalid prototype ID')
 q={k:known[id][k] for k in ['id','title','bucket','description','path']};q['path']=base+q['path'];public.append(q)
catalogue={'revision':settings['revision'],'items':public}
shutil.rmtree(out,ignore_errors=True);out.mkdir(parents=True);(out/'data/demos').mkdir(parents=True);(out/'assets').mkdir()
# Only reviewed public assets; the static admin contains no credentials or private studio data.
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
for name in ['gallery.css','studio.css','admin.css']:(out/name).write_text((root/'src'/name).read_text())
t=(root/'src/gallery.js').read_text().replace("fetch('/api/catalogue')","fetch(SITE_BASE+'/data/catalogue.json')");(out/'gallery.js').write_text('const SITE_BASE='+json.dumps(base)+';\n'+t)
t=(root/'src/demo.js').read_text();t=t.replace("fetch('/api/demo/'+id)","fetch(SITE_BASE+'/data/demos/'+id+'.json')").replace("location.pathname.split('/').pop()","location.pathname.split('/').filter(Boolean).pop()");t=t.replace("fetch('/api/products?category=sofas')","fetch(SITE_BASE+'/data/products-sofas.json')");t=t.replace('Refresh live catalogue','Load catalogue examples').replace('Checking catalogue…','Loading examples…').replace('Live catalogue','Saved catalogue').replace('Live Next catalogue checked ','Catalogue examples captured ');t=t.replace('new Date(d.checked).toLocaleTimeString()',"new Date(d.checked).toLocaleDateString('en-GB')");(out/'demo.js').write_text('const SITE_BASE='+json.dumps(base)+';\n'+t)
admin=out/'admin';admin.mkdir();(admin/'index.html').write_text(rewrite_html((root/'src/admin.html').read_text()))
(out/'admin.js').write_text('const SITE_BASE='+json.dumps(base)+';\n'+(root/'src/admin.js').read_text())
ordered=list(dict.fromkeys(visible+list(known)))
import importlib.util
archive_spec=importlib.util.spec_from_file_location('archives',root/'scripts/prototype-archives.py');archives=importlib.util.module_from_spec(archive_spec);archive_spec.loader.exec_module(archives)
admin_items=[{'archiveReady':archives.verified(root,known[id]),**{k:known[id][k] for k in ['id','title','bucket','description']},'path':base+known[id]['path']} for id in ordered]
(out/'data/admin-catalogue.json').write_text(json.dumps({'settings':settings,'items':admin_items},ensure_ascii=False,indent=2))
# Homepage visibility never breaks a direct link already shared with the design team.
models=json.loads((root/'src/demos.json').read_text())
for p in known.values():
 original=known[p['id']]['path']
 if original.startswith('/p/'):
  src=root/'assets/prototypes'/p['id'];dest=out/'p'/p['id'];shutil.copytree(src,dest)
  for f in dest.rglob('*.html'):f.write_text(rewrite_html(apply_legacy(f.read_text(),p['id'],root)))
 elif original.startswith('/demo/'):
  id=p['id'];folder=out/'demo'/id;folder.mkdir(parents=True);(folder/'index.html').write_text(demo_html);(out/'data/demos'/f'{id}.json').write_text(json.dumps(models[id],ensure_ascii=False))
 else:raise ValueError('Unknown prototype path')
(out/'data/catalogue.json').write_text(json.dumps({'revision':catalogue.get('revision',0),'items':public},ensure_ascii=False,indent=2))
retired=root/'data/retired-prototypes.json'
(out/'data/retired-prototypes.json').write_text(retired.read_text() if retired.exists() else '{"items":[]}')
if (root/'data/products-sofas.json').exists():shutil.copy(root/'data/products-sofas.json',out/'data/products-sofas.json')
else:(out/'data/products-sofas.json').write_text(json.dumps({'source':'unavailable','products':[],'cards':[]}))
shutil.copy(root/'src/vercel.json',out/'vercel.json')
(out/'robots.txt').write_text('User-agent: *\nDisallow: /\n');(out/'.nojekyll').touch();(out/'404.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><title>Prototype unavailable</title><h1>This prototype is unavailable</h1><p><a href="'+base+'/">Return to the prototype gallery</a></p></html>')
import subprocess,sys
subprocess.run([sys.executable,str(root/'scripts/build-guide-pages.py'),'--base-path',base,'--output',str(out.resolve())],check=True)
print('Built',len(known),'shareable prototypes;',len(public),'gallery cards at',str(out),'with base path',base or '/')
