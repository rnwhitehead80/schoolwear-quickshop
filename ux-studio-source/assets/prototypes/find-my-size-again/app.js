'use strict';
const $=id=>document.getElementById(id);
const catalogue={black:{name:'Black Ponte Wide Leg Trousers',colour:'Black',image:'black.jpg',url:'https://www.next.co.uk/style/su952314/w02532'},brown:{name:'Chocolate Brown Ponte Wide Leg Trousers',colour:'Chocolate Brown',image:'brown.jpg',url:'https://www.next.co.uk/style/su952314/w10760'}};
const sizeList=[8,10,12,14,16,18,20,22,24,26],lengthList=['Short','Regular','Long'];
const state={colour:'black',size:12,length:'Regular',scenario:'normal',stockErrorRecovered:false,allowColour:false,favourites:new Set(),bag:[]};
let previousFocus=null,altColour=null;
function inStock(col,size,len){if(state.scenario==='empty'&&size===12)return false;if(col==='black')return size!==12&&len!=='Long'&&size<=18;return size<=18&&len!=='Short'}
function stockKnown(){return state.scenario!=='error'||state.stockErrorRecovered}
function selectionText(){return 'Size '+state.size+' · '+state.length+' length'}
function availability(){return stockKnown()&&inStock(state.colour,state.size,state.length)}
function pillButtons(container,items,selected,activate,type){
 if(!container.children.length)items.forEach(v=>{const b=document.createElement('button');b.type='button';b.className='pill';b.textContent=v;b.dataset.value=v;b.addEventListener('click',()=>activate(v));container.append(b)});
 Array.from(container.children).forEach(b=>{const val=type==='size'?Number(b.dataset.value):b.dataset.value, chosen=selected===val;b.setAttribute('aria-pressed',String(chosen));const out=stockKnown()&&!inStock(state.colour,type==='size'?val:state.size,type==='len'?val:state.length);b.dataset.out=String(out);b.setAttribute('aria-label',String(val)+(out?' · unavailable in demo':''))})
}
function update(){
 const p=catalogue[state.colour];$('heroImage').src=p.image;$('heroImage').alt=p.name;$('title').textContent=p.name;$('colourLabel').textContent=p.colour;$('sourceLink').href=p.url;
 for(const b of $('colours').children)b.setAttribute('aria-pressed',String(b.dataset.colour===state.colour));
 pillButtons($('sizes'),sizeList,state.size,v=>{state.size=v;update()},'size');
 pillButtons($('lengths'),lengthList,state.length,v=>{state.length=v;update()},'len');
 const available=availability();$('available').hidden=!available;$('unavailable').hidden=available;
 $('unavailable').querySelector('h2').textContent=stockKnown()?'This size is currently unavailable':'Availability cannot be checked';
 $('availabilityNote').textContent=stockKnown()?'Find the same style in your size, without starting again.':'Your size is retained. Try the stock check again.';
 $('availableNote').textContent=selectionText()+' · available in this demonstration.';
 const saved=state.favourites.has(state.colour);$('save').setAttribute('aria-pressed',String(saved));$('save').setAttribute('aria-label',(saved?'Remove saved':'Save')+' '+p.name+' (demo)');
 $('bagCount').textContent=state.bag.length;
}
function openSheet(d){previousFocus=document.activeElement;d.showModal();document.body.style.overflow='hidden';d.querySelector('.sheet-header button').focus()}
function closeSheet(d){d.close()}
for(const d of [$('recovery'),$('bag')])d.addEventListener('close',()=>{document.body.style.overflow='';if(previousFocus?.isConnected&&!previousFocus.closest('[hidden]'))previousFocus.focus();else $('colours').querySelector('[aria-pressed=true]').focus()});
function showResults(){
 const p=catalogue[state.colour];$('contextImage').src=p.image;$('contextTitle').textContent=p.name;$('contextSize').textContent=selectionText();$('currentLink').href=p.url;
 $('retryPane').hidden=stockKnown();$('resultPane').hidden=!stockKnown();$('allowColour').checked=state.allowColour;
 altColour=state.colour==='black'?'brown':'black';
 const eligible=stockKnown()&&state.allowColour&&inStock(altColour,state.size,state.length),alt=catalogue[altColour];
 $('resultStatus').textContent=eligible?'1 matching variant':'0 matching variants';
 $('resultCard').hidden=!eligible;$('noMatch').hidden=eligible;
 $('noMatchCopy').textContent=state.allowColour?'The exact size and length are unavailable in both demonstration colours. Return to the product or check the current catalogue.':'No exact match in '+p.colour+'. You can choose whether to see another colour.';
 $('alternativeTitle').textContent=alt.colour;$('alternativeImage').src=alt.image;$('alternativeImage').alt=alt.name;$('alternativeSize').textContent=selectionText();$('matchCopy').textContent='Same style, size, length and item price. Different colour. Available in the simulated catalogue.';
}
$('scenario').addEventListener('change',e=>{state.scenario=e.target.value;state.stockErrorRecovered=false;state.colour='black';state.size=12;state.length='Regular';state.allowColour=false;$('added').hidden=true;update()});
$('colours').addEventListener('click',e=>{const b=e.target.closest('[data-colour]');if(b){state.colour=b.dataset.colour;update()}})
$('find').addEventListener('click',()=>{state.allowColour=false;showResults();openSheet($('recovery'))});
$('allowColour').addEventListener('change',e=>{state.allowColour=e.target.checked;showResults()});
$('retry').addEventListener('click',()=>{state.stockErrorRecovered=true;update();showResults();$('allowColour').focus()});
$('chooseAlternative').addEventListener('click',()=>{if(!altColour||!state.allowColour||!stockKnown()||!inStock(altColour,state.size,state.length))return;state.colour=altColour;state.allowColour=false;update();closeSheet($('recovery'));setTimeout(()=>$('add').focus(),0)});
$('closeRecovery').onclick=$('backProduct').onclick=()=>closeSheet($('recovery'));
$('save').onclick=()=>{const p=catalogue[state.colour];if(state.favourites.has(state.colour)){state.favourites.delete(state.colour);$('savedStatus').textContent='Removed from this example’s favourites.'}else{state.favourites.add(state.colour);$('savedStatus').textContent='Saved in this example for this visit.'}update()};
$('add').onclick=()=>{if(!availability())return;state.bag.push({colour:state.colour,size:state.size,length:state.length});$('added').hidden=false;$('added').textContent=catalogue[state.colour].colour+' · '+selectionText()+' added to your example bag.';update()};
function drawBag(){const list=$('bagItems');list.replaceChildren();if(!state.bag.length){list.textContent='Your example bag is empty.';return}
 state.bag.forEach((v,i)=>{const row=document.createElement('article');row.className='card line';const img=document.createElement('img');img.src=catalogue[v.colour].image;img.alt='';const body=document.createElement('div');const h=document.createElement('h3');h.textContent=catalogue[v.colour].name;const p=document.createElement('p');p.textContent='Size '+v.size+' · '+v.length+' length · £22';const remove=document.createElement('button');remove.className='quiet';remove.textContent='Remove';remove.setAttribute('aria-label','Remove item '+(i+1));remove.onclick=()=>{state.bag.splice(i,1);update();drawBag();$('closeBag').focus()};body.append(h,p,remove);row.append(img,body);list.append(row)});const p=document.createElement('p');p.textContent='Item subtotal: £'+state.bag.length*22+'. Delivery not included.';list.append(p)
}
$('viewBag').onclick=()=>{drawBag();openSheet($('bag'))};$('closeBag').onclick=$('continue').onclick=()=>closeSheet($('bag'));update();
