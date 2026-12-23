'use strict';
const byId=Object.fromEntries(products.map(p=>[p.id,p]));
const money=n=>'£'+Number(n).toLocaleString('en-GB',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
const sum=list=>list.reduce((n,p)=>n+Math.round(p.price*100),0)/100;
const cap=s=>s.budget==null?Infinity:Math.round(s.budget*100)-(s.strict?1:0);
const allowed=(list,s)=>Math.round(sum(list)*100)<=cap(s);
const roomNames={living:'Living room',bedroom:'Bedroom',dining:'Dining room'};
const styleNames={natural:'Warm neutrals',modern:'Modern',colourful:'Colourful',any:'Any style'};
const floor=p=>['chair','storage','dining chair','table','dining table','bedside table','rug','sofa'].includes(p.category)||p.id==='294364';
const quantity=p=>['181201','M29634','818887'].includes(p.id)?2:1;
const sizes=p=>[p.id==='178797'?160:p.width,({'653838':110,Y24370:186})[p.id]||p.depth];
// One row along a clear wall. Use the larger opened footprint for convertible items.
// Keep 10cm between pieces. Customer excludes walkways before measuring.
function layout(list,s){
 let x=0,deep=0,blocks=[];
 for(const [i,p] of list.entries()){
  if(!floor(p))continue;
  const [w,d]=sizes(p);
  if(!w||!d)return null;
  for(let k=0;k<quantity(p);k++){
   if(x)x+=10;
   if(s.width&&x+w>s.width||s.depth&&d>s.depth)return null;
   blocks.push({x,w,d,i:i+1,p});x+=w;deep=Math.max(deep,d);
  }
 }
 return {blocks,x,deep};
}
const collections={
 living:['table','lamp','cushion','throw','rug','vase','chair','storage','sofa','mirror'],
 bedroom:['bedding','cushion','throw','lamp','bedside table','vase','rug','mirror','storage','chair','sofa','table'],
 dining:['dining table','dining chair','vase','lamp','mirror','rug']
};
function choose(s){
 const fixed=s.kept.map(id=>byId[id]).filter(Boolean);
 const measured=!!(s.width||s.depth);
 const ok=p=>p.inStock===true&&p.rooms.includes(s.room)&&!s.exclude.includes(p.category);
 const reason=fixed.some(p=>!ok(p))?'One of your kept pieces is unavailable or conflicts with your room or exclusions.':
 !allowed(fixed,s)?'Your kept pieces cost '+money(sum(fixed))+', above this limit.':
 !layout(fixed,s)?'Your kept pieces exceed the space you entered.':'';
 if(reason)return {items:[],conflict:reason,missing:[]};
 let items=fixed.slice();
 const categories=s.want.length?s.want.slice():(collections[s.room]||[]).slice();
 if(!measured&&!s.want.length&&s.room==='living'){
  if(s.budget>=900)categories.unshift('sofa');
  else if(s.budget>=450)categories.unshift('chair');
  else if(s.style==='colourful')categories.unshift('vase','cushion');
 }
 if(measured&&!s.want.length)categories.sort((a,b)=>Number(['sofa','chair','table','storage','bedside table','dining table','dining chair','rug'].includes(b))-Number(['sofa','chair','table','storage','bedside table','dining table','dining chair','rug'].includes(a)));
 if(measured&&!s.want.length&&s.room==='living')categories.unshift('sofa','chair');
 const score=p=>(p.styles.includes(s.style)?60-p.styles.indexOf(s.style)*14:0)+(s.prefer.includes(p.id)?250:0)+(s.chosen.includes(p.id)?400:0)+(s.colour&&p.colour.toLowerCase().includes(s.colour)?90:0);
 const viable=(p,others)=>ok(p)&&allowed(others.concat(p),s)&&!!layout(others.concat(p),s);
 if(!s.want.length&&!measured&&s.budget!=null&&s.budget<=50){
  const lowest=c=>Math.min(...products.filter(p=>ok(p)&&p.category===c).map(p=>p.price));
  categories.sort((a,b)=>lowest(a)-lowest(b));
 }
 const categoryPool=cat=>products.filter(p=>ok(p)&&p.category===cat).sort((a,b)=>s.cheap?a.price-b.price||score(b)-score(a):score(b)-score(a)||a.price-b.price);
 // Reserve room in a limited budget for further requested categories before ranking.
 for(let i=0;i<categories.length;i++){
  if(items.length>=Math.max(4,s.want.length))break;
  const cat=categories[i];
  if(items.some(p=>p.category===cat))continue;
  const pool=categoryPool(cat).filter(p=>viable(p,items));
  if(!pool.length)continue;
  const future=categories.slice(i+1).filter(c=>!items.some(p=>p.category===c)).map(c=>categoryPool(c).sort((a,b)=>a.price-b.price)[0]).filter(Boolean).sort((a,b)=>a.price-b.price);
  const reserve=s.want.length?future:future.slice(0,Math.max(0,2-items.length));
  let best=pool.find(p=>allowed([...items,p,...reserve],s))||pool[0];
  if(!s.want.length&&reserve.length&&!allowed([...items,best,...reserve],s)&&!measured&&future.some(q=>q.price<best.price))continue;
  if(measured&&!s.want.length&&!items.length&&!floor(best))continue;
  items.push(best);
 }
 if(measured&&!s.want.length&&!items.some(floor))items=[];
 const missing=s.want.filter(c=>!items.some(p=>p.category===c));
 return {items,missing,plan:layout(items,s),alternatives:p=>categoryPool(p.category).filter(q=>q.id!==p.id&&viable(q,items.filter(x=>x!==p)))};
}
