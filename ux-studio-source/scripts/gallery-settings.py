"""Validate owner-authorised publishing requests. Never execute issue text."""
import json, re
from datetime import datetime, timezone
from pathlib import Path

REPOSITORY = 'rnwhitehead80/schoolwear-quickshop'
OWNER_ID = 345174031
TITLE = 'Publish UX gallery selection'
MARKER = r'<!-- ux-gallery-request-v1 -->\s*```json\s*(.*?)\s*```'

def parse_request(event, current, known, repository, actor):
    if repository != REPOSITORY or actor != 'rnwhitehead80':
        raise ValueError('Only Richard’s GitHub account can publish this gallery.')
    issue, sender = event.get('issue', {}), event.get('sender', {})
    if sender.get('id') != OWNER_ID or issue.get('user', {}).get('id') != OWNER_ID:
        raise ValueError('The request author and sender must be the gallery owner.')
    if event.get('action') not in ('opened', 'edited', 'reopened') or issue.get('state') != 'open' or 'pull_request' in issue:
        raise ValueError('Expected an open gallery publishing request.')
    if issue.get('title') != TITLE:
        raise ValueError('Unexpected request title.')
    matches = re.findall(MARKER, issue.get('body') or '', re.S)
    if len(matches) != 1 or len(matches[0]) > 12000:
        raise ValueError('The request must contain exactly one valid selection payload.')
    request = json.loads(matches[0])
    if not isinstance(request, dict) or set(request) not in ({'version', 'baseRevision', 'visible'},{'version','baseRevision','visible','retire'}):
        raise ValueError('Unexpected request fields.')
    if type(request['version']) is not int or request['version'] not in (1,2):
        raise ValueError('Unsupported request version.')
    if type(request['baseRevision']) is not int or request['baseRevision'] != current['revision']:
        raise ValueError('The gallery has changed. Reload the admin and submit a new selection.')
    visible = request['visible']
    if not isinstance(visible, list) or len(visible) > len(known) or any(not isinstance(x, str) or x not in known for x in visible):
        raise ValueError('Selections may contain only reviewed public prototypes.')
    if len(set(visible)) != len(visible):
        raise ValueError('Duplicate prototype IDs.')
    retire=request.get('retire',[])
    if not isinstance(retire,list) or any(not isinstance(x,str) or x not in known or x in visible for x in retire) or len(retire)!=len(set(retire)):raise ValueError('Invalid retirement list; remove retired items from the visible selection.')
    return {'version': 1, 'retire':retire, 'revision': current['revision'] + 1, 'visible': visible,
            'updatedAt': datetime.now(timezone.utc).isoformat(), 'updatedBy': actor,
            'requestNumber': issue['number']}

def retire_prototypes(root,ids):
    import importlib.util,shutil
    spec=importlib.util.spec_from_file_location('archives',root/'scripts/prototype-archives.py');archives=importlib.util.module_from_spec(spec);spec.loader.exec_module(archives)
    path=root/'src/catalogue.json';catalogue=json.loads(path.read_text());byid={p['id']:p for p in catalogue}
    # Verify every archive before any filesystem mutation. A changed source requires a new ChatGPT backup.
    for id in ids:
        if id not in byid or not archives.verified(root,byid[id]):raise ValueError('No verified current ChatGPT archive for '+id+'. Ask ChatGPT to archive the latest source first.')
    models_path=root/'src/demos.json';models=json.loads(models_path.read_text())
    content_path=root/'assets/size-guide-content.json';content=json.loads(content_path.read_text());removed_images=set()
    for key,c in list(content['categories'].items()):
        if c['prototypeId'] in ids:
            import re
            removed_images.update(re.findall(r'guide-[a-zA-Z0-9-]+\.jpg',json.dumps(c)));del content['categories'][key]
    for id in ids:
        folder=root/'assets/prototypes'/id
        if folder.exists():shutil.rmtree(folder)
        models.pop(id,None)
    catalogue=[p for p in catalogue if p['id'] not in ids]
    actually_removed=[]
    for image in removed_images:
        if image not in json.dumps(content['categories']):
            if isinstance(content.get('imageProvenance'),dict):content['imageProvenance'].pop(image,None)
            elif isinstance(content.get('imageProvenance'),list):content['imageProvenance']=[x for x in content['imageProvenance'] if image not in json.dumps(x)]
            actually_removed.append(image)
            image_path=root/'assets'/image
            if image_path.exists():image_path.unlink()
    content_path.write_text(json.dumps(content,ensure_ascii=False,indent=2)+'\n');models_path.write_text(json.dumps(models,ensure_ascii=False,indent=2)+'\n');path.write_text(json.dumps(catalogue,ensure_ascii=False,indent=2)+'\n')
    ledger=root/'data/retired-prototypes.json';old=json.loads(ledger.read_text()) if ledger.exists() else {'items':[]}
    old['items'] += [{'id':id,'path':byid[id]['path'],'removedAssets':actually_removed,'removedAt':datetime.now(timezone.utc).isoformat()} for id in ids]
    ledger.write_text(json.dumps(old,indent=2)+'\n')

def apply_event(root, event, repository, actor):
    path = root / 'data/gallery-settings.json'
    current = json.loads(path.read_text())
    known = {p['id'] for p in json.loads((root / 'src/catalogue.json').read_text())}
    result = parse_request(event, current, known, repository, actor)
    retire=result.pop('retire',[])
    if retire:retire_prototypes(root,retire)
    path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    return result

if __name__ == '__main__':
    import os
    root = Path(__file__).resolve().parents[1]
    event = json.loads(Path(os.environ['GITHUB_EVENT_PATH']).read_text())
    result = apply_event(root, event, os.environ['GITHUB_REPOSITORY'], os.environ['GITHUB_ACTOR'])
    print('Validated owner request:', len(result['visible']), 'visible prototypes; revision', result['revision'])
