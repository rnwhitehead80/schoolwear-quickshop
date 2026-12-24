'use strict';
const $=id=>document.getElementById(id), safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>`<svg aria-hidden="true" class="${n==='camera-m-default'?'cam':''}"><use href="#${n}"/></svg>`;
const btn=(label,a,v='',cl='chip',attr='')=>`<button type="button" class="${cl}" data-a="${a}" data-v="${safe(v)}" ${attr}>${label}</button>`;
const choice=(ico,title,desc,a,v='')=>btn(icon(ico)+`<span><b>${title}</b><small>${desc}</small></span>`,a,v,'choice');
const link=(label,a,v='')=>btn(label,a,v,'link');
const reply=(title,body='')=>`<div class="reply">${icon('brand')}<div><p><b>${title}</b></p>${body?'<p>'+body+'</p>':''}</div></div>`;
const active=x=>'aria-pressed="'+Boolean(x)+'"';
const scene=id=>scenes.find(i=>i.file===id+'.jpg');
const roomPic=(id,cls='')=>`<img class="${cls}" src="rooms/${id}.jpg" alt="${safe(scene(id).alt)}">`;
const productImg=p=>`<img src="${p.image}" alt="${safe(p.name)}">`;
const options=p=>p.option!=='One Size'?' · '+safe(p.option):'';
const shopLink=p=>`<a href="${safe(p.url)}" target="_blank" rel="noopener noreferrer" class="outline block">View on Next ↗</a>`;
const quiet='UK prices and stock checked 23 Dec 2026. Quick Buy checks again. Delivery excluded.';
const params=new URLSearchParams(location.search);
let entry=['living','bedroom','dining','general'].includes(params.get('entry'))?params.get('entry'):'living';
let mode=params.get('mode')==='visual'?'visual':'guided',listing=entry==='general'?'living':entry,filter='',bag=[],saved=[],objectUrl='',latest=0;
function blank(){return {room:entry==='general'?null:entry,style:'',budget:null,strict:false,width:null,depth:null,want:[],exclude:[],kept:[],prefer:[],chosen:[],cheap:false,colour:'',photo:'',palette:[],space:false,stage:'start',selected:[],log:[],hint:'',resume:'',when:new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}}
let s=blank();
const limits=()=>s.budget==null?'Any budget':(s.strict?'Under ':'Up to ')+money(s.budget);
const room=()=>roomNames[s.room]||'Choose a room';
const dims=()=>s.width||s.depth?`${s.width||'?'} × ${s.depth||'?'} cm`:'Add measurements';
const summary=()=>[room(),styleNames[s.style]||'Open style',limits(),s.width||s.depth?dims():'',s.want.length?'Looking for '+s.want.join(', '):'',s.exclude.length?'Without '+s.exclude.join(', '):'',s.kept.length?'Kept '+s.kept.map(id=>byId[id].name).join(', '):''].filter(Boolean).join(' · ');
function storeView(){
 $('rooms').innerHTML=Object.entries(roomNames).map(([k,v])=>btn(v,'browse',k,'',active(k===listing))).join('');
 let list=products.filter(p=>p.rooms.includes(listing)),cats=[...new Set(list.map(p=>p.category))];
 if(filter)list=list.filter(p=>p.category===filter);
 $('plp').innerHTML=`<div class="hero">${roomPic(listing==='living'?'hero':listing,listing==='living'?'wide':'')}<h2>${roomNames[listing]}</h2>${btn(icon('spark')+' Style my room','open','','')}</div>
 <section class="listing"><div class="line listhead"><div><h2>Shop the room</h2><small>${list.length} products · UK demo · 23 Dec 2026</small></div>
 <select aria-label="Filter products" id="filter"><option value="">All categories</option>${cats.map(c=>`<option value="${c}" ${c===filter?'selected':''}>${c[0].toUpperCase()+c.slice(1)}</option>`).join('')}</select></div>
 <div class="grid">${list.map(p=>`<article class="tile">${btn(`<span class="image">${productImg(p)}</span>${safe(p.name)}${options(p)}`,'detail',p.id,'')}<div class="line"><b>${money(p.price)}</b><small>${stock(p)}</small></div>${link('Quick Buy','quick',p.id)}</article>`).join('')}</div></section>`;
 counts();
}
function counts(){document.querySelectorAll('.count').forEach(n=>n.textContent=bag.length||'')}
function openChat(){const reopen=$('stage').classList.contains('closed');$('stage').classList.remove('closed');if(reopen)$('scroll').focus({preventScroll:true})}
function sheet(title,content){
 $('sheetTitle').textContent=title;$('inside').innerHTML=content;
 if(!$('sheet').open)$('sheet').showModal();
 $('sheet').scrollTop=0;$('sheet').querySelector('header button').focus({preventScroll:true});
}
function dismiss(){++latest;$('sheet').close()}
function dropImage(){s.tone='';for(const prev of saved){prev.tone='';if(['mood','anchor'].includes(prev.stage))prev.stage='space'}if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl='';s.photo='';s.palette=[];s.selected=[];s.prefer=[];for(const prev of saved){prev.photo='';prev.palette=[];prev.selected=[];prev.prefer=[];if(prev.stage==='objects')prev.stage='photo'}}
function reset(){later.clear();dropImage();saved=[];s=blank();$('ask').value='';show()}
function rooms(a='room'){return `<div class="row">${Object.entries(roomNames).map(([id,n])=>btn(n,a,id,'chip',active(s.room===id))).join('')}</div>`}
function hero(id){return `<figure class="intro">${roomPic(id)}${btn(`<b>${room()}</b><span>Change</span>`,'rooms','','change')}</figure>`}
const intro=()=>!s.room?reply('Which room shall we style?')+rooms():reply('Hello! Let’s style your '+room().toLowerCase()+'.','Where would you like to start? '+link('Change room','rooms'))+`<div class="choices">
 ${choice('spark','Describe your look','Tell me the mood you have in mind.','describe')}
 ${choice('camera-m-default','Find similar','Find pieces from a photo you love.','photo')}
 ${choice('home','Style my space','Start with your room photo or measurements.','space')}</div>`+roomDemos();
const lookOptions=()=>`<div class="styles">${[['living','natural'],['hero','modern'],['colour','colourful']].map(([file,style])=>btn(roomPic(file)+styleNames[style],'style',style,'styleOption')).join('')}</div>`;
function describe(){
 return reply('What would you like the room to feel like?','Try “A cosy reading corner under £500”. Or pick a look to get started.')+lookOptions()+`<div class="row gap">${btn('Surprise me','style','any')}${btn('Show me ideas','results')}</div>`;
}
function budgetForm(){return `<form id="budget" class="row gap"><label class="fieldlabel" style="flex:1">Maximum spend (£)<input id="amount" class="field" inputmode="decimal" type="number" step="0.01" min="0.01" max="999999" required placeholder="e.g. 250" value="${s.budget??''}"></label><button class="cta" style="align-self:end">Apply</button></form>`}
function budget(){
 return reply('What’s your budget for the whole look?','I’ll add up the pieces together, excluding delivery.')+`<div class="row">${[75,150,300,600].map(n=>btn('Up to '+money(n),'limit',n)).join('')}</div>`+`<details class="gap"><summary>Enter a different amount</summary>${budgetForm()}</details>`+link('No set budget','limit');
}
function measure(){
 return reply('How much space can we use?','Measure a clear rectangle along one wall. Leave out door swings, radiators and the space you need to walk around.')+
 `<div class="zone"><svg viewBox="0 0 320 108" style="width:100%;height:95px" role="img" aria-label="Measure the clear width along a wall and the depth out into the room"><path d="M31 94V26H242" fill="none" stroke="#494949" stroke-width="3"/><path d="M39 32h193v53H39z" fill="#e1e7e1" stroke="#667769" stroke-dasharray="5 3"/><path d="M32 15H238m-206 4v-8m206 8v-8m10 16v59m-4-59h8m-8 59h8" stroke="black"/><g font-size="13"><rect x="109" y="3" width="52" height="20" fill="#f7f7f7"/><text x="116" y="19">Width</text><text x="255" y="60">Depth</text><text x="100" y="62">Clear floor</text></g></svg>
 <form id="measure" style="display:block"><div class="formgrid">${['width','depth'].map(k=>`<label class="fieldlabel">${k==='width'?'Width':'Depth'} (cm)<input class="field" name="${k}" type="number" min="1" max="3000" step="0.1" value="${s[k]||''}" required placeholder="${k==='width'?220:120}" inputmode="decimal"></label>`).join('')}</div>
 <button class="cta block">Check my space</button></form>
 <div class="line">${link('Try 220 × 120 cm','exampleSpace')}${link('Skip for ideas','skipMeasure')}</div></div>
 <p class="muted gap">A photo can suggest colours. It can’t tell me the scale or whether furniture will get through a door.</p>`;
}
function photos(own){
 if(own)return reply('Show me your room','Take a photo from a corner so I can see the colours across the space.')+`
 <div class="choices">${choice('camera-m-default','Upload my room','JPEG, PNG or WebP up to 12 MB','upload','own')}</div>
 <div class="line gap">${link('Take a photo','take','own')}${link('Enter measurements','measure')}</div>
 <div class="gap">${btn(roomPic('living')+'<b>Try an example living room →</b>','sampleRoom','','sampleHome')}</div>
 ${btn('See before & after','compare','','outline block')}
 <p class="muted gap">Your photo stays on this device. I sample the colours and use simulated styling advice. You can remove it at any time.</p>`;
 const pre=own?reply('Let’s work with the room you have.','Show me the colours you want to keep, or start with the space you’ve measured.'):reply('Show me a look you love.','Use a screenshot, a saved photo or one of these rooms. You’ll be able to choose which pieces to match.');
 return pre+`<div class="choices">${own?choice('home','Enter measurements','Check a clear area in cm.','measure'):''}
 ${choice('camera-m-default',own?'Use my room photo':'Upload a photo','Choose a JPEG, PNG or WebP.','upload',own?'own':'look')}</div>
 <div class="line gap">${link('Take a photo','take',own?'own':'look')}${link('Describe it instead','describe')}</div>
 <p class="muted">Your photo stays in this tab. This demo samples colours and simulates styling advice. Remove it at any time. Avoid photos with faces or personal details.</p>
 <details class="gap"><summary>Try an example room</summary><div class="photoGrid gap">${[['living','Soft neutrals'],['colour','Bold accents'],['bedroom','Layered bedding'],['dining','Natural dining']].map(([id,n])=>btn(roomPic(id)+n,'scene',id,'')).join('')}</div></details>`;
}
const spots={living:[['lamp',91,53],['cushion',48,52],['table',31,79],['rug',72,91],['vase',26,72],['sofa',64,66]],colour:[['sofa',32,67],['cushion',51,46],['table',60,70],['rug',78,90],['mirror',83,18]],bedroom:[['bedding',40,67],['cushion',76,39],['throw',69,53],['bedside table',39,42],['vase',38,33]],dining:[['dining chair',83,60],['dining table',56,45],['vase',73,37]]};
const prefer={living:['791772','G05375','479456','191429','653838'],colour:['Y24370','191286','G55748','K80111'],bedroom:['309412','G05375'],dining:['E26637','181201','191429']};
function imageChoice(){
 const custom=s.photo==='custom',tags=spots[s.photo]||[];
 const pic=custom?`<img src="${safe(objectUrl)}" style="max-height:240px;object-fit:contain" alt="Your local photo">`:roomPic(s.photo);
 let cats=[...new Set([...tags.map(t=>t[0]),...collections[s.room||'living']])];
 return reply(s.space?'What would you like to add?':'Which pieces should I look for?',custom?'I’ve sampled colours on this device. Choose the objects yourself, then I’ll suggest a similar palette.':'Tap the markers or change the suggested pieces below. These example matches are approximate.')+
 `<div class="marked">${pic}${tags.map(([c,x,y],i)=>btn(i+1,'pick',c,'hot',`style="left:${x}%;top:${y}%" aria-label="${c}" ${active(s.selected.includes(c))}`)).join('')}</div>
 <div class="line"><div class="row">${s.palette.map(c=>`<span class="swatch" style="background:${c}"></span>`).join('')}${link(styleNames[s.style]||'Change style','editStyle')}</div>${link('Remove photo','removePhoto')}</div>
 <div class="row gap">${cats.map((c,i)=>btn((i<tags.length?i+1+' · ':'')+c,'pick',c,'chip',active(s.selected.includes(c)))).join('')}</div>
 ${btn(s.space?'Add measurements':'Find similar pieces','match','','cta block',s.selected.length?'':'disabled')}
 ${s.space?link('See ideas without measurements','match','skip'):''}`;
}
function formatStock(p){return p.inStock?'In stock':'Unavailable'}
function stock(p){return formatStock(p)+(p.live?' · '+new Date(p.live).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):' · 23 Dec ’26')}
function card(p,i){
 let kept=s.kept.includes(p.id), bought=bag.includes(p.id);
 const title=safe(p.name),meta=options(p);
 return `<article class="product" data-id="${p.id}">
 ${btn(productImg(p),'detail',p.id,'')}
 <div>${btn(title+meta,'detail',p.id,'name')}
 <p class="why">${s.tone&&s.photo?placement(p):safe(p.detail)}</p>
 <div class="price"><strong>${money(p.price)}</strong><small class="${p.inStock?'success':'error'}">${stock(p)}</small></div>
 <div class="actions">${btn(bought?'View bag':'Quick Buy',bought?'bag':'quick',p.id,'cta')}${link(kept?'Unkeep':'Keep','keep',p.id)}<details><summary>More</summary>${link('Swap','swap',p.id)}${link('Remove','remove',p.id)}</details></div>
 </div></article>`;
}
function floorView(plan){
 if(!s.width&&!s.depth)return s.space?`<p class="notice">Measurements pending. ${link('Check my space','measure')}</p>`:'';
 if(!s.width||!s.depth)return `<p class="notice">I’ve checked one dimension only. ${link('Add the other','measure')}</p>`;
 if(!plan?.blocks.length)return `<p class="notice">These pieces need a separate surface, wall or textile size check. I have no floor pieces to plot.</p>`;
 const {x,deep,blocks}=plan;
 return `<div class="zone"><div class="line"><b>Floor plan · ${dims()}</b>${link('Edit','measure')}</div>
 <div class="plan" style="aspect-ratio:${s.width}/${s.depth};width:min(100%,${Math.round(167*s.width/s.depth)}px)">${blocks.map(({x,w,d,i,p})=>`<span title="${p.category}" class="foot" style="left:${100*x/s.width}%;top:0;width:${100*w/s.width}%;height:${100*d/s.depth}%">${i}</span>`).join('')}</div>
 ${blocks.filter((b,i,a)=>a.findIndex(k=>k.i===b.i)===i).map(({p,i,w,d})=>`<p><b>${i}. ${p.category}</b> · ${quantity(p)===2?'2 × ':''}${w} × ${d} cm</p>`).join('')}
 <p class="gap">${+(s.width-x).toFixed(1)} cm across and ${+(s.depth-deep).toFixed(1)} cm in front left clear.</p>
 <p class="muted">Floor pieces only, with 10 cm between them. Sofa beds and extendable tables are shown open. Check walkways, moving chairs, wall and tabletop space, and delivery access separately.</p></div>`;
}
function results(){
 const {items,missing,conflict,plan}=choose(s),total=sum(items);
 let visual=mode==='visual',starter=s.stage==='start';
 const lead=starter?reply('Here’s a starting look for your '+room().toLowerCase()+'.','Keep what you like, or start with your own idea.'):reply(items.length?(s.photo?'Similar pieces for your ':'Ideas for your ')+room().toLowerCase():'Let’s adjust the brief.',(s.colour&&items.length&&!items.some(p=>p.colour.toLowerCase().includes(s.colour))?'I couldn’t match that specific colour. These are alternatives.':s.hint)||(!items.length?'':s.cheap?'I’ve prioritised lower prices within each category.':s.style==='natural'?'I’ve favoured warm tones and soft textures.':s.style==='modern'?'I’ve prioritised simple shapes and clean finishes.':s.style==='colourful'?'I’ve looked for colour accents first.':'You can keep a piece and change the rest.'));
 
 let top=visual&&starter?`<div class="row">${btn('Describe a look','describe')}${btn('Find similar','photo')}${btn('Style my space','space')}</div>`:'';
 const head=`<div class="row gap">${btn(room(),'rooms') }${btn(limits(),'budget') }${btn(styleNames[s.style]||'Style','editStyle')}</div>`;
 const context=`${s.room==='living'&&!starter?btn(items.length===4&&items.every(p=>lookIds.includes(p.id))?'See these pieces in the example room':'Before & after · Example living room','compare','','outline block'):''}${s.tone&&s.photo?snapshot(false):''}${s.photo&&!s.tone?'<div class="line">'+link('Edit photo choices','objects')+link('Remove photo','removePhoto')+'</div>':''}
 ${s.exclude.length?`<p class="muted gap">Excluded · ${s.exclude.join(', ')} &nbsp; ${link('Edit','categories')}</p>`:''}`;
 if(conflict)return lead+`<p class="notice">${conflict}</p><p>Kept · ${s.kept.map(id=>safe(byId[id].name)).join(', ')}</p><div class="row gap">${btn('Release kept pieces','release') }${btn('Change budget','budget') }${btn('Edit space','measure')}</div>`;
 if(!items.length)return lead+head+context+`<p class="notice">No available ${s.want.join(' or ')||'pieces'} in this selection meet all your limits. I’ve left the limits in place.</p><div class="row">${btn('Edit pieces','categories') }${btn('Change budget','budget') }${btn('Edit space','measure') }${btn('Other ideas','all')}</div>`;
 return lead+top+context+
 `<div class="line total"><div><strong>${items.length} ${items.length===1?'piece':'pieces'} · ${money(total)}</strong><div class="muted">${s.budget!=null?money(+(s.budget-total).toFixed(2))+' left · ':''}Excludes delivery</div></div>${link('Edit brief','brief')}</div>
 ${missing.length?`<p class="notice">I couldn’t include ${missing.join(', ')} within all your limits. ${link('Change pieces','categories')}</p>`:''}
 ${s.width&&s.depth&&plan?.blocks.length?'<details class="fit"><summary>View floor plan · '+dims()+'</summary>'+floorView(plan)+'</details>':floorView(plan)}
 <div class="${visual?'board':'list'}">${items.slice(0,visual?2:1).map(card).join('')}</div>
 ${items.length>(visual?2:1)?`<details class="rest"><summary>See the other ${items.length-(visual?2:1)} ${items.length-(visual?2:1)===1?'piece':'pieces'}</summary><div class="${visual?'board':'list'}">${items.slice(visual?2:1).map(card).join('')}</div></details>`:''}
 <div class="row gap">${link('Spend less','cheaper')}${link('Check my space','measure')}</div>
 <p class="muted gap">${quiet} Select a product to see details and visit Next.</p>`;
}
const prompts=['Warm neutrals for my bedroom under £100','A modern lamp and a cushion under £75','A sofa for a 170 × 200 cm space, up to £550'];
function help(){return reply('Try giving me one detail.','Type a room, a colour, a budget or a clear floor size. Tap an example to see it work.')+
 prompts.map(t=>btn('“'+t+'”','prompt',t,'sample')).join('')+`<p class="gap">Change your mind at any point. Try “no rugs”, “swap the lamp” or “make it warmer”.</p><div class="row gap">${btn('How to measure','measure')}${btn('Find similar','photo')}${btn('Ask a person','human')}</div>`}
function screen(){
 if(s.stage==='pair')return pairScreen();
 if(s.stage==='together')return review?liveRoom():together();
 if(s.stage==='compare')return compareRoom();

 if(s.photo&&s.tone&&s.stage==='anchor'){
 const options={living:['sofa','rug','chair'],bedroom:['bedding','bedside table','rug'],dining:['dining table','dining chair','rug']}[s.room];
 return reply('I’m picking up '+s.tone+'.','What’s the main piece you’d like to keep?')+snapshot(true)+`<div class="row gap">${options.map(k=>btn('My '+k,'anchor',k)).join('')}${btn('Start fresh','anchor')}</div><p class="muted gap">Or type your brief, like “Keep my sofa and add warmth for under £200”.</p>`;
 }
 if(s.photo&&s.tone&&s.stage==='mood')return reply('How should the room feel?',s.exclude.length?'I’ll work around your '+s.exclude.join(' and ')+'.':'Let’s build a look around your colours.')+snapshot(false)+`<div class="choices">${[s.style,...['modern','natural','colourful'].filter(k=>k!==s.style)].map((k,i)=>btn(roomPic(({natural:'living',modern:'hero',colourful:'colour'})[k])+'<span><b>'+styleNames[k]+'</b><small>'+(i?'':'Suggested · ')+({natural:'Layer soft textures and wood',modern:'Contrast clean shapes and dark accents',colourful:'Add a bolder focal point'})[k]+'</small></span>','direction',k,'choice moodTile')).join('')}</div>`;

 if(s.stage==='help')return help();
 if(s.stage==='start')return mode==='guided'||!s.room?intro():results();
 if(s.stage==='rooms')return reply('Which room should I use?','I’ll retain your style and budget. A different room clears the measurements and room-specific choices.')+rooms();
 if(s.stage==='photo'||s.stage==='space')return photos(s.stage==='space');
 if(s.stage==='objects'&&s.photo)return s.room?imageChoice():reply('Which room is this?','I’ll keep your photo as you choose.')+rooms('photoRoom');
 if(s.stage==='measure')return measure();
 if(s.stage==='describe')return describe();
 if(s.stage==='budget')return budget();
 if(s.stage==='categories')return reply('What would you like to include?','Select specific pieces, or let me put together a mix.')+`<div class="row">${collections[s.room||'living'].map(c=>btn(c,'pick',c,'chip',active(s.selected.includes(c)))).join('')}</div>${btn('Show my selection','useCats','','cta block',s.selected.length?'':'disabled')}${link('Choose a mix for me','all')}`;
 if(s.stage==='delivery')return reply('Delivery depends on the item and your postcode.','I can’t check a delivery deadline here. Check the exact option on Next before choosing.')+btn('Review pieces without a delivery filter','results','','outline block');
 if(s.stage==='unknown')return reply('Could you give me one more detail?',s.hint||'I can work with living rooms, bedrooms and dining rooms. I’ll keep your choices while you try again.')+rooms()+`<div class="row gap">${btn('Show examples','help')}${btn('Choose pieces','categories')}${btn('Ask a person','human')}</div>`;
 return results();
}
function show(noScroll=false){
 document.querySelectorAll('[data-a=mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===mode)));
 const history=s.log.map(l=>`<p class="previous">${safe(l.bot)}</p><div class="bubble">${safe(l.user)}</div>`).join('');
 const content=screen();const expanded=noScroll?[...$('messages').querySelectorAll('details')].map(d=>d.open):[];
 $('messages').innerHTML=`<div class="timestamp">Today ${s.when}</div>${history}<section class="current">${content}</section>`;
 $('composer').hidden=!!(review&&s.stage==='together');
 $('composer').style.display=$('composer').hidden?'none':'';
 $('shortcuts').innerHTML=review&&s.stage==='together'?link('Check for updates','checkRoom'):saved.length?link('‹ Back','back')+link('My brief','brief'):'';
 const view=$('messages').querySelector('.current');view.querySelectorAll('details').forEach((d,i)=>d.open=!!expanded[i]);checkCards();
 if(!noScroll&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const cue=document.createElement('div');cue.className='typing';cue.setAttribute('aria-hidden','true');cue.innerHTML=icon('brand')+'<i></i><i></i><i></i>';view.prepend(cue);
  view.classList.add('enter');
  setTimeout(()=>{cue.remove();view.classList.remove('enter')},850)
 }
 $('announce').textContent=[view.querySelector('.reply')?.textContent,view.querySelector('.total')?.innerText].filter(Boolean).join(' ');
 if(!noScroll){
  const scroll=$('scroll');scroll.scrollTop=0;
  if(history)scroll.scrollTop=Math.max(0,view.getBoundingClientRect().top-scroll.getBoundingClientRect().top-62);
  if(!s.log.length&&s.stage==='start'&&mode==='guided'&&scroll.scrollHeight-scroll.clientHeight<55)scroll.scrollTop=scroll.scrollHeight;
 }
}
function step(stage,label,patch={}){
 const bot=$('messages').querySelector('.current .reply b')?.textContent||'Your brief';
 if(label){saved.push(structuredClone(s));if(saved.length>28)saved.shift();s.log=s.log.concat({bot,user:label}).slice(-13)}
 Object.assign(s,{hint:''},patch);
 if(['results','describe','categories'].includes(stage)&&!s.room){s.resume=stage;stage='rooms'}
 s.stage=stage;show();
 if(document.activeElement===document.body&&document.documentElement.matches(':focus-within'))$('scroll').focus({preventScroll:true});
}
function changeRoom(newRoom){return newRoom!==s.room&&s.room?{room:newRoom,width:null,depth:null,space:false,want:[],exclude:[],kept:[],prefer:[],chosen:[],tone:'',photo:'',palette:[],selected:[],hint:'I’ve kept your budget and style and cleared the previous room’s measurements and pieces.'}:{room:newRoom}}
function setMode(value){
 mode=value;openChat();
 if(mode==='visual'&&['describe','budget'].includes(s.stage)&&s.room)step('results','',{hint:'Here’s your current look. You can edit the budget or style below.'});
 else show();
 if(location.protocol!=='file:'){const url=new URL(location.href);url.searchParams.set('mode',mode);history.replaceState(null,'',url)}
}
function brief(){
 sheet('Your room brief',`<p>${safe(summary())}</p><div class="row gap">${btn('Change room','rooms') }${btn('Set budget','budget')}${btn('Edit style','editStyle')}${btn('Edit pieces','categories')}${btn(dims(),'measure')}</div>
 ${s.photo?link('Remove photo','removePhoto'):''}
 <div class="split"><h3>Start another way</h3><div class="row gap">${btn('Describe a look','describe')}${btn('Find similar','photo')}${btn('Style my space','space')}</div></div>
 ${btn('Show my ideas','results','','cta block')}${link('Get help from a person','human')}`)
}
function settings(){
 sheet('Prototype settings',`<h3>Compare the journeys</h3><p class="muted gap">Switch at any time. Your room brief and kept pieces carry over. Start again to compare from the first message.</p>
 <div class="row gap">${btn('A · Guided chat','mode','guided','chip',active(mode==='guided'))}${btn('B · Visual shortlist','mode','visual','chip',active(mode==='visual'))}</div>
 <div class="split"><label class="fieldlabel">Starting page<select id="entry">${Object.entries({...roomNames,general:'General chat · no room'}).map(([k,v])=>`<option value="${k}" ${k===entry?'selected':''}>${v}</option>`).join('')}</select></label>
 ${btn('Restart from this page','entry','','cta block')}<small>Restart clears your conversation and photo. Your demo bag stays in this tab.</small></div>
 <div class="split"><b>About this demo</b><p>${products.length} Next UK product options. ${quiet} Chat uses local rules. Uploaded photos stay on your device. The demo samples colours and uses preset markers for example rooms.</p>
 <p>Quick Buy uses a demo bag. Product links open Next UK in a new tab.</p></div>
 <div class="row">${btn('My brief','brief') }${btn('Need help?','help') }${btn('Ask a person','human')}</div>`)
}
function swap(id){
 const p=byId[id],alt=choose(s).alternatives?.(p)||[];
 sheet('Swap your '+p.category,`<p>Choose a replacement. I’ll keep the other pieces and check your total.</p>
 ${alt.length?alt.map(q=>`<div class="bagitem gap">${productImg(q)}<div><b>${safe(q.name)}${options(q)}</b><p>${money(q.price)} · ${stock(q)}</p><p class="muted">${safe(q.dimensions)}</p>${btn('Choose this one','replace',q.id,'outline block')}</div></div>`).join(''):'<p class="notice">There’s no other available '+p.category+' within the current limits.</p>'+btn('Edit budget','budget')+' '+btn('Edit pieces','categories')}`)
}
function demoBag(){
 const items=bag.map(id=>byId[id]);
 sheet('Your demo bag',`<p class="muted">Nothing is reserved or purchased. This bag only lasts in this tab.</p>
 ${items.length?items.map(p=>`<div class="bagitem gap">${productImg(p)}<div>${btn(safe(p.name)+options(p),'detail',p.id,'name')}<p>${money(p.price)} · ${stock(p)}</p><div class="line">${link('Remove','unbag',p.id)}<a href="${p.url}" target="_blank" rel="noopener noreferrer">Next UK ↗</a></div></div>`).join(''):'<p class="gap">Your bag is empty.</p>'}
 <div class="line total"><b>Subtotal</b><strong>${money(sum(items))}</strong></div><p class="muted">Delivery excluded. The shortlist budget covers the suggested set. Your bag can contain pieces from other looks.</p>
 ${s.budget!=null&&!allowed(items,s)?'<p class="notice">Your bag is over your current shortlist budget.</p>':''}
 ${btn('Continue shopping','dismiss','','cta block')}`);
}
function detail(id){
 const p=byId[id];
 sheet('Product details',`<img class="detail" src="${p.image}" alt="${safe(p.name)}"><div class="line" style="align-items:start"><h2>${safe(p.name)}</h2><h2>${money(p.price)}</h2></div>
 <p class="gap">${safe(p.colour)} · ${p.id.slice(0,3)}-${p.id.slice(3)}</p><p>${safe(p.detail)}</p>
 <p><b>Size</b> &nbsp; ${safe(p.option)}${p.dimensions&&p.dimensions!==p.option?' · '+safe(p.dimensions):''}</p>
 <p class="muted">${stock(p)} · UK · Confirm current details on Next.</p>
 ${btn(bag.includes(id)?'View bag':'Quick Buy',bag.includes(id)?'bag':'quick',id,'cta block',p.inStock?'':'disabled')}${shopLink(p)}${link('Return to your selection','dismiss')}`)
}
async function live(p){
 const url='https://next-ux-prototypes.vercel.app/api/live?id='+p.id;
 if(!['rnwhitehead80.github.io','next-ux-prototypes.vercel.app','127.0.0.1','localhost'].includes(location.hostname))throw Error('offline');
 const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8500)});
 if(!response.ok)throw Error('No current price');
 const x=await response.json();
 if(x.id!==p.id||x.optionId!==p.optionId||!Number.isFinite(x.price)||x.price<=0||typeof x.inStock!=='boolean'||!Number.isFinite(Date.parse(x.checked)))throw Error('Unconfirmed option');
 return x;
}
async function quick(id){
 if(bag.includes(id))return demoBag();
 const p=byId[id],ticket=++latest,old=p.price;
 let status='I couldn’t refresh this option. Using the last saved check. Verify on Next before purchase.';
 sheet('Quick Buy',`<div class="bagitem">${productImg(p)}<div><b>${safe(p.name)}</b><p role="status">Checking UK price and stock…</p></div></div>`);
 try{
  const data=await live(p);
  if(ticket!==latest||!$('sheet').open)return;
  Object.assign(p,{price:data.price,inStock:data.inStock,live:data.checked});
  status='Checked on Next UK · '+new Date(p.live).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/London'})+' UK time.';
  storeView();show(true);
 }catch{}
 if(ticket!==latest||!$('sheet').open)return;
 const changed=old!==p.price,over=!allowed(bag.map(n=>byId[n]).concat(p),s);
 sheet('Quick Buy',`<div class="bagitem">${productImg(p)}<div><b>${safe(p.name)}</b><p>${safe(p.colour)}</p><p>${safe(p.option)}</p><strong>${money(p.price)}</strong></div></div>
 <p class="${p.inStock?'success':'error'}"><b>${formatStock(p)}</b></p><p class="muted">${status}</p>
 ${changed?'<p class="notice">The price changed from '+money(old)+' to '+money(p.price)+'. Please review the new total before adding.</p>':''}
 ${over?'<p class="notice">Your bag would be above your current shortlist budget.</p>':''}
 <p class="gap">Demo bag only. No order will be placed.</p>
 ${p.inStock?btn(changed?'Accept new price and add to bag':'Add to bag','add',p.id,'cta block'):btn('Show other options','results','','cta block')}
 ${shopLink(p)}`)
}
function add(id){
 if(!bag.includes(id)&&byId[id].inStock)bag.push(id);
 counts();show(true);
 sheet('Added to your demo bag',`<div class="bagitem">${productImg(byId[id])}<div><b>${safe(byId[id].name)}</b><p>${byId[id].option} · ${money(byId[id].price)}</p></div></div>
 <p>Subtotal · ${money(sum(bag.map(id=>byId[id])))}, excluding delivery</p>${btn('View bag','bag','','cta block')}${btn('Continue styling','dismiss','','outline block')}`)
}
function useScene(id){
 const rk=id==='colour'?'living':id,own=s.stage==='space';
 dropImage();
 step('objects','Use this room',Object.assign(changeRoom(rk),{photo:id,space:own,prefer:prefer[id],style:id==='colour'?'colourful':'natural',selected:spots[id].slice(0,3).map(t=>t[0]).filter(c=>!s.exclude.includes(c))}));
}
async function photo(file,own,sample=false){
 if(!file)return;
 if(file.size>12*1024*1024||!['image/png','image/webp','image/jpeg'].includes(file.type))return fileError();
 let url=URL.createObjectURL(file),ticket=++latest;
 try{
  const img=new Image();img.src=url;await img.decode();
  if(ticket!==latest){URL.revokeObjectURL(url);return}
  const c=document.createElement('canvas');c.width=32;c.height=32;
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0,32,32);
  const px=ctx.getImageData(0,0,32,32).data,bins={};let rich=0,warm=0;
  for(let i=0;i<px.length;i+=4){
   const [r,g,b]=[px[i],px[i+1],px[i+2]],key=[r,g,b].map(x=>Math.floor(x/48)).join('.');
   let z=bins[key]||=[0,0,0,0];z[0]+=r;z[1]+=g;z[2]+=b;z[3]++;
   rich+=Math.max(r,g,b)-Math.min(r,g,b);warm+=r-b;
  }
  const palette=Object.values(bins).sort((a,b)=>b[3]-a[3]).slice(0,5).map(t=>'rgb('+t.slice(0,3).map(x=>Math.round(x/t[3])).join(',')+')');
  dropImage();objectUrl=url;
  if(own){
   const [r,g,b]=Object.values(bins).sort((a,b)=>b[3]-a[3])[0].slice(0,3);
   const tone=rich>45000?(g>r&&g>b?'leafy greens':b>r?'cool accents':'rich colour'):(warm>8000?'warm neutrals':warm< -4500?'cool tones':(r+g+b)/3072<105?'deep neutrals':'soft neutrals');
   const rk=sample?'living':s.room||'living';
   return step('anchor',sample?'Use the example room':'Use my room photo',{...changeRoom(rk),room:rk,photo:'custom',palette,tone,space:true,style:rich>45000?'colourful':warm< -4500?'modern':'natural',selected:[],prefer:[],chosen:[],colour:'',cheap:false});
  }
  step('objects','Use my photo',{photo:'custom',palette,room:s.room,style:rich>45000?'colourful':warm>8000?'natural':'modern',selected:[],space:own});
 }catch{URL.revokeObjectURL(url);fileError()}
}
function fileError(){sheet('Please try another photo','<p>Choose a readable JPEG, PNG or WebP under 12 MB. You can also use an example or describe the room.</p>'+btn('Try again','dismiss','','outline block')+btn('Describe my look','describe','','cta block'))}
function back(){if(saved.length){s=saved.pop();show()}else reset()}
function startEntry(v){
 entry=v;listing=entry==='general'?'living':entry;filter='';storeView();reset();openChat();
 if(location.protocol!=='file:'){const url=new URL(location.href);url.searchParams.set('entry',v);history.replaceState(null,'',url)}
}
function human(){
 sheet('Talk to someone',`<p>Copy your brief for a Next adviser. Your photo and chat stay here. This demo can’t transfer you directly.</p>
 <textarea class="gap" rows="5" id="copyText" aria-label="Room brief" readonly>${safe(summary())}</textarea>
 ${btn('Copy brief','copy','','cta block')}<a class="outline block" target="_blank" rel="noopener noreferrer" href="https://zendesk.next.co.uk/hc/en-gb/articles/4408457874961-Contact-Us">Contact Next ↗</a>`);
}
function say(t){
 if(review&&s.stage==='together'){if(/back|exit|leave/i.test(t))return reset();return syncReview()}
 t=t.trim();if(!t)return;
 if(s.stage==='pair'&&!/start again|reset|exit|back/i.test(t)){
  if(/swap|replace|change|another|different/i.test(t)&&/lamp|cushion/i.test(t))return pairSwap(/lamp/i.test(t)?0:1);
  return step('pair',t,{pairNote:/total|left|cost|much/i.test(t)?pairTotal():'This example has a £50 limit. Try “Swap the lamp” or “Swap the cushion”.'});
 }
 if(/lamp/i.test(t)&&/cushion/i.test(t)&&/\b50\b/.test(t)&&!/under|less than/i.test(t))return beginPair(t);
 const {intent,target,...p}=parseBrief(s.tone?t.replace(/luxurious|luxury|hotel chic/ig,'warm neutrals').replace(/less busy|more minimal/ig,'modern'):t,s);
 if(s.tone&&p.exclude)p.want=(p.want||s.want).filter(k=>!p.exclude.includes(k));
 if(s.stage==='measure'&&s.width&&!s.depth&&p.width&&!p.depth&&!/wide|width|across/i.test(t)){p.depth=p.width;delete p.width}
 if(intent==='back')return back();
 if(intent==='reset')return reset();
 if(intent==='human')return human();
 if(intent==='help')return step('help',t);
 if(intent==='unsupported')return step('unknown',t,{hint:'This demo covers selected furniture and accessories for living rooms, bedrooms and dining rooms. Try another piece or ask for a person.'});
 if(intent==='keep'||intent==='swap'){
  const item=s.room&&choose(s).items.find(p=>!target||p.category===target);
  if(!item)return step('unknown',t,{hint:'I couldn’t find that piece on your shortlist. Choose a category to add it.'});
  if(intent==='swap')return swap(item.id);
  return step('results',t,{kept:[...new Set([...s.kept,item.id])],hint:'I’ll keep the '+item.category+' when I refresh your other pieces.'});
 }
 if(!p.room&&p.want?.some(c=>c.startsWith('dining')))p.room='dining';
 if(!p.room&&p.want?.includes('bedding'))p.room='bedroom';
 if(/reading (?:corner|nook)/i.test(t)&&!p.want)p.want=['chair','lamp','table','throw'];
 if(/inspire me|show me ideas|show me a look|help me style|refresh my/i.test(t)&&!Object.keys(p).length)p.style='any';
 if(p.room&&p.room!==s.room)Object.assign(p,{...changeRoom(p.room),...p});
 if(p.width||p.depth)p.space=true;
 if(p.style){p.cheap=false;p.prefer=[];p.chosen=[];p.colour=t.toLowerCase().match(/\b(green|rust|pink|white|natural|wood|gold|grey|brown|red|blue|black)\b/)?.[1]||''}
 if(intent==='cheaper'){
  const first=s.room?choose(s).items:[];
  p.cheap=true;p.chosen=[];p.prefer=[];
  if(first.length&&!p.want){p.want=first.map(x=>x.category);p.budget=Math.min(p.budget??Infinity,sum(first));p.strict=true}
 }
 if(intent==='delivery')return step('delivery',t,p);
 if(intent==='photo')return step(/\b(my|our|actual) (?:own )?(?:room|space|home)/i.test(t)?'space':'photo',t,p);
 if(intent==='space')return step('measure',t,{...p,space:true});
 if(!Object.keys(p).length)return step('unknown',t);
 if(s.stage==='objects'&&s.photo&&!p.want&&!p.room&&!p.width&&!p.depth)return step('objects',t,p);
 if((p.width&&!p.depth&&!s.depth)||(p.depth&&!p.width&&!s.width))return step('measure',t,p);
 if(!s.room&&!p.room)return step('rooms',t,{...p,resume:'results'});
 step('results',t,p);
}
function action(a,v,el){
 if(a==='copy'){
  const text=$('copyText');text.select();
  navigator.clipboard?.writeText(text.value).then(()=>el.textContent='Copied',()=>el.textContent='Select and copy manually');
  return;
 }
 const start=$('entry')?.value;
 if($('sheet').open)dismiss();
 switch(a){
 case 'makeRoom':return createReview(el);
 case 'liveVote':return castVote(v);
 case 'copyRoom':return copyReview();
 case 'checkRoom':return syncReview();
 case 'endRoom':return sheet('End voting?', '<p>This removes the votes and turns off the link for both devices.</p>'+btn('End voting','confirmEnd','','cta block')+btn('Cancel','dismiss','','outline block'));
 case 'confirmEnd':return syncReview('stop');
 case 'leaveReview':review=null;history.replaceState(null,'',location.pathname+'?view=together');return reset();
 case 'together':return step('together','Style the example living room together',teamStart());
 case 'viewTeam':return step('together',v==='partner'?'Open partner preview':v==='joint'?'Review our choices':'Edit my shortlist',{who:v});
 case 'teamVote':{
  const [id,choice]=v.split('|'),vote=s.who==='owner'?s.mine:s.theirs;
  vote[id]=vote[id]===choice?'':choice;
  show(true);document.querySelector('[data-a="teamVote"][data-v="'+v+'"]')?.focus({preventScroll:true});return;
 }
 case 'teamRestart':Object.assign(s,teamStart());return show();
 case 'pair':return beginPair();
 case 'pairSwap':return pairSwap(+v);
 case 'pairPick':return pairPick(v);
 case 'pairReset':return beginPair();
 case 'pairExit':return reset();
 case 'planMode':staging=!staging;return refreshPlan('planMode');
 case 'deferPiece':later.has(v)?later.delete(v):later.add(v);return refreshPlan(a,v);
 case 'undoPlan':later.clear();return refreshPlan('planMode');
 case 'compare':return step('compare','See the before and after');
 case 'sampleRoom':return sampleRoom();
 case 'direction':return step(s.budget==null?'budget':'results',styleNames[v],{style:v,chosen:[],prefer:[],colour:'',cheap:false});
 case 'anchor':return step('mood',v?'Keep my '+v:'Start fresh',{exclude:v?[...new Set([...s.exclude,v])]:s.exclude,want:s.want.filter(c=>c!==v),kept:s.kept.filter(id=>byId[id].category!==v)});

 case 'dismiss':return;
 case 'open':openChat();return;
 case 'close':$('stage').classList.add('closed');$('fab').focus();return;
 case 'settings':return settings();
 case 'mode':return setMode(v);
 case 'entry':return startEntry(start);
 case 'reset':return reset();
 case 'browse':
  listing=v;filter='';storeView();
  if(s.stage==='start'){entry=listing;reset()}else if(s.room!==listing)step('results',roomNames[v],changeRoom(v));
  return;
 case 'back':return back();
 case 'brief':return brief();
 case 'human':return human();
 case 'prompt':return say(v);
 case 'help':return step('help','I need a little help');
 case 'rooms':return step('rooms','Change room',{resume:s.stage==='start'?'start':s.stage==='objects'?'objects':'results'});
 case 'photoRoom':return step('objects',roomNames[v],{room:v});
 case 'room':{
  const next=s.resume||(s.stage==='start'?'start':'results'),newRoom=changeRoom(v);
  return step(next==='objects'&&newRoom.photo===''?'results':next,roomNames[v],{...newRoom,resume:''});
 }
 case 'describe':return step('describe','Describe my look');
 case 'editStyle':return sheet('Choose a look',lookOptions()+btn('Any style','style','any','outline block'));
 case 'style':return step(s.stage==='objects'?'objects':mode==='guided'&&s.budget==null&&s.stage==='describe'?'budget':'results',styleNames[v],{style:v,prefer:[],chosen:[],cheap:false,colour:''});
 case 'budget':return step('budget','Set my budget');
 case 'limit':return step('results',v?'Up to '+money(+v):'No set budget',{budget:v?+v:null,strict:false});
 case 'photo':if(el?.closest('#composer'))return step('space','Use my room photo');return step('photo','Find similar');
 case 'space':return step('space','Style my space');
 case 'measure':return step('measure','Check my space',{space:true});
 case 'exampleSpace':return step('results','220 × 120 cm',{space:true,width:220,depth:120});
 case 'skipMeasure':return step('results','Show ideas without a size check',{width:null,depth:null,space:true});
 case 'scene':return useScene(v);
 case 'objects':return step('objects','Edit photo choices');
 case 'upload':case 'take':{
  const input=$(a==='take'?'camera':'file');input.value='';input.onchange=()=>photo(input.files[0],v==='own');input.click();return;
 }
 case 'removePhoto':dropImage();return step(['anchor','mood'].includes(s.stage)?'space':s.stage==='objects'?'photo':'results','Remove photo');
 case 'pick':{
  s.selected=s.selected.includes(v)?s.selected.filter(x=>x!==v):s.selected.concat(v);
  show(true);$('messages').querySelector(`.current button[data-a="pick"][data-v="${v}"].${el.classList.contains('hot')?'hot':'chip'}`)?.focus({preventScroll:true});return;
 }
 case 'categories':return step('categories','Choose pieces',{selected:s.want.slice()});
 case 'match':case 'useCats':return step(a==='match'&&s.space&&!v?'measure':'results',s.selected.join(', ')||'A mix of pieces',{want:s.selected.slice(),exclude:s.exclude.filter(c=>!s.selected.includes(c)),chosen:[],...(a==='match'&&v==='skip'?{width:null,depth:null}:{})});
 case 'all':return step('results','Choose a mix',{want:[],exclude:[],chosen:[]});
 case 'results':return step('results','Show my ideas');
 case 'cheaper':return say('Same look for less');
 case 'keep':{
  const kept=s.kept.includes(v);return step('results',(kept?'Release ':'Keep ')+byId[v].category,{kept:kept?s.kept.filter(x=>x!==v):s.kept.concat(v),hint:kept?'You can now swap this piece.':'I’ll keep this '+byId[v].category+' in your look.'});
 }
 case 'release':return step('results','Release kept pieces',{kept:[]});
 case 'swap':return swap(v);
 case 'replace':{
  let list=choose(s).items,cat=byId[v].category;
  return step('results','Swap the '+cat,{chosen:list.map(p=>p.category===cat?v:p.id),kept:s.kept.map(id=>byId[id].category===cat?v:id),want:list.map(p=>p.category),cheap:false});
 }
 case 'remove':{
  const cat=byId[v].category;
  return step('results','Remove the '+cat,{kept:s.kept.filter(n=>n!==v),want:s.want.filter(c=>c!==cat),exclude:[...new Set([...s.exclude,cat])]});
 }
 case 'quick':return quick(v);
 case 'detail':return detail(v);
 case 'bag':return demoBag();
 case 'add':return add(v);
 case 'unbag':bag=bag.filter(n=>n!==v);counts();show(true);return demoBag();
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(el)action(el.dataset.a,el.dataset.v||'',el);
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='composer'){say($('ask').value);$('ask').value=''}
 if(e.target.id==='budget')action('limit',$('amount').value);
 if(e.target.id==='measure'){
  const values=new FormData(e.target),width=+values.get('width'),depth=+values.get('depth');
  step('results',width+' × '+depth+' cm of clear floor',{width,depth,space:true});
 }
});
document.addEventListener('change',e=>{if(e.target.id==='filter'){filter=e.target.value;storeView();$('filter').focus()}});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'){const span=document.createElement('span');span.className='notice';span.textContent='Image unavailable · '+e.target.alt;e.target.replaceWith(span)}},true);
$('sheet').addEventListener('cancel',()=>++latest);


// Only an allowlisted item number is sent. Never send a chat message or image.
const refreshed=new Map();
async function checkCards(){
 const nodes=[...document.querySelectorAll('.current .product[data-id]')].slice(0,6);
 if(!nodes.length||!['rnwhitehead80.github.io','next-ux-prototypes.vercel.app'].includes(location.hostname))return;
 const pending=nodes.map(el=>byId[el.dataset.id]).filter(p=>p&&Date.now()-(refreshed.get(p.id)||0)>240000);
 if(!pending.length)return;
 let changed=false;
 await Promise.all(pending.map(async p=>{
  refreshed.set(p.id,Date.now());
  try{
   const x=await live(p);
   if(p.live&&Date.parse(p.live)>Date.parse(x.checked))return;
   if(x.inStock!==p.inStock||x.price!==p.price)changed=true;
   Object.assign(p,{inStock:x.inStock,price:x.price,live:x.checked});
   document.querySelectorAll('.product[data-id="'+p.id+'"] .price small').forEach(el=>el.textContent=stock(p));
  }catch{}
 }));
 if(changed){
  s.hint='Price or availability changed. I’ve checked the selection against your limits again.';
  show(true);storeView();$('announce').textContent=s.hint;
 }
}

const later=new Set();let staging=params.get('plan')==='stages';
const lookIds=['923136','A78884','W80849','309412'];
if(staging||params.get('view')==='room')s.stage='compare';
const pairSet=[
 ['409262','ST436745','Sage Green Kit Table Lamp',22],['V55707','SU414701','Sage Green Mini Bobbin Table Lamp',30],['M31229','ST886888','Green Connor Table Lamp',50],
 ['W80849','SU803941','Sage Green Chenille Stripe Cushion',14],['G98067','SU222952','Sage Green Aspen Faux Fur Cushion',18],['V52014','SV003926','Sage Green Herringbone Cushion',16],['G05375','SU593065','Natural Chunky Fringe Velvet Chenille Cushion',20]
].map(([id,style,name,price])=>({id,name,price,image:'images/'+id+'.jpg',url:'https://www.next.co.uk/style/'+style.toLowerCase()+'/'+id.toLowerCase()}));
const roomBase='https://next-ux-prototypes.vercel.app/prototypes/p/homeware-inspiration-chat/?view=together';
let review=null,creating=false;
const invite=location.hash.match(/^#vote=([a-f0-9]{48})[.]([a-f0-9]{48})$/);
if(invite)review={id:invite[1],key:invite[2]};
else if(params.get('view')==='together'){try{review=JSON.parse(sessionStorage.getItem('homeReviewV1'))}catch{}}
if(params.get('view')==='together')Object.assign(s,teamStart(),{stage:'together'});
if(params.get('view')==='pair')Object.assign(s,pairStart(),{stage:'pair'});
storeView();setMode(mode);
if(review)syncReview();
setInterval(()=>{if(review&&!review.ended&&s.stage==='together'&&!document.hidden)syncReview()},3500);
document.addEventListener('visibilitychange',()=>{if(review&&!document.hidden&&!review.ended)syncReview()});


function snapshot(big){
 return `<div class="roomSnap ${big?'roomBig':''}"><img src="${safe(objectUrl)}" alt="Room reference"><div><b>${room()}</b><div class="row">${s.palette.map(c=>`<span class="swatch" style="background:${c}"></span>`).join('')}</div>${link('Remove photo','removePhoto')}</div></div>`
}
function placement(p){
 const tips={lamp:'Put this beside your seating for a pool of evening light.',throw:'Drape it over one arm to soften the outline of your sofa.',rug:'Use this to tie the seating area together. Check the footprint first.',cushion:'Layer this against a plain cushion for contrast.',vase:'Group this with a low stack of books on a table.',mirror:'Try it opposite a window to reflect daylight.',chair:'Angle it towards your sofa to create a conversation area.',table:'Leave space around it for an easy route through the room.'};
 return safe(tips[p.category]||p.detail)
}
async function sampleRoom(){
 try{const r=await fetch('rooms/living.jpg');if(!r.ok)throw Error();await photo(await r.blob(),true,true)}catch{fileError()}
}

function compareRoom(){
 const pieces=lookIds.map(id=>byId[id]);
 return reply('Same sofa, a softer look','Drag the divider to see what changes with four new pieces.')+`
 <figure class="reveal" style="--cut:46%">
 <img src="rooms/living.jpg" alt="Before, neutral sofa with a pink cushion and turned wooden side table">
 <img class="styledRoom" src="rooms/styled.jpg" alt="After, a sage striped cushion, biscuit throw, oak effect side table and gold lamp">
 <span class="beforeLabel">Before</span><span class="afterLabel">After</span>
 <div class="divider"><span>‹ &nbsp; ›</span></div>
 <input type="range" min="0" max="100" value="46" aria-label="Compare rooms, move left for the styled room" aria-valuetext="54% after">
 </figure>
 <div class="line compareBtns"><button data-cut="100">Before</button><button data-cut="46">Compare</button><button data-cut="0">After</button></div>
 <p class="muted">Illustrative room mock-up. Colours and scale may vary. Editing your shortlist won’t change this image.</p>
 <section id="planBox">${planMarkup(pieces)}</section>
 ${btn('Review this look together','together','','cta block')}${btn('Style my space','space','','outline block')}${link('Back to chat','back')}`;
}
function moveDivider(input,value){
 input.value=value;
 const box=input.closest('.reveal');
 box.style.setProperty('--cut',value+'%');
 box.querySelector('.beforeLabel').hidden=value<27;
 box.querySelector('.afterLabel').hidden=value>73;
 input.setAttribute('aria-valuetext',(100-value)+'% after');
}
document.addEventListener('input',e=>{if(e.target.matches('.reveal input'))moveDivider(e.target,+e.target.value)});
document.addEventListener('click',e=>{if(e.target.matches('[data-cut]'))moveDivider(document.querySelector('.reveal input'),+e.target.dataset.cut)});

function planMarkup(pieces){
 const now=pieces.filter(p=>!later.has(p.id)),next=pieces.filter(p=>later.has(p.id));
 const row=p=>`<div class="planRow">${btn(productImg(p)+'<span>'+safe(p.name)+'</span><b>'+money(p.price)+'</b>','detail',p.id,'lookPiece')}
 ${staging?'<div class="line">'+btn(later.has(p.id)?'Move to now':'Keep for later','deferPiece',p.id,'link','aria-label="'+(later.has(p.id)?'Move to now':'Keep for later')+': '+safe(p.name)+'"')+(later.has(p.id)?'':btn('Quick Buy','quick',p.id,'chip'))+'</div>':''}</div>`;
 return `<div class="line gap"><strong>Shop the look</strong><b>${money(sum(pieces))}</b></div>
 <p class="muted">4 pieces · Saved prices · Excludes delivery</p>
 ${btn(staging?'Show full list':'Shop in stages','planMode','','outline block gap',active(staging))}
 ${staging?`<div class="split" role="status"><div class="line"><strong>Now · ${now.length}</strong><b>${money(sum(now))}</b></div><div class="line"><span>Later · ${next.length}</span><span>${money(sum(next))}</span></div></div>
 <p class="muted">This plan lasts until you refresh or restart. Items aren’t reserved. Quick Buy checks price and stock.</p>
 ${!now.length?'<p class="notice">All four pieces are in Later. Move one back to shop it.</p>':''}`:''}
 <div class="shopExample">${(staging?now:pieces).map(row).join('')}</div>
 ${staging&&next.length?`<div class="line gap"><b>Later</b>${link('Move all to now','undoPlan')}</div>${next.map(row).join('')}`:''}`;
}
function refreshPlan(a,v){
 const box=$('planBox');box.innerHTML=planMarkup(lookIds.map(id=>byId[id]));
 box.querySelector('[data-a="'+a+'"]'+(v?'[data-v="'+v+'"]':'')).focus();
}

function roomDemos(){return s.room==='living'?`<div class="row gap">${btn('Lamp + cushion · £50','pair')}${btn('Style together','together')}</div>`:''}
function pairStart(){return {room:'living',budget:50,strict:false,pair:[0,3],pairNote:'',want:['lamp','cushion'],exclude:[],kept:[],photo:'',tone:'',style:'',width:null,depth:null}}
function beginPair(t){step('pair',t||'A sage green lamp and cushion for £50 in total',pairStart())}
function pairTotal(){
 const total=sum(s.pair.map(i=>pairSet[i]));
 return money(total)+' for both. '+(total===50?'That’s your full £50 budget.':money(50-total)+' left before delivery.');
}
function pairScreen(){
 const items=s.pair.map(i=>pairSet[i]),total=sum(items);
 return (!s.log.length?'<div class="bubble">I’d like a sage green table lamp and cushion for my living room. £50 for both.</div>':'')+
 reply(s.pairNote||'I’d pair these two in sage green.',s.pairNote===pairTotal()?'':pairTotal())+
 `<div class="pairSummary" role="status"><div class="line"><b>${money(total)} of £50</b><b>${money(50-total)} left</b></div><progress max="50" value="${total}" aria-label="Pounds spent"></progress></div>
 ${items.map((p,i)=>`<article class="pairItem"><a href="${p.url}" target="_blank" rel="noopener">${productImg(p)}</a><div><a href="${p.url}" target="_blank" rel="noopener"><b>${p.name} ↗</b></a><p>${money(p.price)}</p>${btn('Swap '+(i?'cushion':'lamp'),'pairSwap',i)}</div></article>`).join('')}
 <p class="muted gap">UK demo prices · 24 Dec 2026 · Delivery excluded. Check current price and availability on Next.</p>
 <div class="line gap">${link('Original pair','pairReset')}${link('Other room ideas','pairExit')}</div>`
}
function pairSwap(i){
 const other=pairSet[s.pair[1-i]],limit=50-other.price;
 sheet(i?'Swap cushion':'Swap lamp',`<p>Keeping the ${i?'lamp':'cushion'} at ${money(other.price)} leaves <b>${money(limit)}</b> for your ${i?'cushion':'lamp'}.</p>
 ${pairSet.map((p,k)=>{
 if((k<3)!==(i===0)||k===s.pair[i])return '';
 const left=limit-p.price;
 return btn(productImg(p)+'<span><b>'+p.name+' · '+money(p.price)+'</b><small>'+money(other.price+p.price)+' together · '+money(Math.abs(left))+(left<0?' over budget':' left')+'</small></span>','pairPick',k,'pairItem pickPair',left<0?'disabled':'')
 }).join('')}${btn('Keep current pair','dismiss','','outline block')}`);
}
function pairPick(v){
 const k=+v,i=k<3?0:1,pair=s.pair.slice();pair[i]=k;
 if(!pairSet[k]||sum(pair.map(n=>pairSet[n]))>50)return;
 step('pair','Choose the '+pairSet[k].name,{pair,pairNote:'I’ve kept the '+(i?'lamp':'cushion')+' and changed the '+(i?'cushion.':'lamp.')});
}

function teamStart(){
 return {room:'living',who:'owner',mine:Object.fromEntries(['923136','A78884','W80849','309412'].map(id=>[id,'Yes'])),theirs:{},photo:'',tone:'',budget:null,kept:[],exclude:[],want:[]}
}
function together(){
 const first=s.who==='owner',joint=s.who==='joint',pieces=lookIds.map(id=>byId[id]);
 const proposed=pieces.filter(p=>s.mine[p.id]==='Yes'),yes=proposed.filter(p=>s.theirs[p.id]==='Yes'),pending=proposed.filter(p=>!s.theirs[p.id]),owned=proposed.filter(p=>s.theirs[p.id]==='Already own'),unsure=proposed.filter(p=>s.theirs[p.id]==='Maybe');
 const total=joint||!first?sum(yes):sum(proposed),list=first?pieces:proposed;
 const header=first?reply('Who would you style this room with?','Pick the pieces you like. Then see how your partner could review them.'):joint?reply(yes.length?'Here’s what you both like.':'No shared favourites yet.', 'Only pieces you both chose count towards this total.'):reply('What would you keep?','Your partner picked '+list.length+' pieces. Mark what you like, what needs a chat or what you already own.');
 const cardFor=p=>{
 const vote=(first?s.mine:s.theirs)[p.id],choices=first?['Yes','Skip']:['Yes','Maybe','Already own'];
 return `<article class="teamPiece"><div class="teamProduct">${btn(productImg(p),'detail',p.id,'')}${btn('<b>'+safe(p.name)+'</b><br>'+money(p.price),'detail',p.id,'name')}</div>
 ${joint?'<b class="decision">'+(vote==='Yes'?'Both like this':vote==='Maybe'?'Discuss together':vote||'Awaiting feedback')+'</b>'+(vote==='Yes'?btn('Quick Buy','quick',p.id,'chip'):''):'<div class="row" role="group" aria-label="'+safe(p.name)+'">'+choices.map(c=>btn(c==='Yes'?(first?'Include':'Love it'):c,'teamVote',p.id+'|'+c,'chip',active(vote===c))).join('')+'</div>'}</article>`
 };
 const action=first?btn('Preview as partner','viewTeam','partner','cta block',list.some(p=>s.mine[p.id]==='Yes')?'':'disabled'):joint?btn('Edit partner feedback','viewTeam','partner','outline block'):btn('See our shared edit','viewTeam','joint','cta block');
 return `<div class="line"><b>${first?'01 · My shortlist':joint?'03 · Shared edit':'02 · Partner preview'}</b>${link('Start over','teamRestart')}</div>${header}
 ${first?'<img class="teamHero" src="rooms/styled.jpg" alt="Illustrative living room with sage cushion, throw, side table and lamp">':''}
 <div class="teamSum" role="status"><div class="line"><b>${first?'My shortlist · '+proposed.length:'Both like · '+yes.length}</b><strong>${money(total)}</strong></div>
 <small>${first?'Choose at least one piece to continue.':'Original '+money(sum(proposed))+' · '+pending.length+' pending · '+unsure.length+' maybe · '+owned.length+' owned'}</small></div>
 ${first?liveEntry(proposed.length):'<p class="muted">One-device preview · Prices exclude delivery.</p>'}
 ${joint?action:''}
 ${(joint?[...yes,...unsure,...pending,...owned]:list).map(cardFor).join('')}
 ${joint?'':action}
 <div class="line gap">${first?link('Back to chat','back'):link('Edit my shortlist','viewTeam','owner')}${link('Compare room','compare')}</div>`
}

function liveEntry(count){
 if(!['next-ux-prototypes.vercel.app','localhost','127.0.0.1'].includes(location.hostname))return '<a class="outline block" href="'+roomBase+'">Open live voting on Vercel</a>';
 return `<div class="invitePanel">${btn('Create voting link','makeRoom','','cta block',count?'':'disabled')}<small>Share a fixed shortlist with one person for 24 hours. Anyone with the link can change the same votes. No chat or room photo is shared.</small><div role="status" id="syncNote"></div></div>`
}
async function callRoom(payload){
 const r=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(12000)});
 const x=await r.json();
 if(!r.ok)throw Object.assign(Error(x.error||'Votes changed. Please retry.'),{status:r.status});
 return x
}
function note(t){if($('syncNote'))$('syncNote').textContent=t}
async function createReview(el){
 if(creating||review)return;
 creating=true;el.disabled=true;note('Creating a private link…');
 try{
 const x=await callRoom({action:'create',items:lookIds.filter(id=>s.mine[id]==='Yes')});
 review={id:x.id,key:x.owner,guest:x.guest,state:x.state};
 try{sessionStorage.setItem('homeReviewV1',JSON.stringify({id:x.id,key:x.owner,guest:x.guest}))}catch{}
 history.replaceState(null,'',location.pathname+'?view=together');
 s.stage='together';show();
 }catch{note('Couldn’t create a link. Please try again.');el.disabled=false}finally{creating=false}
}
function voteURL(){return roomBase+'#vote='+review.id+'.'+review.guest}
async function copyReview(){
 const input=$('voteURL');
 try{await navigator.clipboard.writeText(voteURL());note('Voting link copied. Send it to one reviewer.')}
 catch{input.focus();input.select();note('Copy the selected voting link.')}
}
function liveRoom(){
 const owner=!!review.guest;
 if(review.ended)return reply('Voting has ended.','This link is no longer active.')+btn('Start again','leaveReview');
 if(!review.state)return reply('Opening your shared room…')+'<p role="status" id="syncNote"></p>'+btn('Retry','checkRoom');
 const {items,votes,expires}=review.state;
 const chosen=items.filter(id=>votes[id]==='Yes'),answered=items.filter(id=>votes[id]);
 return reply(owner?'Your shared room':'Help choose the look',owner?'Send the voting link and keep this tab open. Your shortlist stays unchanged.':'Tap a choice for each piece. Your feedback goes straight to the person who shared this room.')+
 (owner?`<div class="invitePanel"><label>Voting link for one reviewer<input id="voteURL" class="field" readonly value="${safe(voteURL())}"></label>${btn('Copy voting link','copyRoom','','cta block')}<small>Anyone with this link can edit the same votes.</small></div>`:'')+
 `<div id="syncNote" class="muted gap" role="status">Connected · Updates every few seconds</div>
 <div class="teamSum" role="status"><div class="line"><b>${answered.length} of ${items.length} reviewed</b><strong>${money(sum(chosen.map(id=>byId[id])))}</strong></div>
 <small>${chosen.length} agreed · Original ${money(sum(items.map(id=>byId[id])))} · Excludes delivery</small></div>
 ${items.map(id=>{const p=byId[id],v=votes[id];return `<article class="teamPiece"><div class="teamProduct">${btn(productImg(p),'detail',id,'')}${btn('<b>'+safe(p.name)+'</b><br>'+money(p.price),'detail',id,'name')}</div>
 ${owner?'<b class="decision">'+(v==='Yes'?'♥ Love it':v||'Waiting for feedback')+'</b>':'<div class="row" role="group" aria-label="'+safe(p.name)+'">'+['Yes','Maybe','Already own'].map(c=>btn(c==='Yes'?'Love it':c,'liveVote',id+'|'+c,'chip',active(v===c))).join('')+'</div>'}</article>`}).join('')}
 <p class="muted gap">Voting ends ${new Date(expires).toLocaleString('en-GB')} local time. Demo prices only.</p>${owner?btn('End voting','endRoom','','outline block'):''}`
}
async function castVote(v){
 const [item,vote]=v.split('|');
 await syncReview('vote',{item,vote:review.state.votes[item]===vote?'':vote,version:review.state.version},v)
}
async function syncReview(action='read',extra={},focus){
 const session=review;
 if(!session||session.ended)return;
 if(session.busy){if(action!=='read'){await session.busy;if(session===review&&!session.ended)return syncReview(action,extra,focus)}return}
 if(action!=='read')note(action==='vote'?'Saving…':'Ending review…');
 session.busy=(async()=>{
 try{
 const {state}=await callRoom({action,id:session.id,key:session.key,...extra});
 if(session!==review)return;
 const old=session.state,changed=old?.version!==state.version;
 session.state=state;
 if(s.stage!=='together')return;
 if(changed){
 const y=$('scroll').scrollTop;
 const restore=focus||document.activeElement?.dataset?.v;
 show(true);$('scroll').scrollTop=y;
 if(restore)Array.from(document.querySelectorAll('[data-a="liveVote"]')).find(b=>b.dataset.v===restore)?.focus({preventScroll:true});
 const id=state.items.find(k=>old?.votes[k]!==state.votes[k]);
 note(action==='vote'?'Vote saved · Your partner can see your choice.':id&&old?'Updated · '+byId[id].category+' — '+(state.votes[id]==='Yes'?'Love it':state.votes[id]||'Vote removed'):'Connected · Updates every few seconds');
 }else if(session.failed)note('Reconnected · Up to date');
 session.failed=false;
 }catch(e){
 if(review!==session)return;
 if([403,404,410].includes(e.status)){
 session.ended=true;if(session.guest)try{sessionStorage.removeItem('homeReviewV1')}catch{}
 if(s.stage==='together')show();
 }else{session.failed=true;note(action==='read'?'Connection interrupted. Retrying…':action==='stop'?'Unable to confirm closure. Please retry.':'Vote not confirmed. Check your selection and retry.')}
 }finally{session.busy=null}
 })();
 await session.busy
}
