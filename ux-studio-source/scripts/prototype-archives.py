"""Public source fingerprints; private ChatGPT file identity is never published."""
from pathlib import Path
import hashlib,json

def fingerprint(root,prototype):
    files={}
    for p in sorted((root/'assets').iterdir()):
        if p.is_file() and not p.name.startswith('guide-') and p.name!='size-guide-content.json':files['assets/'+p.name]=hashlib.sha256(p.read_bytes()).hexdigest()
    content=json.loads((root/'assets/size-guide-content.json').read_text())
    category=next((c for c in content['categories'].values() if c['prototypeId']==prototype['id']),None)
    if category:
        import re
        files['category-content']=hashlib.sha256(json.dumps({'category':category,'sources':{id:content['sources'][id] for id in category['sources']}},sort_keys=True,separators=(',',':')).encode()).hexdigest()
        for name in sorted(set(re.findall(r'guide-[a-zA-Z0-9-]+\.jpg',json.dumps(category)))):
            files['assets/'+name]=hashlib.sha256((root/'assets'/name).read_bytes()).hexdigest()
    for name in ['demo.html','demo.js','studio.css']:
        files['src/'+name]=hashlib.sha256((root/'src'/name).read_bytes()).hexdigest()
    files['catalogue-entry']=hashlib.sha256(json.dumps(prototype,sort_keys=True,separators=(',',':')).encode()).hexdigest()
    if prototype['path'].startswith('/p/'):
        for p in sorted((root/'assets/prototypes'/prototype['id']).rglob('*')):
            if p.is_file():files[p.relative_to(root).as_posix()]=hashlib.sha256(p.read_bytes()).hexdigest()
    else:
        model=json.loads((root/'src/demos.json').read_text())[prototype['id']]
        files['demo-model']=hashlib.sha256(json.dumps(model,sort_keys=True,separators=(',',':')).encode()).hexdigest()
    for name in ['build-pages.py','install_legacy.py']:
        files['scripts/'+name]=hashlib.sha256((root/'scripts'/name).read_bytes()).hexdigest()
    # Include the generator that supplies the PDP/tray shell.
    files['guide-builder']=hashlib.sha256((root/'scripts/build-guide-pages.py').read_bytes()).hexdigest()
    return hashlib.sha256(json.dumps(files,sort_keys=True,separators=(',',':')).encode()).hexdigest()

def verified(root,p):
    manifest=root/'data/archive-manifest.json'
    if not manifest.exists():return False
    receipt=json.loads(manifest.read_text()).get('prototypes',{}).get(p['id'],{})
    return receipt.get('savedInChatGPT') is True and receipt.get('fingerprint')==fingerprint(root,p) and len(receipt.get('archiveSha256',''))==64
