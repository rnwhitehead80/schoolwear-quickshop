const SITE_BASE="/schoolwear-quickshop/ux-studio";
'use strict';
const $=s=>document.querySelector(s), E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const REPO='rnwhitehead80/schoolwear-quickshop';
let items=[],settings=null,selected=new Set(),retire=new Set(),pending=null,loading=false;
try{pending=JSON.parse(sessionStorage.getItem('ux-gallery-pending')||'null')}catch{}
const same=(a,b)=>a.size===b.size&&[...a].every(x=>b.has(x));
const dirty=()=>settings&&(!same(selected,new Set(settings.visible))||retire.size>0);
function status(text,error=false){$('#status').textContent=text;$('#status').classList.toggle('error',error)}
function filtered(){const q=$('#search').value.trim().toLowerCase(),b=$('#bucket').value,v=$('#visibility').value;return items.filter(p=>(!b||p.bucket===b)&&(!q||[p.id,p.title,p.description,p.bucket].join(' ').toLowerCase().includes(q))&&(v==='all'||selected.has(p.id)===(v==='visible')))}
function render(){
 const rows=filtered(),published=new Set(settings?.visible||[]),changed=items.filter(p=>selected.has(p.id)!==published.has(p.id)||retire.has(p.id));
 $('#resultCount').textContent=rows.length+' of '+items.length+' prototypes';$('#empty').hidden=rows.length!==0;
 $('#list').innerHTML=rows.map(p=>'<article class="prototype-row'+(selected.has(p.id)!==published.has(p.id)?' changed':'')+'"><div><span class="badge">'+E(p.bucket)+'</span><h2>'+E(p.title)+'</h2><p>'+E(p.description)+'</p><a class="prototype-link" href="'+E(p.path)+'" target="_blank" rel="noopener noreferrer">Open shareable prototype</a><p class="archive-state">'+(retire.has(p.id)?'Queued for removal from hosting':p.archiveReady?'Current source saved in ChatGPT':'A current ChatGPT archive is needed before removal')+'</p><button type="button" class="secondary" data-retire="'+E(p.id)+'" '+(!p.archiveReady?'disabled':'')+'>'+(retire.has(p.id)?'Keep prototype hosted':'Archive & remove from hosting…')+'</button></div><label class="visibility-toggle"><input type="checkbox" data-id="'+E(p.id)+'" aria-label="Show '+E(p.title)+' in gallery" '+(selected.has(p.id)?'checked':'')+'><span>'+(selected.has(p.id)?'Shown':'Hidden')+'</span></label></article>').join('');
 $('#selectedCount').textContent=selected.size+' of '+items.length+' visible';$('#changes').textContent=changed.length?changed.length+' unsaved change'+(changed.length===1?'':'s'):'Selection matches the published gallery';
 $('#publish').disabled=loading||!changed.length;$('#reset').disabled=loading||!changed.length;$('#showResults').disabled=loading||!rows.length;$('#hideResults').disabled=loading||!rows.length;
}
async function load(reset=false){
 if(loading)return;loading=true;$('#refresh').disabled=true;const hadSettings=!!settings,wasDirty=dirty();
 try{
  const r=await fetch(SITE_BASE+'/data/admin-catalogue.json?check='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('Could not load the published selection.');
  const d=await r.json();if(!Array.isArray(d.items)||!Array.isArray(d.settings?.visible))throw Error('Invalid published catalogue.');
  const oldRevision=settings?.revision,oldBucket=$('#bucket').value;settings=d.settings;items=d.items;
  if(!hadSettings||reset||!wasDirty)selected=new Set(settings.visible);
  $('#bucket').innerHTML='<option value="">All categories</option>'+[...new Set(items.map(p=>p.bucket))].sort().map(b=>'<option>'+E(b)+'</option>').join('');$('#bucket').value=[...$('#bucket').options].some(o=>o.value===oldBucket)?oldBucket:'';
  if(pending&&settings.revision>pending.baseRevision&&same(new Set(settings.visible),new Set(pending.visible))&&!(pending.retire||[]).some(id=>items.some(p=>p.id===id))){pending=null;sessionStorage.removeItem('ux-gallery-pending');selected=new Set(settings.visible);retire.clear();status('Published successfully. The gallery now shows your selection.');}
  else if(pending&&settings.revision>pending.baseRevision){status('A newer selection was published. Discard your changes to reload it before submitting again.',true);}
  else if(oldRevision!==undefined&&oldRevision!==settings.revision&&wasDirty&&!reset){status('The published selection changed. Review your draft against revision '+settings.revision+' before publishing.',true);}
  else if(pending){status('Request prepared. Submit it on GitHub to publish. If already submitted, allow a few minutes and check again.');}
  else status('Published revision '+settings.revision+' · '+new Date(settings.updatedAt).toLocaleString('en-GB')+'. Your changes stay as a draft until confirmed on GitHub.');
 }catch(e){status(e.message+' Refresh to try again.',true)}finally{loading=false;$('#refresh').disabled=false;if(settings)render();}
}
$('#list').addEventListener('change',e=>{const id=e.target.dataset.id;if(!id)return;if(e.target.checked&&!retire.has(id))selected.add(id);else selected.delete(id);render();const input=$('#list').querySelector('[data-id="'+CSS.escape(id)+'"]');input?.focus();});
for(const id of ['search','bucket','visibility'])$('#'+id).addEventListener(id==='search'?'input':'change',render);
$('#list').addEventListener('click',e=>{const id=e.target.closest('[data-retire]')?.dataset.retire;if(!id)return;if(retire.has(id)){retire.delete(id)}else{retire.add(id);selected.delete(id)}render();status('Review the hosting removal before continuing to GitHub. ChatGPT retains the verified archive; older Git and deployment history can retain earlier versions.');});
$('#showResults').addEventListener('click',()=>{filtered().filter(p=>!retire.has(p.id)).forEach(p=>selected.add(p.id));render()});
$('#hideResults').addEventListener('click',()=>{filtered().forEach(p=>selected.delete(p.id));render()});
$('#reset').addEventListener('click',()=>{selected=new Set(settings.visible);retire.clear();pending=null;sessionStorage.removeItem('ux-gallery-pending');render();status('Draft discarded. The published selection is restored.');});
$('#refresh').addEventListener('click',()=>load());
$('#cancel').addEventListener('click',()=>$('#review').close());
$('#publish').addEventListener('click',()=>{
 if(!dirty())return;
 const published=new Set(settings.visible),changes=items.filter(p=>selected.has(p.id)!==published.has(p.id)||retire.has(p.id));
 $('#reviewCount').textContent=selected.size+' of '+items.length+' prototypes will be visible.'+(selected.size===0?' The public gallery will be empty.':'');
 $('#reviewChanges').innerHTML=changes.map(p=>'<li>'+E(retire.has(p.id)?'Remove from GitHub & active Vercel hosting: ':selected.has(p.id)?'Show: ':'Hide: ')+E(p.title)+'</li>').join('');
 const request={version:2,baseRevision:settings.revision,visible:items.filter(p=>selected.has(p.id)&&!retire.has(p.id)).map(p=>p.id),retire:[...retire]};
 const body='Publish '+request.visible.length+' of '+items.length+' reviewed prototypes.\n\n<!-- ux-gallery-request-v1 -->\n```json\n'+JSON.stringify(request)+'\n```\n\nSubmitted from the GitHub Pages admin. Only the gallery owner may publish.';
 const url=new URL('https://github.com/'+REPO+'/issues/new');url.searchParams.set('title','Publish UX gallery selection');url.searchParams.set('body',body);
 $('#confirm').href=url.href;$('#confirm').onclick=()=>{pending=request;try{sessionStorage.setItem('ux-gallery-pending',JSON.stringify(pending))}catch{}$('#review').close();status('Request prepared. In GitHub, click Create issue (or Submit new issue) to publish. Return here to check publication.');};
 $('#review').showModal();
});
window.addEventListener('beforeunload',e=>{if(dirty()&&!pending){e.preventDefault();e.returnValue=''}});
setInterval(()=>{if(pending&&!document.hidden)load()},20000);
if(new URLSearchParams(location.search).get('prototype'))$('#search').value=new URLSearchParams(location.search).get('prototype');
load();
