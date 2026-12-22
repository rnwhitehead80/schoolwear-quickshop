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
    if not isinstance(request, dict) or set(request) != {'version', 'baseRevision', 'visible'}:
        raise ValueError('Unexpected request fields.')
    if type(request['version']) is not int or request['version'] != 1:
        raise ValueError('Unsupported request version.')
    if type(request['baseRevision']) is not int or request['baseRevision'] != current['revision']:
        raise ValueError('The gallery has changed. Reload the admin and submit a new selection.')
    visible = request['visible']
    if not isinstance(visible, list) or len(visible) > len(known) or any(not isinstance(x, str) or x not in known for x in visible):
        raise ValueError('Selections may contain only reviewed public prototypes.')
    if len(set(visible)) != len(visible):
        raise ValueError('Duplicate prototype IDs.')
    return {'version': 1, 'revision': current['revision'] + 1, 'visible': visible,
            'updatedAt': datetime.now(timezone.utc).isoformat(), 'updatedBy': actor,
            'requestNumber': issue['number']}

def apply_event(root, event, repository, actor):
    path = root / 'data/gallery-settings.json'
    current = json.loads(path.read_text())
    known = {p['id'] for p in json.loads((root / 'src/catalogue.json').read_text())}
    result = parse_request(event, current, known, repository, actor)
    path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    return result

if __name__ == '__main__':
    import os
    root = Path(__file__).resolve().parents[1]
    event = json.loads(Path(os.environ['GITHUB_EVENT_PATH']).read_text())
    result = apply_event(root, event, os.environ['GITHUB_REPOSITORY'], os.environ['GITHUB_ACTOR'])
    print('Validated owner request:', len(result['visible']), 'visible prototypes; revision', result['revision'])
