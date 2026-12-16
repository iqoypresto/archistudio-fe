import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
const out=path.resolve('../output/sm-upload-flow');fs.mkdirSync(out,{recursive:true});
const areaId='79a57c05-8625-5186-940b-fe81f97c16df',userId='sm-lifecycle';
const project={id:'p',code:'RK',name:'Project Renovasi Kantor',timezone:'Asia/Jakarta'};
const area={id:areaId,code:'A',name:'Kamar Mandi Dalam',project};
const weeks=['2026-10-12','2026-10-19'];
const checks=[],errors=[];
const wrap=data=>({success:true,data});
const url=week=>'http://localhost:3000/fields/site-manager/reports/new?'+new URLSearchParams({areaId,weekStart:week});
async function setup(browser,initialMode='success',config={}){
 const page=await browser.newPage();await page.setViewport({width:390,height:844});await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 let mode=initialMode,contextCalls=0;const created=[];let hold=false,pending=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.evaluateOnNewDocument(({weeks,userId,areaId})=>{
  if(sessionStorage.getItem('lifecycle-fixture'))return;sessionStorage.setItem('lifecycle-fixture','1');
  for(const [index,week] of weeks.entries())sessionStorage.setItem(`archistudio:site-manager-report:${userId}:WEEKLY:${areaId}:${week}`,JSON.stringify({reportId:`00000000-0000-4000-8000-00000000000${index+1}`,values:{areaId,eventDate:'2026-12-14',bodyBlocks:[{type:'paragraph',text:'Isi laporan '+week}]},photos:[{id:'photo',name:'bukti.jpg',caption:'',storedFileId:'file-fixture',progress:100}],sessionStarted:false,uncertain:false,step:0}));
 },{weeks,userId,areaId});
 await page.setRequestInterception(true);
 const respond=async req=>{
  if(page.isClosed())return;const u=new URL(req.url());let status=200,body;if(await config.respond?.(req,wrap))return;
  if(u.pathname.endsWith('/auth/me'))body=wrap({id:userId,name:'SM Uji',role:'SITE_MANAGER',isActive:true});
  else if(u.pathname.endsWith('/auth/csrf'))body=wrap({csrfToken:'fixture-csrf'});
  else if(u.pathname.endsWith('/site-manager/home'))body=wrap({role:'SITE_MANAGER',businessDate:'2026-12-14',summary:{projectCount:1,areaCount:1,hasPendingReports:true},projects:[project],areas:[{assignmentId:'assignment',area,supervisor:null,startsOn:'2026-01-01',endsOn:null}]});
  else if(u.pathname.endsWith('/form-context')){
   contextCalls++;const week=u.searchParams.get('weekStart');const sent=created.find(r=>r.routineWeekStart===week);
   if(mode==='server'||mode==='denied'||mode==='invalid'){
    status=mode==='server'?503:mode==='denied'?403:422;
    body={success:false,error:{code:mode==='server'?'INTERNAL_SERVER_ERROR':mode==='denied'?'AREA_SCOPE_FORBIDDEN':'INVALID_WEEK_START',message:'Fixture rejection'}};
   }else body=wrap({type:'WEEKLY',areaId,weekStart:week,area,businessDate:'2026-12-14',canCreate:!sent&&mode!=='already',reportId:sent?.id??(mode==='already'?'existing':null),blockedReason:sent||mode==='already'?'Laporan rutin periode ini sudah terkirim.':null});
  }
  else if(u.pathname.endsWith('/upload-sessions')&&req.method()==='POST')body=wrap({sessionId:'session',status:'OPEN'});
  else if(/\/reports\/(weekly|urgent)$/.test(u.pathname)&&req.method()==='POST'){
   const payload=JSON.parse(req.postData());const report={id:payload.reportId,type:u.pathname.endsWith('/urgent')?'URGENT':'WEEKLY',eventDate:payload.eventDate,routineWeekStart:payload.weekStart,bodyBlocks:payload.bodyBlocks,submittedAt:'2026-12-14T08:57:00Z',late:true,area,author:{id:userId,name:'SM Uji'},photos:[]};created.push(report);body=wrap(report);
  }
  else if(u.pathname.endsWith('/obligations'))body=wrap({items:weeks.map(week=>{const sent=created.find(r=>r.routineWeekStart===week);return {area,weekStart:week,deadlineAt:week+'T11:00:00Z',submissionState:sent?'SUBMITTED':'MISSING',timeliness:'LATE',status:sent?'SUBMITTED':'LATE',canCreate:!sent,reportId:sent?.id??null};}),summary:{currentWeekMissing:0,overdueMissing:weeks.length-created.length},projects:[project],meta:{page:1,pageSize:20,totalItems:2,totalPages:1}});
  else if(u.pathname.endsWith('/site-manager/reports'))body={success:true,data:created,meta:{page:1,pageSize:20,totalItems:created.length,totalPages:1}};
  else if(u.pathname.includes('/reports/'))body=wrap(created.find(r=>u.pathname.endsWith('/'+r.id))??created[0]);
  else return req.respond({status:404,body:'fixture not found'});
  try{await req.respond({status,headers:{'content-type':'application/json','access-control-allow-origin':'http://localhost:3000','access-control-allow-credentials':'true'},body:JSON.stringify(body)});}catch(e){if(!page.isClosed()&&!/already handled|Target closed|Session closed/.test(e.message))throw e;}
 };
 page.on('request',async req=>{try{const u=new URL(req.url());if(config.blockAnimation&&u.pathname.endsWith('/sm-report-upload.json'))return req.abort();if(!u.pathname.includes('/api/'))return ['localhost','127.0.0.1'].includes(u.hostname)||['data:','blob:'].includes(u.protocol)?req.continue():req.abort();if(hold&&u.pathname.endsWith('/form-context')){pending.push(req);return;}await respond(req);}catch(e){if(!page.isClosed())errors.push(e.message);}});
 return {page,created,calls:()=>contextCalls,setMode:m=>mode=m,setHold:()=>hold=true,release:async()=>{hold=false;await Promise.all(pending.splice(0).map(respond));}};
}
async function textWait(page,text){await page.waitForFunction(t=>document.body.innerText.includes(t),{timeout:15000},text);}
async function submit(page){await page.click('button[type=submit]');await textWait(page,'Ringkasan Laporan');await page.evaluate(()=>[...document.querySelectorAll('[role=dialog] button')].find(e=>e.textContent==='Kirim Laporan').click());await textWait(page,'Laporan Terkirim');}

export {setup,textWait,submit,url,checks,errors,weeks,out,puppeteer,assert,path,fs};
