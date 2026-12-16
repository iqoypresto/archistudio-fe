import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const base=process.env.SPV_CSS_BASE_URL ?? "http://localhost:3000";
const out=path.resolve("../output/spv-finance-upload-batch");fs.mkdirSync(out,{recursive:true});
const browser=await puppeteer.launch({executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:true});
const user={id:"fixture-spv",name:"Supervisor Uji",username:"fixture",role:"SUPERVISOR",jobTitle:"Supervisor",isActive:true};
const project={id:"22222222-2222-4222-8222-222222222222",code:"UJI",name:"Project Uji"};
const area={id:"11111111-1111-4111-8111-111111111111",code:"A",name:"Area Uji"};
const sessions=new Map(),commits=[],errors=[];let active=0,maximum=0;
try{
  const page=await browser.newPage();await page.setViewport({width:390,height:850});
  page.on("pageerror",e=>errors.push(e.message));await page.setRequestInterception(true);
  page.on("request",async req=>{
    const url=new URL(req.url()),route=url.pathname;
    if(!route.includes("/api/")){assert.ok([new URL(base).origin,"null"].includes(url.origin));return req.continue();}
    let data,status=200,extra={};
    if(route.endsWith("/auth/me"))data=user;
    else if(route.endsWith("/auth/csrf"))data={csrfToken:"fixture-csrf"};
    else if(route.endsWith("/expenses/context"))data={active:{area,project,startsOn:"2026-01-01",endsOn:null},history:[]};
    else if(route.endsWith("/uploads/sessions")&&req.method()==="POST"){
      const body=JSON.parse(req.postData()),id=`fixture-session-${sessions.size+1}`;
      const session={...body,uploadSessionId:id,storedFileId:`fixture-proof-${sessions.size+1}`,chunkSizeBytes:262144,expiresAt:"2027-01-01T00:00:00Z",nextOffsetBytes:0};
      sessions.set(id,session);maximum=Math.max(maximum,++active);status=201;
      data={...session,fileName:body.file.fileName,contentType:body.file.contentType,fileSizeBytes:body.file.fileSizeBytes};
    }else if(route.includes("/uploads/sessions/")){
      const id=route.split("/").at(-2),session=sessions.get(id);assert.ok(session,route);
      if(route.endsWith("/chunks")){
        const range=req.headers()["content-range"].match(/bytes (\d+)-(\d+)\/(\d+)/);assert.ok(range);
        session.nextOffsetBytes=Number(range[2])+1;data={nextOffsetBytes:session.nextOffsetBytes};
      }else if(route.endsWith("/complete")){
        assert.equal(session.nextOffsetBytes,session.file.fileSizeBytes);active--;
        data={storedFileId:session.storedFileId,uploadSessionId:id,fileName:session.file.fileName,contentType:session.file.contentType,fileSizeBytes:session.file.fileSizeBytes,uploadedAt:new Date().toISOString()};
      }else throw new Error(`Unexpected upload operation ${route}`);
    }else if(route.endsWith("/expenses")&&req.method()==="POST"){
      const body=JSON.parse(req.postData());commits.push(body);assert.equal(active,0);assert.equal(sessions.size,3);
      if(commits.length===1){status=500;data=null;}else data={...body,id:body.expenseId,amount:String(body.amount),project,area,supervisor:user,proofPhotos:body.proofStoredFileIds.map((storedFileId,sortOrder)=>({storedFileId,sortOrder,contentPath:`/files/${storedFileId}/content`}))};
    }else if(route.endsWith("/expenses")){data=[];extra={meta:{page:1,pageSize:10,totalItems:0,totalPages:0,hasNextPage:false,hasPreviousPage:false}};}
    else if(route.endsWith("/expenses/weekly-summary"))data={projectId:project.id,weekStart:"2026-12-14",weekEnd:"2026-12-20",totalAmount:"0",categories:[]};
    else status=404;
    await new Promise(resolve=>setTimeout(resolve,route.includes("uploads")?180:80));
    await req.respond({status,contentType:"application/json",body:JSON.stringify(status<400?{success:true,data,...extra}:{success:false,error:{code:status===500?"INTERNAL_SERVER_ERROR":"FIXTURE_BLOCKED",message:status===500?"Simulasi respons penyimpanan terputus":"Fixture blocked real API"}})});
  });
  await page.goto(`${base}/fields/supervisor/finance/new`,{waitUntil:"networkidle0",timeout:90000});
  await page.type("#expense-amount","60000");await page.type("#expense-description","Pengujian batch dan retry dummy");
  await page.$eval("#expense-proof",async input=>{
    const transfer=new DataTransfer();
    for(let i=0;i<3;i++){
      const canvas=document.createElement("canvas");canvas.width=640;canvas.height=480;
      const ctx=canvas.getContext("2d");ctx.fillStyle=["#ffe","#eef","#efe"][i];ctx.fillRect(0,0,640,480);ctx.fillStyle="#333";ctx.font="32px sans-serif";ctx.fillText(`BUKTI DUMMY ${i+1}`,50,80);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));transfer.items.add(new File([blob],`original-${i}.png`,{type:"image/png"}));
    }
    input.files=transfer.files;input.dispatchEvent(new Event("change",{bubbles:true}));
  });
  await page.waitForSelector('button[type="submit"]:not(:disabled)',{timeout:30000});
  await page.$eval('button[type="submit"]',el=>el.click());
  await page.waitForFunction(()=>document.body.innerText.includes("Unggah & Simpan"));
  await page.evaluate(()=>{
    window.fixtureProgress=[];
    new MutationObserver(()=>{const value=document.querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow");if(value!==null&&value!==undefined)window.fixtureProgress.push(Number(value));}).observe(document.body,{subtree:true,attributes:true,childList:true});
    [...document.querySelectorAll("button")].find(el=>el.textContent.includes("Unggah & Simpan")).click();
  });
  await page.waitForFunction(()=>document.body.innerText.includes("Penyimpanan Belum Dapat Dipastikan"),{timeout:30000});
  await page.screenshot({path:path.join(out,"save-interrupted.png"),fullPage:true});
  assert.equal(maximum,2);assert.equal(commits.length,1);assert.equal(sessions.size,3);
  const first=commits[0];assert.equal(first.proofStoredFileIds.length,3);
  assert.ok([...sessions.values()].every(s=>s.expenseId===first.expenseId&&s.areaId===area.id&&s.projectId===project.id));
  for(const [i,id]of first.proofStoredFileIds.entries()){
    const session=[...sessions.values()].find(s=>s.storedFileId===id);assert.ok(session.file.fileName.endsWith(`-${String(i+1).padStart(2,"0")}.png`));
  }
  await page.evaluate(()=>[...document.querySelectorAll("button")].find(el=>el.textContent.includes("Coba Lagi")).click());
  await page.waitForFunction(()=>document.body.innerText.includes("Pengeluaran Tersimpan"),{timeout:30000});
  assert.equal(sessions.size,3);assert.equal(commits.length,2);assert.deepEqual(commits[1],first);
  const progress=await page.evaluate(()=>window.fixtureProgress);assert.ok(progress.every((value,i)=>value>=0&&value<=100&&(!i||value>=progress[i-1])));
  await page.screenshot({path:path.join(out,"retry-success.png"),fullPage:true});
  await page.waitForFunction(()=>location.pathname==="/fields/supervisor/finance",{timeout:15000});
  assert.deepEqual(errors,[]);
  const result={passed:true,maximumConcurrentPhotos:maximum,uploadedPhotos:sessions.size,saveAttempts:commits.length,sameExpenseIdOnRetry:true,noReuploadOnRetry:true,orderedNames:true,progress,drive:"Mock protocol only; no real Drive requests"};
  fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}finally{await browser.close();}
