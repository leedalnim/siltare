// 모든 탭, 모든 무늬 상세, 무늬마다 카운터 보기를 열어 보며 JS 오류가 없는지 확인해요. 실행: node tools/smoke.mjs
import { chromium } from "/opt/node-tools/node_modules/playwright/index.mjs";
import http from "http"; import fs from "fs"; import path from "path";
const root=new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split("?")[0])); if(p.endsWith("/"))p+="index.html"; fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return;} r.writeHead(200,{"content-type":{".js":"text/javascript",".css":"text/css",".html":"text/html",".webp":"image/webp",".png":"image/png",".svg":"image/svg+xml"}[path.extname(p)]||"x"});r.end(d);});}).listen(8840);
const b=await chromium.launch({executablePath:"/opt/pw-browsers/chromium"}); const errs=[]; let n=0;
const p=await (await b.newContext({viewport:{width:390,height:844},serviceWorkers:"block"})).newPage(); p.on("pageerror",e=>errs.push(e.message)); p.on("dialog",d=>d.accept());
await p.goto("http://localhost:8840/"); await p.waitForTimeout(500);
for (const t of ["counter","projects","patterns","basket"]) { await p.click("#tab-"+t); await p.waitForTimeout(150); n++; }
// 설정: 밝기 바꾸기, 실 삭제 없이 목록·백업 버튼이 있는지
await p.click('[data-theme-set="dark"]'); if (await p.evaluate(()=>document.documentElement.dataset.theme!=="dark"||localStorage.getItem("siltare-theme")!=="dark")) errs.push("밝기가 안 바뀌어요"); await p.click('[data-theme-set="auto"]');
if (await p.locator('#v-basket [data-bk]').count()!==3 || !await p.locator('#bk-file').count() || !await p.locator('#wake').count()) errs.push("설정 항목이 빠졌어요");
// 화면 안 꺼지게: 설정에서 켜고 카운터에 다시 들어가면 풀린 잠금을 다시 걸어요
if (await p.evaluate(async()=>{ let n=0; const real=Object.getOwnPropertyDescriptor(Navigator.prototype,"wakeLock"); Object.defineProperty(navigator,"wakeLock",{configurable:true,value:{request:async()=>{n++; return {released:false,release:async()=>{}};}}}); const t=state.tab; state.tab="basket"; render(); document.getElementById("wake").click(); await 0; await new Promise(r=>setTimeout(r,50)); wakeLock.released=true; state.tab="counter"; render(); await new Promise(r=>setTimeout(r,50)); render(); await setWake(false); state.tab=t; render(); delete navigator.wakeLock; return n!==2; })) errs.push("화면 꺼짐 방지가 다시 안 걸려요");
// 작품 사진에 연결해 그린 도안(craft "any")이 있어도 모든 탭이 열리고, 저장한 도안이 다 보이는지
await p.evaluate(()=>{ window._keep=myPats; myPats=PROJECTS.crochet.filter(x=>x.draw).map((x,i)=>({id:"q"+i,type:"dot",kind:"filet",name:x.name,w:x.draw.w,h:x.draw.h,pal:["#FFFFFF","#1D1A24"],cells:"0".repeat(x.draw.w*x.draw.h),row:i,target:x.draw.h,craft:"any",pages:[],fromPr:x.id,created:i+1})); });
for (const t of ["counter","projects","patterns","mine","basket"]) { const bad=await p.evaluate(t=>{ try { state.tab=t; state.sess=null; render(); return ""; } catch(e) { return e.message; } }, t); if (bad) errs.push("그린 도안이 있으면 "+t+" 탭이 멈춰요: "+bad); n++; }
if (await p.evaluate(()=>{ state.tab="projects"; state.cat="all"; render(); return !myPats.every(x=>document.querySelector(`#v-projects [data-proj="${x.fromPr}"]`)); })) errs.push("도안 목록에 빠진 도안이 있어요");
// 연결 없는 도안은 카드로 보이고, 예전 '내 도안' 자리로 저장돼 있어도 열려요
if (await p.evaluate(()=>{ myPats.push({...myPats[0],id:"solo",fromPr:undefined,row:0}); state.tab="mine"; render(); const r=[...document.querySelectorAll("#v-projects [data-my-open]")].map(b=>b.dataset.myOpen).join(); return state.tab!=="projects"||r!=="solo"; })) errs.push("내가 넣은 도안이 안 보여요");
await p.evaluate(()=>{ myPats=window._keep; render(); });
// 기호 사전, 작품 자세히(전부), 뜨기 시작까지
await p.click("#tab-patterns"); await p.click('[data-pview="guide"]'); if (!await p.locator("#sym-grid .sym-tile").count()) errs.push("기호 사전이 비었어요"); await p.click('[data-pview="list"]');
for (const craft of ["knit","crochet"]) { await p.evaluate(c=>{state.craft=c; state.tab="projects"; state.cat="all"; render();}, craft);
  const ids=await p.$$eval("[data-proj]", b=>b.map(x=>x.dataset.proj)); const all=await p.evaluate(c=>PROJECTS[pjCrafts().length===1?pjCrafts()[0]:c].filter(isGiven).length, craft); if (ids.length!==all) errs.push(`작품이 빠졌어요: ${craft} ${ids.length}/${all}`);
  for (const id of await p.evaluate(c=>PROJECTS[c].map(x=>x.id), craft)) { await p.evaluate(([c,id])=>{state.craft=c; openProj(id);}, [craft,id]);   /* 감춘 작품도 즐겨찾기에서 열리는지 */ if (await p.locator("[data-proj-pat]").count()) await p.locator("[data-proj-pat]").last().click(); if (await p.locator("#proj-body [data-dot-start]").count()) { await p.evaluate(()=>closeSheets()); continue; } await p.click("[data-proj-start]"); if (await p.locator("#sheet-start").isHidden()) errs.push("뜨기 시작이 안 열려요: "+id); await p.evaluate(()=>closeSheets()); n++; } }
// 감춘 무늬: 목록엔 안 보이고, 받은 도안으로 만든 건 빠지지 않았는지
for (const c of ["knit","crochet"]) { const r=await p.evaluate(c=>{ state.craft=c; state.tab="patterns"; state.pview="list"; state.pcat="all"; render(); return [[...document.querySelectorAll("#v-patterns [data-p]")].map(b=>b.dataset.p).sort().join(), PATTERNS[c].filter(p=>PAT_CAT[c][p.id]&&patShown(p)).map(p=>p.id).sort().join()]; }, c); if (r[0]!==r[1]) errs.push("무늬 목록이 달라요: "+c); n++; }
// 새로 뜨기: 바늘 고르기 → 모든 작품이 보이는지 → 찾기 → 무늬 → 크기 설정까지. 고르기만 해서는 저장 내용이 바뀌지 않아야 해요
{ await p.evaluate(()=>{ state.craft="crochet"; state.tab="counter"; state.sess=null; render(); }); const before=await p.evaluate(()=>JSON.stringify([state.sessions,state.yarns,state.stars]));
  await p.locator("[data-new-sess]").first().click();
  for (const c of ["knit","crochet"]) { await p.click(`[data-nw-craft="${c}"]`); const [a,b]=await p.evaluate(c=>[document.querySelectorAll("[data-nw-pr]").length, PROJECTS[c].filter(isGiven).length+state.myProj.filter(m=>m.craft===c).length], c); if (a!==b) errs.push(`새로 뜨기에 빠진 작품: ${c} ${a}/${b}`); n++; }
  for (const [q,want] of [["고야","고양이"],["지갑","카드지갑"],["고양이 커튼","고양이 필레 커튼"],["머리띠","나비"]]) { await p.fill('[data-find="nw"]',q); const t=await p.$$eval("[data-nw-pr] b",x=>x.map(y=>y.textContent)); if (!t.some(x=>x.includes(want))) errs.push(`찾기 '${q}' → ${t}`); n++; }
  await p.evaluate(()=>{ state.myProj.push({id:"zz",craft:"knit",name:"양말",w:20,l:20}); }); await p.fill('[data-find="nw"]',"양말"); await p.click('#sheet-new [data-find-craft="knit"]'); if (await p.locator("[data-nw-pr]").count()!==1) errs.push("다른 바늘에서 찾기가 안 돼요"); await p.evaluate(()=>{ state.myProj=state.myProj.filter(m=>m.id!=="zz"); finder.nw=""; nwRender(); });
  if (await p.locator("[data-nw-pr]").count()===0) { await p.locator("[data-nw-pat]").first().click(); } else await p.locator("[data-nw-pr]").first().click(); if (await p.locator("#picker").isVisible()) await p.locator(".pick-opt").first().click(); if (await p.locator("#sheet-start").isHidden() || !await p.locator("#sheet-new").isHidden()) errs.push("새로 뜨기에서 설정으로 안 넘어가요");
  await p.evaluate(()=>closeSheets()); if (await p.evaluate(()=>JSON.stringify([state.sessions,state.yarns,state.stars]))!==before) errs.push("고르기만 했는데 저장 내용이 바뀌었어요");
  for (const [tab,k,q,sel] of [["projects","projects","카드","[data-proj]"],["patterns","patterns","부채","#v-patterns [data-p]"]]) { await p.click("#tab-"+tab); const all=await p.locator(sel).count(); await p.click(`[data-find="${k}"]`); await p.keyboard.type(q); const c=await p.locator(sel).count(); if (!c||c>=all) errs.push(`${tab} 찾기: ${c}/${all}`); if (await p.evaluate(()=>document.activeElement.dataset.find)!==k) errs.push("찾는 중에 입력칸이 풀려요");
    await p.fill(`[data-find="${k}"]`,"없는이름"); if (!await p.locator(`#v-${tab} .empty`).count()) errs.push("없음 안내가 없어요"); await p.click("#tab-counter"); await p.click("#tab-"+tab); if (await p.locator(sel).count()!==all) errs.push(tab+" 찾기가 안 비워져요"); n++; } }
// 그린 도안으로 뜨기: 받은 두 도안이 한 번만 들어가고, 기본 뜨기로 만든 빈 카운터에서 바꿔 뜰 수 있고, 다시 열어도 단수가 남는지
{ const g=()=>p.evaluate(()=>myPats.filter(x=>x.id.startsWith("g-")).map(x=>x.id+":"+x.row).join()); if (await g()!=="g-catcover1:0,g-catcover2:0") errs.push("받은 도안이 안 들어갔어요: "+await g());
  await p.evaluate(()=>{ state.craft="crochet"; state.sessions=[{id:"z",craft:"crochet",pid:"sc",proj:"catfiletcover",cols:[],row:0,st:0,stAuto:true,at:1,mode:"flat",target:52}]; state.sess="z"; state.tab="counter"; render(); });
  await p.click("[data-dk-swap]"); await p.click('.ctr-dock [data-dk-row="1"]'); await p.click('.ctr-dock [data-dk-row="1"]'); await p.reload(); await p.waitForTimeout(400);
  if (await g()!=="g-catcover1:2,g-catcover2:0" || !await p.locator("#dk-cv").count() || await p.evaluate(()=>state.sessions.length)) errs.push("그린 도안으로 뜨기가 이어지지 않아요: "+await g());
  await p.evaluate(()=>{ state.sess=null; render(); }); if (!await p.locator('#v-counter [data-dot-start="g-catcover1"]').count()) errs.push("뜨는 중에 그린 도안이 안 보여요");
  await p.evaluate(()=>{ myPats=myPats.filter(x=>x.id!=="g-catcover2"); mySave(); }); await p.reload(); await p.waitForTimeout(400); if (await g()!=="g-catcover1:2") errs.push("지운 도안이 다시 생겼어요"); n++; }
// 그린 도안도 커튼 도안과 똑같이 좌우 반전: 커튼 도안의 방향과 규칙이 같고, 뒤집으면 그림·읽는 순서가 맞고, 도안마다 기억하는지
{ const r=await p.evaluate(()=>{ const c=myPats.find(x=>x.id==="g-catcover1"), out=[]; filetUse("filetcat"); const keep=filetUI.flip; for (const f of ["even","odd","off"]) { c.flip=f; filetUI.flip=f; for (let k=1;k<=4;k++) { const same=dkBack(c)(k)===filetBack(k)&&!dotRuns(c,k-1,dkBack(c)).rtl===filetBack(k); if (!same) out.push(f+k); } } filetUI.flip=keep;
    c.w=6; c.h=4; c.row=0; c.cells="0".repeat(18)+"110000"; c.flip="even"; c.on=true; state.sess="my:"+c.id; state.tab="counter"; render(); return out.join(); }); if (r) errs.push("반전 규칙이 달라요: "+r);
  const dark=async()=>{ await p.waitForTimeout(150); return p.evaluate(()=>{ const cv=document.getElementById("dk-cv"), k=cv.width/parseFloat(cv.style.width), d=cv.getContext("2d"), cs=Math.round((parseFloat(cv.style.width)-46)/6), lum=c=>{ const q=d.getImageData((26+(c+.5)*cs)*k,(2+3.5*cs)*k,1,1).data; return q[0]<90; }; return [0,1,2,3,4,5].map(c=>+lum(c)).join(""); }); };
  const a=await dark(), la=await p.locator("#v-counter .runs").innerText(); await p.click("[data-dk-flip]"); const b2=await dark(), lb=await p.locator("#v-counter .runs").innerText(), nt=await p.locator("#v-counter .flip-note").count();
  if (a!=="110000"||b2!=="000011"||!nt||la===lb||await p.evaluate(()=>JSON.parse(localStorage.getItem("leftover-yarn-my-v1")).find(x=>x.id==="g-catcover1").flip)!=="odd") errs.push(`그린 도안 좌우 반전: ${a} ${b2} ${nt} ${la===lb}`);
  await p.click("[data-dk-zoom]"); await p.waitForTimeout(150); if (await p.evaluate(()=>document.getElementById("root").scrollWidth>document.getElementById("root").clientWidth)) errs.push("크게 보기가 화면을 넘쳐요"); await p.click("[data-dk-zoom]"); n++; }
// 도안이 나오는 모든 화면에 크게 보기·좌우 반전이 똑같이 있고, 눌러서 실제로 뒤집히고, 작품마다 기억하는지 (보이는 작품·무늬 전부)
{ const list=await p.evaluate(()=>[...PROJECTS.crochet.filter(isGiven).map(pr=>["crochet",(pjFit(pr,"crochet")[0]||{}).id,pr.id]),...["crochet","knit"].flatMap(c=>PATTERNS[c].map(x=>[c,x.id,null]))]);
  for (const [c,pid,proj] of list) { await p.evaluate(([c,pid,proj])=>{ state.craft=c; state.sessions=[{id:"f",craft:c,pid,proj,cols:[],row:1,st:0,stAuto:true,at:1,mode:"flat",target:20,n:22,w:20,l:20,flip:"even"}]; state.sess="f"; state.tab="counter"; ctrUI.view=null; render(); }, [c,pid,proj]);
    for (const v of await p.$$eval("[data-cv]",b=>b.map(x=>x.dataset.cv))) { if (!["dot","img","chart","plan","ref"].includes(v)) continue; await p.click(`[data-cv="${v}"]`); if (await p.locator("#v-counter .empty-chart").count()) continue;
      const r=await p.evaluate(()=>{ const q=x=>document.querySelector("#v-counter "+x), n=!!q(".flip-note"), b=q("[data-filet-flip],[data-xflip]"), z=q("[data-filet-z]"); if (!b||!z) return "버튼 없음"; const mir=!!q(".xf.mir")||!!q(".filet-svg"); b.click(); const n2=!!q(".flip-note"), f=state.sessions[0].flip; q("[data-filet-flip],[data-xflip]").click(); q("[data-filet-flip],[data-xflip]").click(); return n&&mir&&!n2&&f==="odd"&&state.sessions[0].flip==="even"?"":[n,mir,n2,f].join(); }); if (r) errs.push(`좌우 반전: ${proj||pid}/${v} ${r}`); n++; } } }
// 접어 둔 칸을 전부 펼쳐도 화면이 옆으로 넘치지 않는지 (작은 폰 360px)
{ await p.setViewportSize({width:360,height:740}); await p.evaluate(()=>{ state.craft="crochet"; state.sessions=[{id:"t",craft:"crochet",pid:"filetcat",proj:"catfiletblanket",cols:[],row:45,st:0,stAuto:true,at:1,mode:"flat",target:82,flip:"odd"},{id:"u",craft:"crochet",pid:"shell",cols:[],row:3,st:0,stAuto:true,at:1,mode:"flat",target:400,n:22,w:20,l:20}]; });
  const wide=async(name)=>{ await p.evaluate(()=>document.querySelectorAll(".fd").forEach(d=>d.open=true)); await p.waitForTimeout(150); const o=await p.evaluate(()=>[...document.querySelectorAll("#root,.sheet:not([hidden]) .sheet-panel")].map(e=>e.scrollWidth-e.clientWidth)); if (Math.max(...o)>0) errs.push("옆으로 넘쳐요: "+name); n++; };
  for (const id of ["t","u"]) { await p.evaluate(id=>{state.sess=id; state.tab="counter"; render();}, id); await wide("카운터 "+id); if (await p.locator("#v-counter .fd-in [data-su-edit]").count()!==1) errs.push("크기 바꾸기 버튼이 없어요"); }
  await p.evaluate(()=>{state.detail="shell"; $("sheet-pat").hidden=false; renderDetail(); openSheet("sheet-pat");}); await wide("무늬 자세히"); await p.click("#sheet-pat [data-start]"); await wide("뜨기 설정"); await p.fill("#su-w","30"); await p.click("[data-su-go]"); if (await p.evaluate(()=>Math.round(state.sessions[0].w))<25) errs.push("바꾼 크기가 저장되지 않았어요");
  await p.evaluate(()=>{state.tab="basket"; render();}); await p.click("[data-open-add]"); await wide("실 담기"); if (!await p.evaluate(()=>{const b=document.getElementById("cnt-plus"), r=b.getBoundingClientRect(); b.scrollIntoView({block:"center"}); const q=b.getBoundingClientRect(); return b.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2));})) errs.push("개수 + 버튼이 가려졌어요"); await p.fill("#gram-input","77"); await p.click("#add-btn"); if (!await p.evaluate(()=>state.yarns.some(y=>y.grams===77))) errs.push("저울 무게가 저장되지 않았어요");
  await p.click("#tab-projects"); await p.locator("[data-dot-new]").first().click(); await wide("도안 그리기"); await p.evaluate(()=>closeSheets()); await p.setViewportSize({width:390,height:844}); }
// 예전 저장 내용이 새 메뉴에서도 그대로인지
{ const old={craft:"crochet",tab:"guide",sess:"k",mode:"mine",cat:"star",yarns:[{id:"a",weight:"thin",grams:60,color:"ivory",texture:"smooth",label:"x"}],example:false,stars:{"crochet:j:scarf":1},sessions:[{id:"k",craft:"crochet",pid:"filetcat",proj:"catfiletblanket",cols:[],row:45,st:3,stAuto:true,at:1,mode:"flat",target:82,flip:"odd"}],myProj:[{id:"u1",name:"조카 목도리",craft:"knit",w:20,l:90}],updatedAt:9};
  await p.evaluate(o=>localStorage.setItem("leftover-yarn-v1",JSON.stringify(o)), old); await p.reload(); await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{ saveLocal(); const s=JSON.parse(localStorage.getItem("leftover-yarn-v1")); return { s, tab:state.tab, v:state.pview }; });
  for (const k of ["sessions","stars","yarns"]) if (JSON.stringify(r.s[k])!==JSON.stringify(old[k])) errs.push("저장 내용이 달라졌어요: "+k);
  if (r.s.myProj[0].name!=="조카 목도리"||r.tab!=="patterns"||r.v!=="guide") errs.push("예전 자리 옮기기"); n++; }
for (const craft of ["knit","crochet"]) {
  await p.evaluate(c=>{state.craft=c; state.tab="patterns"; render();}, craft); await p.waitForTimeout(200);
  const ids=await p.evaluate(c=>PATTERNS[c].map(x=>x.id), craft);
  for (const id of ids) {
    await p.evaluate(id=>{state.detail=id; state.pv=null; $("sheet-pat").hidden=false; renderDetail(); openSheet("sheet-pat");}, id); await p.waitForTimeout(120);
    for (const v of await p.$$eval("#sheet-pat [data-dv]", bs=>bs.map(b=>b.dataset.dv))) { await p.click(`#sheet-pat [data-dv="${v}"]`); await p.waitForTimeout(80); }
    await p.evaluate(()=>closeSheets()); n++;
    // 카운터 하나 만들어서 모든 보기 열기
    await p.evaluate(([c,id])=>{state.sessions=[{id:"t",craft:c,pid:id,cols:[],row:2,st:0,stAuto:true,at:Date.now(),mode:"flat",target:20,n:22,w:20,l:20}]; state.sess="t"; state.tab="counter"; ctrUI.view=null; render();}, [craft,id]); await p.waitForTimeout(120);
    for (const v of await p.$$eval("[data-cv]", bs=>bs.map(b=>b.dataset.cv))) { await p.click(`[data-cv="${v}"]`); await p.waitForTimeout(120);
      const blank = await p.evaluate(()=>[...document.querySelectorAll("#v-counter canvas[data-pw], #v-counter canvas[data-prog]")].filter(cv=>{ const d=cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data; for(let i=3;i<d.length;i+=40) if(d[i]) return false; return true; }).length);
      if (blank) errs.push(`빈 그림: ${craft}/${id} 카운터 '${v}' 보기`); }
    if (await p.locator(".ctr-dock").count()) { await p.click(".ctr-dock .done-btn"); await p.click(".ctr-dock .dock-undo"); } n++;
  }
}
console.log("checked", n, errs.length?errs:"no errors"); await b.close(); srv.close();
