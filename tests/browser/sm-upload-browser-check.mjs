import {setup,submit,url,checks,errors,weeks,out,puppeteer,assert,path,fs} from './sm-upload-fixture.mjs';
(async()=>{const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']});try{
 const s=await setup(browser),p=s.page;
 await p.goto('http://localhost:3000/fields/site-manager/reports',{waitUntil:'networkidle2',timeout:90000});
 await p.goto(url(weeks[0]),{waitUntil:'networkidle2',timeout:90000});
 await p.waitForFunction(()=>!document.querySelector('button[type=submit]')?.disabled);await submit(p);
 await p.waitForSelector('.manager-transfer-success-mark');await new Promise(r=>setTimeout(r,600));const layout=await p.$eval('.manager-report-transfer',e=>e.getBoundingClientRect().toJSON());assert.equal(layout.x,0);assert.equal(layout.y,0);assert.equal(layout.width,390);assert.equal(layout.height,844); await p.screenshot({path:path.join(out,'success-390.png'),fullPage:false});
 await p.evaluate(()=>[...document.querySelectorAll('.manager-report-transfer button')].find(e=>e.textContent.includes('Kembali')).click());
 await p.waitForFunction(()=>location.pathname==='/fields/site-manager/reports');
 await p.goBack({waitUntil:'networkidle2'});assert.equal(new URL(p.url()).pathname,'/fields/site-manager/reports');assert.equal(await p.$('.manager-single-report-form'),null);
 checks.push('Submit replaces original new route and form guard: Back stays outside completed form');
 await p.goto(url(weeks[1]),{waitUntil:'networkidle2'});await p.waitForFunction(()=>!document.querySelector('button[type=submit]')?.disabled);
 assert.equal(await p.$('.manager-report-transfer'),null);await submit(p);assert.equal(s.created.length,2);assert.notEqual(s.created[0].id,s.created[1].id);
 await p.goBack();await p.waitForFunction(()=>location.pathname==='/fields/site-manager/reports');checks.push('Device Back from success also replaces the finished form');checks.push('Two routine reports use different IDs without replaying previous success');assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors,fixtureOnly:true},null,2));console.log(JSON.stringify({checks,errors}));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
