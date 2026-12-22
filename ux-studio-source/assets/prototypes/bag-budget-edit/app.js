'use strict';
const $=s=>document.querySelector(s),money=v=>'£'+v.toFixed(2),E=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let data,bag=[],saved=[],protectedIds=new Set(),proposal=null,last=null;
const subtotal=items=>items.reduce((n,p)=>n+Math.round(p.price*100),0)/100;
const delivery=()=>bag.length?Number($('#delivery').value):0;
function say(t,error=false){$('#message').textContent=t;$('#message').classList.toggle('error',error)}
function row(p,isSaved=false){return '<article class="item"><img src="'+E(p.image)+'" alt="'+E(p.name)+'" width="110" height="145" onerror="this.hidden=true"><div><h3>'+E(p.name)+'</h3><p>'+E(p.details)+' · '+E(p.size)+'</p><strong>'+money(p.price)+'</strong><p><a href="'+E(p.source)+'" target="_blank" rel="noopener noreferrer">View current product</a></p>'+(isSaved?'<button type="button" class="text-button" data-restore="'+E(p.id)+'">Move back to bag</button>':'<label class="check"><input type="checkbox" data-protect="'+E(p.id)+'" '+(protectedIds.has(p.id)?'checked':'')+'> Definitely keep today</label>')+'</div></article>'}
function hideProposal(){proposal=null;$('#previewSection').hidden=true}
function render(){
 $('#items').innerHTML=bag.length?bag.map(p=>row(p)).join(''):'<div class="notice">Your bag is empty. Move a saved piece back when you’re ready.</div>';
 $('#bagCount').textContent='('+bag.length+')';$('#savedCount').textContent='('+saved.length+')';$('#savedSection').hidden=!saved.length;$('#savedItems').innerHTML=saved.map(p=>row(p,true)).join('');
 $('#subtotal').textContent=money(subtotal(bag));$('#deliveryCost').textContent=money(delivery());$('#total').textContent=money(subtotal(bag)+delivery());$('#preview').disabled=!bag.length;$('#continue').disabled=!bag.length;
}
function preview(e){
 e.preventDefault();hideProposal();const budget=Number($('#budget').value);
 if(!Number.isFinite(budget)||budget<1||budget>10000){say('Enter a budget between £1 and £10,000.',true);$('#budget').focus();return}
 const maxPence=Math.round((budget-delivery())*100),must=bag.filter(p=>protectedIds.has(p.id));
 if(Math.round(subtotal(must)*100)>maxPence){say('Your must-keep items and delivery exceed this budget. Increase the amount, change delivery, or unmark a piece. Nothing has moved.',true);return}
 const optional=bag.filter(p=>!protectedIds.has(p.id));let best=null;
 for(let mask=0;mask<(1<<optional.length);mask++){
  const list=must.concat(optional.filter((p,i)=>mask&(1<<i))),cost=Math.round(subtotal(list)*100);
  if(list.length&&cost<=maxPence&&(!best||list.length>best.length||(list.length===best.length&&cost>Math.round(subtotal(best)*100))))best=list;
 }
 if(!best){say('There isn’t an item combination within this budget and delivery estimate. Try a higher amount or store collection. Nothing has moved.',true);return}
 proposal={buy:best,save:bag.filter(p=>!best.some(q=>q.id===p.id))};
 $('#previewBuy').innerHTML=best.map(p=>'<p>'+E(p.name)+' <strong>'+money(p.price)+'</strong></p>').join('');$('#previewSave').innerHTML=proposal.save.length?proposal.save.map(p=>'<p>'+E(p.name)+' <strong>'+money(p.price)+'</strong></p>').join(''):'<p>Your whole bag fits this budget.</p>';
 $('#previewSummary').textContent=best.length+' item'+(best.length===1?'':'s')+' plus '+money(delivery())+' estimated delivery = '+money(subtotal(best)+delivery())+'. '+money(budget-subtotal(best)-delivery())+' below your maximum.';
 $('#previewSection').hidden=false;$('#previewSection').focus();say('Preview ready. Your bag hasn’t changed.');
}
$('#budgetForm').addEventListener('submit',preview);
$('#delivery').addEventListener('change',()=>{hideProposal();render();say('Delivery estimate updated. Preview again to review any changes.')});
$('#budget').addEventListener('input',()=>{hideProposal();say('Budget changed. Preview again when ready.')});
$('#items').addEventListener('change',e=>{if(!e.target.dataset.protect)return;const id=e.target.dataset.protect;if(e.target.checked)protectedIds.add(id);else protectedIds.delete(id);hideProposal();say('Your must-keep choices are updated. Preview again to check your budget.')});
$('#apply').addEventListener('click',()=>{if(!proposal)return;last={bag:[...bag],saved:[...saved]};bag=proposal.buy;saved=saved.concat(proposal.save);hideProposal();render();$('#undoMessage').textContent='Budget edit applied. '+saved.length+' item'+(saved.length===1?' is':'s are')+' saved here for later.';$('#undoSection').hidden=false;say('Your edit is in place. You can undo it.');$('#continue').focus()});
$('#cancel').addEventListener('click',()=>{hideProposal();say('Your original bag is unchanged.');$('#preview').focus()});
$('#undo').addEventListener('click',()=>{if(!last)return;bag=last.bag;saved=last.saved;last=null;hideProposal();$('#undoSection').hidden=true;render();say('Budget edit undone. Your previous bag is restored.');$('#preview').focus()});
$('#savedItems').addEventListener('click',e=>{const b=e.target.closest('[data-restore]');if(!b)return;const p=saved.find(p=>p.id===b.dataset.restore);saved=saved.filter(q=>q.id!==p.id);bag.push(p);last=null;$('#undoSection').hidden=true;hideProposal();render();say('Moved back to your bag. Check the new total against your budget.');$('#preview').focus()});
$('#reset').addEventListener('click',()=>{bag=[...data.items];saved=[];protectedIds=new Set([data.items[0].id]);last=null;hideProposal();$('#undoSection').hidden=true;$('#budget').value='35';$('#delivery').value='4.95';render();say('Demo reset. No real bag was changed.')});
$('#continue').addEventListener('click',()=>{$('#summaryText').textContent=bag.length+' item'+(bag.length===1?'':'s')+' in this sample bag. Estimated total '+money(subtotal(bag)+delivery())+'. '+saved.length+' saved for later on this page.';$('#summaryDialog').showModal()});
$('#closeSummary').addEventListener('click',()=>$('#summaryDialog').close());
async function load(){
 $('#loadState').textContent='Loading catalogue examples…';
 try{const r=await fetch('products.json');if(!r.ok)throw Error();data=await r.json();bag=[...data.items];protectedIds=new Set([data.items[0].id]);render();$('#loadState').hidden=true;$('#app').hidden=false;}
 catch{$('#loadState').innerHTML='<p>These catalogue examples could not load. Your real shopping bag has not changed.</p><button type="button" id="retry" class="primary">Try again</button>';$('#retry').addEventListener('click',load)}
}
load();
