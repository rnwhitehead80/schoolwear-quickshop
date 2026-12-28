const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const active=JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/catalogue.json')));if(!active.some(p=>p.id==='homeware-inspiration-chat')){console.log('Homeware room prototype retired; skipping.');process.exit(0);}
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox']});
for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
const p=await b.newPage({viewport,reducedMotion:"reduce"});let errors=[];p.on('pageerror',e=>errors.push(e.message));const base=process.env.TEST_BASE||((process.env.ADMIN_TEST_URL||'http://127.0.0.1:8765/schoolwear-quickshop/ux-studio')+'/p/homeware-inspiration-chat/');
await p.goto(base+'?view=room');
const row=p.locator('#planBox [data-v="N76008"]');await row.waitFor({state:"visible"});assert.equal(await row.count(),1);
assert.match(await p.locator('#planBox').innerText(),/£118/);assert.match(await row.innerText(),/Mink Brown Plush Fleece Throw.*£12/s);
await p.getByRole('button',{name:'After',exact:true}).click();assert.equal(await p.locator('.reveal input').inputValue(),'0');
await row.locator("img").evaluate(el=>el.decode());assert(await row.locator("img").evaluate(el=>el.complete&&el.naturalWidth>0));
await row.click();assert.match(await p.locator('#inside').innerText(),/125 × 160 cm/);assert.equal(await p.locator('#inside a[href*="n76008"]').count(),1);
await p.getByRole('button',{name:'Close panel'}).click();
await p.getByRole('button',{name:'Shop in stages'}).click();
await p.locator('[data-a="deferPiece"][data-v="N76008"]').click();
assert.match(await p.locator('#planBox .split').innerText(),/£106[\s\S]*£12/);
await p.getByRole('button',{name:'Move to now: Mink Brown Plush Fleece Throw'}).click();
assert.match(await p.locator('#planBox .split').innerText(),/£118/);
await p.getByRole('button',{name:'Review this look together'}).click();await p.locator('.teamSum').waitFor({state:'visible'});
assert.match(await p.locator('.teamSum').innerText(),/£118/);
assert.equal(await p.locator('[data-a="teamVote"][data-v="N76008|Yes"]').count(),1);
assert.equal(await p.locator('[data-a="teamVote"][data-v="309412|Yes"]').count(),0);
await p.goto(base+'?view=pair');await p.locator('.pairSummary').waitFor({state:'visible'});assert.match(await p.locator('.pairSummary').innerText(),/£36 of £50/);
assert.deepEqual(errors,[]);await p.close();}
await b.close();console.log('Desktop/mobile: corrected look, price, image, product link, slider, staged totals, shortlist, and pair regression passed.');})().catch(e=>{console.error(e);process.exit(1)});
