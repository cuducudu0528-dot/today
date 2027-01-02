/* KORA 서비스 워커 — 인터넷이 없거나 느려도 앱이 바로 열리게.
   · 앱 화면: 인터넷 우선, 2.5초 안에 안 오면 저장본  · 버전 붙은 파일·글꼴: 저장본 우선
   · 개인 자료(구글 스크립트 주소)와 version.txt는 절대 저장하지 않는다 */
const V="kora-2027-01-03-1",SHELL=["./","index.html","app.css?v=2027-01-03-1","app.js?v=2027-01-03-1","ai.js?v=2027-01-03-1","manifest.json?v=8","icon-192.png?v=6"];
/* 사물 그림은 버전이 바뀌어도 다시 받지 않게 따로 둔다 */
const IC="kora-img-1",IM=["clock","moon","umb","sun","cloud","heart"].concat([0,1,2,3,4,5,6,7,8].map(i=>"water"+i),Array.from({length:20},(_,i)=>"ring"+(i+1)*5),["night","pre","dawn","noon","gold","dusk"].flatMap(n=>["sky-"+n,"sky-"+n+"-s"])).map(n=>"img/"+n+".webp?v=1");
self.addEventListener("install",e=>{const im=L=>caches.open(IC).then(c=>Promise.all(L.map(u=>c.match(u).then(m=>m||c.add(u).catch(()=>{})))));   /* 배경은 다 받은 뒤에 새 버전으로 바꾼다(8초까지만 기다림) */
  e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:"reload"})))).then(()=>Promise.race([im(IM.filter(u=>u.includes("sky-"))),new Promise(r=>setTimeout(r,8000))])).then(()=>self.skipWaiting()));im(IM.filter(u=>!u.includes("sky-")));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("kora-")&&x!==V&&x!=="kora-font"&&x!==IC).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET")return;
  if(u.hostname==="cdn.jsdelivr.net"){e.respondWith(caches.open("kora-font").then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x;}).catch(()=>Response.error()))));return;}
  if(u.origin!==location.origin||u.pathname.endsWith("version.txt"))return;
  if(u.pathname.includes("/img/")){e.respondWith(caches.open(IC).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok)e.waitUntil(c.put(r,x.clone()).catch(()=>{}));return x;}).catch(()=>Response.error()))));return;}
  if(r.mode==="navigate"){e.respondWith(new Promise((ok,no)=>{let done=false;const use=()=>caches.open(V).then(c=>c.match("index.html"));const t=setTimeout(()=>use().then(m=>{if(m&&!done){done=true;ok(m);}}),2500);
    fetch(u.href,{cache:"no-cache",credentials:"same-origin"}).then(x=>{if(!x.ok)throw 0;clearTimeout(t);if(!done){done=true;ok(x.redirected?Response.redirect(x.url):x);}}).catch(()=>{clearTimeout(t);if(!done)use().then(m=>{done=true;m?ok(m):no(new TypeError("offline"));});});}));return;}
  if(u.searchParams.has("v"))e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x;}).catch(()=>Response.error()))));});
