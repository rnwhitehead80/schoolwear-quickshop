// Integration helper for the parent's Playwright CI. Never sends a purchase or changes a live account.
const assert=require('node:assert/strict');
module.exports=async function checkConcepts(page,base){
 let errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/p/bag-budget-edit/');await page.waitForSelector('#app:not([hidden])');
 assert.equal(await page.locator('#items .item').count(),3);assert.equal(await page.locator('#total').innerText(),'£49.95');
 await page.locator('#preview').click();assert.equal(await page.locator('#items .item').count(),3);assert.match(await page.locator('#previewSummary').innerText(),/£27.95/);
 await page.locator('#apply').click();assert.equal(await page.locator('#items .item').count(),2);assert.equal(await page.locator('#savedItems .item').count(),1);assert.equal(await page.locator('#total').innerText(),'£27.95');
 await page.locator('#undo').click();assert.equal(await page.locator('#items .item').count(),3);
 await page.locator('#budget').fill('1');await page.locator('#preview').click();assert.equal(await page.locator('#previewSection').isVisible(),false);assert.match(await page.locator('#message').innerText(),/exceed/);
 await page.locator('#reset').click();await page.locator('#delivery').selectOption('0');assert.equal(await page.locator('#total').innerText(),'£45.00');
 await page.locator('#budget').fill('');await page.locator('#preview').click();assert.match(await page.locator('#message').innerText(),/Enter a budget/);
 await page.locator('#reset').click();await page.locator('#continue').click();assert.equal(await page.locator('#summaryDialog').evaluate(e=>e.open),true);await page.locator('#closeSummary').click();
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.goto(base+'/p/reiss-material-fit-study/');await page.waitForSelector('#app:not([hidden])');
 assert.equal(await page.locator('#productName').innerText(),'Bodhi');await page.locator('#size').selectOption('16');assert.match(await page.locator('#sizeMessage').innerText(),/did not list/);
 await page.locator('[data-product="lauryn"]').click();assert.equal(await page.locator('#size').inputValue(),'16');assert.match(await page.locator('#sizeMessage').innerText(),/Current stock and personal fit are not confirmed/);
 await page.locator('#tab-shape').click();assert.match(await page.locator('#detailPanel').innerText(),/74 cm/);await page.locator('#tab-shape').press('ArrowRight');assert.equal(await page.locator('#tab-care').getAttribute('aria-selected'),'true');
 await page.locator('#care').selectOption('home');assert.equal(await page.locator('#careMessage').isVisible(),true);await page.locator('#clearCare').click();assert.equal(await page.locator('#careMessage').isVisible(),false);
 await page.locator('#compare').click();assert.equal(await page.locator('.comparison-card').count(),2);await page.locator('#closeCompare').click();
 await page.locator('#save').click();assert.equal(await page.locator('#studyDialog').evaluate(e=>e.open),true);assert.match(await page.locator('#studySummary').innerText(),/UK 16/);await page.locator('#closeStudy').click();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
};
