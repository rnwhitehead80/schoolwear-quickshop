const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs/promises');
const base=process.env.ADMIN_TEST_URL||'http://127.0.0.1:8765/schoolwear-quickshop/ux-studio';
const routes={
 '05':'test-05-applied-filters','10':'test-10-delivery-clarity','14':'test-14-checkout-prominence','18':'test-18-account-entry'
};
let stage='browser startup';
const deadline=setTimeout(()=>{console.error('Optimisation check timeout at:',stage);process.exit(1)},120000);deadline.unref();
(async()=>{
 const active=JSON.parse(await fs.readFile(path.join(__dirname,'../src/catalogue.json'),'utf8')).map(p=>p.id);if(!Object.values(routes).every(id=>active.includes(id))){console.log('Combined optimisation fixture suite skipped because a scenario was retired; remaining routes are verified by the builder.');return}
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{}),args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage(),errors=[],mutations=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()!=='GET')mutations.push(r.method()+' '+r.url())});
 const go=async(id,params='')=>{await page.goto(`${base}/p/${routes[id]}/?${params}`);await page.waitForSelector('main h1');};
 const variant=async(v)=>page.locator(`[data-variant="${v}"]`).click();
 const scenario=async(s)=>{await page.locator('[data-act="review"]').first().click();await page.locator('#scenario').selectOption(s);await page.waitForFunction(()=>!document.querySelector('#drawer').open);};

 stage='filter interactions';console.log(stage);
 // Filter state must survive independent removal, cancellation and treatment changes.
 await go('05');assert.equal(await page.locator('#result-count').innerText(),'1 product');
 await page.locator('#chip-colour').click();assert.equal(await page.locator('#result-count').innerText(),'2 products');assert(await page.locator('#chip-length').isVisible());
 assert.equal(await page.locator('#open-filters').evaluate(e=>e===document.activeElement),true);
 await variant('control');assert.equal(await page.locator('#chip-length').count(),0);assert.equal(await page.locator('#result-count').innerText(),'2 products');
 await variant('variant');assert(await page.locator('#chip-length').isVisible());
 await page.locator('#open-filters').click();await page.locator('input[name="colour"][value="Black"]').check();await page.keyboard.press('Escape');
 assert.equal(await page.locator('#result-count').innerText(),'2 products');assert.equal(await page.locator('#open-filters').evaluate(e=>e===document.activeElement),true);
 await page.locator('#open-filters').click();await page.locator('#filter-max').selectOption('10');await page.locator('#filters-form [type="submit"]').click();
 assert.match(await page.locator('.results-area').innerText(),/No products match/);await page.locator('#chip-max').click();assert.equal(await page.locator('#result-count').innerText(),'2 products');
 await page.locator('[data-product="W02532"]').first().click();await page.locator('[data-act="quick-add"]').click();assert(await page.locator('#quick-error').isVisible());await page.locator('#quick-size').selectOption('12 R');await page.locator('[data-act="quick-add"]').click();assert.match(await page.locator('#drawer').innerText(),/Added to your bag/);await page.locator('[data-act="close"]').first().click();

 stage='delivery treatments';console.log(stage);
 // Delivery treatment moves the same information and handles unknown values without a fabricated fee.
 await go('10');assert.match(await page.locator('.pdp-content>.delivery-summary').innerText(),/£30/);
 await variant('control');assert.equal(await page.locator('.pdp-content>.delivery-summary').count(),0);await page.locator('.product-details').filter({hasText:'Delivery information'}).locator('summary').click();assert.match(await page.locator('.product-details .delivery-summary').innerText(),/£30/);
 await scenario('unknown');await variant('variant');assert.match(await page.locator('.pdp-content>.delivery-summary').innerText(),/confirmed at checkout/);assert(!/£4.95|£30/.test(await page.locator('.pdp-content>.delivery-summary').innerText()));
 await scenario('unavailable');assert.match(await page.locator('.delivery-summary').innerText(),/temporarily unavailable/);
 await scenario('fashion');await page.locator('#pdp-add').click();assert(await page.locator('#size-error').isVisible());await page.locator('#pdp-size').selectOption('12 R');await variant('control');assert.equal(await page.locator('#pdp-size').inputValue(),'12 R');await variant('variant');await page.locator('#pdp-add').click();assert.match(await page.locator('#drawer').innerText(),/Added to your bag/);await page.locator('[data-act="close"]').first().click();

 stage='bag operations';console.log(stage);
 // Checkout prominence is a layout experiment. All bag operations and the downstream context still work.
 await go('14');await scenario('fashion');assert.equal(await page.locator('#optional-recs').evaluate(e=>e.open),false);
 assert.match(await page.locator('.grand-total').innerText(),/£48.95/);
 await page.locator('[data-qty-index="0"]').selectOption('2');assert.match(await page.locator('.grand-total').innerText(),/£70.95/);
 await variant('control');const recTop=await page.locator('.bag-recs').evaluate(e=>e.getBoundingClientRect().top),summaryTop=await page.locator('.summary-slot').evaluate(e=>e.getBoundingClientRect().top);assert(recTop<summaryTop);
 await variant('variant');assert((await page.locator('.summary-slot').evaluate(e=>e.getBoundingClientRect().top))<(await page.locator('.bag-recs').evaluate(e=>e.getBoundingClientRect().top)));assert.equal(await page.locator('[data-qty-index="0"]').inputValue(),'2');
 await page.locator('[data-remove-index="0"]').click();assert.equal(await page.locator('.bag-line').count(),1);await page.locator('[data-act="undo"]').click();assert.equal(await page.locator('.bag-line').count(),2);assert.equal(await page.locator('[data-qty-index="0"]').inputValue(),'2');
 await page.locator('[data-save-index="0"]').click();assert.equal(await page.locator('.saved-row').count(),1);await page.locator('[data-restore-index="0"]').click();assert.equal(await page.locator('.bag-line').count(),2);
 // Undo must reverse only its own operation, not a later bag edit, in either treatment.
 for(const arm of ['control','variant']){
  await scenario('fashion');await variant(arm);
  await page.locator('[data-save-index="0"]').click();
  await page.locator('[data-qty-index="0"]').selectOption('3');
  await page.locator('[data-act="undo"]').click();
  assert.equal(await page.locator('.bag-line').count(),2);
  assert.equal(await page.getByLabel('Quantity for Chocolate Brown Ponte Wide Leg Trousers').inputValue(),'3');
  assert.equal(await page.locator('.saved-row').count(),0);
  assert.match(await page.locator('.grand-total').innerText(),/£92.95/);
  await page.locator('[data-remove-index="0"]').click();
  await page.getByLabel('Quantity for Chocolate Brown Ponte Wide Leg Trousers').selectOption('2');
  await page.locator('[data-act="undo"]').click();
  assert.equal(await page.getByLabel('Quantity for Chocolate Brown Ponte Wide Leg Trousers').inputValue(),'2');
  assert.match(await page.locator('.grand-total').innerText(),/£70.95/);
  await page.locator('[data-save-index="0"]').click();
  await page.locator('[data-restore-index="0"]').click();
  assert.equal(await page.locator('[data-act="undo"]').count(),0);
 }
 await scenario('mixed');assert.match(await page.locator('.grand-total').innerText(),/Total before delivery/);assert.match(await page.locator('.order-summary').innerText(),/Confirmed at checkout/);
 await scenario('empty');assert.equal(await page.locator('[data-act="checkout"]').count(),0);assert.match(await page.locator('main').innerText(),/Your bag is empty/);
 await scenario('fashion');await page.locator('#optional-recs summary').click();await page.locator('[data-act="add-recommendation"]').click();assert.equal(await page.locator('.bag-line').count(),3);await page.locator('[data-act="checkout"]').click();await page.waitForURL('**/test-18-account-entry/**');assert.equal(await page.locator('.mini-item').count(),3);

 stage='account recovery';console.log(stage);
 // Account simulation: route parity, fixed example inputs, rejection, recovery, registration and completion.
 assert.equal(await page.locator('#demo-email').getAttribute('readonly'),'');assert.match(await page.locator('.account-panel').innerText(),/Already shop with Next/);
 await variant('control');assert.match(await page.locator('.account-panel').innerText(),/Existing customers/);await variant('variant');
 await page.locator('[data-act="signin"]').click();assert.match(await page.locator('.account-panel').innerText(),/Ready for delivery options/i);assert.equal(await page.locator('.mini-item').count(),3);
 await scenario('rejected');await page.locator('[data-act="signin"]').click();assert.match(await page.locator('#auth-error').innerText(),/couldn’t sign you in/);assert.equal(await page.locator('#auth-error').evaluate(e=>e===document.activeElement),true);
 await page.locator('[data-act="forgot"]').click();await page.locator('[data-act="reset-password"]').click();assert.match(await page.locator('.account-panel').innerText(),/No email was sent/);await page.locator('[data-act="entry"]').click();
 await page.locator('[data-act="register"]').click();assert.equal(await page.locator('#demo-first').inputValue(),'Alex');await page.locator('[data-act="register-complete"]').click();assert.match(await page.locator('.account-panel').innerText(),/No account was accessed or created/);
 await scenario('service');await page.locator('[data-act="signin"]').click();assert.match(await page.locator('#auth-error').innerText(),/temporarily unavailable/);

 stage='network recovery';console.log(stage);
 // True network failure, then retry with state preserved.
 const failed=await context.newPage();await failed.route('**/assets/optimisation-products.json',r=>r.fulfill({status:503,body:'Unavailable'}));await failed.goto(`${base}/p/${routes['05']}/`);await failed.locator('[data-act="retry"]').waitFor();await failed.unroute('**/assets/optimisation-products.json');await failed.locator('[data-act="retry"]').click();await failed.locator('#result-count').waitFor();assert.equal(await failed.locator('#result-count').innerText(),'1 product');await failed.close();

 stage='responsive layout and assets';console.log(stage);
 // Responsive fit, actual fonts/images, share parameters and reference links.
 const screenshotDir=process.env.OPTIMISATION_SCREENSHOT_DIR;
 if(screenshotDir)await fs.mkdir(screenshotDir,{recursive:true});
 for(const test of Object.keys(routes)){
  await context.clearCookies();await go(test);await page.locator('[data-act="reset"]').click();await variant('variant');
  for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Horizontal overflow: ${test} at ${width}`);}
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Font load timeout')),8000))]));assert.match(await page.locator('body').evaluate(e=>getComputedStyle(e).fontFamily),/Next Display Text/);
  const images=page.locator('main img');for(let i=0;i<await images.count();i++){await images.nth(i).scrollIntoViewIfNeeded();await images.nth(i).evaluate(e=>Promise.race([e.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Image decode timeout')),8000))]));}await page.evaluate(()=>window.scrollTo(0,0));
  assert(new URL(page.url()).searchParams.get('variant')==='variant');
  if(screenshotDir)await page.screenshot({path:path.join(screenshotDir,`test-${test}-mobile.png`),fullPage:true});
 }
 assert.deepEqual(errors,[]);assert.deepEqual(mutations,[]);
 await browser.close();clearTimeout(deadline);console.log('Passed four prototypes: filters, focus/cancel, truthful delivery states, bag arithmetic/undo/save, checkout context, account simulations, network recovery, 320–1440px layouts, fonts/images and GET-only requests.');
})().catch(e=>{console.error(e);process.exit(1)});
