"""Close a request only after its exact selection is live on GitHub Pages."""
from pathlib import Path
import os, json, time, urllib.request, subprocess
root=Path(__file__).resolve().parents[1]
expected=json.loads((root/'data/gallery-settings.json').read_text())
url='https://rnwhitehead80.github.io/schoolwear-quickshop/ux-studio/data/admin-catalogue.json'
for attempt in range(60):
    try:
        with urllib.request.urlopen(url+'?publish='+str(time.time_ns()),timeout=20) as r:
            actual=json.loads(r.read())['settings']
        if actual == expected:
            print('Verified public deployment: revision',actual['revision'])
            event=json.loads(Path(os.environ['GITHUB_EVENT_PATH']).read_text())
            if os.environ['GITHUB_EVENT_NAME']=='issues':
                number=int(event['issue']['number'])
                subprocess.run(['gh','api','--method','PATCH',f"repos/{os.environ['REPOSITORY']}/issues/{number}",'-f','state=closed','-f','state_reason=completed'],check=True,stdout=subprocess.DEVNULL)
            break
    except (OSError,ValueError,KeyError):
        pass
    time.sleep(10)
else:
    raise SystemExit('The requested revision is not live yet. The request remains open; inspect the Pages deployment and rerun this workflow if needed.')
