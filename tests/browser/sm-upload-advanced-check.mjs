import {setup,textWait,url,errors,weeks,out,puppeteer,assert,path,fs} from './sm-upload-fixture.mjs';
const results=[];
async function button(p,text){await p.evaluate(t=>[...document.querySelectorAll('button')].find(e=>e.textContent===t&&!e.disabled&&e.getBoundingClientRect().height).click(),text);}
async function send(p){await p.click('button[type=submit]');await textWait(p,'Ringkasan Laporan');await button(p,'Kirim Laporan');}
(async()=>{const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']});try{
 for(const scenario of ['upload','cancel','upload-failure','unknown','urgent','fallback','stale-validation','save-open'].filter(scenario => !process.argv[2] || scenario === process.argv[2])){
  let release,phase='waiting',cancelled=0,posts=0,bytes=0;let captured;
  const config={blockAnimation:scenario==='fallback',respond:async(req,wrap)=>{const u=new URL(req.url());
   const reply=async(data,status=200)=>{await req.respond({status,headers:{'content-type':'application/json','access-control-allow-origin':'http://localhost:3000','access-control-allow-credentials':'true'},body:JSON.stringify(status===200?wrap(data):{success:false,error:{code:'INTERNAL_SERVER_ERROR',message:'Fixture upload failure'}})});return true;};
   if(scenario==='fallback'&&u.pathname.endsWith('/upload-sessions')&&req.method()==='POST'){await new Promise(r=>release=r);return reply({sessionId:'fallback-session',status:'OPEN'});}
   if(u.pathname.endsWith('/uploads/sessions')&&req.method()==='POST'){bytes=JSON.parse(req.postData()).file.fileSizeBytes;return reply({storedFileId:'file-advanced',uploadSessionId:'upload-advanced',chunkSizeBytes:1024*1024,fileSizeBytes:bytes});}
   if(u.pathname.endsWith('/chunks')){await new Promise(r=>release=r);if(scenario==='upload-failure')return reply(null,422);return reply({nextOffsetBytes:bytes});}
   if(u.pathname.endsWith('/complete'))return reply({storedFileId:'file-advanced',uploadSessionId:'upload-advanced'});
   if(req.method()==='DELETE'){cancelled++;return reply({});}
   if(u.pathname.endsWith('/status'))return reply({status:phase==='confirmed'?'SUBMITTED':scenario==='save-open'?'OPEN':'FINALIZING',reportId:captured?.reportId,files:[]});
   if(/\/reports\/(weekly|urgent)$/.test(u.pathname)&&req.method()==='POST'){
    posts++;captured=JSON.parse(req.postData());
    if(scenario==='unknown'||scenario==='save-open'&&posts===1)return reply(null,503);
    if(scenario==='upload')await new Promise(r=>release=r);
   }
   if(scenario==='unknown'&&u.pathname.endsWith('/'+captured?.reportId))return reply({id:captured.reportId,submittedAt:'2026-12-14T09:00:00Z'});
   return false;
  }};
  const s=await setup(browser,'success',config),p=s.page;
  if(['upload','fallback'].includes(scenario))await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
  await p.evaluateOnNewDocument(({scenario,weeks})=>{
   if(sessionStorage.getItem('advanced-fixture'))return;sessionStorage.setItem('advanced-fixture','1');
   const key='archistudio:site-manager-report:sm-lifecycle:WEEKLY:79a57c05-8625-5186-940b-fe81f97c16df:'+weeks[0];
   const draft=JSON.parse(sessionStorage.getItem(key));
   if(['upload','cancel','upload-failure','stale-validation'].includes(scenario)){draft.photos=[];sessionStorage.setItem(key,JSON.stringify(draft));}
   if(scenario==='urgent')sessionStorage.setItem('archistudio:site-manager-report:sm-lifecycle:URGENT:choose:urgent',JSON.stringify(draft));
  },{scenario,weeks});
  await p.goto(scenario==='urgent'?'http://localhost:3000/fields/site-manager/reports/new?type=URGENT':url(weeks[0]),{waitUntil:'networkidle2',timeout:90000});
  await p.waitForFunction(()=>!document.querySelector('button[type=submit]')?.disabled);
  if(['upload','cancel','upload-failure','stale-validation'].includes(scenario)){
   if(scenario==='stale-validation'){await p.click('button[type=submit]');await textWait(p,'Sertakan 1');}
   const input=await p.$('input[type=file]');await input.uploadFile(path.resolve('../output/sm-upload-flow/success-390.png'));
   await p.waitForFunction(()=>document.body.innerText.includes('Siap dikirim'),{timeout:45000});if(scenario==='stale-validation')assert.equal(await p.evaluate(()=>document.body.innerText.includes('Sertakan 1')),false);
  }
  await send(p);await p.waitForSelector('.manager-report-transfer');
  if(['upload','cancel','upload-failure','stale-validation'].includes(scenario)){
   while(!release)await new Promise(r=>setTimeout(r,50));
   const box=await p.$eval('.manager-report-transfer',e=>e.getBoundingClientRect().toJSON());assert.equal(box.x,0);assert.equal(box.y,0);assert.equal(box.height,844);
   if(scenario==='upload'){
    await p.waitForSelector('.manager-transfer-visual svg');await p.screenshot({path:path.join(out,'upload-390.png'),fullPage:false});
    for(const width of [360,1440]){await p.setViewport({width,height:844});assert.equal(await p.$eval('.manager-report-transfer',e=>e.getBoundingClientRect().width),width);await p.screenshot({path:path.join(out,`upload-${width}.png`)});}await p.setViewport({width:390,height:844});
    await button(p,'Batalkan Pengiriman');await textWait(p,'Keluar dari pengisian?');
    const done=release;release=null;done();while(!release)await new Promise(r=>setTimeout(r,50));
    await textWait(p,'Menyimpan dan memastikan');assert.equal(await p.$eval('.manager-transfer-cancel',e=>e.disabled),true);assert.equal(await p.$eval('.manager-report-confirmation [data-slot=dialog-footer] button:last-child',e=>e.disabled),true);await button(p,'Tetap di sini');release();
   }else if(scenario==='cancel'){
    await p.goBack();await textWait(p,'Keluar dari pengisian?');await button(p,'Tetap di sini');
    assert.ok(await p.$('.manager-report-transfer'));await button(p,'Batalkan Pengiriman');await textWait(p,'Keluar dari pengisian?');
    await button(p,'Batalkan dan keluar');release();await p.waitForFunction(()=>location.pathname==='/fields/site-manager/reports');assert.equal(posts,0);assert.ok(cancelled>=1);
   }else if(scenario==='stale-validation'){release();}else{release();await textWait(p,'Sebagian foto gagal');assert.equal(await p.$('.manager-report-transfer'),null);assert.equal(posts,0);}
  }
  if(scenario==='fallback'){while(!release)await new Promise(r=>setTimeout(r,50));await p.waitForSelector('.manager-transfer-visual > svg');release();}
  if(scenario==='unknown'){
   await textWait(p,'Periksa hasil pengiriman');assert.ok(await p.$('.manager-report-transfer'));assert.equal(posts,1);
   phase='confirmed';await button(p,'Periksa hasil pengiriman');
  }
  if(scenario==='save-open'){
   await textWait(p,'Foto sudah terunggah, tetapi laporan belum tersimpan');assert.equal(await p.$('.manager-report-transfer'),null);
   await p.type('input[aria-label^="Keterangan foto"]','test');assert.ok(await p.evaluate(()=>document.body.innerText.includes('laporan belum tersimpan')));
   await send(p);
  }
  if(['upload','unknown','urgent','fallback','stale-validation','save-open'].includes(scenario)){
   await p.waitForSelector('.manager-transfer-success-mark');assert.equal(posts,scenario==='save-open'?2:1);
   if(scenario==='urgent')assert.equal(s.created[0].type,'URGENT');
   await button(p,'Kembali ke Daftar Laporan');await p.waitForFunction(()=>location.pathname==='/fields/site-manager/reports');
  }
  results.push({scenario,posts,cancelled,passed:true});console.log('PASS',scenario);await p.close();
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'advanced-results.json'),JSON.stringify({results,errors,fixtureOnly:true},null,2));console.log(JSON.stringify({results,errors}));
}catch(error){for(const page of await browser.pages()){console.log('DEBUG',page.url(),(await page.evaluate(()=>document.body.innerText)).slice(-2500));await page.screenshot({path:path.join(out,'failure.png')});}throw error;}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
