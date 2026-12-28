const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 require('node:child_process').execFileSync(process.execPath,[require('node:path').join(__dirname,'test-homeware-room-browser.cjs')],{stdio:'inherit'});
 const active=JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/catalogue.json'))).map(p=>p.id);if(!['homeware-measure-match','bag-budget-edit','reiss-material-fit-study'].every(id=>active.includes(id))){console.log('Legacy combined fixture suite skipped because a dependency was retired; active routes are verified by the builder.');return}
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:1280,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=process.env.ADMIN_TEST_URL||'http://127.0.0.1:8765/schoolwear-quickshop/ux-studio';
 await page.goto(base+'/p/homeware-measure-match/');await page.waitForSelector('.product');assert.equal(await page.locator('.product').count(),2);
 await page.locator('#check').click();assert(await page.locator('#measureError').isVisible());
 await page.locator('#example').click();assert.match(await page.locator('#result').innerText(),/1 of 2/);
 await page.locator('#measure-0').fill('100');await page.locator('#measure-1').fill('100');await page.locator('#check').click();assert.match(await page.locator('#result').innerText(),/0 of 2/);
 await page.locator('#example').click();await page.locator('#unit').selectOption('in');assert.match(await page.locator('#result').innerText(),/1 of 2/);assert.equal(await page.locator('#measure-0').inputValue(),'78.74');
 await page.locator('#tab-size').focus();await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#tab-fit').getAttribute('aria-selected'),'true');assert(await page.locator('#panel-fit').isVisible());
 await page.locator('[data-category="curtains"]').click();await page.locator('#guide').click();await page.locator('[data-expert="pole"]').click();assert.match(await page.locator('#expertTitle').innerText(),/heading/);await page.locator('[data-expert="eyelet"]').click();assert.equal(await page.locator('#heading').inputValue(),'Eyelet');
 await page.locator('#fitting').selectOption('Track');await page.locator('#tab-size').click();await page.locator('#example').click();assert.match(await page.locator('#result').innerText(),/Eyelets require a suitable pole/);
 await page.locator('[data-category="bedding"]').click();await page.locator('#unit').selectOption('cm');await page.locator('#example').click();assert.match(await page.locator('#result').innerText(),/King UK duvet-cover reference/);
 await page.locator('#measure-0').fill('150');await page.locator('#check').click();assert.match(await page.locator('#result').innerText(),/No exact match/);
 for(const id of ['sofas','curtains','bedding']){await page.setViewportSize({width:390,height:844});await page.locator('[data-category="'+id+'"]').click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Horizontal overflow in '+id);}
 const failed=await browser.newPage();await failed.route('**/p/homeware-measure-match/data.json',r=>r.fulfill({status:503,body:'Unavailable'}));await failed.goto(base+'/p/homeware-measure-match/');await failed.locator('#retry').waitFor({state:'visible'});assert.match(await failed.locator('#catalogueStatus').innerText(),/could not load/);
 await require('./check-first-run-concepts.cjs')(page,base);assert.deepEqual(errors,[]);await browser.close();console.log('Passed homeware actual-data rendering, validation, exact/no-match, unit conversion, tabs, progressive guidance, compatibility warning, mobile widths and data failure.');
})().catch(e=>{console.error(e);process.exit(1)});
