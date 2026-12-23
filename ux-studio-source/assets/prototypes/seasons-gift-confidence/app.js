'use strict';
const $=id=>document.getElementById(id);
const methods={
 'in-person':{label:'Give it in person',delivery:'Home or store delivery can be explored. Confirm the actual date and charge at checkout.',hint:'Receive your item before giving it. Check the packaging in advance and allow time before the occasion.'},
 direct:{label:'Send it directly',delivery:'The published policy allows an alternative address and lists £4.95 standard home delivery, or free with nextunlimited, subject to terms. Confirm actual cost and date at checkout.',hint:'You can choose a different address at checkout. Price-free paperwork, gift wrapping and a recipient refund service have not been established. If any is essential, check before ordering.'},
 undecided:{label:'Decide later',delivery:'Explore available addresses and collection options at checkout. No delivery method has been chosen.',hint:'Return to the plan later in this visit and choose how to give it when you are ready.'}
};
let giftPlan=null,method='in-person',ready=true,favourite=false,bag=[],priorFocus=null;
function sheet(d){priorFocus=document.activeElement;d.showModal();document.body.style.overflow='hidden';d.querySelector('.sheet-header button').focus()}
for(const d of [$('gift'),$('bag')])d.addEventListener('close',()=>{document.body.style.overflow='';if(priorFocus?.isConnected&&!priorFocus.closest('[hidden]'))priorFocus.focus();else $('openGift').focus()});
function setPlanState(){ $('savedPlan').hidden=!giftPlan;$('openGift').hidden=!!giftPlan;if(giftPlan)$('savedPlanText').textContent='Plan saved · '+methods[giftPlan].label+' (this visit)'}
function renderMethod(){for(const r of document.querySelectorAll('[name=method]'))r.checked=r.value===method;$('facts').hidden=!ready;$('serviceUnavailable').hidden=ready;$('deliveryText').textContent=methods[method].delivery;$('methodHint').querySelector('p').textContent=ready?methods[method].hint:'You’ve selected '+methods[method].label.toLowerCase()+'. Service details still need checking.'}
function openGift(){method=giftPlan||'in-person';renderMethod();sheet($('gift'))}
$('openGift').onclick=$('editPlan').onclick=openGift;$('closeGift').onclick=()=>$('gift').close();
for(const r of document.querySelectorAll('[name=method]'))r.onchange=()=>{method=r.value;renderMethod()};
$('scenario').onchange=e=>{ready=e.target.value==='normal';renderMethod();$('productStatus').textContent=ready?'Service facts available in the example.':'Example service details unavailable. Current product information remains visible.'};
$('retry').onclick=()=>{ready=true;renderMethod();$('facts').querySelector('a').focus()};
$('saveGift').onclick=()=>{giftPlan=method;setPlanState();$('gift').close();setTimeout(()=>$('editPlan').focus(),0)};
$('removePlan').onclick=()=>{giftPlan=null;setPlanState();$('productStatus').textContent='Gift plan cleared.';$('openGift').focus()};
$('favourite').onclick=()=>{favourite=!favourite;$('favourite').setAttribute('aria-pressed',String(favourite));$('favourite').setAttribute('aria-label',favourite?'Remove saved product':'Save product for this session');$('productStatus').textContent=favourite?'Saved during this visit.':'Removed from saved products.'};
$('add').onclick=()=>{bag.push({gift:giftPlan});$('bagCount').textContent=bag.length;$('productStatus').textContent='Added to example bag. '+(giftPlan?'Gift plan saved with this example item.':'No gift service selected.')};
function renderBag(){const body=$('bagContent');body.replaceChildren();if(!bag.length){body.textContent='Your example bag is empty.';return}
 bag.forEach((v,i)=>{const card=document.createElement('article');card.className='card line';const img=document.createElement('img');img.src='bag.webp';img.alt='';const copy=document.createElement('div');const h=document.createElement('h3');h.textContent='Polo Ralph Lauren leather saddle bag';const price=document.createElement('p');price.textContent='£465';const info=document.createElement('p');info.className='small';info.textContent=v.gift?'Gift plan: '+methods[v.gift].label+'. No service requested.':'No gift plan selected.';const b=document.createElement('button');b.className='quiet';b.textContent='Remove';b.setAttribute('aria-label','Remove item '+(i+1));b.onclick=()=>{bag.splice(i,1);$('bagCount').textContent=bag.length;renderBag();$('closeBag').focus()};copy.append(h,price,info,b);card.append(img,copy);body.append(card)});const total=document.createElement('p');total.textContent='Item subtotal: £'+(bag.length*465).toLocaleString('en-GB')+'. Delivery not included.';body.append(total)}
$('viewBag').onclick=()=>{renderBag();sheet($('bag'))};$('closeBag').onclick=$('back').onclick=()=>$('bag').close();
renderMethod();setPlanState();
