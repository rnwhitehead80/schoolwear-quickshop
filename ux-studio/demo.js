const SITE_BASE="/schoolwear-quickshop/ux-studio";
'use strict';
const $ = s => document.querySelector(s);
const E = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nav = {
  Next_Revision:['https://www.next.co.uk', {Women:'/womens',Men:'/men',Boys:'/boys',Girls:'/girls',Home:'/homeware',Baby:'/newborn',Beauty:'/beauty',Furniture:'/furniture',Brands:'/branded',Gifts:'/gift-ideas',Sports:'/sports'}],
  Reiss_Vision:['https://www.reiss.com',{Women:'/womens',Men:'/mens',Gifting:'/shop/promotion-gifting-0',Children:'/childrens',Outlet:'/sales'}],
  Seasons:['https://www.next.co.uk/seasons',{Women:'/shop/womens',Men:'/shop/mens',Designers:'/designers/all',Beauty:'/shop/beauty',Sale:'/shop/f/feat-sale'}]
};
const names={Next_Revision:'Next',Reiss_Vision:'Reiss',Seasons:'Seasons'};
const boutiques={
  'luxury-occasion-concierge':{
    intro:'Tell us where you’re going and choose the pieces you’d like to take with you.',
    prompts:[['What’s the occasion?','A winter wedding','Dinner out','A day in the city'],['How would you like to dress?','Black tie','Smart casual','Relaxed'],['What matters most?','A statement piece','Something versatile','A finishing touch']],
    keep:'Keep in my edit',remove:'Remove from edit',result:'Your occasion edit'
  },
  'luxury-wardrobe-atelier':{
    intro:'Build around one favourite piece. Mark what you already own to see what’s left to buy.',
    prompts:[['Where will you wear it?','Work','Weekend','Evening'],['How do you like to layer?','Light layers','Structured','A little warmth'],['What’s your preferred finish?','Tonal','A contrast','A touch of colour']],
    keep:'I already own this',remove:'Add back to my list',result:'Still to buy'
  },
  'luxury-private-edit':{
    intro:'Take a closer look at the season’s textures and shapes. Keep the pieces that feel like you.',
    prompts:[['Choose a direction','Soft neutrals','Modern classics','Off-duty'],['Start with a detail','Knitwear','Accessories','Denim'],['Choose a silhouette','Relaxed','Fitted','A mix of both']],
    keep:'Keep in my edit',remove:'Remove from edit',result:'Your private edit'
  }
};
let model,theme,products,answers=[],selected=[],slide=0,photo='',toastTimer,loaded=false,draft='';
let saved;
const key=()=> 'next-ux-'+model.id;
const icon=k=>`<span aria-hidden="true">${marks[theme][k]}</span>`;
const linkAttrs='target="_blank" rel="noopener noreferrer"';
const focus=(s,scroll=false)=>{const el=$(s);if(!el)return;el.focus({preventScroll:true});if(scroll)el.scrollIntoView?.({block:'nearest'})};
function say(t){clearTimeout(toastTimer);$('#toast').textContent=t;toastTimer=setTimeout(()=>$('#toast').textContent='',3600)}
function brand(t){
  theme=t;
  document.documentElement.dataset.theme=t;
  const set=marks[t], [host,links]=nav[t];
  $('#brand').innerHTML=`<picture>${set.compact?`<source media="(max-width:680px)" srcset="${set.compact}">`:''}<img src="${set.mark}" alt="${names[t]}"></picture>`;
  $('#backGlyph').innerHTML=icon('chevron-left');
  $('#sections').innerHTML=Object.entries(links).map(([label,path])=>`<a href="${host}${path}" ${linkAttrs} aria-label="${label} at ${names[t]} (new tab)">${label}</a>`).join('');
  document.title=model.title+' · '+names[t]+' preview';
  if(model.mode==='luxury')products=lookbook[t];
}
function about(){return `<details class="proof"><summary>About this prototype${icon('chevron-down')}</summary>
  <p>These UK examples were captured on 22 December 2026. The choices demonstrate a journey. They don’t run a live search or confirm size, price or stock. Department and product links open the retailer’s site in a new tab.</p>
  <p>A save keeps your choices in this browser.${model.mode==='chat'?' This includes typed replies. Please leave personal information out. Your photo stays in this tab and isn’t saved or analysed.':''} No order, payment or account details change.</p></details>`}
function card(p,i,luxury=false){
 const on=selected.includes(i),cfg=boutiques[model.id];
 return `<article class="${luxury?'luxury-card':'tile product-tile'}">
  <a href="${E(p.url)}" ${linkAttrs}>
   <img src="${E(p.image)}" alt="" loading="lazy"><span class="image-note" hidden>Image unavailable</span>
   ${p.label?`<span class="label">${E(p.label)}</span>`:''}
   ${p.priceLabel&&!luxury?`<span class="price">${E(p.priceLabel)}</span>`:''}
   <span class="caption">${E(p.title)}</span>
   ${p.priceLabel&&luxury?`<span class="price">${E(p.priceLabel)}</span>`:''}
   <span class="visually-hidden">View on ${names[theme]} in a new tab</span>
  </a>${luxury?`<button class="action ${on?'':'secondary'}" data-refine="${i}" aria-pressed="${on}">${on?icon('check')+cfg.remove:icon('favourite')+cfg.keep}</button>`:''}
 </article>`
}
function hero(){
 const p=products[slide];
 return `<div class="hero">
  <img id="roomPhoto" class="room-image ${photo?'photo':''}" src="${E(photo||p.image)}" alt="${E(photo?'Your photo preview':p.title)}"><span class="image-note" hidden>Image unavailable</span>
  ${photo?'':`<button class="carousel prev" aria-label="Previous photo" data-move="-1">${icon('chevron-left')}</button><button class="carousel next" aria-label="Next photo" data-move="1">${icon('chevron-right')}</button>`}
 </div>
 <div class="caption-row" aria-live="polite">${photo?'Your photo · Preview only<button class="text" id="clearPhoto">Remove</button>':`<a href="${E(p.url)}" ${linkAttrs}>${E(p.title)}</a><span class="count">${slide+1} / ${products.length}</span>`}</div>`
}
function restoreButton(){return saved?`<div class="restore"><button class="text" id="restore">Open saved choices</button><button class="text" id="forget">Clear saved choices</button></div>`:''}
function chat(){
 const stage=model.steps[answers.length], curtains=model.id==='curtains';
 const question=stage?stage.agent:'That’s your shortlist. Explore the examples below or go back to change an answer.';
 const transcript=answers.map((text,i)=>`<p class="message">${E(model.steps[i].agent)}</p><p class="message user"><span class="visually-hidden">You said </span>${E(text)}</p>`).join('');
 $('#demo').innerHTML=`<h1>${E(model.title)}</h1>
 <div class="workspace">
  <section class="visual" aria-label="Product inspiration">
   <div id="galleryPhoto">${hero()}</div>
   <section class="products" id="products" tabindex="-1">
    <h2>${curtains?'A closer look at the eyelet pair':'Explore the collection'}</h2>
    <div class="product-row">${products.slice(0,3).map((p,i)=>card(p,i)).join('')}</div>
    <div class="hint source" id="dataState">UK examples · 22 December 2026. Check prices and availability on Next.
     ${curtains?`<a class="text" href="https://www.next.co.uk/edited/how-to-measure-curtains" ${linkAttrs}>How to measure curtains</a>`:`<button class="text" id="refreshProducts">${loaded?'Reset examples':'See more examples'}</button>`}
    </div>
   </section>
  </section>
  <section class="conversation" aria-label="Shopping assistant">
   <div class="top"><h2>Next Home</h2><button class="text" id="reset">Start again</button></div>
   <div class="messages" role="log" aria-label="Conversation">${transcript}<p class="message" id="latest" tabindex="-1">${E(question)}</p></div>
   ${stage?`<div class="options">${stage.choices.map(c=>`<button class="choice" data-answer="${E(c)}">${E(c)}</button>`).join('')}</div>
   <form id="chatForm" class="chat-form">
    <label for="freeText" class="visually-hidden">Describe what you need</label>
    <input id="freeText" placeholder="Describe what you need…" value="${E(draft)}" maxlength="400" autocomplete="off" required>
    <button type="submit" class="action">Send</button>
   </form>`:`<div class="options"><button class="action secondary" id="explore">View examples</button></div>`}
   <div class="tools">
    <button id="back" class="text" ${answers.length?'':'disabled'}>Back</button>
    ${stage?'<button id="skip" class="text">Skip question</button>':''}
    <label class="file-label">${icon('camera')}${photo?'Change photo':'Add a room photo'}<input class="visually-hidden" id="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
   </div>
   <div class="actions"><button id="save" class="action">${icon('favourite')}Save shortlist</button></div>
   ${restoreButton()}
  </section>
 </div>${about()}`;
 const log=$('.messages');log.scrollTop=log.scrollHeight;
}
function luxury(){
 const cfg=boutiques[model.id],q=cfg.prompts[answers.length],wardrobe=model.id==='luxury-wardrobe-atelier';
 const edit=products.filter((p,i)=>wardrobe?!selected.includes(i):selected.includes(i));
 const tally=edit.length+' '+(edit.length===1?'piece':'pieces')+(edit.length&&edit.every(p=>p.priceLabel)?' · £'+edit.reduce((sum,p)=>sum+Number(p.priceLabel.substring(1)),0).toLocaleString('en-GB'):'');
 $('#demo').innerHTML=`<section class="luxury-intro"><h1>${E(model.title)}</h1><p>${cfg.intro}</p></section>
 <div class="luxury-step"><section>
  <h2 id="latest" tabindex="-1">${q?E(q[0]):cfg.result}</h2>
  ${q?`<div class="options">${q.slice(1).map(c=>`<button class="choice" data-luxury="${E(c)}">${E(c)}</button>`).join('')}</div>`:''}
  ${answers.length?`<div class="selected hint">${answers.map(E).join(' / ')} · <button class="text" id="back">Back</button></div>`:''}
 </section>
 <div class="actions"><button class="action secondary" id="reset">Start again</button><button class="action" id="save">${icon('favourite')}Save this edit</button></div></div>
 ${restoreButton()}
 <div class="edit-heading"><h2 aria-live="polite">${cfg.result} · ${tally}</h2>
  <label class="brand-select">Brand<select id="brandTheme">${['Reiss_Vision','Seasons'].map(t=>`<option value="${t}" ${theme===t?'selected':''}>${names[t]}</option>`).join('')}</select></label>
 </div>
 <div class="luxury-grid">${products.map((p,i)=>card(p,i,true)).join('')}</div>
 <p class="hint source">UK editorial examples · 22 December 2026. Open a piece to check current sizes and availability.</p>${about()}`
}
function render(next,scroll=false){
 const pos=$('.luxury-grid,.product-row')?.scrollLeft||0;
 if(model.mode==='luxury')luxury();else chat();
 $('.luxury-grid,.product-row').scrollLeft=pos;
 if(next)focus(next,scroll);
}
function clearPhoto(){if(photo)URL.revokeObjectURL(photo);photo=''}
function reset(){answers=[];selected=[];draft='';slide=0;clearPhoto();loaded=false;if(model.mode==='chat')products=lookbook[model.id==='curtains'?'curtains':'sofas']}
function answer(value){if(answers.length>=model.steps.length)return;answers.push(value);draft='';render('#latest',true)}
async function more(b){
 const season=model.id;
 if(loaded){products=lookbook.sofas;slide=0;loaded=false;render('#refreshProducts');return}
 b.disabled=true;b.textContent='Loading examples…';
 try{
  const r=await fetch(SITE_BASE+'/data/products-sofas.json');if(!r.ok)throw Error();
  const d=await r.json();
  if(!b.isConnected||season!==model.id)return;
  const extra=d.cards?.slice(3,6);
  if(extra?.length!==3||!extra.every(p=>p.image?.startsWith('https://xcdn.next.co.uk/')&&p.url?.startsWith('https://www.next.co.uk/')))throw Error();
  products=extra;slide=0;loaded=true;render('#refreshProducts');
  say('Showing three more catalogue examples.');
 }catch{say('More examples are unavailable. Your choices are still here.')}
 finally{b.disabled=false;b.textContent='See more examples'}
}
function save(){
 try{
  const value={answers:[...answers],selected:[...selected],theme,at:new Date().toISOString()};
  localStorage.setItem(key(),JSON.stringify(value));saved=value;render('#save');say('Choices saved in this browser. Photos aren’t saved.');
 }catch{say('This browser could not save your choices. You can still explore.')}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!model)return;
 if(b.id==='about'){const d=$('.proof');d.open=true;focus('summary',true);d.scrollIntoView?.({block:'nearest'});return}
 if(b.dataset.answer){
  const choice=b.dataset.answer;
  if(choice==='Start again'){reset();render('#latest',true);return}
  answer(choice);
  if(/^Save (this|inspiration|on this|and continue)/.test(choice))save();
  else if(['View products','Review all products','Review product pages','View sofa details','Shop this direction','View options'].includes(choice))focus('#products',true);
  else if(choice==='Show the measuring guide')focus('#dataState a',true);
  return;
 }
 if(b.dataset.luxury){answers.push(b.dataset.luxury);render('#latest',true);return}
 if(b.dataset.refine!==undefined){
  const i=Number(b.dataset.refine);selected=selected.includes(i)?selected.filter(v=>v!==i):selected.concat(i);
  render(`[data-refine="${i}"]`);return
 }
 if(b.dataset.move){slide=(slide+Number(b.dataset.move)+products.length)%products.length;$('#galleryPhoto').innerHTML=hero();focus(`[data-move="${b.dataset.move}"]`);return}
 switch(b.id){
 case 'save':save();break;
 case 'reset':reset();render('#latest',true);break;
 case 'back':answers.pop();render('#latest',true);break;
 case 'skip':answer('Skip for now');break;
 case 'refreshProducts':more(b);break;
 case 'clearPhoto':clearPhoto();render('#photo');break;
 case 'explore':focus('#products',true);break;
 case 'restore':
   if(saved){
    reset();if(model.mode==='luxury'&&['Seasons','Reiss_Vision'].includes(saved.theme))brand(saved.theme);
    answers=saved.answers.filter(t=>typeof t==='string').slice(0,model.mode==='luxury'?3:model.steps.length);
    selected=Array.isArray(saved.selected)?saved.selected.filter(i=>[0,1,2].includes(i)):[];
    render('#latest',true);say('Saved choices reopened.');
   }break;
 case 'forget':
   try{localStorage.removeItem(key());saved=null;render('#save');say('Saved choices removed from this browser.')}
   catch{say('Unable to remove saved choices. Check browser settings.')}break;
 }
});
document.addEventListener('input',e=>{if(e.target.id==='freeText')draft=e.target.value});
document.addEventListener('submit',e=>{if(e.target.id==='chatForm'){e.preventDefault();const t=$('#freeText').value.trim();if(t)answer(t);else{say('Enter a reply or choose an option.');focus('#freeText')}}});
document.addEventListener('change',e=>{
 if(e.target.id==='photo'){
  const f=e.target.files?.[0];if(!f)return;
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)){say('Choose a JPEG, PNG or WebP image.');return}
  clearPhoto();photo=URL.createObjectURL(f);render('#clearPhoto',true);say('Photo preview only. Nothing uploaded or analysed.');
 }
 if(e.target.id==='brandTheme'){selected=[];brand(e.target.value);render('#brandTheme');say('Brand changed. Your styling answers are kept.')}
});
document.addEventListener('error',e=>{
 if(e.target.matches?.('main img')){e.target.hidden=true;const n=e.target.nextElementSibling;if(n?.matches('.image-note'))n.hidden=false}
},true);
(async()=>{
 try{
  const id=location.pathname.split('/').filter(Boolean).pop();
  const r=await fetch(SITE_BASE+'/data/demos/'+id+'.json');if(!r.ok)throw Error();
  model=await r.json();brand(model.theme);reset();
  try{const data=JSON.parse(localStorage.getItem(key()));if(Array.isArray(data?.answers))saved=data}catch{}
  render();
 }catch{$('#demo').innerHTML='<p>We couldn’t open this preview. Please try again.</p><button class="action" id="retry">Try again</button>';$('#retry').onclick=()=>location.reload()}
})();
