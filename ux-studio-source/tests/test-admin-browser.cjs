const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{}),args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:1280,height:900}});let errors=[];page.on('pageerror',e=>errors.push(e.message));
 let total=0;const base=process.env.ADMIN_TEST_URL||'http://127.0.0.1:8765/schoolwear-quickshop/ux-studio';
 await page.route('**/data/admin-catalogue.json?*',async route=>{const response=await route.fetch();const d=await response.json();total=d.items.length;d.settings.visible=d.items.map(p=>p.id);await route.fulfill({response,json:d})});
 await page.goto(base+'/admin/');await page.waitForSelector('.prototype-row');
 assert.equal(await page.locator('.prototype-row').count(),total);assert.equal(await page.locator('#publish').isDisabled(),true);assert.equal(await page.locator('.prototype-link').count(),total);
 const first=page.locator('[data-id="homeware-discovery-lab"]');await first.uncheck();assert.equal(await page.locator('#changes').innerText(),'1 unsaved change');
 await page.locator('#publish').click();assert.equal(await page.locator('#review').evaluate(e=>e.open),true);
 const href=await page.locator('#confirm').getAttribute('href'),url=new URL(href);assert.equal(url.origin,'https://github.com');assert.equal(url.pathname,'/rnwhitehead80/schoolwear-quickshop/issues/new');
 const payload=JSON.parse(url.searchParams.get('body').match(/```json\n([\s\S]*?)\n```/)[1]);assert.equal(payload.visible.length,total-1);assert(!payload.visible.includes('homeware-discovery-lab'));assert.equal(typeof payload.baseRevision,'number');assert(href.length<8000);
 await page.locator('#cancel').click();await page.locator('#reset').click();assert.equal(await first.isChecked(),true);
 await page.locator('#search').fill('zzzz-no-match');assert.equal(await page.locator('#empty').isVisible(),true);await page.locator('#search').fill('');
 await page.locator('#bucket').selectOption('Home inspiration');const home=await page.locator('.prototype-row').count();assert(home>0&&home<total);await page.locator('#hideResults').click();assert.equal(await page.locator('.prototype-row input:checked').count(),0);await page.locator('#reset').click();
 // Verify a keyboard user can operate a native checkbox and the focused control survives render.
 await page.locator('#bucket').selectOption('');await first.focus();await page.keyboard.press('Space');assert.equal(await first.isChecked(),false);assert.equal(await first.evaluate(e=>e===document.activeElement),true);
 await page.locator('#reset').click();await page.setViewportSize({width:390,height:844});await page.screenshot({path:process.env.ADMIN_SCREENSHOT_PATH||'/tmp/ux-admin-mobile.png',fullPage:false});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,JSON.stringify(await page.evaluate(()=>Array.from(document.querySelectorAll('body *')).filter(e=>e.getBoundingClientRect().right>innerWidth).map(e=>({tag:e.tagName,cls:e.className,width:e.getBoundingClientRect().width})).slice(0,12))));assert.equal(errors.length,0);
 // A failed data request is visible and offers retry without pretending to save.
 const errorPage=await browser.newPage();await errorPage.route('**/data/admin-catalogue.json?*',r=>r.fulfill({status:503,body:'Unavailable'}));await errorPage.goto(base+'/admin/');await errorPage.waitForSelector('.status.error');assert.equal(await errorPage.locator('#publish').isDisabled(),true);
 await browser.close();console.log('Passed desktop/mobile, filters, bulk changes, reset, keyboard focus, review payload and network failure. Prepared GitHub request URL length:',href.length);
})().catch(e=>{console.error(e);process.exit(1)});
