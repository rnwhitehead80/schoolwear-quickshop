"""Assemble reviewed static prototypes from public product snapshots and Fabric assets."""
from pathlib import Path
import json,shutil,urllib.request

root=Path(__file__).resolve().parents[1]
checks=Path('/workspace/scratch/fa0c33b24edc/optimisation-product-checks')
products=[]
for code in ['W02532','W10760']:
 d=json.loads((checks/(code+'.json')).read_text());s=d['data']['style'];i=s['item']
 image='../bag-budget-edit/trousers.jpg' if code=='W02532' else '../../assets/optimisation-trousers-brown.jpg'
 products.append({'id':code,'title':i['itemTitle'],'colour':i['colour'],'category':'trousers','price':i['price']['price']['minPrice'],'sizes':[x['displaySize'] for x in i.get('options',[])],'image':image,'url':'https://www.next.co.uk/style/'+s['styleNumber'].lower()+'/'+code.lower(),'description':i.get('itemDescription',{}).get('composition',''),'source':'https://api.nextdirect.com/api/product-aggregator/aggregator/'+code,'captured':'2026-12-22','availability':'Snapshot only. Purchasability is simulated.'})
 if code=='W10760':
  media=sorted(i['media'],key=lambda x:int(x['id']));hero=next((m for m in media if m.get('isHeroImage')),media[0]);u='https://xcdn.next.co.uk/common/items/default/default/itemimages/3_4Ratio/product/lge/'+hero['name']+'.jpg?im=Resize,width=640'
  (root/'assets/optimisation-trousers-brown.jpg').write_bytes(urllib.request.urlopen(u,timeout=30).read());products[-1]['imageSource']=u
sofa=json.loads((root/'assets/prototypes/homeware-measure-match/data.json').read_text())['products'][0]
products.append({'id':sofa['id'],'title':sofa['title'],'colour':sofa['colour'],'category':'sofa','price':sofa['price'],'sizes':['3 seater'],'image':'../homeware-measure-match/stamford.jpg','url':sofa['url'],'description':'Chunky Weave in Mid Natural with Large Square Angle Brushed Brass feet. Configuration shown in the 22 December catalogue snapshot.','dimensions':{k:sofa[k] for k in ['width','depth','height']},'source':sofa['source'],'imageSource':sofa['imageSource'],'captured':'2026-12-22','availability':'Snapshot only. Purchasability is simulated.'})
products.append({'id':'F69976','title':'Ecru Oversized Heavyweight Cotton Rich Crew Neck Sweatshirt','colour':'Ecru','category':'sweatshirt','price':11,'sizes':['Medium'],'image':'../bag-budget-edit/ecru.jpg','url':'https://www.next.co.uk/style/su663129/f69976','description':'Public product snapshot used as an optional example addition.','source':'https://www.next.co.uk/style/su663129/f69976','captured':'2026-12-22','availability':'Representative size and simulated purchasability.'})
(root/'assets/optimisation-products.json').write_text(json.dumps({'captured':'2026-12-22','market':'GB','currency':'GBP','status':'Public product snapshots. Not live stock or delivery. Local simulated bag and account actions.','delivery':'£4.95 fashion and £30 furniture are illustrative fees. Mixed bags and unavailable quotes remain unknown.','products':products},indent=2))
icon_root=Path('/home/agent/.codex/skills/remote-skills/skill-6ad72d4ab6d481919cafb81430167153')
shutil.copyfile(icon_root/'icons/logotype/next-default.svg',root/'assets/optimisation-next-logo.svg')
styles={'body,button,input,select':'global-body-1','h1,.price':'global-h1','h2':'global-h2','h3':'global-h3','.primary,.outlined':'component-button-medium','.prototype-label,.helper,.cost-note,.sample-note,.product-code,.secure-note,.site-footer,.review-actions,.review-title select,.breadcrumbs':'global-body-2','.chip':'component-chip','.field-label':'component-input-label-1','input,select':'component-input-text'}
props=['font-family','font-weight','text-transform','text-decoration','font-size','letter-spacing','line-height','font-style']
css='\n/* Complete Fabric typography styles. */\n'
for selector,style in styles.items():
 css+=selector+'{'+''.join(p+':var(--'+style+'-'+p+')'+(',system-ui,sans-serif' if p=='font-family' else '')+';' for p in props)+'}\n'
stylefile=root/'assets/optimisation-lab.css';text=stylefile.read_text();text=text.split('/* Complete Fabric typography styles. */')[0];stylefile.write_text(text+css)
items=[('05','test-05-applied-filters','Test 05: Visible applied filters','Browse & navigation','Remove individual filter chips, clear selections and review exact sample counts. Control and variant share the same filters.'),('10','test-10-delivery-clarity','Test 10: Earlier delivery clarity','PDP & discovery','Compare delivery information in an accordion with a summary beside the purchase decision. Explore furniture, fashion and unknown-fee states.'),('14','test-14-checkout-prominence','Test 14: Checkout prominence','Bag & checkout','Edit sizes and quantities, save or remove with undo, and compare recommendation prominence before continuing to example checkout.'),('18','test-18-account-entry','Test 18: Clearer account-entry next steps','Bag & checkout','Compare account-entry wording and explore example sign-in, registration, recovery, rejection and service-error journeys.')]
catalog=json.loads((root/'src/catalogue.json').read_text())
for num,slug,title,bucket,description in items:
 folder=root/'assets/prototypes'/slug;folder.mkdir(exist_ok=True)
 html=f'''<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>{title} | Next UX Studio</title><link rel="stylesheet" href="../../assets/next-theme.css"><link rel="stylesheet" href="../../assets/fonts.css"><link rel="stylesheet" href="../../assets/optimisation-lab.css"></head><body data-test="{num}"><a class="skip-link" href="#main">Skip to prototype</a><div id="app"></div><dialog id="drawer" aria-labelledby="dialog-title"></dialog><div id="announcer" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div><div id="toast" role="status" hidden></div><script src="../../assets/optimisation-lab.js" defer></script></body></html>'''
 (folder/'index.html').write_text(html)
 entry={'id':slug,'title':title,'description':description,'path':'/p/'+slug+'/','visible':False,'featured':False,'bucket':bucket,'evidenceStatus':'Design hypothesis. Illustrative control awaiting current UK mobile validation.','sources':['/assets/optimisation-products.json'],'designerBrief':'/assets/optimisation-handoff.md','preview':'Embedded interactive page','customerBenefit':'See in-page design brief. Hypothesis, not measured uplift.','businessBenefit':'Conversion and reducing avoidable exits. Hypothesis, not measured uplift.','risks':'Product freshness, data accuracy, route eligibility and accessible interaction. See designer handoff.'}
 catalog=[c for c in catalog if c['id']!=slug];catalog.append(entry)
(root/'src/catalogue.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n')
print('Assembled four Next Fabric prototypes with public product snapshots.')
