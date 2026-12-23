'use strict';
const $=s=>document.querySelector(s);
const fixtures=[
 ['1.2k have favourited this item','favourite-m-active','Popularity'],
 ['75 people have purchased this item this week','parcel-m-default','Recent purchases'],
 ['176 customers have this item in their bag','bag-m-default','Active bags'],
 ['This is a low returned item','check-m-default','Return reassurance'],
 ['Hurry, stock running low','warning-s-default','Scarcity — review required'],
 ['97% say this jacket is true to size','fit-wide-s-default','Fit confidence — illustrative'],
 ['92% of reviewers recommend this jacket','check-m-default','Recommendation'],
 ['50 customers have reviewed this jacket','star-rounded-m-default','Review volume'],
 ['Top 10 most purchased jackets this week','sale-m-default','Category ranking'],
 ['250 people viewed this item in the last 24 hours','account-m-default','Recent interest']
];
const images=['H79742s','H79742s2','H79742s3','H79742s4','H79742s5','H79742s6','H79742s7','H79742s8','H79742s9'];
const proof=$('#proof'), text=$('#proofText'), icon=$('#proofUse'), list=$('#messages'), state=$('#state'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let selected=0, current=0, paused=false, hidden=false, timer=null, epoch=0, enabled=fixtures.map(()=>true), icons=fixtures.map(()=>true), bag=0, fav=false;
function renderList(){list.textContent='';fixtures.forEach((msg,i)=>{const row=document.createElement('div');row.className='msg';row.dataset.index=i;
 const pick=document.createElement('button');pick.className='pick';pick.type='button';pick.innerHTML='<span class="num">'+String(i+1).padStart(2,'0')+'</span><span>'+msg[0]+'<span class="kind">'+msg[2]+'</span></span>';pick.setAttribute('aria-label','Preview message '+(i+1)+': '+msg[0]);pick.onclick=()=>{selected=i;paused=false;hidden=false;start()};
 row.append(pick);for(const [key,label,arr] of [['rotate','Rotate',enabled],['icon','Icon',icons]]){const wrap=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=arr[i];input.dataset.kind=key;input.dataset.index=i;input.setAttribute('aria-label',label+' for message '+(i+1));input.onchange=()=>{arr[i]=input.checked;if(key==='icon'&&i===current)show(current);if(key==='rotate'&&$('#mode').value==='rotate')start()};wrap.append(input,label);row.append(wrap)}list.append(row)})}
function clear(){clearTimeout(timer);timer=null;epoch++}
function hold(){const h=$('#hold').value;if(h==='always')return Infinity;if(h==='custom'){let n=Number($('#holdSecs').value);if(!Number.isFinite(n))n=5;return Math.min(60,Math.max(1,n))*1000}return Number(h)*1000}
function fade(){return reduced.matches?0:Number($('#fade').value)}
function show(i){current=i;text.textContent=fixtures[i][0];icon.setAttribute('href','icons.svg#'+fixtures[i][1]);proof.classList.toggle('icon-off',!icons[i]);list.querySelectorAll('.msg').forEach((r,j)=>{r.classList.toggle('active',j===i);r.querySelector('.pick').setAttribute('aria-pressed',String(j===i))});status()}
function status(){state.textContent=(hidden?'Messages hidden':('Message '+(current+1)+' of 10 · '+(paused?'paused':hold()===Infinity?'always on':reduced.matches?'reduced motion / static':$('#mode').value==='rotate'?'rotating':'repeating')));$('#pause').textContent=paused?'Resume':'Pause';$('#hide').textContent=hidden?'Show message':'Hide message';$('#customHold').hidden=$('#hold').value!=='custom'}
function phase(x){proof.dataset.phase=x;proof.setAttribute('aria-hidden',String(x==='hide'||hidden));proof.style.transitionDuration=fade()+'ms'}
function nextIndex(i,dir=1){let n=i;for(let k=0;k<fixtures.length;k++){n=(n+dir+fixtures.length)%fixtures.length;if(enabled[n])return n}return -1}
function schedule(fn,ms,e){timer=setTimeout(()=>{if(e===epoch&&!paused&&!hidden)fn()},ms)}
function cycle(i,e){show(i);phase('show');schedule(()=>{phase('hide');schedule(()=>{const n=$('#mode').value==='rotate'?nextIndex(current):selected;if(n>=0)cycle(n,e);else{state.textContent='No rotating messages selected';proof.setAttribute('aria-hidden','true')}},fade()+Number($('#gap').value),e)},fade()+hold(),e)}
function start(){clear();status();if(hidden){phase('hide');return}let i=selected;if($('#mode').value==='rotate'&&hold()!==Infinity&&!enabled[i])i=nextIndex(i);if(i<0){phase('hide');state.textContent='No rotating messages selected';return}show(i);if(paused||hold()===Infinity||reduced.matches){phase('show');return}phase('hide');const e=epoch;schedule(()=>cycle(i,e),Math.max(20,fade()),e)}
function manual(dir){selected=(current+dir+fixtures.length)%fixtures.length;$('#mode').value='single';hidden=false;paused=false;start()}
$('#prev').onclick=()=>manual(-1);$('#next').onclick=()=>manual(1);
$('#pause').onclick=()=>{if(hidden){hidden=false;paused=true;show(current);phase('show');status();return}paused=!paused;if(paused){clear();phase('show');status()}else{selected=current;start()}};
$('#hide').onclick=()=>{hidden=!hidden;if(hidden){clear();phase('hide');status()}else start()};
$('#replay').onclick=()=>{selected=current;hidden=false;paused=false;start()};
for(const id of ['mode','hold','fade','gap','holdSecs'])$('#'+id).addEventListener('change',()=>{selected=current;start()});
$('#reset').onclick=()=>{selected=current=0;paused=hidden=false;enabled=fixtures.map(()=>true);icons=fixtures.map(()=>true);$('#mode').value='single';$('#hold').value='5';$('#fade').value='400';$('#gap').value='750';$('#holdSecs').value='6';renderList();start()};
reduced.addEventListener('change',start);
const dots=$('#dots');images.forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','View product image '+(i+1));b.setAttribute('aria-current',String(i===0));b.onclick=()=>{$('#hero').src=n+'.jpg';dots.querySelectorAll('button').forEach((d,j)=>d.setAttribute('aria-current',String(i===j)))};dots.append(b)});
let startX=0;$('#gallery').addEventListener('touchstart',e=>{startX=e.touches[0].clientX},{passive:true});$('#gallery').addEventListener('touchend',e=>{let d=e.changedTouches[0].clientX-startX;if(Math.abs(d)>45){let i=[...dots.children].findIndex(x=>x.getAttribute('aria-current')==='true');dots.children[(i+(d<0?1:images.length-1))%images.length].click()}},{passive:true});
function dialog(title,copy){$('#dialogTitle').textContent=title;$('#dialogCopy').textContent=copy;$('#info').showModal()}$('#closeInfo').onclick=$('#dismiss').onclick=()=>$('#info').close();document.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>dialog(b.getAttribute('aria-label'),b.dataset.note));$('#guide').onclick=()=>dialog('Size guide','Size selection in this visual prototype is illustrative. Consult the live Next product page for current fit and measurement advice.');
$('#fits').querySelectorAll('button').forEach(b=>b.onclick=()=>$('#fits').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(b===x))));
$('#add').onclick=()=>{if(!$('#size').value){$('#viewport').scrollTo({top:$('#size').offsetTop-80,behavior:reduced.matches?'instant':'smooth'});$('#size').focus();$('#pdpStatus').textContent='Please choose a size';return}bag++;$('#bagNo').textContent=bag;dialog('Added to example bag','Grey Collarless Bomber Jacket with Linen, size '+$('#size').value+'. This is a local simulation; no purchase or stock reservation has been made.')};
$('#headerBag').onclick=()=>dialog('Example bag',bag+' simulated item'+(bag===1?'':'s')+'. No transactions or stock reservation.');
function toggleFav(){fav=!fav;$('#fav').setAttribute('aria-pressed',String(fav));$('#fav').setAttribute('aria-label',fav?'Remove from favourites':'Add to favourites');for(const id of ['fav','headerFav'])$('#'+id+' use').setAttribute('href','icons.svg#favourite-m-'+(fav?'active':'default'));$('#headerFav').setAttribute('aria-pressed',String(fav))}$('#fav').onclick=$('#headerFav').onclick=toggleFav;
renderList();start();
