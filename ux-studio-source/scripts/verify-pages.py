from pathlib import Path
import json,argparse,html,re,sys,urllib.parse
p=argparse.ArgumentParser();p.add_argument('--directory',default='docs');p.add_argument('--base-path',default='');args=p.parse_args();root=Path(__file__).resolve().parents[1];out=(root/args.directory).resolve();base='/'+args.base_path.strip('/') if args.base_path.strip('/') else '';catalogue=json.loads((out/'data/catalogue.json').read_text());errors=[]
def resolve(url,file):
 if '${' in url:return None
 if not url or url.startswith(('#','http:','https:','data:','blob:','mailto:','tel:','javascript:','//')):return None
 path=urllib.parse.unquote(url.split('#')[0].split('?')[0])
 if path.startswith('/'):
  if base and not(path==base or path.startswith(base+'/')):errors.append(str(file.relative_to(out))+': wrong base '+path);return None
  path=path[len(base):];return out/path.lstrip('/')
 return file.parent/path
for f in out.rglob('*.html'):
 t=f.read_text()
 for match in re.finditer(r'(?:href|src)\s*=\s*([\"\'])([^\"\']+)\1',t):
  url=html.unescape(match[2]);target=resolve(url,f)
  if target is not None and not target.exists():errors.append(str(f.relative_to(out))+': missing '+url)
for row in json.loads((out/'data/admin-catalogue.json').read_text())['items']:
 target=resolve(row['path'],out/'index.html')
 if not target or not target.exists():errors.append('Missing prototype '+row['id'])
for f in [out/'gallery.js',out/'demo.js',out/'admin.js']:
 t=f.read_text()
 for bad in ['chatgpt.site','/api/catalogue','/api/demo/','/api/products?']:
  if bad in t:errors.append('Unexpected runtime dependency: '+str(f.name)+' '+bad)
for f in out.rglob('*'):
 if not f.is_file() or f.suffix not in ['.html','.js','.css','.json','.svg']:continue
 t=html.unescape(f.read_text(errors='ignore'))
 for bad in ['rn_whitehead@hotmail.com','richard@next.co.uk','eu.sierra.chat','OGDh1KkBnJ','sierra-unexpected-end-20261222','GALLERY_SYNC_SECRET','PRIVATE_KEY']:
  if bad in t:errors.append('Private content: '+str(f.relative_to(out)))
for bad in ['worker','drizzle','.openai','source/sierra-audit.json']:
 if (out/bad).exists():errors.append('Private route present: '+bad)
assert not errors,'\n'.join(errors[:25]);print('Verified',len(json.loads((out/'data/admin-catalogue.json').read_text())['items']),'shareable routes;',len(catalogue['items']),'gallery cards, local asset links, base paths, sanitisation and no blocked runtime host.')
