/* KORA 2026-12-31-2 — 전면 재설계 (자료·계산식·저장 방식은 이전 버전과 같음) */
(function(){
"use strict";
const APP_VER="2026-12-31-2";
const DEF_URL="https://script.google.com/macros/s/AKfycbxgoPMdod-SPlKH4gcsmEH5bg1GVYMmRDgropKc4qbqLEBAKAQlR95xIzrz75Zfh2o9dg/exec";
const WEEK=["일","월","화","수","목","금","토"];
const COND=[[1,"😫","지침"],[2,"😮‍💨","피곤"],[3,"🙂","보통"],[4,"😊","좋음"],[5,"🤩","최고"]];
const WORK=["등","팔","어깨","가슴","하체","유산소","스트레칭"];
const MOOD=["평온","좋음","피곤","스트레스","우울","예민"];
const BRIEF_KINDS=["아침","저녁","주간","월간","마감"];
const KIND_ICO={"아침":"sun","저녁":"moon","주간":"cal","월간":"cal","마감":"clock","알림":"bell","질문":"list","일본어":"doc","출발":"foot","기타":"bell"};
const noEmo=t=>String(t).replace(/^[\s\u2600-\u27BF\u{1F000}-\u{1FAFF}\uFE0F]+/u,"");
const KIND_ICON={"아침":"☀️","저녁":"🌙","주간":"🗓️","월간":"📆","마감":"⏰","알림":"🔔","질문":"📝","일본어":"🇯🇵","출발":"🚶","기타":"💬"};
const SYNC_LATE_H=14;   // 이 시간 넘게 새 건강 데이터가 없으면 '동기화 지연'

/* ---------- 아이콘 (한 가지 라인 세트, 24 그리드, 선 1.8) ---------- */
const P={
  cup:'<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5v2.5M12 3.5v2.5"/>',
  smile:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4 4 0 0 0 7 0M9.5 9.8h.01M14.5 9.8h.01"/>',
  glass:'<path d="M7 3h10l-1 9a4 4 0 0 1-8 0z"/><path d="M12 16v5M8.5 21h7M7.6 8h8.8"/>',
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/>',
  doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  foot:'<path d="M7 16.5c-1.7 0-3-1.2-3-3.2C4 9.7 5.4 6 7.6 6c1.6 0 2.4 1.6 2.4 3.7 0 3.4-1.2 6.8-3 6.8z"/><path d="M5 19.5h4"/><path d="M16.5 12.5c1.7 0 3-1.2 3-3.2 0-3.6-1.4-7.3-3.6-7.3-1.6 0-2.4 1.6-2.4 3.7 0 3.4 1.2 6.8 3 6.8z"/><path d="M14.5 15.5h4"/>',
  pulse:'<path d="M3 12h4l2-5 4 10 2-5h6"/>',
  zap:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  cloud:'<path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.5A3.8 3.8 0 0 1 17.5 18z"/>',
  bell:'<path d="M6 8a6 6 0 1 1 12 0c0 6 2.5 8 2.5 8h-17S6 14 6 8z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  chev:'<path d="m9 6 6 6-6 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  spark:'<path d="M12 3l1.8 4.9L19 9.7l-4.6 2.9L15.5 18 12 14.9 8.5 18l1.1-5.4L5 9.7l5.2-1.8z"/>',
  drop:'<path d="M12 3.5c3 3.6 5.5 6.6 5.5 9.8a5.5 5.5 0 0 1-11 0c0-3.2 2.5-6.2 5.5-9.8z"/>',
  lungs:'<path d="M12 4v8M12 12c-1 1-2 1.2-3 1"/><path d="M12 12c1 1 2 1.2 3 1"/><path d="M8.5 8.5C6 8.5 4 12 4 16c0 2 1 3.5 3 3.5s3-1.5 3-4V9.5"/><path d="M15.5 8.5C18 8.5 20 12 20 16c0 2-1 3.5-3 3.5s-3-1.5-3-4V9.5"/>',
  run:'<circle cx="14" cy="4.5" r="1.8"/><path d="M6 20l3.5-5 3 2.5 1.5-5.5 3 3.5h3"/><path d="M9.5 11.5 12 8l3 1"/>',
  bed:'<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  pill:'<rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="m9.2 8 4.6 6.6"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  shield:'<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/>',
  phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  watch:'<rect x="6.5" y="6.5" width="11" height="11" rx="3"/><path d="M9 6.5 9.5 3h5l.5 3.5M9 17.5l.5 3.5h5l.5-3.5"/>',
  monitor:'<rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M9 20.5h6M12 16.5v4"/>',
  wind:'<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3"/>',
  coffee:'<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".9"/><circle cx="4.5" cy="12" r=".9"/><circle cx="4.5" cy="18" r=".9"/>'
};
function ico(n,cls){return '<svg class="ico '+(cls||"")+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(P[n]||"")+'</svg>';}

/* KORA 로고 마크 (원본 비율 그대로, 색은 테마를 따름) — 탭바·머리에서도 쓰므로 위로 옮김 */
const KORA_MARK='<svg class="kmark" viewBox="0 0 100 100" fill="none" stroke-width="3.3" aria-hidden="true"><rect x="48.35" y="18.4" width="3.3" height="63.2" fill="currentColor"/><path d="M51.65 26.95A23.1 23.1 0 0 1 53.7 72.8M46.3 27.2A23.1 23.1 0 0 0 30.63 37.42M33.67 66.33A23.1 23.1 0 0 0 46.3 72.8" stroke="currentColor"/><path class="kmark-sage" d="M29.24 39.87A23.1 23.1 0 0 0 31.8 64.22" stroke="var(--sage)"/></svg>';
/* ---------- 유틸 ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
function parseYmd(s){const[y,m,d]=String(s).split("-").map(Number);return new Date(y,(m||1)-1,d||1);}
function addDays(s,n){const d=parseYmd(s);d.setDate(d.getDate()+n);return ymd(d);}
function korDate(s){const d=parseYmd(s);return(d.getMonth()+1)+"월 "+d.getDate()+"일 "+WEEK[d.getDay()]+"요일";}
function shortDate(s){const d=parseYmd(s);return(d.getMonth()+1)+"/"+d.getDate()+"("+WEEK[d.getDay()]+")";}
const str=v=>typeof v==="string"?v:(v==null?"":String(v));
/* 2026-12-24: 받침에 맞는 조사 (예: 교직원식당이 · 카페가) */
function josa(w,a,b){w=String(w||"");const c=w.charCodeAt(w.length-1);if(c>=0xAC00&&c<=0xD7A3)return w+((c-0xAC00)%28?a:b);return w+a+"("+b+")";}
const arr=v=>Array.isArray(v)?v:[];
const num=v=>{if(v===""||v==null)return null;const n=Number(v);return Number.isFinite(n)?n:null;};
function hhmm(x){const t=x instanceof Date?x:new Date(x);return isNaN(t)?"":pad(t.getHours())+":"+pad(t.getMinutes());}
/* 저장해 둔 값이 깨졌거나 모양이 달라도 화면이 멈추지 않게, 기대한 모양일 때만 쓴다 */
function jget(k,def){let v=null;try{v=JSON.parse(ls(k)||"null");}catch(e){}return v&&typeof v==="object"&&(def===null||Array.isArray(v)===Array.isArray(def))?v:def;}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
const avg=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null;};
const median=a=>{a=a.filter(x=>x!=null).sort((x,y)=>x-y);if(!a.length)return null;const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2;};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lin=(x,x0,x1)=>clamp((x-x0)/(x1-x0),0,1);   // x0→0, x1→1
function hm(min){if(min==null)return"—";min=Math.round(min);const h=Math.floor(min/60),m=min%60;return h?(h+"시간 "+(m?m+"분":"")).trim():m+"분";}
function hmHTML(min){if(min==null)return"—";min=Math.round(min);const h=Math.floor(min/60),m=min%60;return(h?h+"<small>시간</small> ":"")+(m||!h?m+"<small>분</small>":"");}
const fmtN=n=>n==null?"—":Math.round(n).toLocaleString("ko-KR");
function deltaHTML(d,unit,goodUp,digits){if(d==null||!isFinite(d))return"";const r=digits?Math.round(d*10)/10:Math.round(d);
  if(r===0)return '<span class="delta flat">– 0'+(unit||"")+'</span>';
  const good=goodUp===undefined?null:(r>0)===goodUp;const cls=good===null?"flat":good?"up":"down";
  return '<span class="delta '+cls+'">'+(r>0?"▲ +":"▼ ")+Math.abs(r).toLocaleString("ko-KR")+(unit||"")+'</span>';}
function minOfDay(t){if(!t)return null;const m=String(t).match(/(\d{1,2}):(\d{2})/);if(!m)return null;return(+m[1])*60+(+m[2]);}
function bedMin(t){const v=minOfDay(t);if(v==null)return null;return v<12*60?v+1440:v;} // 밤 12시 넘어 잠들어도 이어지게

/* ---------- 상태 ---------- */
let TODAY=ymd(new Date());
const S={days:{},briefs:[],health:null,healthErr:"",loadedAt:null,online:null};
let today=blankDay(TODAY),filter="전체",sleepRange=7,healthRange=14;
function blankDay(id){return{date:id,water:0,coffee:0,workout:[],condition:[],mood:[],supplement:[],alcohol:{lv:0,type:"",n:0},breakfast:"",lunch:"",dinner:"",memo:"",reflected:false};}
function normDay(id,d){d=d||{};const b=v=>v===true||String(v).toUpperCase()==="TRUE";
  return{date:id,water:num(d.water)||0,coffee:num(d.coffee)||0,workout:(Array.isArray(d.workout)?d.workout:str(d.workout).split(",")).map(s=>str(s).trim()).filter(w=>WORK.includes(w)),
  condition:str(d.condition).split(",").map(x=>num(x.trim())).filter(x=>x>=1&&x<=5),mood:str(d.mood).split(",").map(x=>x.trim()).filter(x=>MOOD.includes(x)),supplement:parseSupp(d.supplement),alcohol:parseAlc(d.alcohol),breakfast:str(d.breakfast),lunch:str(d.lunch),dinner:str(d.dinner),memo:str(d.memo),reflected:b(d.reflected)};}
/* 영양제: "TRUE"(예전 기록)=먹음, 그 밖엔 "종합비타민,비타민D" 목록 · 술: "FALSE"/"TRUE"(예전) 또는 "보통|소주 3" */
function parseSupp(v){v=str(v).trim();if(!v||/^false$/i.test(v))return[];if(/^true$/i.test(v))return["먹음"];return v.split(",").map(x=>x.trim()).filter(Boolean);}
function parseAlc(v){v=str(v).trim();if(!v||/^false$/i.test(v))return{lv:0,type:"",n:0};if(/^true$/i.test(v))return{lv:-1,type:"",n:0};
  const[l,d]=v.split("|");const lv=Math.max(0,["안 마심","가볍게","보통","많이","매우 많이"].indexOf(l.trim()));const m=str(d).match(/(\S+)\s+(\d+)/);return{lv:lv||2,type:m?m[1]:"",n:m?+m[2]:0};}
function serAlc(a){if(!a||a.lv===0)return"FALSE";if(a.lv===-1)return"TRUE";return["안 마심","가볍게","보통","많이","매우 많이"][a.lv]+(a.type&&a.n?"|"+a.type+" "+a.n:"");}
const CFG={url:DEF_URL,key:(ls("ys_key")||"").trim()};
const mq=window.matchMedia?matchMedia("(prefers-color-scheme: dark)"):null;

/* =====================================================================
   SCORE — 점수 계산식 (docs/scoring.md)
   · 수면 점수 100 = 길이 40 + 효율 20 + 회복 수면(깊은+렘) 20 + 연속성 10 + 규칙성 10
   · 컨디션 점수 100 = 수면 점수 35% + HRV(개인 기준 대비) 25% + 안정심박(개인 기준 대비) 25% + 최근 3일 수면 15%
   · 없는 항목은 빼고 나머지 비율로 다시 나눈다. 필수 항목이 없으면 점수를 만들지 않는다.
   ===================================================================== */
const SCORE={
  sleep(n,prev){ // n: 수면 기록, prev: 그 전 날짜들의 기록(최근 것부터)
    if(!n||n.asleep==null||n.asleep<60)return null;
    const parts=[];
    parts.push({k:"길이",w:40,v:n.asleep>600?1-lin(n.asleep,600,720)*0.25:lin(n.asleep,240,420)});
    if(n.inBed)parts.push({k:"효율",w:20,v:lin(n.asleep/n.inBed,0.75,0.92)});
    const st=(n.deep||0)+(n.rem||0);if(n.deep!=null&&n.rem!=null)parts.push({k:"회복 수면",w:20,v:lin(st/n.asleep,0.15,0.38)});
    if(n.awakeCount!=null)parts.push({k:"연속성",w:10,v:1-lin(n.awakeCount,3,12)*0.7-lin(n.awakeMin||0,10,60)*0.3});
    else if(n.awakeMin!=null)parts.push({k:"연속성",w:10,v:1-lin(n.awakeMin,10,60)});
    const beds=arr(prev).slice(0,7).map(x=>bedMin(x.bed)).filter(x=>x!=null);
    const b=bedMin(n.bed);
    if(beds.length>=3&&b!=null)parts.push({k:"규칙성",w:10,v:1-lin(Math.abs(b-median(beds)),30,120)});
    const W=parts.reduce((a,p)=>a+p.w,0);
    return{score:Math.round(parts.reduce((a,p)=>a+p.w*clamp(p.v,0,1),0)/W*100),parts};
  },
  condition(date){ // date 아침 기준
    const H=S.health;if(!H)return{missing:"건강 데이터 연결 필요"};
    const n=sleepOn(date);const ss=n?SCORE.sleep(n,sleepsBefore(date)):null;
    if(!ss)return{missing:"지난밤 수면 기록이 아직 없어요"};
    const ref=addDays(date,-1);              // HRV·안정심박은 하루를 다 채운 '어제' 값
    const base=k=>{const v=[];for(let i=2;i<=31;i++){const x=metric(addDays(date,-i),k);if(x!=null)v.push(x);}return v;};
    const parts=[{k:"수면",w:35,v:ss.score/100}];
    const hrv=metric(ref,"HRV"),hb=base("HRV");
    if(hrv!=null&&hb.length>=7)parts.push({k:"HRV",w:25,v:lin(hrv/median(hb),0.75,1.05),raw:hrv,base:median(hb)});
    const rhr=metric(ref,"안정심박"),rb=base("안정심박");
    if(rhr!=null&&rb.length>=7)parts.push({k:"안정심박",w:25,v:1-lin(rhr-median(rb),-1,8),raw:rhr,base:median(rb)});
    const last3=[0,1,2].map(i=>sleepOn(addDays(date,-i))).filter(Boolean).map(x=>x.asleep);
    if(last3.length>=2)parts.push({k:"최근 3일 수면",w:15,v:lin(avg(last3),300,420),raw:avg(last3)});
    if(parts.length<2)return{missing:"분석 데이터 부족 (HRV·안정심박 기록이 더 필요해요)"};
    const W=parts.reduce((a,p)=>a+p.w,0);
    return{score:Math.round(parts.reduce((a,p)=>a+p.w*clamp(p.v,0,1),0)/W*100),parts,sleep:ss,night:n};
  },
  label(s){return s>=85?["매우 좋음",""]:s>=70?["좋음",""]:s>=55?["보통","gray"]:s>=40?["주의","warn"]:["쉬어가기","bad"];}
};

/* ---------- 건강 데이터 접근 ---------- */
let SIX=null,SIXH=null;
function sleepOn(date){const H=S.health;if(H&&SIXH!==H){SIXH=H;SIX={};arr(H.sleep).forEach(x=>{if(saneSleep(x)&&x.date<=TODAY&&(!SIX[x.date]||SIX[x.date].asleep<x.asleep))SIX[x.date]=x;});}return H&&SIX[date]||sleepRec(date);}
function sleepsBefore(date){const H=S.health;return H?arr(H.sleep).filter(x=>x.date<date&&sleepOn(x.date)===x).sort((a,b)=>b.date.localeCompare(a.date)):[];}
function metric(date,k){const H=S.health,d=H&&H.daily&&H.daily[date],v=d&&d[k]!=null?sane(k,d[k]):null;if(v!=null)return v;const h=hist().d[date];return h&&h[k]!=null?h[k]:null;}
function latestSleep(){const H=S.health;if(!H)return null;const a=arr(H.sleep).filter(x=>sleepOn(x.date)===x).sort((a,b)=>b.date.localeCompare(a.date));return a[0]||null;}
function lastHealthAt(){const H=S.health;if(!H)return"";const b=H.sources&&H.sources.backup&&H.sources.backup.ok?H.healthAt:(H.sources?"":H.healthAt);return b||"";}   /* 2026-12-18: 건강은 Apple 백업(폰 뒤 톡톡)만 */
function healthAge(){const a=lastHealthAt();if(!a)return null;const t=new Date(String(a).replace(" ","T")+":00+09:00");return isNaN(t)?null:(Date.now()-t)/36e5;}
function syncState(){
  if(!CFG.key)return["연결되지 않음","bad","앱 비밀번호를 넣어 주세요"];
  if(S.healthErr)return/아직 없어요/.test(S.healthErr)?["동기화 대기","warn","폰 뒤를 톡톡해서 Apple 백업을 한 번 보내 주세요"]:["오류","bad",S.healthErr];
  if(!S.health)return S.loadedAt?["데이터 없음","gray","서버가 아직 건강 데이터를 보내지 않아요"]:["동기화 대기","warn","불러오는 중이에요"];
  const age=healthAge();
  if(age!=null&&age>SYNC_LATE_H)return["동기화 지연","warn","마지막 건강 데이터 "+lastHealthAt()+" · 폰 잠금을 풀거나 뒤를 톡톡해 주세요"];
  return["연결됨","","마지막 건강 데이터 "+(lastHealthAt()||"—")];
}

/* ---------- 읽음 표시 ---------- */
const seenAt=()=>Number(ls("ys_seen")||0);
const isUnread=b=>{const t=new Date(b.createdAt).getTime();return!!t&&t>seenAt()&&!readIds().includes(bidOf(b));}
const readIds=()=>jget("ys_read",[]);
function markSeen(){const m=S.briefs.reduce((x,b)=>Math.max(x,new Date(b.createdAt).getTime()||0),0);if(m>seenAt())ls("ys_seen",String(m));renderBadge();}

/* ---------- 브리핑에서 꺼내 쓰는 값 ---------- */
function morningBrief(){return S.briefs.find(b=>str(b.date)===TODAY&&b.kind==="아침")||null;}
function heroBrief(){const t=S.briefs.filter(b=>str(b.date)===TODAY&&BRIEF_KINDS.includes(str(b.kind)));const h=new Date().getHours();
  return(h>=18&&t.find(b=>b.kind==="저녁"))||t.find(b=>b.kind==="아침")||t[0]||null;}
function briefAI(field){const b=morningBrief();if(!b)return"";const a=b.ai||{};return str(a[field]);}
function weatherTile(){const b=morningBrief()||heroBrief();if(!b)return null;return arr(b.tiles).find(t=>/날씨/.test(str(t.label)))||null;}
function sleepSummary(n){
  const prev=sleepsBefore(n.date).slice(0,7);const pa=avg(prev.map(x=>x.asleep));const out=[];
  if(pa!=null&&prev.length>=3){const d=n.asleep-pa;out.push(Math.abs(d)<15?"평소와 비슷하게 잤어요.":"평소보다 "+hm(Math.abs(d))+" "+(d>0?"더 잤어요.":"덜 잤어요."));}
  if(n.inBed){const e=n.asleep/n.inBed;out.push(e>=0.9?"잠든 뒤 거의 깨지 않았어요.":e<0.85?"누워서 깨어 있던 시간이 "+hm(n.inBed-n.asleep)+"로 길었어요.":"");}
  if(n.awakeCount>=10)out.push("밤사이 "+n.awakeCount+"번 깼어요.");
  return out.filter(Boolean).join(" ")||"수면 기록이 쌓이면 더 자세히 알려 드릴게요.";
}
/* ---------- 상태 라벨 5단계: 글자 + 아이콘 + 색 (색만으로 구분하지 않음) ---------- */
const LV5=[[85,"매우 좋음","lv1","spark"],[70,"좋음","lv2","check"],[55,"보통","lv3","list"],[40,"주의","lv4","bell"],[0,"쉬어가기","lv5","bed"]];
function lv5(s){return LV5.find(x=>s>=x[0]);}
/* ---------- 개인 기준선(최근 30일, 오늘 제외) ---------- */
function baseline(k,upto){const v=[];for(let i=1;i<=30;i++){const x=metric(addDays(upto||TODAY,-i),k);if(x!=null)v.push(x);}
  if(v.length<5)return null;const s=v.slice().sort((a,b)=>a-b);const q=p=>s[Math.min(s.length-1,Math.floor(p*(s.length-1)))];
  return{med:median(v),q1:q(.25),q3:q(.75),min:s[0],max:s[s.length-1],n:v.length};}
function vsBase(k,ref){const y=metric(ref,k),b=baseline(k,addDays(ref,1));if(y==null||!b)return null;
  const st=y<b.q1?(y<b.q1-(b.q3-b.q1)?"낮음":"약간 낮음"):y>b.q3?(y>b.q3+(b.q3-b.q1)?"높음":"약간 높음"):"평소 범위";return{y,b,st};}

/* ---------- 오늘의 한 문장 (규칙 기반 — AI 문장이 있으면 그걸 우선) ---------- */
function bodyLine(){
  const c=SCORE.condition(TODAY);const tb=targetBed(lastSleeps(7).reduce((a,x)=>a+Math.max(0,420-(x.asleep||0)),0));
  if(c.missing)return{head:"아직 오늘 몸 상태를 판단할 데이터가 없어요.",tip:"폰 뒤를 톡톡해서 Apple 백업을 보내면 지난밤 수면이 들어와요.",facts:[],score:null};
  const n=c.night,prev=sleepsBefore(n.date).slice(0,7),pa=avg(prev.map(x=>x.asleep));const facts=[];let bad=0;
  if(pa!=null&&prev.length>=3){const d=n.asleep-pa;facts.push(Math.abs(d)<20?"잠은 평소만큼("+hm(n.asleep)+") 잤고":"잠은 평소보다 "+hm(Math.abs(d))+" "+(d<0?"짧았고":"길었고"));if(d<-40)bad++;}
  else facts.push("지난밤 "+hm(n.asleep)+" 잤고");
  const ref=addDays(TODAY,-1);const h=vsBase("HRV",ref),r=vsBase("안정심박",ref);
  const rec=[];if(h&&/낮음/.test(h.st)){rec.push("HRV가 평소보다 낮아요");bad++;}if(r&&/높음/.test(r.st)){rec.push("안정 심박이 평소보다 "+Math.round(r.y-r.b.med)+"bpm 높아요");bad++;}
  facts.push(rec.length?rec.join(", "):(h||r)?"회복 지표(HRV·안정 심박)는 평소 범위예요":"회복 지표는 아직 기준을 쌓는 중이에요");
  const y=dayData(ref);if(y&&y.alcohol.lv>=2)facts.push("어제 마신 술 영향이 남아 있을 수 있어요");
  const s=c.score;let tip;
  if(s>=70&&!bad)tip="회복이 잘 됐어요. 평소 강도로 운동해도 괜찮은 날이에요.";
  else if(s>=55)tip="평소처럼 지내되 무리는 피해요. 카페인은 오후 2시 전까지만.";
  else if(s>=40)tip="강한 운동보다 가벼운 걷기·스트레칭이 맞아요. 오늘은 "+tb.bed+" 전에 눕는 게 목표예요.";
  else tip="쉬어 가는 날이에요. 꼭 필요한 일만 하고 "+tb.bed+" 전에 누워요.";
  return{head:facts.slice(0,2).join(", ").replace(/고,/,"고")+".",tip,facts,score:s,c,extra:facts[2]||""};
}

/* ---------- 점심 기본값 (평일·공휴일 제외, 설정에서 끄거나 장소 변경) ---------- */
const HOLI=["2026-12-25","2027-01-01","2027-02-06","2027-02-07","2027-02-08","2027-02-09","2027-03-01","2027-05-05","2027-05-13","2027-06-06","2027-08-15","2027-08-16","2027-09-14","2027-09-15","2027-09-16","2027-10-03","2027-10-04","2027-10-09","2027-10-11","2027-12-25","2027-12-27"];
const lunchPlace=()=>ls("ys_lunchplace")||"교직원식당";
const lunchDefOn=()=>ls("ys_lunchdef")!=="off";
function isWorkday(d){const w=parseYmd(d).getDay();return w>=1&&w<=5&&!HOLI.includes(d);}
function applyLunchDefault(){if(!CFG.key||!S.loadedAt||dirty||saving||!lunchDefOn()||!isWorkday(TODAY)||today.lunch||new Date().getHours()<11||ls("ys_lunchauto")===TODAY)return;
  ls("ys_lunchauto",TODAY);today.lunch=lunchPlace();changed(false);}

/* ---------- 식사·술·영양제 선택지 ---------- */
const MEAL={breakfast:["집밥","간단히","배달","외식","건너뜀"],lunch:null,dinner:["집밥","배달","외식","간단히","건너뜀"]};
const mealOpts=k=>k==="lunch"?[lunchPlace(),"도시락","외식","배달","건너뜀"]:MEAL[k];
const ALC=["안 마심","가볍게","보통","많이","매우 많이"];
const DRINK={"소주":[50,.165,"잔"],"맥주":[500,.045,"잔(500cc)"],"와인":[150,.12,"잔"],"위스키":[30,.40,"잔"],"막걸리":[200,.06,"잔"]};
function alcGrams(a){const d=a&&DRINK[a.type];return d&&a.n?Math.round(d[0]*d[1]*0.789*a.n):null;}
function alcText(a){if(!a||!a.lv)return a&&a.lv===-1?"마심":"";return ALC[a.lv]+(a.type&&a.n?" · "+a.type+" "+a.n+"잔":"");}
const SUPP_ALL=["종합비타민","비타민D","오메가3","마그네슘","유산균","철분","비타민C","비타민B군","루테인"];
function mySupps(){const a=jget("ys_supps",null);return Array.isArray(a)?a.filter(x=>typeof x==="string"&&x):["종합비타민"];}
function setMySupps(a){ls("ys_supps",JSON.stringify(a));}

/* ---------- 칩 공통 (data-pick 으로 어디서든 같은 동작) ---------- */
function chips(kind,opts,isOn,cls){return '<div class="pk '+(cls||"")+'">'+opts.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:esc(o);   /* 2026-12-24: 직접 입력한 이름의 < > 등이 서식으로 바뀌지 않게 */
  return '<button data-pick="'+kind+'" data-v="'+esc(v)+'" class="'+(isOn(v)?"on":"")+'" aria-pressed="'+(isOn(v)?"true":"false")+'">'+l+'</button>';}).join("")+'</div>';}
let sheetFn=null;
function openPicker(title,fn){openSheet(title,fn());sheetFn=fn;}
function refreshSheet(){const b=$("sheetBody");if(!sheetFn||!layers.some(l=>l.type==="sheet")||b.querySelector("#mealIn"))return;const y=b.scrollTop,f=document.activeElement,inp=$("suppIn"),keep=inp&&inp.value,pk=f&&b.contains(f)&&f.dataset.pick?[f.dataset.pick,f.dataset.v]:null;b.innerHTML=sheetFn();b.scrollTop=y;if(keep&&$("suppIn"))$("suppIn").value=keep;if(pk){const n=[...b.querySelectorAll("[data-pick]")].find(x=>x.dataset.pick===pk[0]&&x.dataset.v===pk[1]);if(n)n.focus({preventScroll:true});}}
const tog=(a,v)=>a.includes(v)?a.filter(x=>x!==v):a.concat([v]);
document.addEventListener("click",e=>{const b=e.target.closest("[data-pick]");if(!b)return;const k=b.dataset.pick,v=b.dataset.v;
  if(k==="cond")today.condition=tog(today.condition,+v).sort();
  else if(k==="mood")today.mood=tog(today.mood,v);
  else if(k==="work")today.workout=tog(today.workout,v);
  else if(k==="supp")today.supplement=tog(today.supplement.filter(x=>x!=="먹음"),v);
  else if(k==="alc"){const n=+v;today.alcohol=Object.assign({},today.alcohol,{lv:today.alcohol.lv===n?0:n});if(!today.alcohol.lv)today.alcohol={lv:0,type:"",n:0};}
  else if(k==="alct"){today.alcohol=Object.assign({},today.alcohol,{type:today.alcohol.type===v?"":v});if(today.alcohol.type&&!today.alcohol.n)today.alcohol.n=1;if(!today.alcohol.lv)today.alcohol.lv=2;}
  else if(k==="mysupp"){setMySupps(tog(mySupps(),v));renderAll();return;}
  else if(k.startsWith("meal-")){const f=k.slice(5);mealOpen.delete(f);if(v==="직접 입력"){openPicker(({breakfast:"아침",lunch:"점심",dinner:"저녁"})[f]+" 직접 입력",()=>mealInputSheet(f));setTimeout(()=>{const i=$("mealIn");if(i)i.focus();},300);return;}today[f]=today[f]===v?"":v;}
  changed(true);refreshSheet();});
document.addEventListener("click",e=>{const a=e.target.closest("[data-act]");if(!a)return;const act=a.dataset.act;
  if(act==="alc+"){today.alcohol.n=Math.min((today.alcohol.n||0)+1,30);if(!today.alcohol.lv)today.alcohol.lv=2;changed(true);refreshSheet();}
  if(act==="alc-"){today.alcohol.n=Math.max((today.alcohol.n||0)-1,0);changed(true);refreshSheet();}
  if(act==="suppAll"){const my=mySupps();const all=my.length&&my.every(v=>today.supplement.includes(v));today.supplement=all?[]:my.slice();changed(true);refreshSheet();toast(all?"영양제 기록을 비웠어요":"영양제 "+my.length+"개 모두 먹음으로 기록했어요");}   /* #0403 */
  if(act==="suppAdd"){const i=$("suppIn");const v=i&&i.value.replace(/[,|]/g," ").replace(/\s+/g," ").trim();   /* 쉼표는 저장할 때 구분자라 이름에서 뺀다 */if(v){const a=mySupps();if(!a.includes(v))setMySupps(a.concat([v]));i.value="";renderAll();}}
  if(act==="mealOpen"){mealOpen.add(a.dataset.f);renderAll();}
  if(act==="mealSave"){const i=$("mealIn");if(i){today[i.dataset.f]=i.value.trim();changed(true);closeSheet();}}
  if(act==="picker"){const p=PICKERS[a.dataset.p];if(p)openPicker(p[0],p[1]);}});
function mealInputSheet(f){return '<input class="field" id="mealIn" data-f="'+f+'" maxlength="200" placeholder="예: 김치찌개" value="'+esc(today[f])+'"><button class="btn-main" data-act="mealSave" style="margin-top:12px">저장</button>';}

/* ---------- 기록 묶음 (홈 시트·건강 탭이 같이 씀) ---------- */
function condPicker(){return '<div class="lbl">컨디션 <small>여러 개 골라도 돼요</small></div>'+chips("cond",COND.map(([n,e,l])=>[n,e+'<small>'+l+'</small>']),v=>today.condition.includes(+v),"cond5")+
  '<div class="lbl">기분 <small>여러 개 골라도 돼요</small></div>'+chips("mood",MOOD,v=>today.mood.includes(v));}
function alcPicker(){const a=today.alcohol;const g=alcGrams(a);
  return '<div class="lbl">얼마나 마셨나요</div>'+chips("alc",ALC.map((l,i)=>[i,l]).slice(1),v=>a.lv===+v,"alc5")+
  '<div class="lbl">자세히 <small>선택 · 종류와 잔 수</small></div>'+chips("alct",Object.keys(DRINK),v=>a.type===v)+
  (a.type?'<div class="counter" style="margin-top:12px"><div class="meta"><div class="nm">'+esc(a.type)+'</div><div class="big">'+(a.n||0)+'<small>'+DRINK[a.type][2]+'</small></div></div><button class="pm" data-act="alc-" aria-label="잔 빼기">−</button><button class="pm add" data-act="alc+" aria-label="잔 더하기">＋</button></div>'+
    (g?'<div class="cap" style="margin-top:8px">알코올 약 '+g+'g · 표준잔(10g) '+(Math.round(g/10*10)/10)+'잔 · 이번 주 합계 '+weekAlc()+'g</div>':""):"")+
  '<div class="cap" style="margin-top:12px">'+esc(alcInsight()||"술 마신 날과 안 마신 날이 3일씩 쌓이면 다음 날 수면 차이를 보여 드릴게요.")+'</div>';}
/* #0355·#0658: 술 마신 다음 날 수면을 내 기록끼리 비교 (각 3일 이상일 때만) */
function alcInsight(){const yes=[],no=[];
  Object.keys(S.days).concat([TODAY]).forEach(d=>{const x=dayData(d);const n=sleepOn(addDays(d,1));if(!x||!n||!n.asleep)return;(x.alcohol&&x.alcohol.lv?yes:no).push(n.asleep);});
  if(yes.length<3||no.length<3)return"";const df=Math.round(avg(no)-avg(yes));
  if(Math.abs(df)<10)return"술 마신 다음 날도 수면 시간은 평소와 비슷했어요 ("+yes.length+"번 비교).";
  return"술 마신 다음 날 평균 수면이 "+hm(Math.abs(df))+" "+(df>0?"짧았어요":"길었어요")+" ("+yes.length+"번 비교).";}
function weekAlc(){let s=0;for(let i=0;i<7;i++){const d=dayData(addDays(TODAY,-i));const g=d&&alcGrams(d.alcohol);if(g)s+=g;}return s;}
function suppPicker(){const my=mySupps();
  const all=my.length&&my.every(v=>today.supplement.includes(v));
  return (my.length?'<div class="lbl">오늘 먹은 영양제'+(my.length>1?'<button class="lnk" data-act="suppAll">'+(all?"모두 취소":"모두 먹음")+'</button>':"")+'</div>'+chips("supp",my,v=>today.supplement.includes(v)):'<div class="cap">아래에서 내 영양제를 먼저 골라 주세요.</div>')+
  '<div class="lbl">내 영양제 목록 <small>한 번 정하면 매일 체크만</small></div>'+chips("mysupp",Array.from(new Set(SUPP_ALL.concat(my))),v=>my.includes(v),"soft")+
  '<div class="addrow"><input class="field" id="suppIn" maxlength="30" placeholder="직접 입력 (예: 콜라겐)"><button class="btn-sub" data-act="suppAdd">추가</button></div>';}
function workPicker(){return chips("work",WORK,v=>today.workout.includes(v));}
const PICKERS={cond:["컨디션 · 기분",condPicker],alc:["술",alcPicker],supp:["영양제",suppPicker],work:["운동",workPicker]};
/* ---------- 지표 설명 (탭하면 시트로) — 일반적으로 알려진 내용만, 진단 아님 ---------- */
const INFO={
  sleep:["수면","Apple Watch가 잰 실제로 잠든 시간이에요. 침대에 누워 있던 시간과는 달라요.",
    ["깊은 수면: 몸이 회복되는 단계예요. 밤 앞부분에 많아요.","REM 수면: 꿈을 많이 꾸는 단계로 기억·감정 정리와 관련 있어요. 새벽 쪽에 많아요.","얕은(코어) 수면: 밤의 대부분을 차지하는 단계예요.","짧게 깨는 건 누구에게나 흔해요."],
    "성인은 하루 7시간 이상 자는 걸 권장해요. KORA 수면 점수는 길이·효율·회복 수면·연속성·규칙성으로 계산해요."],
  rhr:["안정 시 심박수","가만히 쉬고 있을 때 1분 동안 심장이 뛰는 횟수예요.",
    ["일반 성인은 보통 60~100bpm이에요. 운동을 꾸준히 하면 더 낮게 나오기도 해요.","수면 부족·음주·스트레스·감기 기운이 있으면 평소보다 올라가요."],
    "KORA는 숫자 자체보다 내 최근 30일 평소와 비교해서 봐요."],
  hrv:["심박 변이도 (HRV)","심장이 뛰는 간격이 박동마다 얼마나 미세하게 달라지는지예요. Apple Watch는 ms 단위로 재요.",
    ["사람마다 차이가 아주 커서 남과 비교하는 숫자가 아니에요.","내 평소보다 높으면 회복이 잘 된 편, 낮으면 피로·스트레스·음주·컨디션 저하 신호일 수 있어요.","하루하루 흔들림이 커서 며칠 흐름으로 보는 게 좋아요."],
    "KORA는 내 최근 30일 중 가운데 50%를 '평소 범위'로 잡아요."],
  spo2:["혈중 산소","피 속 적혈구가 산소를 얼마나 싣고 있는지 비율이에요.",["대부분 95~100% 사이예요.","손목 위치·움직임에 따라 측정값이 흔들릴 수 있어요."],"Apple Watch 측정은 의료 진단용이 아니에요."],
  resp:["수면 중 호흡수","잘 때 1분에 숨 쉬는 횟수예요.",["성인 안정 시 보통 12~20회예요.","평소보다 갑자기 늘면 몸 상태 변화의 신호일 수 있어요."],"내 평소와 비교해서 보는 게 좋아요."],
  vo2:["심폐 체력 (VO₂max)","운동할 때 몸이 쓸 수 있는 최대 산소량으로, 심폐 체력을 보여 주는 지표예요.",["단위는 mL/kg/min이에요.","유산소 운동을 꾸준히 하면 서서히 올라가요."],"Apple Watch는 야외 걷기·달리기 기록으로 추정해요."],
  ready:["준비도 (컨디션 점수)","오늘 몸이 얼마나 회복됐는지 KORA가 계산한 점수예요.",["수면 점수 35% + HRV 25% + 안정 심박 25% + 최근 3일 수면 15%","HRV·안정 심박은 내 최근 30일 평소와 비교해요.","없는 항목은 빼고 나머지 비율로 다시 나눠요."],"85 이상 매우 좋음 · 70 이상 좋음 · 55 이상 보통 · 40 이상 주의 · 그 아래 쉬어가기"]};
function waterPace(){return Math.round(8*lin(new Date().getHours()+new Date().getMinutes()/60,7,21));}
function waterVal(){const w=today.water,p=waterPace();if(w>=8)return w+"잔 · 목표 달성";if(p-w>=2)return w+"/8 · 권장 "+p;return w+" / 8잔";}
const mealOpen=new Set();
function sleepDates(){const H=S.health;return H?[...new Set(arr(H.sleep).map(x=>x.date))].filter(d=>sleepOn(d)).sort():[];}
/* 오늘 밤 목표 취침: 내일 예상 기상 − 7시간 30분, 부채가 3시간 넘으면 30분 앞당김.
   주말 기상은 평일 기상 + 1시간 30분까지만 늦춰 잡는다(리듬이 무너지지 않게). */
function targetBed(debt){
  const all=arr(S.health&&S.health.sleep).slice().sort((a,b)=>b.date.localeCompare(a.date));
  const wakeMed=wk=>{const a=all.filter(x=>isWorkday(x.date)===wk).slice(0,10).map(x=>minOfDay(x.wake)).filter(x=>x!=null);return a.length>=3?median(a):null;};
  const wkday=isWorkday(addDays(TODAY,1));   /* 2026-12-24: 내일이 공휴일이면 주말처럼 */
  const wd=wakeMed(true)??390;let w=wd,why="평일 기상 시각"+(wakeMed(true)!=null?"(최근 중간값)":"(기본값)");
  if(!wkday){const we=wakeMed(false);w=Math.min(we??wd+90,wd+90);why="내일이 "+(parseYmd(addDays(TODAY,1)).getDay()%6?"공휴일":"주말")+"이라 평일 기상보다 최대 1시간 30분 늦게 잡은 기상 시각";}
  const extra=debt>=180?30:0;
  return{wake:clockStr(w),bed:clockStr(w-450-extra+1440),
    why:why+"에서 7시간 30분을 뺐어요."+(extra?" 최근 7일 부족한 잠이 "+hm(debt)+"이라 30분 더 앞당겼어요.":"")};}
function hhmmStr(t){const m=String(t||"").match(/(\d{1,2}:\d{2})/);return m?m[1]:"—";}
function clockStr(mins){mins=Math.round(mins)%1440;return pad(Math.floor(mins/60))+":"+pad(mins%60);}
function lastSleeps(n){const out=[];for(let i=n-1;i>=0;i--){const x=sleepOn(addDays(TODAY,-i));if(x)out.push(x);}return out;}
function sleepTrendText(R){if(R.length<3)return"기록이 3일 이상 쌓이면 추세를 알려 드릴게요.";
  const a=avg(R.map(x=>x.asleep));const short=R.filter(x=>x.asleep<360).length;
  const wk=R.filter(x=>{const d=parseYmd(x.date).getDay();return d>=1&&d<=5;}),we=R.filter(x=>{const d=parseYmd(x.date).getDay();return d===0||d===6;});
  let t="최근 "+R.length+"일 평균 "+hm(a)+" 잤어요. 6시간 미만인 날이 "+short+"일이에요.";
  if(wk.length>=2&&we.length>=1){const d=avg(we.map(x=>x.asleep))-avg(wk.map(x=>x.asleep));if(d>=90)t+=" 주말에 평일보다 "+hm(d)+" 더 자서, 평일 수면이 모자란 걸 몰아서 채우는 패턴이에요.";}
  return t;}
function sleepTips(R,bsd){const t=[];const a=avg(R.map(x=>x.asleep));
  const l3=R.slice(-3);if(l3.length===3&&l3[0].asleep>l3[1].asleep&&l3[1].asleep>l3[2].asleep&&l3[2].asleep<450)t.push("최근 3일 수면이 조금씩 줄고 있어요. 오늘 밤은 평소보다 30분만 일찍 누워 볼까요?");   /* #0394 */
  const ai=alcInsight();if(ai&&/짧았/.test(ai))t.push(ai+" 술 마신 날은 물을 더 마시고 조금 일찍 눕는 게 좋아요.");
  if(a!=null&&a<420)t.push("평균 수면이 7시간보다 "+hm(420-a)+" 짧아요. 잠드는 시각을 15분씩 앞당겨 보세요.");
  if(bsd!=null&&bsd>45)t.push("잠드는 시각이 들쭉날쭉해요. 평일·주말 모두 같은 시각(±30분)에 눕는 게 회복에 가장 도움이 돼요.");
  const ln=R.filter(x=>{const b=bedMin(x.bed);return b!=null&&b>=24*60+60;}).length;if(ln>=Math.ceil(R.length/2))t.push("새벽 1시 넘어 잠든 날이 많아요. 자기 1시간 전 화면 밝기를 낮추고 샤워를 일찍 해 보세요.");
  t.push("카페인은 오후 2시 전에 끝내면 깊은 수면에 도움이 돼요.");
  return t.slice(0,4);}
const bidOf=b=>String(b.id!=null&&b.id!==""?b.id:(b.createdAt||"")+"|"+(b.kind||""));
function dayData(id){return id===TODAY?today:(S.days[id]?normDay(id,S.days[id]):null);}
/* ---------- 서버 ---------- */
/* 2026-11-26-2: 요청마다 시간 제한(멈춘 요청 때문에 다시 불러오기가 영원히 막히지 않게) + 한 번 더 시도 */
async function fetchJson(url,opt,ms){const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),ms||30000);
  try{const r=await fetch(url,Object.assign({},opt,{signal:ctl.signal}));const txt=await r.text();try{return JSON.parse(txt);}catch(e){throw new Error(/<html/i.test(txt)?"서버가 웹페이지를 돌려줬어요(권한·배포 확인 필요)":"응답을 읽지 못했어요");}}
  finally{clearTimeout(t);}}
async function apiGet(fresh){const u=()=>CFG.url+"?key="+encodeURIComponent(CFG.key)+(fresh?"&fresh=1":"")+"&t="+Date.now();
  try{return await fetchJson(u(),{cache:"no-store"},30000);}catch(e){await new Promise(r=>setTimeout(r,1500));return fetchJson(u(),{cache:"no-store"},40000);}}
async function apiPost(body,keepalive){return fetchJson(CFG.url,{method:"POST",keepalive:!!keepalive,headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(Object.assign({key:CFG.key},body))},30000);}

/* 기록 저장 (기존 saveDay 동작 그대로) */
let saveTimer=null,saving=false,dirty=false,savedMsg="";
function setSaved(t){savedMsg=t;const e=$("savedNote");if(e)e.textContent=t;}
/* 2026-11-27-4: 기록이 앱을 나갔다 오면 사라지던 문제 —
   ① 누를 때마다 이 기기에도 바로 적어 둔다(ys_today) ② 앱을 내리는 순간 기다리지 않고 바로 저장 ③ 서버가 아직 옛 값을 돌려줘도 10분 동안은 방금 적은 값을 지킨다 */
const LOCAL_KEEP_MS=10*60000;let localEditAt=0,syncing=false,retryN=0;
/* 2026-12-30: 못 보낸 채 날이 바뀐 기록은 날짜별로 따로 모아 두었다가(ys_pend) 연결되면 그 날짜로 보낸다 */
const bodyOf=d=>Object.assign({},d,{workout:arr(d.workout).slice(),condition:arr(d.condition).length?d.condition.join(","):null,mood:arr(d.mood).join(","),supplement:arr(d.supplement).length?d.supplement.join(","):"FALSE",alcohol:serAlc(d.alcohol)});
const pends=()=>jget("ys_pend",{});
function stash(body,at){if(!body||!/^\d{4}-\d\d-\d\d$/.test(str(body.date)))return;const p=pends();p[body.date]={body,at:at||Date.now()};const min=addDays(TODAY,-30);Object.keys(p).forEach(d=>{if(d<min)delete p[d];});ls("ys_pend",JSON.stringify(p));S.days[body.date]=body;}
function unstash(d,at){const p=pends();if(p[d]&&(at==null||p[d].at===at)){delete p[d];ls("ys_pend",JSON.stringify(p));}}
let pending=false;
async function sendPend(){if(pending||!CFG.key||!navigator.onLine)return;pending=true;
  try{for(const d of Object.keys(pends()).sort()){const x=pends()[d];if(!x||!x.body||d===TODAY){unstash(d);continue;}
    const r=await apiPost({action:"saveDay",day:x.body});if(!r||!r.ok)break;S.days[d]=x.body;unstash(d,x.at);}}catch(e){}finally{pending=false;}}
/* 저장이 거절되거나 끊기면 5초 → 10초 → … 최대 2분 간격으로 다시 보낸다 */
function retrySave(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>{if(dirty)flush();},Math.min(120000,5000*Math.pow(2,Math.min(5,retryN++))));}
function persistLocal(synced){try{ls("ys_today",JSON.stringify({date:TODAY,day:today,at:localEditAt,synced:!!synced}));}catch(e){}}
function readLocal(){try{const o=JSON.parse(ls("ys_today")||"null");return o&&o.date===TODAY&&o.day?o:null;}catch(e){return null;}}
const sortK=v=>Array.isArray(v)?v.map(sortK):v&&typeof v==="object"?Object.keys(v).sort().reduce((o,k)=>(o[k]=sortK(v[k]),o),{}):v;
const daySig=d=>{const c=Object.assign({},d);delete c.reflected;delete c.date;return JSON.stringify(sortK(c));};
function changed(rerender){today.reflected=false;localEditAt=Date.now();persistLocal(false);
  if(rerender)renderAll();
  dirty=true;setSaved("저장 중…");clearTimeout(saveTimer);saveTimer=setTimeout(flush,700);}
async function flush(urgent){
  if(!CFG.key){setSaved("연결이 필요해요");toast("먼저 KORA와 연결해 주세요");return;}
  if(!navigator.onLine){setSaved("오프라인 · 이 기기에 저장해 두고 연결되면 보낼게요");return;}   /* #0757 */
  if(saving){clearTimeout(saveTimer);saveTimer=setTimeout(flush,500);return;}
  saving=true;dirty=false;const body=bodyOf(today),at=localEditAt,same=()=>body.date===TODAY;
  try{const res=await apiPost({action:"saveDay",day:body},urgent);
    if(res&&res.ok){retryN=0;setSaved("✓ 저장됨 · "+hhmm(new Date()));S.days[body.date]=body;if(same()&&!dirty)persistLocal(true);if(!same())unstash(body.date,at);try{window.__aiDayFix&&window.__aiDayFix(body);}catch(e){}const n=$("savedNote");if(n){n.classList.remove("pop");void n.offsetWidth;n.classList.add("pop");}}
    else{const bad=res&&res.error==="key";if(!same())stash(body,at);else{setSaved(bad?"비밀번호가 맞지 않아요":"저장하지 못했어요 · 곧 다시 저장할게요");dirty=true;if(!bad)retrySave();}}
  }catch(err){if(!same())stash(body,at);else{setSaved("연결이 안 돼요 · 곧 다시 저장할게요");dirty=true;retrySave();}}
  saving=false;
}
let loading=false;
async function load(show){
  if(!CFG.key){setStatus("연결이 필요해요 · 내 정보에서 비밀번호를 넣어 주세요","off");return;}
  if(loading)return;loading=true;if(show)setStatus("불러오는 중…","wait");
  try{const res=await apiGet(!!show);
    if(!res||!res.ok){setStatus(res&&res.error==="key"?"비밀번호가 맞지 않아요":"불러오지 못했어요","off");}
    else{const next={};arr(res.days).forEach(d=>{if(d&&d.date)next[d.date]=d;});S.days=next;
      {const p=pends();Object.keys(p).forEach(d=>{if(d===TODAY)return;const x=p[d],sv=next[d]?Date.parse(next[d].updatedAt):NaN;if(!x||!x.body||sv>x.at){unstash(d);return;}next[d]=x.body;});}   /* 서버에 더 새 기록이 있으면 그쪽을 따른다 */
      if(next[TODAY]&&!dirty&&!saving){const srv=normDay(TODAY,next[TODAY]);
        if(Date.now()-localEditAt>LOCAL_KEEP_MS||daySig(srv)===daySig(today)){today=srv;persistLocal(true);}
        else{dirty=true;flush();}}   /* 서버가 아직 옛 값 → 방금 적은 값을 지키고 다시 보낸다 */
      else if(!next[TODAY]&&localEditAt&&!dirty&&!saving&&Date.now()-localEditAt<=LOCAL_KEEP_MS){dirty=true;flush();}
      S.briefs=arr(res.briefings).filter(b=>b&&b.date).sort((a,b)=>str(b.createdAt).localeCompare(str(a.createdAt)));
      if(res.health&&!res.health.error){S.health=normHealth(res.health);S.healthErr="";keep(S.health);}else{S.healthErr=res.health&&res.health.error?String(res.health.error):"건강 데이터가 비어 있어요";}   /* 실패해도 이전 건강 데이터는 그대로 보여 준다 */
      S.loadedAt=new Date();setStatus("최신 · "+hhmm(S.loadedAt)+" 업데이트","ok");
      ls("ys_cache",JSON.stringify({days:res.days,briefings:res.briefings,health:res.health||null}));
      const ae=document.activeElement;if(!(ae&&/INPUT|TEXTAREA/.test(ae.tagName)))renderAll(true);else renderBadge();}
  }catch(err){setStatus((err&&err.name==="AbortError"?"서버 응답이 늦어요":"연결이 안 돼요")+" · 저장된 내용을 보여 줘요 · 당겨서 다시 시도","off");}
  finally{loading=false;}
  if(S.loadedAt)sendPend();
}
function loadLocal(){const old=jget("ys_today",{});if(old.day&&typeof old.day==="object"&&old.date<TODAY&&!old.synced&&old.at)stash(bodyOf(normDay(old.date,Object.assign({},old.day,{condition:arr(old.day.condition).join(","),mood:arr(old.day.mood).join(","),supplement:arr(old.day.supplement).join(","),alcohol:serAlc(old.day.alcohol)}))),Number(old.at)||0);
  if(old.date&&old.date<TODAY)ls("ys_today","null");
  const o=readLocal();if(!o)return;localEditAt=Number(o.at)||0;
  if(!o.synced||Date.now()-localEditAt<=LOCAL_KEEP_MS){const q=o.day;today=normDay(TODAY,Object.assign({},q,{condition:arr(q.condition).join(","),mood:arr(q.mood).join(","),supplement:arr(q.supplement).join(","),alcohol:q.alcohol&&typeof q.alcohol==="object"?serAlc(q.alcohol):""}));if(!o.synced)dirty=true;}}
function loadCache(){try{const c=JSON.parse(ls("ys_cache")||"null");if(!c)return;arr(c.days).forEach(d=>{if(d&&d.date)S.days[d.date]=d;});if(S.days[TODAY])today=normDay(TODAY,S.days[TODAY]);
  S.briefs=arr(c.briefings).filter(b=>b&&b.date).sort((a,b)=>str(b.createdAt).localeCompare(str(a.createdAt)));if(c.health&&!c.health.error)S.health=normHealth(c.health);}catch(e){}}
/* Health Auto Export 요약에는 '침대 시간'·'깬 횟수'가 없을 수 있다 → 침대 시간은 잔 시간+깨어 있던 시간으로 채운다 */
function normHealth(h){arr(h.sleep).forEach(x=>{if(x.inBed==null&&x.asleep!=null)x.inBed=x.asleep+(x.awakeMin||0);});return h;}
/* =====================================================================
   건강 기록 보관함 — 이 기기 안에만 쌓는다 (서버는 최근 한 달 남짓만 돌려주므로)
   · 불러올 때마다 날짜별로 합쳐 13개월까지 보관 → 지난주·지난달·6개월 비교가 가능
   · 같은 날짜가 두 번 오면 한 번만, 말이 안 되는 값은 계산에서 빼고 '자료 상태'에 적는다
   ===================================================================== */
const OKR={"걸음":[0,100000],"안정심박":[25,180],"HRV":[1,300],"걷기심박":[40,220],"혈중산소":[70,100],"호흡수":[4,60],"활동에너지":[0,8000],"휴식에너지":[200,6000],"거리":[0,150],"운동시간":[0,1440],"스탠드시간":[0,1440],"VO2max":[10,90]};
let HIST=null;
function hist(){if(HIST)return HIST;try{HIST=JSON.parse(ls("ys_hist")||"null");}catch(e){}if(!HIST||HIST.v!==1||!HIST.d||!HIST.s||typeof HIST.d!=="object"||typeof HIST.s!=="object")HIST={v:1,d:{},s:{}};
  Object.keys(HIST.d).forEach(d=>{const o=HIST.d[d];if(!o||typeof o!=="object"||Array.isArray(o))delete HIST.d[d];});Object.keys(HIST.s).forEach(d=>{const v=HIST.s[d];if(!Array.isArray(v)||!saneSleep({date:d,asleep:v[0]}))delete HIST.s[d];});return HIST;}
function sane(k,v){const n=num(v);if(n==null)return null;const x=k==="혈중산소"&&n<=1&&n>0?n*100:n,r=OKR[k];return r&&(x<r[0]||x>r[1])?null:x;}
const saneSleep=x=>x&&/^\d{4}-\d\d-\d\d$/.test(str(x.date))&&num(x.asleep)!=null&&x.asleep>=0&&x.asleep<=1200;
function keep(H){if(!H)return;const h=hist(),min=addDays(TODAY,-400);let ch=false;
  Object.keys(H.daily||{}).forEach(d=>{if(!/^\d{4}-\d\d-\d\d$/.test(d)||d>TODAY||d<min)return;Object.keys(OKR).forEach(k=>{const v=sane(k,H.daily[d][k]);if(v==null)return;const o=h.d[d]||(h.d[d]={}),r=Math.round(v*100)/100;if(o[k]!==r){o[k]=r;ch=true;}});});
  arr(H.sleep).forEach(x=>{if(!saneSleep(x)||x.date>TODAY||x.date<min)return;const v=[x.asleep,x.deep,x.rem,x.core,x.awakeMin,x.awakeCount,x.inBed,str(x.bed).slice(-5),str(x.wake).slice(-5)].map(y=>y===undefined?null:y),o=h.s[x.date];if(!o||o[0]<=v[0]&&JSON.stringify(o)!==JSON.stringify(v)){h.s[x.date]=v;ch=true;}});
  [h.d,h.s].forEach(o=>Object.keys(o).forEach(d=>{if(d<min){delete o[d];ch=true;}}));if(ch)ls("ys_hist",JSON.stringify(h));}
function sleepRec(d){const v=hist().s[d];return v?{date:d,asleep:v[0],deep:v[1],rem:v[2],core:v[3],awakeMin:v[4],awakeCount:v[5],inBed:v[6],bed:v[7],wake:v[8]}:null;}
/* 자료 상태: 빠진 날 · 겹친 날 · 이상한 값 */
function quality(n){n=n||30;const H=S.health||{},o={miss:{},odd:[],dup:0,days:Object.keys(hist().d).length};["수면","걸음","안정심박","HRV"].forEach(k=>{let c=0;for(let i=1;i<=n;i++){const d=addDays(TODAY,-i);if(k==="수면"?!sleepOn(d):metric(d,k)==null)c++;}o.miss[k]=c;});
  Object.keys(H.daily||{}).forEach(d=>Object.keys(OKR).forEach(k=>{const v=num((H.daily[d]||{})[k]);if(v!=null&&sane(k,v)==null)o.odd.push([d,k,v]);}));
  const seen={};arr(H.sleep).forEach(x=>{if(seen[x.date])o.dup++;seen[x.date]=1;if(!saneSleep(x))o.odd.push([str(x.date),"수면",x.asleep]);});return o;}
/* ---------- 목표 ---------- */
const GDEF={step:8000,water:8,work:3};
const GLIM={step:[1000,30000],water:[1,16],work:[0,7]};
function goals(){const g=jget("ys_goal",{}),o={};Object.keys(GDEF).forEach(k=>{const n=num(g[k]);o[k]=n==null?GDEF[k]:clamp(Math.round(n),GLIM[k][0],GLIM[k][1]);});return o;}
const goal=k=>goals()[k];
function setGoal(k,v){const R=GLIM[k],g=goals();g[k]=clamp(v,R[0],R[1]);ls("ys_goal",JSON.stringify(g));}
/* ---------- 지표 하나로 꺼내기 ---------- */
const MET={
 sleep:{n:"수면",u:"분",i:"moon",c:"--c-sleep",f:d=>{const x=sleepOn(d);return x?x.asleep:null;},t:hm,up:true},
 step:{n:"걸음",u:"보",i:"foot",c:"--c-act",f:d=>metric(d,"걸음"),t:x=>fmtN(x)+"보",up:true},
 rhr:{n:"안정 심박",u:"bpm",i:"heart",c:"--c-heart",f:d=>metric(d,"안정심박"),t:x=>Math.round(x)+"bpm",up:false},
 hrv:{n:"심박 변이도",u:"ms",i:"pulse",c:"--c-heart",f:d=>metric(d,"HRV"),t:x=>Math.round(x)+"ms",up:true},
 kcal:{n:"활동 에너지",u:"kcal",i:"zap",c:"--c-act",f:d=>metric(d,"활동에너지"),t:x=>fmtN(x)+"kcal",up:true},
 ex:{n:"운동 시간",u:"분",i:"run",c:"--c-act",f:d=>metric(d,"운동시간"),t:hm,up:true},
 cond:{n:"컨디션",u:"점",i:"smile",c:"--c-mood",f:d=>{const x=dayData(d);return x&&x.condition.length?avg(x.condition):null;},t:x=>(Math.round(x*10)/10)+"/5",up:true},
 water:{n:"물",u:"잔",i:"drop",c:"--c-water",f:d=>{const x=dayData(d);return x&&(d!==TODAY||x.water)?x.water:null;},t:x=>(Math.round(x*10)/10)+"잔",up:true},
 weight:{n:"체중",u:"kg",i:"user",c:"--accent",f:d=>{const b=bodyLog()[d];return b&&b.kg?b.kg:null;},t:x=>(Math.round(x*10)/10)+"kg"}};
/* 하루 종일 쌓이는 값은 오늘 것을 평균에 넣지 않는다. 아침에 정해지는 값은 오늘 것이 있으면 오늘까지 */
const LIVE=["step","kcal","ex","water","cond"],lastDay=k=>!LIVE.includes(k)&&MET[k].f(TODAY)!=null?TODAY:addDays(TODAY,-1);
const span=(end,n)=>Array.from({length:n},(_,i)=>addDays(end,i-n+1));
const vals=(k,ids)=>ids.map(MET[k].f).filter(x=>x!=null);
/* 기간 비교: 이번 n일 vs 바로 앞 n일. 양쪽 모두 절반 이상 있어야 말한다 */
function compare(k,n){const y=lastDay(k),a=vals(k,span(y,n)),b=vals(k,span(addDays(y,-n),n)),need=Math.max(3,Math.ceil(n*.5));if(a.length<need||b.length<need)return{ok:false,have:a.length,had:b.length,need,now:a.length?avg(a):null};
  const ma=avg(a),mb=avg(b),sd=Math.sqrt(avg(b.map(x=>(x-mb)*(x-mb))))||0,d=ma-mb;return{ok:true,now:ma,was:mb,d,n:a.length,m:b.length,flat:Math.abs(d)<Math.max(sd*.35,Math.abs(mb)*.03)};}
/* ---------- 함께 움직인 것 (상관) ----------
   · 순위상관 + 섞어 보기 1,000번으로 우연일 확률을 구하고, 여러 쌍을 본 만큼 기준을 엄격하게(BH 5%)
   · 14쌍 미만이면 말하지 않는다 · 원인이라고 말하지 않는다 */
const PAIRS=[["sleep","step",0,"많이 잔 날","걸음도 많았어요","걸음은 오히려 적었어요"],["sleep","cond",0,"많이 잔 날","컨디션도 좋았어요","컨디션은 오히려 낮았어요"],["sleep","hrv",0,"많이 잔 날","심박 변이도도 높았어요","심박 변이도는 낮았어요"],["step","sleep",1,"많이 걸은 날","그날 밤 더 오래 잤어요","그날 밤 잠은 짧았어요"],["ex","sleep",1,"운동을 오래 한 날","그날 밤 더 오래 잤어요","그날 밤 잠은 짧았어요"],["rhr","cond",0,"안정 심박이 높은 날","컨디션도 높았어요","컨디션은 낮았어요"],["step","cond",0,"많이 걸은 날","컨디션도 좋았어요","컨디션은 낮았어요"],["water","cond",0,"물을 많이 마신 날","컨디션도 좋았어요","컨디션은 낮았어요"],["hrv","step",0,"심박 변이도가 높은 날","걸음도 많았어요","걸음은 적었어요"]];
const ranks=a=>{const s=a.map((v,i)=>[v,i]).sort((x,y)=>x[0]-y[0]),r=[];for(let i=0;i<s.length;){let j=i;while(j<s.length&&s[j][0]===s[i][0])j++;for(let k=i;k<j;k++)r[s[k][1]]=(i+j-1)/2;i=j;}return r;};
function corr(x,y){const mx=avg(x),my=avg(y);let a=0,b=0,c=0;for(let i=0;i<x.length;i++){const p=x[i]-mx,q=y[i]-my;a+=p*q;b+=p*p;c+=q*q;}return b&&c?a/Math.sqrt(b*c):0;}
function patterns(n){n=n||90;const out=[];let seed=12345;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;
  PAIRS.forEach(([a,b,lag,w,p,q])=>{const X=[],Y=[];for(let i=1;i<=n;i++){const d=addDays(TODAY,-i),x=MET[a].f(d),y=MET[b].f(addDays(d,lag));if(x!=null&&y!=null){X.push(x);Y.push(y);}}
    if(X.length<14)return;const rx=ranks(X),ry=ranks(Y),r=corr(rx,ry);let hit=0;const z=ry.slice();for(let t=0;t<1000;t++){for(let i=z.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[z[i],z[j]]=[z[j],z[i]];}if(Math.abs(corr(rx,z))>=Math.abs(r)-1e-9)hit++;}
    out.push({a,b,r,n:X.length,p:(hit+1)/1001,text:w+" "+(r>0?p:q)});});
  out.sort((x,y)=>x.p-y.p);let cut=-1;out.forEach((o,i)=>{if(o.p<=.05*(i+1)/out.length)cut=i;});return{tested:out.length,found:out.filter((o,i)=>i<=cut&&Math.abs(o.r)>=.3)};}
/* ---------- 체중 ----------
   · 하루 값이 아니라 7일 평균으로 본다 · 28일 기울기로 감량기·유지기·증량기를 나눈다
   · 예상은 8번·21일 넘게 쌓였을 때만, 범위로 · 일주일 0.9kg(2파운드)보다 빠른 길은 만들지 않는다 */
let BLOG=null;
function bodyLog(){if(BLOG)return BLOG;BLOG=jget("ys_body",{});Object.keys(BLOG).forEach(d=>{const b=BLOG[d];if(!/^\d{4}-\d\d-\d\d$/.test(d)||!b||!(num(b.kg)>=30&&num(b.kg)<=250))delete BLOG[d];});return BLOG;}
function saveBody(d,kg,fat){const b=bodyLog();b[d]={kg:Math.round(kg*10)/10};if(fat!=null)b[d].fat=Math.round(fat*10)/10;ls("ys_body",JSON.stringify(b));}
function delBody(d){delete bodyLog()[d];ls("ys_body",JSON.stringify(BLOG));}
const bodyCfg=()=>jget("ys_bodycfg",{});
const smooth=(d,k)=>{const v=span(d,7).map(x=>{const b=bodyLog()[x];return b?b[k||"kg"]:null;}).filter(x=>x!=null);return v.length?avg(v):null;};
function slope(k,n){const P=[];for(let i=0;i<n;i++){const b=bodyLog()[addDays(TODAY,-i)];if(b&&b[k]!=null)P.push([-i,b[k]]);}if(P.length<4)return null;const mx=avg(P.map(p=>p[0])),my=avg(P.map(p=>p[1]));let a=0,b=0;P.forEach(([x,y])=>{a+=(x-mx)*(y-my);b+=(x-mx)*(x-mx);});if(!b)return null;const m=a/b,res=Math.sqrt(P.reduce((s,[x,y])=>s+Math.pow(y-my-m*(x-mx),2),0)/Math.max(1,P.length-2));return{wk:m*7,se:res/Math.sqrt(b)*7,n:P.length,days:P[0][0]-P[P.length-1][0]};}
function weightState(){const now=smooth(TODAY)??smooth(addDays(TODAY,-7)),s=slope("kg",28);if(now==null)return{none:true};const o={now,fat:smooth(TODAY,"fat"),s};
  if(!s||s.n<6||s.days<13){o.phase="기록 쌓는 중";o.why="2주 동안 6번 넘게 기록하면 흐름을 알려 드려요";return o;}const pc=s.wk/now*100;o.pc=pc;o.phase=Math.abs(pc)<.25?"유지기":pc<0?"감량기":"증량기";o.why="최근 4주 평균 일주일에 "+(s.wk>0?"+":"")+(Math.round(s.wk*100)/100)+"kg";o.fast=pc<-1;
  const g=bodyCfg().goal;if(g&&s.n>=8&&s.days>=21&&Math.abs(g-now)>.3){const v=clamp(s.wk,-.9,.9),lo=v-2*s.se,hi=v+2*s.se,need=g-now;if(v*need>0&&Math.abs(v)>.05){const w=[need/lo,need/hi].map(x=>x>0&&isFinite(x)?x:Infinity).sort((a,b)=>a-b);o.path=[Math.max(1,Math.round(Math.max(w[0],Math.abs(need)/.9))),w[1]===Infinity||w[1]>104?null:Math.round(w[1])];}}return o;}
/* 목표 체중 확인: 키를 알면 BMI 18.5 아래는 받지 않는다 */
function goalCheck(kg,cm){if(!(kg>=30&&kg<=250))return"30~250kg 사이로 적어 주세요";if(!cm)return"키도 함께 적어 주세요. 저체중 목표를 막는 데만 써요";if(!(cm>=120&&cm<=220))return"키는 120~220cm 사이로 적어 주세요";if(cm&&kg/Math.pow(cm/100,2)<18.5)return"이 키에서는 저체중 범위라 목표로 둘 수 없어요. 고민이 있다면 의사나 영양사와 상의해 주세요";return"";}
/* ---------- 말하듯 기록 (기기 안에서만 풀이) ---------- */
const FOOD=[["어묵국",600,251,34,18,4.5,1],["만둣국",700,434,48,21,17,1],["떡만둣국",700,625,111,20,11,1],["소고기육개장",700,340,21,22,19,1],["콩나물해장국",700,223,12,24,9,1],["소머리국밥",800,632,18,76,29,1],["순대국",800,540,17,44,33,1],["선짓국",800,337,11,51,10,1],["갈비탕",600,237,8,27,11,1],["곰탕",700,580,7,70,30,1],["내장탕",700,547,14,55,30,1],["알탕",700,426,12,67,13,1],["추어탕",700,341,20,25,18,1],["삼계탕",1000,918,41,115,33,1],["김치찌개",400,243,12,15,15,1],["된장찌개",400,145,14,12,5,1],["순두부찌개",400,200,8,14,12,1],["청국장찌개",400,272,10,22,16,1],["동태찌개",800,368,10,46,16,1],["쫄면",450,602,110,18,10,1],["비빔국수",550,618,110,19,12,1],["비빔냉면",550,623,122,20,6,1],["막국수",550,600,115,21,6,1],["자장면",650,797,134,20,20,1],["간자장",650,825,134,22,22,1],["우동",700,422,74,13,8,1],["물냉면",800,552,113,16,4.1,1],["콩국수",800,667,112,31,11,1],["해물칼국수",900,628,124,23,4.6,1],["짬뽕",1000,688,101,28,19,1],["김밥",200,318,58,7,7,1],["김치김밥",250,345,61,11,7,1],["소고기김밥",250,401,63,16,10,1],["참치김밥",250,418,61,15,13,1],["참치마요네즈 삼각김밥",100,172,32,4,3.2,1],["유부초밥",250,446,82,13,8,1],["모듬초밥",300,462,76,25,6,1],["알밥",400,619,117,15,10,1],["볶음밥",400,773,113,19,28,1],["새우볶음밥",400,700,113,18,20,1],["김치볶음밥",500,755,120,23,20,1],["오므라이스",450,730,113,22,22,1],["비빔밥",500,707,115,20,19,1],["불고기덮밥",500,669,102,29,16,1],["오징어덮밥",500,680,107,32,14,1],["자장밥",500,742,120,15,22,1],["제육덮밥",500,782,116,30,22,1],["참치덮밥",500,679,103,29,17,1],["카레라이스",500,672,126,14,13,1],["회덮밥",500,683,103,30,17,1],["잡채밥",650,885,160,20,19,1],["팥죽",600,498,98,18,4,1],["호박죽",600,443,89,7,6,1],["소고기버섯죽",800,578,109,19,8,1],["전복죽",800,591,114,13,9,1],["인절미",100,221,45,2,2,1],["백설기",100,228,53,4,0,1],["물만두",120,157,19,7,6,1],["군만두",250,685,88,18,29,1],["고기만두",250,452,49,16,21,1],["김치만두",250,421,58,16,14,1],["새우튀김",100,301,26,9,18,1],["오징어튀김",100,308,24,12,18,1],["닭꼬치",70,177,13,12,9,1],["배추김치",50,19,3,1,1,1],["떡볶이",200,304,61,8,4,1],["찹쌀도넛",70,207,40,4,4,1],["햄치즈샌드위치",200,437,50,15,20,1],["족발",150,394,6,39,24,1],["순대",300,542,58,20,26,1],["육회",150,230,14,22,9,1],["고추잡채",200,257,26,11,12,1],["깐풍기",200,589,38,26,37,1],["뼈다귀해장국",1000,714,23,75,36,2],["햄버거",200,482,55,23,19,2],["치킨버거",200,513,53,21,24,2],["쌀밥",210,307,68,6,0.5,3],["현미밥",210,320,65,7,1.5,3],["라면",120,500,80,11,17,3],["닭가슴살",100,165,0,31,3.6,3]];
const FALT={"밥":"쌀밥","공기밥":"쌀밥","흰밥":"쌀밥","짜장면":"자장면","짜장밥":"자장밥","냉면":"물냉면","칼국수":"해물칼국수","초밥":"모듬초밥","삼각김밥":"참치마요네즈 삼각김밥","육개장":"소고기육개장","순댓국":"순대국","국밥":"순대국","샌드위치":"햄치즈샌드위치","제육":"제육덮밥","카레":"카레라이스","카레밥":"카레라이스","만두":"고기만두","순두부":"순두부찌개","김치":"배추김치","뼈해장국":"뼈다귀해장국","해장국":"콩나물해장국","감자탕":"뼈다귀해장국"};
const KN={"반":.5,"한":1,"하나":1,"두":2,"둘":2,"세":3,"셋":3,"네":4,"넷":4,"다섯":5,"여섯":6,"일곱":7,"여덟":8};
const kn=s=>s==null?null:KN[s]!=null?KN[s]:num(s);
const NUMR="(반|한|하나|두|둘|세|셋|네|넷|다섯|여섯|일곱|여덟|\\d+(?:\\.\\d+)?)";
const DANGER=/가슴.{0,6}(아프|아파|통증|조여|답답)|숨.{0,4}(안 쉬|못 쉬|쉬기 힘|막혀|차서)|호흡.{0,3}곤란|실신|기절|의식.{0,3}(없|잃)|한쪽.{0,8}(마비|힘이 안|힘이 빠|저려)|말이 어눌|피를 토/;
const STOP=/^(오늘|어제|아까|방금|지금|아침|점심|저녁|야식|간식|식사|식단|밥|그리고|또|조금|많이|같이|친구|가족|혼자|맛있|배부|그냥|대충|간단|나는|제가|내가|기록|해줘|그릇|공기|인분|한잔|정도|메뉴|운동|잔|컵|개|반|한|두|세|네|나서|후|뒤|전)|(먹었|먹음|먹고|먹은|먹어|먹다|마셨|마심|마셔|했어|했다|했음|이야|이요|예요|이에요|어요|았어|었어|았다|었다)/;
const CARE=/죽고 싶|죽고싶|자해|사라지고 싶|살기 싫|극단적/;
function parseLog(txt,now){const src=str(txt).trim(),o={src,foods:[],unknown:[],slot:null,adds:[]};if(!src)return o;if(CARE.test(src)){o.care=true;return o;}if(DANGER.test(src)){o.danger=true;return o;}
  let s=" "+src.replace(/[!?~]/g," ")+" ";const h=(now||new Date()).getHours();
  o.slot=/아침/.test(s)?"breakfast":/점심/.test(s)?"lunch":/저녁|야식/.test(s)?"dinner":null;const nega=/안 (마셨|마심|먹었)|못 (마셨|먹었)/.test(s);
  const eat=(re,fn)=>{s=s.replace(re,(...m)=>{const r=fn(m);return r===false?m[0]:" ";});};
  eat(new RegExp("(?:체중|몸무게)[은는이가]?\\s*(\\d{2,3}(?:\\.\\d+)?)\\s*(?:kg|킬로(?:그램)?)?","i"),m=>{const v=+m[1];if(v<30||v>250)return false;o.adds.push({k:"kg",v,t:"체중 "+v+"kg"});});
  eat(/체지방(?:률)?[은는이가]?\s*(\d{1,2}(?:\.\d+)?)\s*(?:%|퍼센트|프로)?/,m=>{const v=+m[1];if(v<3||v>70)return false;o.adds.push({k:"fat",v,t:"체지방률 "+v+"%"});});
  if(!nega){eat(new RegExp("(물|커피|아메리카노|라떼|소주|맥주|와인|위스키|막걸리)[을를은는도]?\\s*"+NUMR+"\\s*(잔|컵|병)","g"),m=>{const n=kn(m[2]);if(!n)return false;if(m[1]==="물")o.adds.push({k:"water",v:Math.round(n),t:"물 "+Math.round(n)+"잔"});else if(/커피|아메리카노|라떼/.test(m[1]))o.adds.push({k:"coffee",v:Math.round(n),t:"커피 "+Math.round(n)+"잔"});else{if(m[3]==="병"){return false;}o.adds.push({k:"alc",type:m[1],v:Math.round(n),t:m[1]+" "+Math.round(n)+"잔"});}});
    eat(new RegExp("(?:^|\\s)(물|커피)[을를]?\\s*(?:마셨|마심|마셔)","g"),m=>{o.adds.push({k:m[1]==="물"?"water":"coffee",v:1,t:m[1]+" 1잔"});});}
  if(/운동|했어|했다|조졌|걸었|뛰었|스트레칭/.test(s)&&!/운동 ?(안|못)/.test(s)){WORK.forEach(w=>{if(new RegExp("(^|\\s)"+w+"(이랑|랑|[ ,·을를와과도]|\\s|운동|하고|했)").test(s)){o.adds.push({k:"work",v:w,t:w+" 운동"});s=s.replace(w," ");}});if(/달리기|러닝|뛰었|자전거|수영/.test(s))o.adds.push({k:"work",v:"유산소",t:"유산소 운동"});}
  [[/지쳤|지침|녹초|너무 힘들/,1,"지침"],[/피곤|졸려/,2,"피곤"],[/컨디션.{0,4}보통|그저 그/,3,"보통"],[/컨디션.{0,4}(좋|괜찮)|몸이 가벼/,4,"좋음"],[/컨디션.{0,4}최고/,5,"최고"]].some(([re,v,t])=>{if(re.test(s)){o.adds.push({k:"cond",v,t:"컨디션 "+t});s=s.replace(re," ");return true;}return false;});
  const names=FOOD.map(f=>f[0]).concat(Object.keys(FALT)).sort((a,b)=>b.length-a.length);
  if(!nega)names.forEach(n=>{const esc_=n.replace(/ /g,"\\s?");const re=new RegExp("(^|[\\s,·+&]|하고|이랑|랑|와|과|에)"+esc_+"(?=[\\s,·+&]|하고|이랑|랑|와|과|에|을|를|은|는|이|도|만|으로|로|$)(?:[을를은는이도만])?(?:\\s*"+NUMR+"\\s*(인분|그릇|공기|줄|조각|개|접시|마리|봉지?|판)|\\s+(하나|둘|셋|넷)(?=[\\s,.]|$))?");let m;
    while(m=re.exec(s)){const f=FOOD.find(x=>x[0]===(FALT[n]||n));let q=kn(m[2]||m[4])||1;const before=s.slice(Math.max(0,m.index-4),m.index+1);if(!m[2]&&/반\s*$/.test(before))q=.5;if(q>10)q=1;const ex=o.foods.find(x=>x.f===f);if(!ex)o.foods.push({f,q,said:n});s=s.slice(0,m.index)+m[1]+" "+s.slice(m.index+m[0].length);}});
  const ate=/먹|식사|점심|아침|저녁|야식|간식/.test(src);if(ate&&!nega)s.split(/[\s,·+&.]+/).forEach(w=>{w=w.replace(/(이랑|랑|하고|으로|에는|에서|에|[을를은는이가도와과로])$/,"");if(w.length<2||!/[가-힣]/.test(w)||STOP.test(w)||o.unknown.length>=4||o.unknown.includes(w))return;o.unknown.push(w);});
  o.foods.sort((a,b)=>src.replace(/\s/g,"").indexOf(a.said.replace(/\s/g,""))-src.replace(/\s/g,"").indexOf(b.said.replace(/\s/g,"")));
  if((o.foods.length||o.unknown.length)&&!o.slot)o.slot=h<10?"breakfast":h<16?"lunch":"dinner";return o;}
/* 먹은 것 영양: 추정치. 이 기기에만 저장한다 */
function mealsOf(d){return arr(jget("ys_meals",{})[d]).filter(x=>x&&typeof x.n==="string"&&num(x.q)>0);}
function saveMeals(d,list){const m=jget("ys_meals",{});if(list.length)m[d]=list;else delete m[d];const min=addDays(TODAY,-400);Object.keys(m).forEach(k=>{if(k<min)delete m[k];});ls("ys_meals",JSON.stringify(m));}
function nutri(list){const t={kcal:0,c:0,p:0,f:0,n:0,un:0};list.forEach(x=>{const f=FOOD.find(y=>y[0]===x.n);if(!f){t.un++;return;}t.n++;t.kcal+=f[2]*x.q;t.c+=f[3]*x.q;t.p+=f[4]*x.q;t.f+=f[5]*x.q;});return t;}
/* 술: 최근 30일 */
function alc30(){let days=0,g=0,rec=0;for(let i=0;i<30;i++){const x=dayData(addDays(TODAY,-i));if(!x||(addDays(TODAY,-i)!==TODAY&&!S.days[addDays(TODAY,-i)]))continue;rec++;if(x.alcohol.lv){days++;g+=alcGrams(x.alcohol)||0;}}return{days,g,rec};}
/* 위험 신호: 진단이 아니라 '다시 재 보고 상의하기' */
function redFlags(){const o=[],r=[1,2,3].map(i=>metric(addDays(TODAY,-i),"안정심박")),x=[1,2,3].map(i=>metric(addDays(TODAY,-i),"혈중산소"));
  if(r.every(v=>v!=null&&v>100))o.push(["안정 심박이 사흘째 100을 넘었어요",r.map(v=>Math.round(v)).join(" · ")+"bpm"]);if(r.every(v=>v!=null&&v<40))o.push(["안정 심박이 사흘째 40보다 낮아요",r.map(v=>Math.round(v)).join(" · ")+"bpm"]);if(x.filter(v=>v!=null&&v<92).length>=2)o.push(["혈중 산소가 여러 번 낮게 나왔어요",x.filter(v=>v!=null).map(v=>Math.round(v)).join(" · ")+"%"]);return o;}
/* 묻고 답하기 (AI 없이 기기 안에서): "지난달 평균 수면", "이번 주 걸음 제일 많은 날" */
function askLocal(q){const s=str(q),k=/체중|몸무게/.test(s)?"weight":/변이도|HRV/i.test(s)?"hrv":/심박/.test(s)?"rhr":/걸음|걸었|걸은|보행/.test(s)?"step":/에너지|칼로리.*(소비|소모)|소모|소비/.test(s)?"kcal":/운동/.test(s)?"ex":/컨디션/.test(s)?"cond":/물/.test(s)?"water":/잠|수면|잤|잔 (날|시간)/.test(s)?"sleep":null;if(!k)return null;
  const M=MET[k],y=addDays(TODAY,-1);let ids,lab;const dow=(parseYmd(TODAY).getDay()+6)%7,mon=addDays(TODAY,-dow);
  if(/어제/.test(s)){ids=[y];lab="어제";}else if(/오늘/.test(s)){ids=[TODAY];lab="오늘";}else if(/지난 ?주/.test(s)){ids=span(addDays(mon,-1),7);lab="지난주";}else if(/이번 ?주/.test(s)){ids=span(TODAY,dow+1);lab="이번 주";}else if(/지난 ?달/.test(s)){const e=addDays(TODAY.slice(0,8)+"01",-1);ids=span(e,+e.slice(8));lab="지난달";}else if(/이번 ?달/.test(s)){ids=span(TODAY,+TODAY.slice(8));lab="이번 달";}else if(/(6개월|반년|여섯 달)/.test(s)){ids=span(lastDay(k),182);lab="최근 6개월";}else{const m=s.match(/(\d+)\s*(일|주|개월|달)/);const n=m?clamp(+m[1]*({일:1,주:7,개월:30,달:30})[m[2]],1,400):7;ids=span(lastDay(k),n);lab="최근 "+n+"일";}
  if(ids.length>1&&LIVE.includes(k)&&!((/제일|가장|최고|최대|많은 날/.test(s)&&!/적|짧|낮|최저/.test(s))||/합|총|모두/.test(s)))ids=ids.filter(d=>d!==TODAY);
  const P=ids.map(d=>[d,M.f(d)]).filter(x=>x[1]!=null);if(!P.length)return{t:lab+" "+M.n+" 기록이 없어요",n:0,k};const v=P.map(x=>x[1]),note=ids.length>1?ids.length+"일 중 "+P.length+"일 기록 기준":"";
  if(/제일|가장|최고|최대|많은 날/.test(s)&&!/적|짧|낮|최저/.test(s)){const b=P.reduce((a,x)=>x[1]>a[1]?x:a);return{t:lab+" 가장 높은 날은 "+shortDate(b[0])+", "+M.t(b[1])+"예요",note,n:P.length,k};}
  if(/(제일|가장).*(적|짧|낮)|최저|최소/.test(s)){const b=P.reduce((a,x)=>x[1]<a[1]?x:a);return{t:lab+" 가장 낮은 날은 "+shortDate(b[0])+", "+M.t(b[1])+"예요",note,n:P.length,k};}
  if(/합|총|모두/.test(s)&&["step","kcal","ex","water"].includes(k))return{t:lab+" "+M.n+" 합계는 "+M.t(v.reduce((a,x)=>a+x,0))+"예요",note,n:P.length,k};
  return{t:lab+(ids.length>1?" 평균 ":" ")+M.n+(/[심동분]$/.test(M.n)?"은":"은(는)").replace("은(는)",josa(M.n,"은","는").slice(M.n.length))+" "+M.t(avg(v))+"예요",note,n:P.length,k};}
/* 이번 주 운동 계획: 횟수·피할 부위·오늘 컨디션만으로 만드는 단순한 배치 */
const wcfg=()=>{const w=jget("ys_work",{});return Object.assign({},w,{avoid:arr(w.avoid)});};
function weekPlan(){const n=goal("work"),av=wcfg().avoid,dow=(parseYmd(TODAY).getDay()+6)%7,mon=addDays(TODAY,-dow),ids=span(addDays(mon,6),7);const done=ids.filter(d=>d<=TODAY).filter(d=>{const x=dayData(d);return x&&x.workout.some(w=>w!=="스트레칭");});
  const POOL=[["하체","무릎"],["등","어깨"],["가슴","손목"],["어깨","어깨"],["유산소","무릎"]].filter(x=>!av.includes(x[1])&&!(x[0]==="등"&&av.includes("손목")));if(!POOL.length)POOL.push(["스트레칭",""]);
  let left=Math.max(0,n-done.length),rest=ids.filter(d=>d>=TODAY&&!done.includes(d)),low=SCORE.condition(TODAY).score;if(low!=null&&low<55)rest=rest.filter(d=>d!==TODAY);const pick=[];rest.forEach((d,i)=>{if(left>0&&(i%2===0||rest.length-i<=left)&&pick.length<left)pick.push(d);});
  const used={};done.forEach(d=>dayData(d).workout.forEach(w=>used[w]=1));let j=0;const order=POOL.filter(x=>!used[x[0]]).concat(POOL.filter(x=>used[x[0]]));
  return{n,done:done.length,low:low!=null&&low<55,days:ids.map(d=>{const x=dayData(d);return{d,done:done.includes(d),w:done.includes(d)?x.workout.join(" · "):pick.includes(d)?order[j++%order.length][0]:""};})};}
/* 목표 진행: 이번 주 지금까지 → 남은 날도 같은 비율이면 */
function goalPace(){const dow=(parseYmd(TODAY).getDay()+6)%7,mon=addDays(TODAY,-dow),ids=span(TODAY,dow+1),past=ids.filter(d=>d<TODAY);const o={};
  const hit=(k,g)=>{const p=past.map(MET[k].f).filter(x=>x!=null),h=p.filter(x=>x>=g).length,t=MET[k].f(TODAY),th=t!=null&&t>=g?1:0;const base=vals(k,span(addDays(TODAY,-1),28)),rate=base.length>=14?base.filter(x=>x>=g).length/base.length:null;const left=7-ids.length+(th?0:1);return{hit:h+th,seen:p.length+(t!=null?1:0),exp:rate==null?null:Math.round(h+th+rate*left),rate,n:base.length};};o.step=hit("step",goal("step"));o.water=hit("water",goal("water"));o.sleep=hit("sleep",420);return o;}
/* 내보내기·되돌리기 */
const DKEYS=["ys_hist","ys_body","ys_bodycfg","ys_meals","ys_goal","ys_work","ys_supps"];
const dump=()=>JSON.stringify({app:"KORA",v:1,at:ymd(new Date()),data:DKEYS.reduce((o,k)=>{const v=ls(k);if(v)o[k]=JSON.parse(v);return o;},{})});
function restore(t){let j;try{j=JSON.parse(t);}catch(e){return"파일을 읽지 못했어요";}if(!j||j.app!=="KORA"||!j.data)return"KORA 백업 파일이 아니에요";
  const bad=DKEYS.some(k=>j.data[k]!=null&&typeof j.data[k]!=="object");if(bad)return"파일 내용이 맞지 않아요";const cur=hist();DKEYS.forEach(k=>{const v=j.data[k];if(v==null)return;if(k==="ys_hist"){if(v.v===1&&v.d&&v.s){cur.d=Object.assign({},v.d,cur.d);cur.s=Object.assign({},v.s,cur.s);ls(k,JSON.stringify(cur));HIST=null;}}else if(k==="ys_body"||k==="ys_meals"){ls(k,JSON.stringify(Object.assign({},v,jget(k,{}))));}else ls(k,JSON.stringify(v));});BLOG=null;return"";}

/* =====================================================================
   이동 엔진 — 탭 · 화면(page) · 시트(sheet) · 대화(chat)를 한 줄로 쌓는다
   · 열 때마다 방문 기록을 하나씩 남겨서 아이폰 가장자리 밀기·뒤로 버튼이 '맨 위 것 하나'만 닫는다
   · 아이폰이 직접 넘김 움직임을 보여 준 경우(hasUAVisualTransition)에는 앱 움직임을 생략한다(두 번 움직이는 문제)
   · 화면은 먼저 닫고 방문 기록은 뒤따라 정리한다. 정리 중에 새로 열면 차례를 기다린다(빠르게 눌러도 안 꼬임)
   ===================================================================== */
const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches||ls("ys_motion")==="off";
const EASE="cubic-bezier(.32,.72,0,1)";
const T_PAGE=400,T_SHEET=380;
const layers=[];                       // [{type,id,el,shade,close}]
let tab="home",flying=false,flyT=null,tries=0,wantSync=false,due=[],popT=-1e4;   // popT: 뒤로 가기로 화면을 닫은 때 · due: 우리가 부른 뒤로 가기 중 아직 도착하지 않은 것
const topLayer=()=>layers[layers.length-1]||null;
const underEl=()=>{for(let i=layers.length-2;i>=0;i--)if(layers[i].type==="page")return layers[i].el;return $("root");};
/* 부드러운 이동: 손을 놓은 자리·속도에서 이어서 끝까지 */
function glide(el,tf,ms,done){if(!el){done&&done();return;}
  clearTimeout(el.__gt);if(el.__ge)el.removeEventListener("transitionend",el.__ge);
  if(RM()||!ms){el.style.transition="none";el.style.transform=tf;el.__ge=null;done&&done();return;}
  let fin=false;const end=e=>{if(e&&(e.target!==el||e.propertyName!=="transform"))return;if(fin)return;fin=true;clearTimeout(el.__gt);el.removeEventListener("transitionend",end);el.__ge=null;done&&done();};
  void el.offsetWidth;el.style.transition="transform "+ms+"ms "+EASE;el.style.transform=tf;el.__ge=end;el.addEventListener("transitionend",end);el.__gt=setTimeout(()=>end(),ms+80);}
function fade(el,to,ms){if(!el)return;el.style.transition=RM()||!ms?"none":"opacity "+ms+"ms linear";el.style.opacity=to;}
/* 방문 기록: 여러 번 밀고 당기는 대신 '지금 겹 수'에 한 번에 맞춘다.
   사파리는 뒤로 가기를 연달아 부르면 일부를 무시하므로, 한 번 이동이 끝난 뒤에만 다음 이동을 한다 */
const depth=()=>history.state&&typeof history.state.d==="number"?history.state.d:0;
function sync(){if(flying)return;const want=layers.length;let cur=depth();
  if(cur>want){if(tries>4){tries=0;try{history.replaceState({d:want},"",hashNow());}catch(e){}return;}tries++;flying=true;clearTimeout(flyT);flyT=setTimeout(land,1500);due.push({t:performance.now(),again:tries>1});history.go(want-cur);return;}
  tries=0;try{while(cur<want){history.pushState({d:cur+1},"","#"+(cur<0?tab:layers[cur].id));cur++;}if(location.hash!==hashNow())history.replaceState({d:cur},"",hashNow());}catch(e){/* 사파리 30초 100번 제한: 화면은 그대로 두고 다음 기회에 맞춘다 */}}
function land(){clearTimeout(flyT);flying=false;sync();}
function later(){if(wantSync)return;wantSync=true;queueMicrotask(()=>{wantSync=false;sync();});}
window.addEventListener("popstate",e=>{
  while(due.length&&performance.now()-due[0].t>4000)due.shift();
  const own=due.shift();                       // 늦게 도착한 우리 것이면 사람이 누른 '뒤로'로 치지 않는다
  if(e.state&&e.state.d===-1){                 // 받침 칸까지 내려옴
    if(own&&own.again)land();
    else if(layers.length){popT=performance.now();popLayer(!e.hasUAVisualTransition);land();}   // 화면이 열려 있으면 앱을 나가지 않고 맨 위만 닫는다
    else if(flying||performance.now()-popT<400)land();else history.back();   /* 방금 닫은 화면에 이어진 겹친 뒤로 가기로는 나가지 않는다 */ // 첫 화면에서 뒤로: 원래대로 앱을 나간다
    return;}
  if(flying||own&&e.state){land();return;}
  if(!e.state||typeof e.state.d!=="number"){openHash(location.hash);return;}   // 밖에서 주소만 바뀐 경우
  const d=e.state.d;
  if(d<layers.length){popT=performance.now();while(layers.length>d+1)popLayer(false);popLayer(!e.hasUAVisualTransition);}
  else if(d>layers.length){const id=(location.hash||"").slice(1);if(d===layers.length+1&&PAGES[id])mountPage(id,!e.hasUAVisualTransition);}
  later();
});
function hashNow(){const l=topLayer();return"#"+(l?l.id:tab);}
/* 맨 위만 만질 수 있게 */
function syncInert(){const t=topLayer();const on=t?t.el:$("root");
  [$("root"),$("sheet"),$("aiView")].concat([...document.querySelectorAll(".page")]).forEach(x=>{if(!x)return;const off=x!==on;x.inert=off;if(off)x.setAttribute("aria-hidden","true");else x.removeAttribute("aria-hidden");});
  document.documentElement.classList.toggle("layered",layers.length>0);}
/* 화면 열기 */
function go(id,src){if(["home","plan","body","me"].includes(id)){setTab(id);return;}
  const p=PAGES[id];if(!p)return;const t=topLayer();if(t&&t.id===id)return;
  if(t&&t.type!=="page"){closeAll();}            // 시트·대화 위에서는 먼저 정리하고 연다
  mountPage(id,true,src);later();}
function mountPage(id,anim,src){const p=PAGES[id],ex=exG(id);if(ex&&!src&&!layers.length)src=srcOf(id);if(src&&!(src.closest&&src.closest("#root")))src=null;
  const shade=document.createElement("div");shade.className="shade";
  const el=document.createElement("section");el.className="page"+(ex?" ex g-"+ex:"");if(ex==="sleep")el.setAttribute("data-theme","dark");el.id="p-"+id;el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",p.title);
  el.innerHTML='<div class="scroll" data-scroll><header class="bar"><button class="ib" data-back aria-label="'+(ex?"닫기":"뒤로")+'">'+(ex?ico("x"):ico("chev","flip"))+'</button><b class="bar-t">'+esc(p.title)+'</b><span class="bar-r">'+(p.right?p.right():"")+'</span></header><div class="body" id="'+(p.vid||"b-"+id)+'"></div></div>';
  const layer={type:"page",id,el,shade,ex:!!ex,focus:document.activeElement};
  const base=layers.length?layers[layers.length-1].el:$("root");
  $("stackRoot").appendChild(shade);$("stackRoot").appendChild(el);layers.push(layer);
  bindScroller(el.firstChild);renderPage(id);syncInert();if(anim)freshen(el);
  hands();const grow=ex&&layers.length===1;layer.flat=grow;if(grow){shade.style.opacity="0";if(anim&&!RM()&&el.animate){if(src)expandIn(layer,src);else{layer.an=[el.animate([{opacity:0},{opacity:1}],{duration:220})];layer.an[0].finished.then(()=>{layer.an=null;},()=>{});}}}
  else if(anim&&!RM()){el.style.transform="translate3d(100%,0,0)";shade.style.opacity="0";
    glide(el,"translate3d(0,0,0)",T_PAGE,()=>{el.style.transform="";el.style.transition="";});glide(base,"translate3d(-24%,0,0)",T_PAGE);fade(shade,"1",T_PAGE);}
  else{base.style.transition="none";base.style.transform=RM()?"":"translate3d(-24%,0,0)";shade.style.opacity="1";}
  el.querySelector("[data-back]").focus({preventScroll:true});ai(id);}
function openSheet(title,html){const s=$("sheet");const l=layers.find(x=>x.type==="sheet");sheetFn=null;
  $("sheetTitle").textContent=title;$("sheetBody").innerHTML=html;$("sheetBody").scrollTop=0;
  if(l)return;
  const f=document.activeElement;layers.push({type:"sheet",id:"sheet",el:s,shade:$("scrim"),focus:f});
  s.classList.add("on");$("scrim").classList.add("on");
  if(!RM()){s.style.transition="none";s.style.transform="translate3d(0,100%,0)";$("scrim").style.opacity="0";}
  glide(s,"translate3d(0,0,0)",T_SHEET);fade($("scrim"),"1",T_SHEET*.7);syncInert();later();$("sheetClose").focus({preventScroll:true});}
function closeSheet(){if(topLayer()&&topLayer().type==="sheet")back();}
/* 대화 화면(ai.js)도 같은 줄에 선다 */
function chatLayer(el,hide){layers.push({type:"chat",id:"kora",el,close:hide,focus:document.activeElement});syncInert();later();}
/* 닫기 */
function back(ms){if(!layers.length)return;popLayer(true,ms);later();}
function closeAll(){while(layers.length)popLayer(false);later();}
function popLayer(anim,ms){const l=layers.pop();if(!l)return;const below=topLayer();
  if(l.type==="page"){const base=below?below.el:$("root");let gone=false;
    const done=()=>{if(gone)return;gone=true;l.el.remove();l.shade.remove();};
    if(anim&&!RM()&&l.flat&&!ms){clearTimeout(base.__gt);base.style.transition="";base.style.transform="";if(below)renderPage(below.id);else renderTab(tab);expandOut(l,done);PAGES[l.id].left&&PAGES[l.id].left();syncInert();const f=l.focus&&l.focus.isConnected?l.focus:srcOf(l.id);if(f&&f.focus)try{f.focus({preventScroll:true});}catch(e){}return;}
    if(anim&&!RM()){(l.an||[]).forEach(a=>a.cancel());const d=ms||T_PAGE*.9;l.el.style.pointerEvents="none";glide(l.el,"translate3d(100%,0,0)",d,done);glide(base,"translate3d(0,0,0)",d,()=>{if(!layers.some(x=>x.type==="page"&&x.el!==base)||topLayer()&&topLayer().el===base||base===$("root")&&!layers.length){base.style.transform="";base.style.transition="";}});fade(l.shade,"0",d);}
    else{done();clearTimeout(base.__gt);base.style.transition="";base.style.transform="";}
    PAGES[l.id]&&PAGES[l.id].left&&PAGES[l.id].left();
    if(below)renderPage(below.id);else renderTab(tab);
  }else if(l.type==="sheet"){sheetFn=null;const s=l.el;const done=()=>{if(!layers.includes(l)&&!layers.some(x=>x.type==="sheet")){s.classList.remove("on");$("scrim").classList.remove("on");$("sheetBody").textContent="";s.style.transform="";s.style.transition="";}};
    if(anim&&!RM()){glide(s,"translate3d(0,100%,0)",ms||T_SHEET*.8,done);fade($("scrim"),"0",ms||T_SHEET*.7);}else{clearTimeout(s.__gt);done();}
    if(document.activeElement&&s.contains(document.activeElement))document.activeElement.blur();
  }else if(l.close)l.close(anim);
  syncInert();const f=l.focus;if(f&&f.isConnected&&f.focus&&f!==document.body)try{f.focus({preventScroll:true});}catch(e){}}
/* 탭 */
const TABS=[["home","오늘","home"],["plan","일정","cal"],["body","몸","heart"],["me","나","user"]];
function setTab(id,quiet){if(layers.length)closeAll();
  if(id===tab&&!quiet){const s=$("v-"+vid(id)).closest("[data-scroll]");s.scrollTo({top:0,behavior:RM()?"auto":"smooth"});return;}
  const from=TABS.findIndex(t=>t[0]===tab),to=TABS.findIndex(t=>t[0]===id);tab=id;
  later();
  document.querySelectorAll(".tabv").forEach(v=>{const on=v.dataset.view===id;v.classList.toggle("on",on);v.setAttribute("aria-hidden",on?"false":"true");v.inert=!on;
    if(on&&!quiet&&!RM()&&v.animate)v.firstElementChild.animate([{opacity:0,transform:"translate3d("+(to>from?14:-14)+"px,0,0)"},{opacity:1,transform:"none"}],{duration:260,easing:EASE});});
  document.querySelectorAll("#tabs [data-tab]").forEach(a=>{const on=a.dataset.tab===id;a.classList.toggle("on",on);a.setAttribute("aria-selected",on?"true":"false");});
  movePill(quiet);renderTab(id);skyScroll();ai(id);}
const vid=t=>t==="body"?"health":t;
function movePill(now){const p=$("tabPill"),a=document.querySelector("#tabs .on");if(!p||!a)return;if(now)p.style.transition="none";
  p.style.width=a.offsetWidth+"px";p.style.transform="translate3d("+a.offsetLeft+"px,0,0)";if(now){void p.offsetWidth;p.style.transition="";}}
/* 예전 주소(#sleep·#brief 등)와 알림 링크도 그대로 열린다 */
const OLD={today:"home",stats:"body",health:"body",sleep:"sleep",log:"log",brief:"inbox",archive:"inbox",me:"me",ai:"ai",kora:"home",sheet:"home"};
function openHash(h){let id=(h||"").replace("#","");id=OLD[id]||id;
  try{history.replaceState({d:0},"","#"+tab);}catch(e){}
  if(PAGES[id]){if(layers.length)closeAll();go(id);}
  else setTab(["home","plan","body","me"].includes(id)?id:"home",tab===id);}
/* ai.js가 지금 화면을 알 수 있게 */
function aiName(id){return({body:"health",inbox:"brief",ai:"me",home:"home"})[id]||"";}
function viewNow(){const l=[...layers].reverse().find(x=>x.type==="page");return l?l.id:tab;}
function ai(id){const n=aiName(id);if(n&&window.AIP)try{window.AIP.afterRender(n);}catch(e){}}

const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes();};
/* ---------- 하루 풍경 ----------
   배경 여섯 장(밤·푸른 새벽·해돋이·낮·늦은 오후·노을)을 시각에 맞춰 겹쳐 바꾼다. 해 뜨고 지는 시각은 서울 기준으로 날짜마다 계산 */
const SKN=["night","pre","dawn","noon","gold","dusk"],SKAC=[[176,206,255],[208,208,255],[255,214,190],[222,244,190],[255,202,130],[255,178,122]],SKTOP=[[13,24,46],[40,64,112],[88,92,112],[80,102,128],[74,92,106],[84,82,122]],SKFIX={dawn:0,noon:1,dusk:2,night:3};
let sunK="",sunV=null;
function sun(){if(sunK===TODAY)return sunV;const d=parseYmd(TODAY),q=Math.PI/180,T=(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),3)/864e5+2440587.5-2451545)/36525,L=(280.46646+T*36000.76983)%360,M=(357.52911+T*35999.05029)*q,e=.016708634-T*.000042037,lam=(L+Math.sin(M)*(1.914602-T*.004817)+Math.sin(2*M)*.019993+Math.sin(3*M)*.000289-.00569)*q,ep=(23.43929-T*.0130042+.00256*Math.cos((125.04-1934.136*T)*q))*q,dc=Math.asin(Math.sin(ep)*Math.sin(lam)),y=Math.tan(ep/2)**2,l=L*q,eq=4/q*(y*Math.sin(2*l)-2*e*Math.sin(M)+4*e*y*Math.sin(M)*Math.cos(2*l)-.5*y*y*Math.sin(4*l)-1.25*e*e*Math.sin(2*M)),la=37.5665*q,ha=Math.acos((Math.cos(90.833*q)-Math.sin(la)*Math.sin(dc))/(Math.cos(la)*Math.cos(dc)))/q,mid=1260-4*126.978-eq;sunK=TODAY;return sunV={r:Math.round(mid-4*ha),s:Math.round(mid+4*ha)};}
const skyMode=()=>{const m=ls("ys_sky");return m in SKFIX?m:"auto";};
function skyAt(t){const{r,s}=sun(),m=skyMode();if(m!=="auto")t=[r,Math.round((r+s)/2),s,s+200][SKFIX[m]];
  const K=[[r-135,0],[r-70,1],[r,2],[r+135,3],[s-160,3],[s-58,4],[s,5],[s+50,1],[s+118,0]],o=[0,0,0,0,0,0];let i=0;while(i<K.length&&K[i][0]<=t)i++;
  const a=K[i-1]||K[0],b=K[i]||K[K.length-1],lo=i===0?0:a[1],hi=i>=K.length?0:b[1],f=i===0||i>=K.length?0:(t-a[0])/(b[0]-a[0]);
  if(hi>lo){o[lo]=1;o[hi]=f;}else{o[hi]=1;if(lo!==hi)o[lo]=1-f;}
  const mx=T=>T[lo].map((v,j)=>Math.round(v+(T[hi][j]-v)*f));return{o,ac:"rgb("+mx(SKAC)+")",top:"rgb("+mx(SKTOP)+")",dark:m==="auto"?t<r-20||t>s+40:m==="night"};}
let skyT=null;
/* live: 손가락으로 끄는 동안. 이때는 첫 화면의 색만 바꾸고, 멈추면 앱 전체에 맞춘다 */
function paintSky(t,live){const k=skyAt(t);skyT=t;document.querySelectorAll("#sky [data-k]").forEach(e=>{const v=k.o[+e.dataset.k];e.style.opacity=v;e.style.visibility=v>.002?"visible":"hidden";});$("root").style.setProperty("--accent",k.ac);
  if(!live){const R=document.documentElement;R.style.setProperty("--accent",k.ac);R.style.setProperty("--top",k.top);$("themeColor").setAttribute("content",k.top);}}
function skyScroll(){const v=document.querySelector(".tabv.on .scroll"),k=tab==="home"?clamp((v?v.scrollTop:0)/240,0,1):1;$("skyS").style.opacity=(k*.85).toFixed(3);$("skyD").style.opacity=(k*(tab==="home"?.5:.55)).toFixed(3);}

/* ---------- 손가락 ---------- */
/* 화면 어디서든 오른쪽으로 밀면 뒤로. 맨 왼쪽 24px은 아이폰 기본 제스처에 양보한다 */
(()=>{let g=null;
  const hs=(n,root)=>{while(n&&n!==root){if(n.dataset&&n.dataset.hs!=null)return true;n=n.parentElement;}return false;};
  document.addEventListener("touchstart",e=>{g=null;if(e.touches.length!==1)return;const l=topLayer();if(!l||l.type!=="page")return;
    const t=e.touches[0];if(t.clientX<24||!(l.el.contains(e.target)||e.target.id==="stackRoot")||hs(e.target,l.el)||e.target===document.activeElement&&/INPUT|TEXTAREA/.test(e.target.tagName))return;
    g={l,x:t.clientX,y:t.clientY,dx:0,on:false,lt:e.timeStamp,lx:t.clientX,v:0};},{passive:true});
  document.addEventListener("touchmove",e=>{if(!g)return;if(e.touches.length!==1||topLayer()!==g.l){cancel();return;}
    const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
    if(!g.on){if(Math.abs(dy)>10&&Math.abs(dy)>=Math.abs(dx)||dx<-8){g=null;return;}if(dx<10||dx<Math.abs(dy)*1.3)return;g.on=true;g.x+=10;(g.l.an||[]).forEach(a=>a.cancel());g.l.an=null;document.documentElement.classList.add("dragging");}
    if(e.cancelable)e.preventDefault();
    const dt=Math.max(1,e.timeStamp-g.lt);g.v=g.v*.6+(t.clientX-g.lx)/dt*.4;g.lx=t.clientX;g.lt=e.timeStamp;
    g.dx=Math.max(0,t.clientX-g.x);const w=innerWidth,k=Math.min(1,g.dx/w),base=underEl();
    g.l.el.style.transition=base.style.transition=g.l.shade.style.transition="none";
    g.l.el.style.transform="translate3d("+g.dx+"px,0,0)";if(!g.l.flat)base.style.transform="translate3d("+(-24*(1-k))+"%,0,0)";if(!g.l.flat)g.l.shade.style.opacity=1-k;},{passive:false});
  const settleG=ok=>{const s=g;g=null;if(!s||!s.on)return;document.documentElement.classList.remove("dragging");
    if(topLayer()!==s.l)return;const w=innerWidth;
    if(ok&&(s.v>.35||s.dx>w*.38&&s.v>-.15)){const left=w-s.dx;back(clamp(left/Math.max(.9,s.v),140,320));}
    else{const base=underEl();glide(s.l.el,"translate3d(0,0,0)",260,()=>{s.l.el.style.transform="";});if(!s.l.flat){glide(base,"translate3d(-24%,0,0)",260);fade(s.l.shade,"1",260);}}};
  const cancel=()=>settleG(false);
  document.addEventListener("touchend",e=>{if(g&&g.on&&e.timeStamp-g.lt>90)g.v=0;settleG(true);},{passive:true});document.addEventListener("touchcancel",cancel,{passive:true});})();
/* 시트를 아래로 끌어 닫기 (내용이 맨 위일 때만, 위로는 고무줄처럼) */
(()=>{const s=$("sheet"),b=$("sheetBody");let g=null;
  s.addEventListener("touchstart",e=>{g=null;if(e.touches.length!==1||/INPUT|TEXTAREA/.test(e.target.tagName))return;const t=e.touches[0];const inBody=b.contains(e.target);if(inBody&&b.scrollTop>0)return;g={y:t.clientY,x:t.clientX,dy:0,on:false,inBody,ly:t.clientY,lt:e.timeStamp,v:0};},{passive:true});
  s.addEventListener("touchmove",e=>{if(!g)return;const t=e.touches[0];let dy=t.clientY-g.y;
    if(!g.on){if(Math.abs(t.clientX-g.x)>Math.abs(dy)||g.inBody&&dy<0){if(Math.hypot(t.clientX-g.x,dy)>8)g=null;return;}if(Math.abs(dy)<7)return;g.on=true;g.y+=dy>0?7:-7;dy=t.clientY-g.y;}
    if(e.cancelable)e.preventDefault();const dt=Math.max(1,e.timeStamp-g.lt);g.v=g.v*.6+(t.clientY-g.ly)/dt*.4;g.ly=t.clientY;g.lt=e.timeStamp;g.dy=dy>0?dy:-Math.sqrt(-dy)*1.6;
    s.style.transition="none";s.style.transform="translate3d(0,"+g.dy+"px,0)";$("scrim").style.transition="none";$("scrim").style.opacity=clamp(1-g.dy/s.offsetHeight,0,1);},{passive:false});
  const end=ok=>e=>{const q=g;g=null;if(!q||!q.on)return;if(e.timeStamp-q.lt>90)q.v=0;if(!topLayer()||topLayer().type!=="sheet")return;const h=s.offsetHeight;
    if(ok&&(q.v>.5||q.dy>Math.min(140,h*.35)&&q.v>-.1))back(clamp((h-q.dy)/Math.max(1,q.v),140,300));else{glide(s,"translate3d(0,0,0)",260);fade($("scrim"),"1",200);}};
  s.addEventListener("touchend",end(true),{passive:true});s.addEventListener("touchcancel",end(false),{passive:true});})();
/* 당겨서 새로고침 + 머리줄 모양 */
function bindScroller(sc){let y0=null,dy=0,tick=false;const pull=sc.dataset.pull!=null;const root=sc.closest(".tabv,.page");
  sc.addEventListener("scroll",()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{tick=false;root.classList.toggle("scrolled",sc.scrollTop>6);root.classList.toggle("small",sc.scrollTop>44);if(root.classList.contains("tabv"))skyScroll();});},{passive:true});
  if(!pull)return;const p=$("ptr");
  sc.addEventListener("touchstart",e=>{y0=sc.scrollTop<=0&&e.touches.length===1&&!layers.length&&e.target.id!=="dayR"?e.touches[0].clientY:null;dy=0;},{passive:true});
  sc.addEventListener("touchmove",e=>{if(y0===null)return;dy=sc.scrollTop>0?0:e.touches[0].clientY-y0;const k=clamp(dy/110,0,1);p.style.transition="none";p.style.opacity=k;p.style.transform="translate3d(-50%,"+(k*46)+"px,0) rotate("+(k*270)+"deg)";p.classList.toggle("ready",dy>=110);},{passive:true});
  const end=ok=>()=>{if(y0===null)return;y0=null;const hit=ok&&dy>=110;p.style.transition="";dy=0;
    if(hit){p.classList.add("spin");p.style.opacity=1;p.style.transform="translate3d(-50%,46px,0)";Promise.resolve(window.koraReload()).finally(()=>{p.classList.remove("spin","ready");p.style.opacity=0;p.style.transform="translate3d(-50%,0,0)";});checkUpdate();}
    else{p.classList.remove("ready");p.style.opacity=0;p.style.transform="translate3d(-50%,0,0)";}};
  sc.addEventListener("touchend",end(true),{passive:true});sc.addEventListener("touchcancel",end(false),{passive:true});}
/* 키보드가 올라오면 시트를 그 위로 */
if(window.visualViewport){const kb=()=>{const v=visualViewport;const h=Math.max(0,innerHeight-v.height-v.offsetTop);document.documentElement.style.setProperty("--kb",(h>80?h:0)+"px");};visualViewport.addEventListener("resize",kb);visualViewport.addEventListener("scroll",kb);}
document.addEventListener("click",e=>{const b=e.target.closest("[data-back],[data-go],[data-tab]");if(!b)return;
  if(b.dataset.back!=null){if(b.closest(".page")===(topLayer()&&topLayer().el))back();}
  else if(b.dataset.go)go(b.dataset.go);else if(b.closest("#tabs"))setTab(b.dataset.tab);});
document.addEventListener("keydown",e=>{const t=topLayer();
  if(e.key==="Escape"&&t&&t.type!=="chat"){back();return;}
  if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229&&e.target&&e.target.id){const m={mealIn:'[data-act="mealSave"]',suppIn:'[data-act="suppAdd"]',lunchIn:"#lunchSave",keyIn:"#keySave",qaIn:'[data-act="qa"]',wKg:'[data-act="wsave"]',wFat:'[data-act="wsave"]',wGoal:'[data-act="wgoal"]',wCm:'[data-act="wgoal"]'}[e.target.id];const b=m&&document.querySelector(m);if(b){e.preventDefault();b.click();}}
  if(e.target.closest&&e.target.closest("#tabs")&&/^Arrow(Left|Right)$/.test(e.key)){const i=TABS.findIndex(x=>x[0]===tab),n=TABS[(i+(e.key==="ArrowRight"?1:3))%4][0];setTab(n);document.querySelector('#tabs [data-tab="'+n+'"]').focus();}});
$("sheetClose").innerHTML=ico("x","ico-sm");$("sheetClose").onclick=()=>closeSheet();$("scrim").onclick=()=>closeSheet();
/* 누르는 느낌: 손을 대면 바로 눌리고, 스크롤로 바뀌면 풀린다 */
(()=>{let p=null,x=0,y=0;const off=()=>{if(p){p.classList.remove("press");p=null;}};
  document.addEventListener("pointerdown",e=>{const t=e.target.closest("button,a[href],.tap");if(!t||t.disabled)return;off();p=t;x=e.clientX;y=e.clientY;t.classList.add("press");},{passive:true});
  document.addEventListener("pointermove",e=>{if(p&&Math.hypot(e.clientX-x,e.clientY-y)>9)off();},{passive:true});
  ["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,()=>setTimeout(off,70),{passive:true}));document.addEventListener("scroll",off,{passive:true,capture:true});})();
/* 카드 단위로 달라진 것만 바꿔 그린다 (전체를 다시 그리면 깜빡이고 스크롤이 튄다) */
function paint(root,cards){if(!root)return 0;const M=root.__m||(root.__m=new Map());let n=0,prev=null;const keep=new Set();
  cards.forEach(([k,html])=>{if(!html)return;keep.add(k);let o=M.get(k);
    if(!o||o.html!==html){const busy=o&&o.node.contains(document.activeElement)&&/INPUT|TEXTAREA/.test(document.activeElement.tagName);
      if(!busy){const t=document.createElement("template");t.innerHTML='<div class="cell" data-cell="'+k+'">'+html+'</div>';const node=t.content.firstChild;
        if(o){roll(o.node,node);refocus(o.node,node);o.node.replaceWith(node);}o={html,node};M.set(k,o);n++;}}
    const ref=prev?prev.nextSibling:root.firstChild;if(o.node.parentNode!==root||prev&&!(prev.compareDocumentPosition(o.node)&4)||!o.node.isConnected&&!root.contains(o.node))root.insertBefore(o.node,ref);
    prev=o.node;});
  [...M.keys()].forEach(k=>{if(!keep.has(k)){M.get(k).node.remove();M.delete(k);n++;}});return n;}
function refocus(a,b){const f=document.activeElement;if(!f||!a.contains(f)||!f.dataset)return;const s=f.id?"#"+CSS.escape(f.id):["act","go","pick","ev","day","rule"].filter(k=>f.dataset[k]!=null).map(k=>"[data-"+k+'="'+CSS.escape(f.dataset[k])+'"]').join("")+(f.dataset.v!=null?'[data-v="'+CSS.escape(f.dataset.v)+'"]':"");
  if(s)queueMicrotask(()=>{const t=b.querySelector(s);if(t)t.focus({preventScroll:true});});}
/* 숫자가 바뀌면 그 숫자만 살짝 굴린다 */
function roll(a,b){if(RM())return;b.querySelectorAll("[data-n]").forEach(x=>{const o=a.querySelector('[data-n="'+x.dataset.n+'"]');if(!o||o.textContent===x.textContent||!x.animate)return;const up=parseFloat(x.textContent)>=parseFloat(o.textContent);
  requestAnimationFrame(()=>x.isConnected&&x.animate([{opacity:.2,transform:"translate3d(0,"+(up?9:-9)+"px,0)"},{opacity:1,transform:"none"}],{duration:240,easing:EASE}));});}
/* 손가락이 닿은 카드가 새 자료로 바뀌어 사라져도 손짓이 끊기지 않게: 사라진 요소가 받은 신호를 살아 있는 부모에게 넘긴다 */
document.addEventListener("touchstart",e=>{const t=e.target,path=e.composedPath().filter(x=>x.nodeType===1),N=["touchmove","touchend","touchcancel"];
  const relay=x=>{if(!t.isConnected){const to=path.find(y=>y.isConnected)||document.body,n=new Event(x.type,{bubbles:true,cancelable:true});["touches","changedTouches","targetTouches"].forEach(k=>Object.defineProperty(n,k,{value:x[k]||[]}));to.dispatchEvent(n);}
    if(x.type!=="touchmove"&&!(x.touches&&x.touches.length))N.forEach(k=>t.removeEventListener(k,relay));};
  N.forEach(k=>t.addEventListener(k,relay,{passive:true}));},{capture:true,passive:true});

/* =====================================================================
   판단 엔진 — "지금 무엇을 먼저 보여 줄까"
   1) 모으기: 일정·미리 알림·날씨·수면·심장·기록·브리핑을 한 묶음(ctx)으로
   2) 거르기: 규칙마다 조건을 확인 (자료가 없으면 그 규칙은 쉰다 — 짐작하지 않음)
   3) 줄 세우기: 급한 정도 + 놓쳤을 때 손해 + 지금 할 수 있는지
   4) 솎기: 같은 종류는 하나만, 홈에는 3개까지만
   5) 설명하기: 모든 안내에 '왜'와 근거 자료를 붙인다
   6) 배우기: "오늘은 그만"을 누르면 오늘은 숨기고, 같은 규칙을 3번 넘기면 순위를 낮춘다
   ===================================================================== */
const norm=s=>noEmo(str(s)).replace(/[\s\[\]()·,.!~-]/g,"").toLowerCase();
function planItems(date){const out=[],H=S.health;
  arr(H&&H.events).forEach((e,i)=>{const sd=str(e.start).slice(0,10),en=str(e.end),ed=/^\d{4}-\d\d-\d\d/.test(en)?en.slice(0,10):"";
    /* 여러 날 이어지는 일정은 가운데 날과 마지막 날에도 보여 준다 (밤 12시에 끝나면 그 전날까지) */
    const mid=sd<date&&ed>=date&&!(ed===date&&/ 0?0:00/.test(en)),long=ed>sd;if(sd!==date&&!mid)return;const all=mid||/종일/.test(str(e.start))||!/\d{1,2}:\d{2}/.test(str(e.start));
    out.push({id:"A"+i,time:all?"종일":hhmmStr(e.start),end:!all&&/\d{1,2}:\d{2}/.test(en)&&(!/^\d{4}-/.test(en)||en.slice(0,10)===date)?hhmmStr(en):"",title:str(e.title),cal:str(e.cal),loc:str(e.loc),memo:str(e.memo||e.notes),src:"A",range:long?shortDate(sd)+" ~ "+shortDate(ed)+(/\d{1,2}:\d{2}/.test(en)?" "+hhmmStr(en):""):"",late:long&&!mid&&!(/ 0?0:00/.test(en)&&ed===addDays(sd,1))});});
  arr(H&&H.reminders).forEach((r,i)=>{if(str(r.due).slice(0,10)!==date||/생일/.test(str(r.list))||/^(출근|퇴근)$/.test(str(r.title).trim()))return;const t=hhmmStr(r.due);
    out.push({id:"R"+i,time:t==="—"?"":t,end:"",title:str(r.title),cal:str(r.list),loc:"",memo:str(r.memo),src:"R"});});
  const b=S.briefs.find(x=>str(x.date)===date&&arr(x.schedule).length);
  if(b)arr(b.schedule).forEach((s,i)=>{const t=str(s.time),ti=str(s.text);if(!ti||out.some(o=>(o.time===t||!/^\d/.test(t))&&(norm(o.title)===norm(ti)||norm(ti).includes(norm(o.title))&&norm(o.title).length>3)))return;
    out.push({id:"B"+i,time:/^\d{1,2}:\d{2}/.test(t)?hhmmStr(t).padStart(5,"0"):/종일/.test(t)?"종일":"",end:"",title:ti,cal:"브리핑",loc:"",memo:"",src:"B"});});
  const key=o=>o.time==="종일"?"00":o.time?o.time.padStart(5,"0"):"99";out.forEach(o=>{if(/^\d/.test(o.time))o.time=o.time.padStart(5,"0");o.m=minOfDay(o.time);o.em=minOfDay(o.end);if(o.late&&o.m!=null)o.em=1440;});
  return out.sort((a,b)=>key(a).localeCompare(key(b))||a.src.localeCompare(b.src));}
/* "비교적·비슷·준비·눈에 띄게"를 비나 눈으로 읽지 않게: 낱말로 서 있는 비·눈만 센다. "비 소식 없음", "비 그친 뒤"는 뺀다 */
function wet(t){const s=str(t).replace(/(비|눈)\s*(소식|예보)?\s*[은는이가도]?\s*(없|안\s|그치|그친|그쳐|그침|멎)/g," "),W="(?=$|[^가-힣]|[가는은도나와를만]|이\\s|소식|예보|바람|구름|올|오[고는다]|온|옴|내[리려]|예요|이에요)";
  return{rain:new RegExp("(^|[^가-힣]|약한|강한|봄|여름|가을|겨울|밤|이슬|가랑|보슬|장맛|소낙|여우)비"+W).test(s)||/소나기|호우|폭우|장마|빗/.test(s),snow:new RegExp("(^|[^가-힣]|함박|첫|싸락|진)눈"+W).test(s)&&!/눈이?\s*부/.test(s)||/진눈깨비|폭설|대설|눈발|눈비|눈길/.test(s)};}
const DUE=/마감|제출|까지|납부|결제/,BAG=/🎒|준비물|챙기|지참/;
function until(m){if(m<1)return"지금";const h=Math.floor(m/60),r=m%60;return h?h+"시간"+(r?" "+r+"분":""):r+"분";}
const sleepDebt=()=>lastSleeps(7).reduce((a,x)=>a+Math.max(0,420-(x.asleep||0)),0);
function ctx(d){d=d||new Date();const hr0=d.getHours(),now=hr0*60+d.getMinutes(),items=planItems(TODAY),tmr=planItems(addDays(TODAY,1)),ref=addDays(TODAY,-1);
  const timed=items.filter(i=>i.m!=null),ev=timed.filter(i=>i.src!=="R"),rem=items.filter(i=>i.src==="R");
  const cur=ev.filter(i=>i.em!=null&&i.em>i.m?now>=i.m&&now<i.em:now>=i.m&&now<i.m+60).pop()||null;
  const next=ev.find(i=>i.m>now)||null,nextRem=rem.find(i=>i.m!=null&&i.m>now)||null;
  const wt=weatherTile(),w=wt?str(wt.value)+" "+str(wt.note):"";const H=S.health;
  const over=arr(H&&H.reminders).filter(r=>r.due&&str(r.due).slice(0,10)<TODAY&&str(r.due).slice(0,10)>=addDays(TODAY,-14)&&!/생일/.test(str(r.list))&&!/^(출근|퇴근)$/.test(str(r.title).trim()));
  const soon=[];for(let i=0;i<=7;i++)arr(H&&H.reminders).concat(arr(H&&H.events)).forEach(r=>{const day=str(r.due||r.start).slice(0,10);if(day===addDays(TODAY,i)&&DUE.test(str(r.title))&&!soon.some(x=>norm(x.title)===norm(r.title)))soon.push({title:str(r.title),d:i,day});});
  const birth=arr(H&&H.reminders).filter(r=>/생일/.test(str(r.list))||/생일/.test(str(r.title))).map(r=>({title:str(r.title),d:Math.round((parseYmd(str(r.due).slice(0,10))-parseYmd(TODAY))/864e5)})).filter(r=>r.d>=0&&r.d<=7).sort((a,b)=>a.d-b.d);
  const L=bodyLine(),debt=sleepDebt();
  return{now,hr:hr0<5?hr0+24:hr0,hr0,items,tmr,timed,ev,rem,cur,next,nextRem,wt,w,over,soon,birth,L,debt,bed:targetBed(debt),night:sleepOn(TODAY),steps:metric(TODAY,"걸음"),ystep:metric(ref,"걸음"),rhr:vsBase("안정심박",ref),hrv:vsBase("HRV",ref),rhr2:vsBase("안정심박",addDays(TODAY,-2)),yd:dayData(ref),day:today,age:healthAge(),work:isWorkday(TODAY),workT:isWorkday(addDays(TODAY,1)),unread:S.briefs.filter(isUnread).length};}
/* 규칙표: k 이름 · g 종류(같은 종류는 하나만) · s 기본 점수 · if 조건 · t 제목 · y 이유 · f 근거 · a 할 수 있는 일 */
const RULES=[
{k:"ev-now10",g:"ev",i:"clock",s:100,if:c=>c.next&&c.next.m-c.now<=10,t:c=>c.next.title+" · 곧 시작",y:c=>until(c.next.m-c.now)+" 뒤 "+c.next.time+(c.next.loc?" · "+c.next.loc:""),f:c=>["일정 시각 "+c.next.time,"출처 "+c.next.cal],a:c=>["일정 보기","ev:"+c.next.id]},
{k:"ev-60",g:"ev",i:"clock",s:88,if:c=>c.next&&c.next.m-c.now>10&&c.next.m-c.now<=60,t:c=>c.next.title+" 준비",y:c=>until(c.next.m-c.now)+" 뒤 시작"+(c.next.loc?" · "+c.next.loc:""),f:c=>["일정 시각 "+c.next.time,"출처 "+c.next.cal],a:c=>["일정 보기","ev:"+c.next.id]},
{k:"ev-clash",g:"clash",i:"bell",s:86,if:c=>!!clash(c.ev,c.now),t:c=>"일정 두 개가 겹쳐요",y:c=>{const[a,b]=clash(c.ev,c.now);return a.time+" "+a.title+" ↔ "+b.time+" "+b.title;},f:c=>clash(c.ev,c.now).map(x=>x.time+(x.end?"–"+x.end:"")+" "+x.title),a:()=>["일정 확인","tab:plan"]},
{k:"rem-30",g:"rem",i:"bell",s:80,if:c=>c.nextRem&&c.nextRem.m-c.now<=30,t:c=>c.nextRem.title,y:c=>until(c.nextRem.m-c.now)+" 뒤 미리 알림 · "+c.nextRem.time,f:c=>["미리 알림 목록 "+c.nextRem.cal],a:c=>["내용 보기","ev:"+c.nextRem.id]},
{k:"due-0",g:"due",i:"bell",s:90,if:c=>c.hr<23&&c.soon.some(x=>x.d===0),t:c=>c.soon.find(x=>x.d===0).title,y:()=>"오늘 날짜로 잡혀 있어요",f:c=>c.soon.filter(x=>x.d===0).map(x=>"오늘 "+x.title),a:()=>["일정 보기","tab:plan"]},
{k:"due-1",g:"due",i:"bell",s:72,if:c=>c.soon.some(x=>x.d===1),t:c=>c.soon.find(x=>x.d===1).title,y:()=>"내일 날짜예요. 오늘 끝내면 여유가 생겨요",f:c=>c.soon.filter(x=>x.d===1).map(x=>shortDate(x.day)+" "+x.title),a:c=>["그날 보기","day:"+c.soon.find(x=>x.d===1).day]},
{k:"due-3",g:"due",i:"cal",s:50,if:c=>c.soon.some(x=>x.d===2||x.d===3),t:c=>c.soon.find(x=>x.d>=2).title,y:c=>"D-"+c.soon.find(x=>x.d>=2).d+" · 지금 한 단계만 해 두면 편해요",f:c=>c.soon.filter(x=>x.d>=2&&x.d<=3).map(x=>shortDate(x.day)+" "+x.title),a:c=>["그날 보기","day:"+c.soon.find(x=>x.d>=2).day]},
{k:"due-7",g:"due",i:"cal",s:34,if:c=>c.soon.some(x=>x.d>=4&&x.d<=7),t:c=>c.soon.find(x=>x.d>=4).title,y:c=>"D-"+c.soon.find(x=>x.d>=4).d+" 마감",f:c=>c.soon.filter(x=>x.d>=4).map(x=>shortDate(x.day)+" "+x.title),a:c=>["그날 보기","day:"+c.soon.find(x=>x.d>=4).day]},
{k:"bag-tmr",g:"bag",i:"check",s:70,if:c=>c.hr>=18&&c.tmr.some(x=>BAG.test(x.title+x.memo)),t:()=>"내일 준비물 미리 챙기기",y:c=>noEmo(c.tmr.find(x=>BAG.test(x.title+x.memo)).title),f:c=>c.tmr.filter(x=>BAG.test(x.title+x.memo)).map(x=>x.title+(x.memo?" — "+x.memo:"")),a:()=>["내일 보기","day:+1"]},
{k:"bag-today",g:"bag",i:"check",s:78,if:c=>c.hr<12&&c.items.some(x=>BAG.test(x.title+x.memo)&&(x.m==null||x.m>c.now)),t:()=>"나가기 전 준비물 확인",y:c=>noEmo(c.items.find(x=>BAG.test(x.title+x.memo)).title),f:c=>c.items.filter(x=>BAG.test(x.title+x.memo)).map(x=>x.title+(x.memo?" — "+x.memo:"")),a:()=>["일정 보기","tab:plan"]},
{k:"rain",g:"wx",i:"cloud",s:76,if:c=>c.hr<19&&wet(c.w).rain,t:()=>"우산 챙기기",y:c=>str(c.wt.note)||str(c.wt.value),f:c=>["아침 브리핑 날씨: "+str(c.wt.value)+" "+str(c.wt.note)]},
{k:"snow",g:"wx",i:"cloud",s:76,if:c=>c.hr<19&&(wet(c.w).snow||/빙판|한파/.test(c.w)),t:()=>"길이 미끄러울 수 있어요",y:c=>str(c.wt.note)||str(c.wt.value),f:c=>["아침 브리핑 날씨: "+str(c.wt.value)+" "+str(c.wt.note)]},
{k:"dust",g:"wx",i:"wind",s:62,if:c=>c.hr<19&&/미세먼지[^·,]*나쁨|황사/.test(c.w),t:()=>"마스크 챙기기",y:c=>str(c.wt.note),f:c=>["아침 브리핑 날씨: "+str(c.wt.note)]},
{k:"busy",g:"load",i:"cal",s:46,if:c=>c.hr<12&&c.ev.length>=4,t:c=>"오늘은 일정이 "+c.ev.length+"개예요",y:c=>"가장 이른 건 "+c.ev[0].time+", 마지막은 "+c.ev[c.ev.length-1].time,f:c=>c.ev.map(x=>x.time+" "+x.title),a:()=>["일정 보기","tab:plan"]},
{k:"busy-tmr",g:"load",i:"cal",s:48,if:c=>c.hr>=18&&c.tmr.filter(x=>x.m!=null&&x.src!=="R").length>=4,t:()=>"내일 일정이 몰려 있어요",y:c=>"시간이 정해진 일정 "+c.tmr.filter(x=>x.m!=null&&x.src!=="R").length+"개",f:c=>c.tmr.filter(x=>x.m!=null&&x.src!=="R").map(x=>x.time+" "+x.title),a:()=>["내일 보기","day:+1"]},
{k:"early-tmr",g:"sleep",i:"moon",s:74,if:c=>c.hr>=20&&c.tmr.some(x=>x.m!=null&&x.m<=480&&x.src!=="R"),t:()=>"내일 아침 일정이 일러요",y:c=>{const x=c.tmr.find(x=>x.m!=null&&x.m<=480&&x.src!=="R");return x.time+" "+x.title+" · 알람을 확인해 두세요";},f:c=>c.tmr.filter(x=>x.m!=null&&x.m<=480&&x.src!=="R").map(x=>x.time+" "+x.title),a:()=>["내일 보기","day:+1"]},
{k:"birth-0",g:"birth",i:"heart",s:84,if:c=>c.birth.some(x=>x.d===0),t:c=>"오늘 "+noEmo(c.birth[0].title),y:()=>"잊기 전에 축하 인사 보내기",f:c=>c.birth.filter(x=>x.d===0).map(x=>x.title),a:()=>["생일 보기","tab:plan"]},
{k:"birth-7",g:"birth",i:"heart",s:42,if:c=>c.birth.length&&c.birth[0].d>0,t:c=>noEmo(c.birth[0].title),y:c=>"D-"+c.birth[0].d+(c.birth[0].d>=3?" · 선물 고르기 좋은 때예요":" · 선물·인사를 준비해요"),f:c=>c.birth.map(x=>"D-"+x.d+" "+x.title),a:()=>["생일 보기","tab:plan"]},
{k:"overdue",g:"over",i:"list",s:44,if:c=>c.over.length>0&&c.hr>=9,t:c=>"지난 할 일 "+c.over.length+"개",y:c=>c.over.slice(-1)[0].title+(c.over.length>1?" 외 "+(c.over.length-1)+"개":""),f:c=>c.over.slice(-6).map(r=>shortDate(str(r.due).slice(0,10))+" "+r.title),a:()=>["모아 보기","go:over"]},
{k:"stale",g:"sync",i:"refresh",s:64,if:c=>c.age!=null&&c.age>SYNC_LATE_H,t:()=>"폰 뒤를 톡톡해 주세요",y:c=>"건강·일정이 "+Math.round(c.age)+"시간 전 것이에요",f:()=>["마지막 Apple 백업 "+lastHealthAt()],a:()=>["다시 불러오기","sync"]},
{k:"no-sleep",g:"sync",i:"refresh",s:58,if:c=>c.hr>=7&&c.hr<14&&S.health&&!c.night&&c.age!=null&&c.age<=SYNC_LATE_H,t:()=>"지난밤 수면이 아직 없어요",y:()=>"일어난 뒤 폰 뒤를 톡톡하면 들어와요",f:()=>["마지막 Apple 백업 "+lastHealthAt()],a:()=>["다시 불러오기","sync"]},
{k:"rhr3",g:"body",i:"heart",s:68,if:c=>c.rhr&&c.rhr2&&/높음/.test(c.rhr.st)&&/높음/.test(c.rhr2.st)&&c.hrv&&/낮음/.test(c.hrv.st),t:()=>"오늘은 회복을 먼저",y:()=>"이틀째 안정 심박이 높고 HRV는 낮아요",f:c=>["안정 심박 "+Math.round(c.rhr.y)+" (평소 "+Math.round(c.rhr.b.med)+")","HRV "+Math.round(c.hrv.y)+"ms (평소 "+Math.round(c.hrv.b.med)+")","진단이 아닌 참고예요. 불편하면 진료를 받아 주세요"],a:()=>["심장 보기","go:heart"]},
{k:"low-ready",g:"body",i:"bed",s:56,if:c=>c.hr<18&&c.L.score!=null&&c.L.score<55,t:()=>"운동은 가볍게",y:c=>"컨디션 "+c.L.score+"점 · 걷기나 스트레칭이면 충분해요",f:c=>c.L.facts,a:()=>["몸 상태 보기","tab:body"]},
{k:"high-ready",g:"body",i:"run",s:26,if:c=>c.hr>=8&&c.hr<20&&c.L.score!=null&&c.L.score>=80&&!c.day.workout.length,t:()=>"운동하기 좋은 날",y:c=>"컨디션 "+c.L.score+"점으로 회복이 잘 됐어요",f:c=>c.L.facts,a:()=>["운동 기록","pick:work"]},
{k:"short-night",g:"body",i:"moon",s:54,if:c=>c.hr<16&&c.night&&c.night.asleep<330,t:c=>"지난밤 "+hm(c.night.asleep)+"밖에 못 잤어요",y:()=>"점심 뒤 20분 안쪽 낮잠이 도움이 돼요",f:c=>["잠든 시각 "+hhmmStr(c.night.bed),"일어난 시각 "+hhmmStr(c.night.wake)],a:()=>["수면 보기","go:sleep"]},
{k:"alc-water",g:"water",i:"drop",s:52,if:c=>c.hr<18&&c.yd&&c.yd.alcohol&&(c.yd.alcohol.lv>=2||c.yd.alcohol.lv===-1)&&c.day.water<goal("water"),t:()=>"물을 2잔 더",y:()=>"어제 술을 마셨다고 기록했어요",f:c=>["어제 술: "+alcText(c.yd.alcohol),"오늘 물 "+c.day.water+"잔"],a:()=>["물 1잔 기록","water"]},
{k:"water-first",g:"water",i:"drop",s:40,if:c=>c.hr>=5&&c.hr<11&&!c.day.water,t:()=>"물 한 잔으로 시작",y:()=>"아직 오늘 첫 잔 전이에요",f:()=>["오늘 물 0잔"],a:()=>["물 1잔 기록","water"]},
{k:"water-pace",g:"water",i:"drop",s:38,if:c=>c.hr>=12&&c.hr<21&&pace(c.now)-c.day.water>=2,t:c=>"물 "+(pace(c.now)-c.day.water)+"잔 뒤처졌어요",y:c=>"지금쯤 "+pace(c.now)+"잔이 알맞은데 "+c.day.water+"잔이에요",f:()=>["기준: 7시 0잔 → 21시 "+goal("water")+"잔"],a:()=>["물 1잔 기록","water"]},
{k:"caf-cut",g:"caf",i:"coffee",s:47,if:c=>c.hr>=14&&c.hr<19&&c.day.coffee>0,t:()=>"이제 커피는 그만",y:c=>"오늘 "+c.day.coffee+"잔 · 지금부터는 밤잠에 영향을 줘요",f:c=>["목표 취침 "+c.bed.bed],},
{k:"caf-max",g:"caf",i:"coffee",s:49,if:c=>c.hr<14&&c.day.coffee>=3,t:c=>"커피 "+c.day.coffee+"잔째",y:()=>"오늘은 여기까지가 좋아요",f:c=>["오늘 커피 "+c.day.coffee+"잔"]},
{k:"lunch",g:"meal",i:"check",s:30,if:c=>c.hr>=12&&c.hr<15&&!c.day.lunch,t:()=>"점심 뭐 먹었어요?",y:()=>"한 번 누르면 기록돼요",f:()=>["오늘 점심 기록 없음"],a:()=>["점심 기록","pick:lunch"]},
{k:"walk",g:"step",i:"foot",s:36,if:c=>c.hr>=17&&c.hr<21&&c.steps!=null&&c.steps<goal("step")&&c.steps>=3000&&c.age!=null&&c.age<3,t:c=>"약 "+Math.ceil((goal("step")-c.steps)/110)+"분 걸으면 목표",y:c=>"지금 "+fmtN(c.steps)+"보 · 목표 "+fmtN(goal("step"))+"보",f:()=>["1분에 약 110보로 계산했어요","마지막 백업 "+lastHealthAt()],a:()=>["활동 보기","go:act"]},
{k:"supp",g:"supp",i:"pill",s:32,if:c=>c.hr>=8&&c.hr<22&&mySupps().length&&!c.day.supplement.length,t:()=>"영양제 챙기기",y:()=>mySupps().slice(0,3).join(" · "),f:()=>["내 영양제 "+mySupps().length+"개","오늘 기록 없음"],a:()=>["기록하기","pick:supp"]},
{k:"mood",g:"log",i:"smile",s:35,if:c=>c.hr>=18&&!c.day.condition.length&&!c.day.mood.length,t:()=>"오늘 컨디션 남기기",y:()=>"한 번 누르면 끝나요",f:()=>["오늘 컨디션·기분 기록 없음"],a:()=>["기록하기","pick:cond"]},
{k:"bed-soon",g:"sleep",i:"moon",s:66,if:c=>{const b=bedMin(c.bed.bed),n=c.hr0<12?c.now+1440:c.now;return n>=b-60&&n<b;},t:c=>c.bed.bed+"에 눕기",y:()=>"화면을 어둡게 하고 정리를 시작해요",f:c=>[c.bed.why],a:()=>["수면 보기","go:sleep"]},
{k:"bed-late",g:"sleep",i:"moon",s:82,if:c=>{const b=bedMin(c.bed.bed),n=c.hr0<5?c.now+1440:c.now;return(c.hr0>=20||c.hr0<5)&&n>=b;},t:()=>"지금 눕는 게 좋아요",y:c=>"목표 취침 "+c.bed.bed+"이 지났어요",f:c=>[c.bed.why],a:()=>["수면 보기","go:sleep"]},
{k:"debt",g:"sleep",i:"bed",s:43,if:c=>c.hr>=17&&c.debt>=300&&lastSleeps(7).length>=5,t:()=>"오늘은 30분 일찍",y:c=>"최근 7일 부족한 잠이 "+hm(c.debt)+"이에요",f:c=>["하루 7시간 기준으로 모자란 시간만 더했어요","목표 취침 "+c.bed.bed],a:()=>["수면 보기","go:sleep"]},
{k:"flag",g:"flag",i:"bell",s:93,if:()=>redFlags().length>0,t:()=>redFlags()[0][0],y:()=>"한 번 더 재 보고, 불편하거나 계속되면 진료를 받아 주세요",f:()=>redFlags().map(x=>x[1]).concat(["워치 측정은 진단이 아니에요"]),a:()=>["심장 보기","go:heart"]},
{k:"less-move",g:"trend",i:"foot",s:39,if:c=>c.hr>=9&&c.hr<20&&(x=>x.ok&&!x.flat&&x.d<0&&x.d/x.was<=-.2)(compare("step",7)),t:()=>"요즘 덜 걸었어요",y:()=>"오늘은 10분 산책부터 가볍게",f:()=>{const x=compare("step",7);return["그 전 7일 하루 "+fmtN(x.was)+"보 → 최근 7일 "+fmtN(x.now)+"보"];},a:()=>["변화 보기","go:trend"]},
{k:"less-sleep",g:"trend",i:"moon",s:45,if:c=>c.hr>=17&&(x=>x.ok&&x.d<=-30)(compare("sleep",7)),t:()=>"잠이 조금씩 줄고 있어요",y:()=>"오늘은 15분만 일찍 누워 봐요",f:()=>{const x=compare("sleep",7);return["그 전 7일 평균 "+hm(x.was)+" → 최근 7일 "+hm(x.now)];},a:()=>["변화 보기","go:trend"]},
{k:"week",g:"review",i:"cal",s:41,if:c=>parseYmd(TODAY).getDay()===1&&c.hr>=9&&["sleep","step"].some(k=>compare(k,7).ok),t:()=>"최근 7일 돌아보기",y:()=>"그 전 7일과 달라진 점을 모았어요",f:()=>["sleep","step","rhr","hrv"].map(k=>[k,compare(k,7)]).filter(x=>x[1].ok).map(([k,x])=>MET[k].n+" "+MET[k].t(x.was)+" → "+MET[k].t(x.now)),a:()=>["변화 보기","go:trend"]},
{k:"brief",g:"brief",i:"doc",s:60,if:c=>{const b=heroBrief();return b&&isUnread(b);},t:()=>heroBrief().kind+" 브리핑이 왔어요",y:()=>str(heroBrief().headline),f:()=>["받은 시각 "+hhmm(heroBrief().createdAt)],a:()=>["열어 보기","brief"]}
];
const pace=m=>Math.round(goal("water")*lin(m/60,7,21));
function clash(ev,now){for(let i=0;i<ev.length;i++)for(let j=i+1;j<ev.length;j++){const a=ev[i],b=ev[j];if(b.m<now||norm(a.title)===norm(b.title))continue;if(a.em!=null&&a.em>a.m?b.m<a.em:b.m===a.m)return[a,b];}return null;}
function hidden(){const h=jget("ys_hide",{});return h.date===TODAY&&Array.isArray(h.k)?h.k:[];}
function skips(){return jget("ys_skip",{});}
function judge(c){const hid=hidden(),sk=skips(),used=new Set(),out=[];
  RULES.forEach(r=>{if(hid.includes(r.k))return;let ok=false;try{ok=!!r.if(c);}catch(e){}if(!ok)return;
    try{const o={k:r.k,g:r.g,i:r.i,t:ttl(r.t(c)),y:r.y(c),f:(r.f?r.f(c):[]).filter(Boolean),a:r.a?r.a(c):null,s:r.s-(r.s<80?Math.min(18,Math.max(0,(sk[r.k]||0)-2)*6):0)};if(o.t)out.push(o);}catch(e){}});
  return out.sort((a,b)=>b.s-a.s).filter(o=>!used.has(o.g)&&used.add(o.g));}
function hideRule(k){const h=hidden();if(!h.includes(k))h.push(k);ls("ys_hide",JSON.stringify({date:TODAY,k:h}));const s=skips();s[k]=(s[k]||0)+1;ls("ys_skip",JSON.stringify(s));}
function unhideRule(k){ls("ys_hide",JSON.stringify({date:TODAY,k:hidden().filter(x=>x!==k)}));const s=skips();if(s[k])s[k]--;ls("ys_skip",JSON.stringify(s));}
function acted(k){const s=skips();if(s[k]){s[k]=0;ls("ys_skip",JSON.stringify(s));}}
/* 큰 카드에 무엇을 보여 줄지: 진행 중 → 다음 일정 → 내일 첫 일정 → 비어 있음 */
function focusOf(c){if(c.cur&&(!c.next||c.next.m-c.now>15)){const e=c.cur;return{mode:"cur",e,label:"지금",big:e.em!=null&&e.em>e.m?until(e.em-c.now)+" 남음":c.now-e.m<1?"방금 시작":until(c.now-e.m)+"째"};}
  if(c.next)return{mode:"next",e:c.next,label:"다음 일정",big:until(c.next.m-c.now)+(c.next.m-c.now<1?"":" 뒤")};
  const t=c.tmr.find(x=>x.m!=null&&x.src!=="R");if(t&&c.hr>=15)return{mode:"tmr",e:t,label:"내일 첫 일정",big:t.time};
  if(!S.health&&!c.ev.length)return{mode:"none",e:null,label:"오늘",big:"일정을 기다려요"};
  return{mode:"free",e:null,label:"오늘",big:c.ev.length?"일정을 모두 마쳤어요":"비어 있는 하루예요"};}

/* =====================================================================
   화면 그리기
   ===================================================================== */
const ttl=t=>noEmo(str(t)).replace(/^\[[^\]]{1,8}\]\s*/,"").trim()||str(t);
const nm=(k,v)=>'<span data-n="'+k+'">'+v+'</span>';
let sleepView=null,planDay=null,planWeek=0,hrOpen=false,rangeS=7,statusMsg="",statusState="wait";
function setStatus(t,s){if(s==="off"&&statusState!=="off")queueMicrotask(()=>renderAll());statusMsg=t;statusState=s||"ok";const e=$("netDot");if(e){e.className="net "+(s||"ok");}const m=$("statusLine");if(m)m.textContent=t;}
/* 토스트 (되돌리기) */
let toastT=null;
function toast(t,undo){const e=$("toast");e.textContent="";const sp=document.createElement("span");sp.textContent=t;e.appendChild(sp);
  if(undo){const b=document.createElement("button");b.textContent="되돌리기";b.onclick=()=>{e.classList.remove("on");undo();};e.appendChild(b);}
  e.classList.toggle("act",!!undo);e.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove("on"),undo?4200:2000);}
const bell=()=>{const n=S.briefs.filter(isUnread).length;return'<button class="ib" data-go="inbox" aria-label="알림함'+(n?", 새 소식 "+n+"개":"")+'">'+ico("bell")+(n?'<i class="dotn">'+(n>9?"9+":n)+'</i>':"")+'</button>';};
function head(title,sub,right){return'<div class="hero-t"><div><h1>'+title+'</h1><p>'+sub+'</p></div><div class="hr2">'+(right||"")+bell()+'</div></div>';}
const row=(o)=>{const T=o.go?"button":o.act?"button":"div";return'<'+T+' class="row'+(T==="button"?" tap":"")+'"'+(o.go?' data-go="'+o.go+'"':"")+(o.act||"")+'>'+(o.i?'<span class="ri '+(o.c||"")+'">'+ico(o.i)+'</span>':"")+'<span class="rm"><b>'+o.t+'</b>'+(o.s?'<small>'+o.s+'</small>':"")+'</span>'+(o.r?'<span class="rr">'+o.r+'</span>':"")+(T==="button"&&!o.nochev?ico("chev","ico-sm rc"):"")+'</'+T+'>';};
const card=(h,cls)=>'<div class="card '+(cls||"")+'">'+h+'</div>';
const hd=(t,r)=>'<div class="sec"><h2>'+t+'</h2>'+(r||"")+'</div>';
const empty=(b,t,btn)=>'<div class="empty"><b>'+b+'</b><span>'+t+'</span>'+(btn||"")+'</div>';
const reBtn='<button class="btn soft" onclick="koraReload()">'+ico("refresh","ico-sm")+'다시 불러오기</button>';
const skel=n=>Array.from({length:n},()=>'<div class="card sk" aria-hidden="true"><i></i><i></i><i></i></div>').join("");
const waiting=()=>CFG.key&&!S.loadedAt&&!S.health&&!S.healthErr&&statusState!=="off";
/* 그래프: 막대·쌓은 막대·선 (라이브러리 없이 직접 그려서 가볍게) */
function bars(ids,val,o){o=o||{};const v=ids.map(val),mx=Math.max(o.goal?o.goal*1.12:0,o.max||0,...v.map(x=>x||0),1);
  return'<div class="bars'+(ids.length>10?" many":"")+'" style="--c:'+(o.color||"var(--accent)")+'">'+(o.goal?'<i class="goal" style="bottom:calc(22px + (100% - 40px)*'+(o.goal/mx).toFixed(3)+')"><em>'+(o.goalT||"")+'</em></i>':"")+ids.map((d,i)=>{const x=v[i],p=x==null?0:Math.max(3,x/mx*100);
    return'<button class="bc'+(d===TODAY?" td":"")+(x==null?" none":"")+(o.goal&&x>=o.goal?" hit":"")+'" data-day="'+d+'" aria-label="'+shortDate(d)+' '+(x==null?"기록 없음":(o.say||String)(x))+'"><span class="bv">'+(x==null?"":(o.fmt||String)(x))+'</span><span class="ba">'+(o.stack?stackSeg(o.stack(d),p):'<u style="height:'+p.toFixed(1)+'%"></u>')+'</span><small>'+(d===TODAY?"오늘":ids.length>10?(i%5?"":parseYmd(d).getDate()):WEEK[parseYmd(d).getDay()])+'</small></button>';}).join("")+'</div>';}
function stackSeg(s,p){if(!s)return'<u style="height:0"></u>';const t=s.reduce((a,x)=>a+(x[0]||0),0)||1;return'<u class="st" style="height:'+p.toFixed(1)+'%">'+s.map(([v,c])=>v?'<i style="flex:'+v+';background:var('+c+')"></i>':"").join("")+'</u>';}
function spark(v,color){const a=v.map((x,i)=>[i,x]).filter(x=>x[1]!=null);if(a.length<2)return"";const lo=Math.min(...a.map(x=>x[1])),hi=Math.max(...a.map(x=>x[1])),sp=hi-lo||1,W=72,H=26;const pt=a.map(([i,x])=>[(i/(v.length-1)*(W-6)+3).toFixed(1),(H-4-(x-lo)/sp*(H-8)).toFixed(1)]);const l=pt[pt.length-1];
  return'<svg class="spark" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><polyline points="'+pt.map(p=>p.join(",")).join(" ")+'" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+l[0]+'" cy="'+l[1]+'" r="2.6" fill="'+color+'"/></svg>';}
/* 눈금 게이지: 270도. tick 눈금 · dot 위치 · seg 열 칸 */
function gauge(p,size,inner,color,kind){p=clamp(p||0,0,1);const R=size/2,pt=(a,r)=>{const t=(a-135)*Math.PI/180;return(R+r*Math.sin(t)).toFixed(1)+" "+(R-r*Math.cos(t)).toFixed(1);},arc=(a,b,r)=>"M"+pt(a,r)+"A"+r+" "+r+" 0 "+(b-a>180?1:0)+" 1 "+pt(b,r);let g="";
  if(kind==="dot"){const r=R-5;g='<path d="'+arc(0,270,r)+'" stroke="var(--track)" stroke-width="3" stroke-linecap="round"/>'+(p?'<path d="'+arc(0,Math.max(1,270*p),r)+'" stroke="'+color+'" stroke-width="3" stroke-linecap="round"/><circle cx="'+pt(270*p,r).split(" ")[0]+'" cy="'+pt(270*p,r).split(" ")[1]+'" r="4.6" fill="'+color+'"/>':"");}
  else if(kind==="seg"){const r=R-4.5,n=Math.round(p*10);for(let i=0;i<10;i++)g+='<path d="'+arc(i*27+2.5,i*27+24.5,r)+'" stroke="'+(i<n?color:"var(--track)")+'" stroke-width="7"/>';}
  else{const N=size>100?54:30,L=size>100?14:9;let on="",off="";for(let i=0;i<=N;i++){const a=i*270/N,s="M"+pt(a,R-1)+"L"+pt(a,R-1-L);if(p&&i/N<=p+.001)on+=s;else off+=s;}g='<path d="'+off+'" stroke="var(--track)" stroke-width="2"/><path d="'+on+'" stroke="'+color+'" stroke-width="2.4"/>';}
  return'<span class="dial" style="width:'+size+'px;height:'+size+'px"><svg viewBox="0 0 '+size+' '+size+'" fill="none" aria-hidden="true">'+g+'</svg><span>'+inner+'</span></span>';}
const dial=(p,size,w,inner,color)=>gauge(p,size,inner,color||"var(--ink)","tick");
const lastIds=n=>Array.from({length:n},(_,i)=>addDays(TODAY,i-n+1));

/* ---------- 오늘: 첫 화면 한 장면 ----------
   시계 · 한 문장 · 링 셋 · 시간 단추 · 일정 카드 · 해 슬라이더. 해를 끌면(pk) 그 시각의 하루를 미리 보고, 손을 떼면 잠시 뒤 지금으로 돌아온다 */
let pk=null,pkId=null,pkT=null,pkA=null,hold=false,ringOn=-1,heroC=null;
function ctxAt(c,t){if(t===c.now)return c;const cur=c.ev.filter(i=>i.em!=null&&i.em>i.m?t>=i.m&&t<i.em:t>=i.m&&t<i.m+60).pop()||null;return Object.assign({},c,{now:t,hr:Math.floor(t/60),cur,next:c.ev.find(i=>i.m>t)||null});}
function heroSay(f,c){const e=f.e;return f.mode==="next"?(e.m-c.now<1?"지금 "+ttl(e.title)+" 시작이에요.":until(e.m-c.now)+" 뒤 "+ttl(e.title)):f.mode==="cur"?"지금은 "+ttl(e.title)+" 시간이에요.":f.mode==="none"?"일정을 기다리고 있어요.":c.ev.length?"오늘 일정은 다 끝났어요.":"비어 있는 하루예요.";}
const until1=m=>m<60?Math.max(0,m)+"분":m%60?Math.floor(m/60)+":"+pad(m%60):m/60+"시간";
function heroCard(c){const sel=pkId?c.timed.find(x=>x.id===pkId):null,f=sel?null:focusOf(c),e=sel||f.e,end=e&&e.em!=null&&e.em>e.m?e.em:null,tm=f&&f.mode==="tmr",L=e&&!tm?e.m-c.now:null,on=L!=null&&L<=0&&(end?c.now<end:c.now<e.m+60),lab=sel?on?"지금":L>0?"다음 일정":"지나간 일정":f.label;
  const p=L==null?0:on?(c.now-e.m)/((end||e.m+60)-e.m):L>0?clamp(1-L/300,.04,1):1,rt=L==null?"":on?until1((end||e.m+60)-c.now):L>0?until1(L):"";
  const info=e?[e.time+(e.end?"–"+e.end:""),e.loc||e.cal].filter(Boolean).join(" · "):f.mode==="none"?"폰 뒤를 톡톡하면 들어와요":(n=>n?"시간 없는 할 일 "+n+"개":"푹 쉬어도 돼요")(c.items.filter(i=>i.m==null).length),t=e?ttl(e.title):f.big;
  return'<button class="hcd g tap" '+(e&&(sel||pk!=null)?'data-ev="'+(tm?"T":"")+e.id+'"':'data-x="now"')+' aria-label="'+esc(lab+" "+t+" "+info+(rt?" "+rt:""))+'"><span class="hct"><small class="ac">'+lab+'</small><b>'+esc(t)+'</b><span>'+esc(info)+'</span></span>'+(rt?'<span class="hcr"><svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><circle cx="28" cy="28" r="25" stroke="#fff" stroke-opacity=".16" stroke-width="3.5"/><circle cx="28" cy="28" r="25" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round" pathLength="100" stroke-dasharray="'+(p*100).toFixed(1)+' 200" transform="rotate(-90 28 28)"/></svg><em>'+rt+'</em></span>':ico("chev","ico-sm rc"))+'</button>';}
const arcXY=u=>{const a=u*2-1;return[195+a*168,16+a*a*52];};
function arcPaths(u){let on="",off="";for(let n=0;n<73;n++){const v=n/72,[x,y]=arcXY(v),l=n%4?5:10,q=(x-195)*.0036,d="M"+x.toFixed(1)+" "+y.toFixed(1)+"L"+(x-q*l).toFixed(1)+" "+(y+l).toFixed(1);if(v<=u)on+=d;else off+=d;}return[on,off];}
const dayU=t=>clamp((t-360)/1080,0,1);
function lightSay(t){const{r,s}=sun();return t<r-20?"아직 어두운 새벽":t<r+60?"해가 막 떴어요":t<720?"오전":t<s-160?"한낮":t<s-60?"느긋한 오후":t<s+15?"노을이 지는 중":t<1200?"마을에 불이 켜졌어요":"하루를 덮을 시간";}
function heroArc(t,c){const u=dayU(t),[a,b]=arcPaths(u),[x,y]=arcXY(u),S_=sun(),nt=skyAt(t).dark;
  return'<div class="arc"><svg viewBox="0 0 390 124" aria-hidden="true"><path id="arcF" d="'+b+'"/><path id="arcN" d="'+a+'"/><g id="arcS" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+')"><circle r="30" class="h1"/><circle r="20" class="h2"/><circle r="12.5" fill="#fff"/><circle id="arcM" cx="5" cy="-4" r="10" fill="#26364d" opacity="'+(nt?1:0)+'"/></g></svg><span class="ah a">6시</span><span class="ah b">24시</span><p class="as"><b id="arcL">'+lightSay(t)+'</b><small>해 뜸 '+clockStr(S_.r).replace(/^0/,"")+' · 해 짐 '+clockStr(S_.s)+'</small></p><input id="dayR" type="range" min="360" max="1440" step="1" value="'+clamp(t,360,1440)+'" aria-label="하루 시간 미리 보기" aria-valuetext="'+clockStr(t)+'"></div>';}
function ringData(c){const n=c.night,st=c.steps,G=goal("step"),W=goal("water"),w=today.water;return[
  {k:"sleep",i:"moon",n:"수면",v:n?n.asleep/420:null,t:"지난밤 수면",b:n?hm(n.asleep):"기록 없음",s:n?usual(n).replace(/ 더 잤어요$/," 더").replace(/ 덜 잤어요$/," 덜")||hhmmStr(n.bed)+" → "+hhmmStr(n.wake):"톡톡하면 들어와요"},
  {k:"act",i:"foot",n:"걸음",v:st!=null?st/G:null,t:st!=null||c.ystep==null?"오늘 걸음":"어제 걸음",b:st!=null?fmtN(st)+"보":c.ystep!=null?fmtN(c.ystep)+"보":"기록 없음",s:st!=null&&st>=G?"목표를 채웠어요":"목표 "+fmtN(G)},
  {k:"water",i:"drop",n:"물",v:w/W,t:"오늘 물",b:nm("w",w)+"잔",s:w>=W?"목표를 채웠어요":"목표까지 "+(W-w)+"잔"}];}
function heroTip(c){const d=ringData(c)[Math.max(0,ringOn)];return'<button class="tpb" data-x="'+d.k+'" aria-label="'+d.t+' 자세히 보기"><small class="ac">'+d.t+'</small><b>'+d.b+'</b><span>'+d.s+'</span></button>'+(d.k==="water"?'<button class="addw" data-act="water+" data-lp="water" aria-label="물 한 잔 더하기, 꾹 누르면 한 잔 빼기">'+ico("plus")+'</button>':"");}
function heroChips(c){const T=c.timed;if(!T.length)return"";const f=T.findIndex(x=>(x.em>x.m?x.em:x.m)>nowMin()),i0=clamp((f<0?T.length:f)-2,0,Math.max(0,T.length-5)),L=T.slice(i0,i0+5),fc=pkId||(e=>e&&e.id)(focusOf(c).mode==="tmr"?null:focusOf(c).e);
  return L.map(x=>'<button data-act="jump" data-v="'+x.id+'" class="'+(x.id===fc?"on":"")+(x.m<nowMin()&&!(x.em>nowMin())?" past":"")+'" aria-label="'+esc(x.time+" "+ttl(x.title))+' 보기"><span>'+x.time+'</span></button>').join("");}
function cHero(c0){heroC=c0;const t=pk==null?c0.now:pk,c=ctxAt(c0,t),f=focusOf(c),d=parseYmd(TODAY),w=wxOf(c0),ch=heroChips(c);
  return'<section class="hro"><div class="htop"><div class="hh"><div><p class="hk" id="hk">'+heroKick()+'</p><h1 class="clk" id="clk" aria-label="오늘, '+clockStr(t)+'">'+clockStr(t)+'</h1></div>'+bell()+'</div><p class="hs" id="hs">'+esc(heroSay(f,c))+'</p>'+(w.k!=="none"?'<button class="hwx" data-x="wx" aria-label="날씨 '+esc(w.big+" "+w.s)+'"><span class="g">'+ico(w.k==="sun"?"sun":"cloud","ico-xs")+'<i>'+esc(w.big)+'</i></span></button>':"")
    +'<div class="rgw"><div class="rgs g'+(ringOn>=0?" on":"")+'" id="rgs" style="--i:'+Math.max(0,ringOn)+'">'+ringData(c0).map((x,i)=>'<button data-act="ring" data-v="'+i+'" data-ring="'+x.k+'" aria-expanded="'+(ringOn===i)+'" aria-label="'+x.n+' '+(x.v==null?"기록 없음":Math.round(x.v*100)+"퍼센트")+', 자세히"><svg viewBox="0 0 42 42" fill="none" aria-hidden="true"><circle cx="21" cy="21" r="19" stroke="#fff" stroke-opacity=".2" stroke-width="2.6"/>'+(x.v?'<circle cx="21" cy="21" r="19" stroke="var(--accent)" stroke-width="2.6" stroke-linecap="round" pathLength="100" stroke-dasharray="'+(Math.min(1,x.v)*100).toFixed(1)+' 200" transform="rotate(-90 21 21)"/>':"")+'<g transform="translate(12 12) scale(.75)" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+P[x.i]+'</g></svg><em>'+(x.v==null?"—":Math.min(999,Math.round(x.v*100))+"%")+'</em></button>').join("")+'</div><div class="tip g'+(ringOn>=0?" on":"")+'" id="tip" style="--i:'+Math.max(0,ringOn)+'"'+(ringOn<0?" inert":"")+'>'+heroTip(c0)+'</div></div></div>'
    +'<div class="hsp"></div>'+(ch?'<div class="hch" id="hch">'+ch+'</div>':"")+'<div id="hcd">'+heroCard(c)+'</div>'+heroArc(t,c0)+'</section>';}
const heroKick=()=>{const d=parseYmd(TODAY);return pk!=null?"미리 보는 중 · 지금 "+clockStr(nowMin()):(d.getMonth()+1)+"월 "+d.getDate()+"일 "+WEEK[d.getDay()]+"요일"+(HOLI.includes(TODAY)?" · 공휴일":"");};
/* 끄는 동안 바뀌는 것만 고친다 */
let hq=false;
function heroSync(live){if(!heroC||!$("clk"))return;const t=Math.round(pk==null?heroC.now:pk),c=ctxAt(heroC,t),set=(i,v)=>{const e=$(i);if(e&&e.textContent!==v)e.textContent=v;};
  set("clk",clockStr(t));$("clk").setAttribute("aria-label","오늘, "+clockStr(t));set("hk",heroKick());set("hs",heroSay(focusOf(c),c));set("arcL",lightSay(t));
  const u=dayU(t),[a,b]=arcPaths(u),[x,y]=arcXY(u);$("arcN").setAttribute("d",a);$("arcF").setAttribute("d",b);$("arcS").setAttribute("transform","translate("+x.toFixed(1)+" "+y.toFixed(1)+")");$("arcM").setAttribute("opacity",skyAt(t).dark?1:0);
  const r=$("dayR");if(!hold||pkA)r.value=clamp(t,360,1440);r.setAttribute("aria-valuetext",clockStr(t));const h=heroCard(c);if(h!==$("hcd").__h){$("hcd").innerHTML=h;$("hcd").__h=h;}const q=$("hch"),qh=heroChips(c);if(q&&q.__h!==qh){   /* 누르는 중인 단추가 바뀌면 눌림이 사라지므로, 같은 단추면 표시만 고친다 */
    const n=document.createElement("div");n.innerHTML=qh;const A=[...q.children],B=[...n.children];
    if(A.length===B.length&&A.every((x,i)=>x.dataset.v===B[i].dataset.v&&x.textContent===B[i].textContent))A.forEach((x,i)=>{const p=x.classList.contains("press");x.className=B[i].className;if(p)x.classList.add("press");});else q.innerHTML=qh;q.__h=qh;}
  paintSky(t,live);}
function heroRun(to,end){cancelAnimationFrame(pkA);const from=pk==null?nowMin():pk,ms=RM()?0:clamp(420+Math.abs(to-from)*2.2,500,1800),s0=performance.now();const f=n=>{const k=ms?clamp((n-s0)/ms,0,1):1,e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;pk=from+(to-from)*e;if(k<1){heroSync(true);pkA=requestAnimationFrame(f);}else{pkA=null;pk=to;heroSync(false);end&&end();}};if(ms)pkA=requestAnimationFrame(f);else f(0);}
/* 잠시 뒤 지금으로 */
function peekEnd(ms){clearTimeout(pkT);pkT=setTimeout(()=>{if(hold){peekEnd(1500);return;}if(pk==null)return;pkId=null;heroRun(nowMin(),peekOff);},ms);}
function peekOff(){clearTimeout(pkT);cancelAnimationFrame(pkA);pkA=null;pk=null;pkId=null;hold=false;if(heroC)heroC=ctx();heroSync(false);}
document.addEventListener("input",e=>{if(e.target.id!=="dayR")return;cancelAnimationFrame(pkA);pkA=null;clearTimeout(pkT);pk=+e.target.value;pkId=null;peekEnd(5000);if(hq)return;hq=true;requestAnimationFrame(()=>{hq=false;if(pk!=null&&!pkA)heroSync(true);});});
["pointerdown","touchstart"].forEach(n=>document.addEventListener(n,e=>{if(e.target.id==="dayR")hold=true;},{passive:true}));
["pointerup","pointercancel","touchend","touchcancel"].forEach(n=>document.addEventListener(n,()=>{if(!hold)return;hold=false;if(pk!=null&&!pkA){heroSync(false);peekEnd(4500);}},{passive:true}));
function setRing(i){ringOn=ringOn===i?-1:i;const g=$("rgs"),t=$("tip");if(!g||!t)return;if(ringOn>=0){if(!t.classList.contains("on")){t.style.transition="none";t.style.setProperty("--i",ringOn);void t.offsetWidth;t.style.transition="";}[g,t].forEach(e=>e.style.setProperty("--i",ringOn));t.innerHTML=heroTip(heroC||ctx());}
  t.inert=ringOn<0;[g,t].forEach(e=>e.classList.toggle("on",ringOn>=0));g.querySelectorAll("button").forEach((b,k)=>b.setAttribute("aria-expanded",ringOn===k));}
function cBody(c){const L=c.L;const n=c.night;const t=L.score!=null?L.head:n?"지난밤 "+hm(n.asleep)+" 잤어요. 점수를 내려면 기록이 더 필요해요.":c.age==null?"건강 자료를 기다려요. 폰 뒤를 톡톡해 주세요.":"지난밤 수면이 아직 없어요. 폰 뒤를 톡톡하면 들어와요.";
  return'<button class="bline tap" data-go="body">'+(L.score!=null?'<strong>'+nm("cs",L.score)+'</strong>':"")+'<span>'+esc(t).replace(/\)(?=[가-힣])/g,")\u2060").replace(/\(/g,"(\u2060")+'</span>'+ico("chev","ico-sm rc")+'</button>';}
function cLog(c){const d=today,q=(at,i,cl,l,v,on,ar)=>'<button class="q'+(on?" on":"")+'" '+at+' aria-label="'+ar+'"><span class="ri '+cl+'">'+ico(i)+'</span><b>'+v+'</b><small>'+l+'</small></button>';
  const mood=d.condition.length?COND[d.condition[d.condition.length-1]-1][2]:d.mood[0]||"—";const rest=[d.supplement.length,d.alcohol.lv,d.workout.length,d.breakfast||d.lunch||d.dinner].filter(Boolean).length;
  return'<div class="qs"><div class="q3">'+q('data-act="coffee+" data-lp="coffee"',"coffee","c-caf","커피",nm("c",d.coffee)+'<em>잔</em>',d.coffee>0,"커피 "+d.coffee+"잔, 누르면 한 잔 더하고 꾹 누르면 한 잔 빼요")+q('data-act="picker" data-p="cond"',"smile","c-mood","컨디션",esc(mood),d.condition.length+d.mood.length>0,"컨디션 "+mood+", 눌러서 기록")+q('data-go="log"',"plus","c-more","전체 기록",rest?nm("r",rest)+'<em>개</em>':"—",rest>0,"오늘 기록 모두 보기")+'</div><button class="sayb tap" data-act="say">'+ico("mic","ico-sm")+'<span>말하듯 기록</span><small>점심은 김치찌개와 밥</small></button></div>';}
function cDo(c){const L=judge(c),n=L.slice(0,3);if(!n.length)return hd("챙길 것")+card('<div class="calm">'+ico("check")+'<span><b>지금 급한 건 없어요</b><small>새로 챙길 게 생기면 여기에 올라와요</small></span></div>');
  return hd("챙길 것",L.length>3?'<button class="lk" data-act="allrules">'+(L.length-3)+'개 더</button>':"")+card(n.map((o,i)=>'<button class="row tap do'+(i?"":" top")+'" data-rule="'+o.k+'"><span class="ri '+(o.s>=70?"hot":"")+'">'+ico(o.i)+'</span><span class="rm"><b>'+esc(o.t)+'</b><small>'+esc(o.y)+'</small></span>'+ico("chev","ico-sm rc")+'</button>').join(""),"list dos");}
const EVI=[[/생일|기념/,"heart"],[/운동|헬스|필라|PT/i,"run"],[/병원|검진|진료|치과/,"pulse"],[/약속|저녁|점심|식사|모임|카페/,"smile"],[/비행|출국|공항|여행|기차/,"foot"],[/제출|서류|자료|정산|예산|보고|품의|출력/,"doc"],[/수업|강의|시험|공부/,"list"],[/회의|미팅|면담|방문/,"user"]];
const evi=x=>{const m=EVI.find(e=>e[0].test(x.title));return m?m[1]:x.src==="R"?"check":"cal";};
function tlRows(items,isToday,now){let drew=false,h="",pe=null;const gap=(a,b)=>b-a>=60?'<div class="gap">'+until(b-a)+' 비어 있어요</div>':"";items.forEach(x=>{const past=isToday&&x.m!=null&&x.m<now&&!(x.em>now);
    if(isToday&&!drew&&x.m!=null&&x.m>=now){h+='<div class="nowl" aria-label="지금 '+clockStr(now)+'"><span>'+clockStr(now)+'</span></div>';drew=true;pe=Math.max(pe||0,now);}
    if(x.m!=null){if(pe!=null)h+=gap(pe,x.m);pe=Math.max(pe||0,x.em>x.m?x.em:x.m);}
    h+='<button class="ev tap'+(past?" past":"")+(x.src==="R"?" rem":"")+'" data-ev="'+(isToday?"":"D"+planDay+"|")+x.id+'"><span class="et">'+(x.time||"하루")+'</span><span class="ed">'+ico(evi(x),"ico-xs")+'</span><span class="em"><b>'+esc(ttl(x.title))+'</b><small>'+[x.end?x.time+"–"+x.end:"",x.loc,x.cal].filter(Boolean).map(esc).join(" · ")+'</small></span></button>';});
  if(isToday&&!drew&&items.some(x=>x.m!=null))h+='<div class="nowl"><span>'+clockStr(now)+'</span></div>';return h;}
const evRow=(x,pre)=>'<button class="ev tap'+(x.src==="R"?" rem":"")+'" data-ev="'+pre+x.id+'"><span class="et">'+(x.time||"하루")+'</span><span class="em"><b>'+esc(ttl(x.title))+'</b><small>'+[x.loc,x.cal].filter(Boolean).map(esc).join(" · ")+'</small></span>'+ico("chev","ico-sm rc")+'</button>';
function cFlow(c){const left=c.items.filter(x=>x.m==null||x.m>=c.now||x.em>c.now);const ev=c.hr>=19&&!left.some(x=>x.m!=null);const L=ev?c.tmr:left;
  return hd(ev?"내일":"남은 일정",'<button class="lk" data-go="plan">전체 보기</button>')+card(L.length?L.slice(0,5).map(x=>evRow(x,ev?"T":"")).join("")+(L.length>5?'<button class="more" data-go="plan">'+(L.length-5)+'개 더 보기</button>':""):empty(ev?"내일은 비어 있어요":"남은 일정이 없어요",ev?"푹 쉬어도 되는 날이에요":"오늘 할 일을 모두 지나왔어요"),"flow");}
const lvc=s=>s>=70?"--good":s>=55?"--accent":s>=40?"--warn":"--bad";
function cAsk(c){if(!window.AIP||!ls("ai_token")||ls("ai_on")==="0")return"";const q=c.hr>=18?["내일 일정에서 미리 챙길 것 알려 줘","오늘 하루 정리해 줘"]:c.hr<11?["오늘 일정 순서대로 정리해 줘","오늘 뭐부터 하면 좋을까?"]:["남은 일정에서 준비할 것 알려 줘","이번 주 일정 요약해 줘"];
  return'<div class="ask"><button class="askb tap" data-ask="">'+KORA_MARK+'<span>KORA에게 물어보기</span></button>'+q.map(x=>'<button class="chip" data-ask="'+esc(x)+'">'+x+'</button>').join("")+'</div>';}
function renderHome(){applyLunchDefault();const c=ctx(),d=parseYmd(TODAY);const off=!navigator.onLine;
  const hh=head("오늘",(d.getMonth()+1)+"월 "+d.getDate()+"일 "+WEEK[d.getDay()]+"요일"+(HOLI.includes(TODAY)?" · 공휴일":""),""),root=$("v-home"),busy=hold||pkA,old=root.__m&&root.__m.get("hero"),hero=()=>["hero",busy&&old?old.html:cHero(c)],cards=[];
  if(!CFG.key||waiting()&&!S.briefs.length)cards.push(["head",hh]);
  if(!CFG.key)cards.push(["key",card(empty("KORA와 연결해 주세요","앱 비밀번호를 넣으면 일정·건강·기록이 모두 들어와요",'<button class="btn" data-go="link">연결하기</button>'))]);
  else if(waiting()&&!S.briefs.length)cards.push(["sk",skel(4)]);
  else if(!S.loadedAt&&!S.health&&!S.briefs.length)cards.push(hero(),["fail",card(empty("아직 불러오지 못했어요",esc(statusMsg.split(" · ")[0])+". 기록은 지금도 남길 수 있어요",reBtn))],["log",hd("기록하기")+cLog(c)]);
  else cards.push(hero(),["off",off?'<div class="note">'+ico("cloud","ico-sm")+'오프라인이에요. 기록은 이 폰에 저장했다가 보내요.</div>':""],["body",cBody(c)],["do",cDo(c)],["flow",cFlow(c)],["log",hd("더 기록하기")+cLog(c)],["ask",cAsk(c)]);
  paint(root,cards);if(!busy&&pk==null)paintSky(nowMin());settle();}

/* ---------- 일정 ---------- */
function renderPlan(){if(!planDay)planDay=TODAY;const c=ctx(),base=addDays(TODAY,-parseYmd(TODAY).getDay()+planWeek*7);const days=Array.from({length:7},(_,i)=>addDays(base,i));const m=parseYmd(planDay);
  const it=planItems(planDay),H=S.health,isT=planDay===TODAY,diff=Math.round((parseYmd(planDay)-parseYmd(TODAY))/864e5);const out=diff>6||diff<0;
  const strip='<div class="card week" id="week"><button class="ib sm" data-act="wk-" aria-label="지난주"'+(planWeek<=-1?" disabled":"")+'>'+ico("chev","ico-sm flip")+'</button><span class="wkl">'+shortDate(days[0]).replace(/\(.*/,"")+" – "+shortDate(days[6]).replace(/\(.*/,"")+'</span><div class="wk" data-hs>'+days.map(d=>{const n=planItems(d).length,w=parseYmd(d).getDay();return'<button class="wd'+(d===planDay?" on":"")+(d===TODAY?" today":"")+(w===0||HOLI.includes(d)?" sun":"")+'" data-pd="'+d+'" aria-pressed="'+(d===planDay)+'" aria-label="'+korDate(d)+", 일정 "+n+'개"><small>'+WEEK[w]+'</small><b>'+parseYmd(d).getDate()+'</b><i class="'+(n?"has":"")+'"></i></button>';}).join("")+'</div><button class="ib sm" data-act="wk+" aria-label="다음 주"'+(planWeek>=1?" disabled":"")+'>'+ico("chev","ico-sm")+'</button></div>';
  
  const clashT=clash(it.filter(x=>x.m!=null&&x.src!=="R"),isT?c.now:0);
  const notes=S.briefs.filter(b=>(b.kind==="출발"&&str(b.date)>=TODAY)||(b.kind==="마감"&&str(b.date)===TODAY)).slice(0,3);
  const up=[];for(let i=1;i<7;i++){const d=addDays(TODAY,i);if(d===planDay)continue;const x=planItems(d).filter(x=>x.src!=="R");if(x.length)up.push([d,x]);}
  const birth=arr(H&&H.reminders).filter(r=>/생일/.test(str(r.list))&&str(r.due).slice(0,10)>=TODAY&&str(r.due).slice(0,10)<=addDays(TODAY,30)).sort((a,b)=>str(a.due).localeCompare(str(b.due)));
  paint($("v-plan"),[["head",head((m.getMonth()+1)+"월 "+m.getDate()+"일",WEEK[m.getDay()]+"요일"+(HOLI.includes(planDay)?" · 공휴일":"")+" · 일정 "+it.length+"개",planDay!==TODAY||planWeek?'<button class="btn soft mini" data-act="today">오늘</button>':"")],["week",strip],
    ["day",(clashT?'<div class="note warn">'+ico("bell","ico-sm")+'<span>'+esc(clashT[0].time+" "+ttl(clashT[0].title))+' · '+esc(clashT[1].time+" "+ttl(clashT[1].title))+'<br>시간이 겹쳐요</span></div>':"")+(it.length?planList(it,isT,c.now,planDay):card(waiting()?'<div class="sk"><i></i><i></i></div>':empty(!H?"일정을 아직 못 받았어요":out?"이 날은 아직 받아 온 일정이 없어요":"비어 있는 날이에요",!H?esc(syncState()[2]):out?"Apple 백업은 오늘부터 7일치를 보내 줘요":"새 일정은 Claude에게 말하면 캘린더에 넣어 줘요"),"flow"))],
    ["notes",notes.length?hd("출발 · 마감")+card(notes.map(noticeRow).join(""),"list"):""],
    ["up",up.length?hd("이번 주 남은 일정")+card(up.map(([d,x])=>'<button class="row tap" data-pd="'+d+'"><span class="dt"><b>'+parseYmd(d).getDate()+'</b><small>'+WEEK[parseYmd(d).getDay()]+'</small></span><span class="rm"><b>'+esc(ttl(x[0].title))+'</b><small>'+esc(x[0].time||"하루 종일")+(x.length>1?" · 외 "+(x.length-1)+"개":"")+'</small></span>'+ico("chev","ico-sm rc")+'</button>').join(""),"list"):""],
    ["over",c.over.length?card(row({go:"over",i:"list",c:"c-heart",t:"지난 할 일 "+c.over.length+"개",s:"Apple 미리 알림에서 완료하지 않은 것"}),"list"):""],
    ["birth",birth.length?hd("다가오는 생일")+card(birth.map(r=>{const k=str(r.due).slice(0,10),n=Math.round((parseYmd(k)-parseYmd(TODAY))/864e5);return row({i:"heart",c:"c-heart",t:esc(noEmo(r.title)),s:shortDate(k),r:n?"D-"+n:"오늘"});}).join(""),"list"):""],
    ["foot",H&&H.backupAt?'<p class="foot">Apple 백업 '+esc(H.backupAt)+' 기준</p>':""]]);}
/* 시간 · 줄 · 유리 카드. 지난 구간은 강조색으로 채우고, 지금 자리에 표시를 넣는다 */
function planList(items,isT,now,day){const U=items.filter(x=>x.m==null),T=items.filter(x=>x.m!=null),at=x=>'data-ev="'+(isT?"":"D"+day+"|")+x.id+'"';
  let h=U.length?'<div class="allday">'+U.map(x=>'<button class="tap'+(x.src==="R"?" rem":"")+'" '+at(x)+'><small>'+(x.src==="R"?"할 일":"종일")+'</small>'+esc(ttl(x.title))+'</button>').join("")+'</div>':"";if(!T.length)return h;
  let drew=!isT;const nl='<div class="pn" role="img" aria-label="지금 '+clockStr(now)+'"><span>'+clockStr(now)+'</span><i></i></div>';h+='<div class="plist">';
  T.forEach(x=>{const en=x.em>x.m?x.em:x.m+(x.src==="R"?0:60),past=isT&&en<=now,on=isT&&x.m<=now&&en>now;if(!drew&&x.m>now){h+=nl;drew=true;}
    h+='<div class="pr'+(past?" past":on?" on":"")+(isT&&x.m<=now?" gone":"")+'"><span class="et">'+x.time+'</span><i class="pd"></i><button class="pc tap" '+at(x)+'><span class="rm"><b>'+esc(ttl(x.title))+'</b><small>'+[x.time+(x.end?"–"+x.end:""),x.loc,x.src==="R"?x.cal||"미리 알림":""].filter(Boolean).map(esc).join(" · ")+'</small></span>'+(on?'<em class="pnow">지금</em>':ico(x.src==="R"?"check":"chev","ico-sm rc"))+'</button></div>';});
  return h+(drew?"":nl)+'</div>';}
function findItem(code){let d=TODAY,id=code;if(code[0]==="T"){d=addDays(TODAY,1);id=code.slice(1);}else if(code[0]==="D"){d=code.slice(1,11);id=code.slice(12);}return[d,planItems(d).find(x=>x.id===id)];}
function openEvent(code){const[d,x]=findItem(code);if(!x)return;const now=new Date(),nm_=now.getHours()*60+now.getMinutes(),left=d===TODAY&&x.m!=null?x.m-nm_:null;
  const kv=(k,v)=>v?'<div class="kv"><small>'+k+'</small><b>'+v+'</b></div>':"";
  openSheet(x.src==="R"?"미리 알림":"일정",'<h2 class="sh">'+esc(x.title)+'</h2>'+(left!=null&&left>0?'<p class="sl">'+until(left)+' 뒤</p>':"")+'<div class="kvs">'+kv("날짜",x.range?esc(x.range):korDate(d))+kv("시간",x.time?esc(x.time)+(x.end?" – "+esc(x.end):""):"시간 정하지 않음")+kv("장소",esc(x.loc))+kv(x.src==="B"?"출처":"목록",esc(x.cal))+'</div>'+(x.memo?'<div class="memo">'+esc(x.memo)+'</div>':"")+
    (window.AIP&&ls("ai_token")?'<button class="btn soft wide" data-ask="'+esc("'"+x.title+"' ("+shortDate(d)+" "+(x.time||"")+") 준비할 것 알려 줘")+'">KORA에게 준비할 것 물어보기</button>':"")+(x.src!=="B"?'<p class="foot">바꾸거나 완료하려면 Apple '+(x.src==="R"?"미리 알림":"캘린더")+'에서 해 주세요. 다음 백업 때 반영돼요.</p>':""));}

/* ---------- 몸 ---------- */
/* 몸 화면의 유리 카드: 잠 띠 · 걸음 막대사탕 · 심박 선 · 물 칸 */
function gCard(id,l,r_,big,g,cl,lab){return'<div role="button" tabindex="0" class="gc tap '+(cl||"")+'" data-x="'+id+'" aria-label="'+esc(lab)+'"><span class="gh"><small>'+l+'</small>'+(r_?'<em class="ac">'+r_+'</em>':"")+'</span><b class="gv">'+big+'</b>'+g+'</div>';}
function lolli(ids,val,G,say){const v=ids.map(val),mx=Math.max(G*1.15,...v.map(x=>x||0)),Y=x=>(84-x/mx*76).toFixed(1);return'<svg class="gs" viewBox="0 0 140 92" aria-hidden="true"><path d="M0 '+Y(G)+'H140" class="gl0"/>'+v.map((x,i)=>{const X=8+i*20.6;return x==null?'<circle cx="'+X+'" cy="84" r="2" class="gno"/>':'<path d="M'+X+' 86V'+Y(x)+'" class="'+(x>=G?"hi":"lo")+'"/><circle cx="'+X+'" cy="'+Y(x)+'" r="'+(i===6?5.5:4)+'" class="'+(x>=G?"hi":"lo")+'"/>';}).join("")+'</svg><span class="gf"><i>'+WEEK[parseYmd(ids[0]).getDay()]+'</i><i>목표 '+say(G)+'</i><i>오늘</i></span>';}
function hline(ids,val){const a=ids.map((d,i)=>[i,val(d)]).filter(x=>x[1]!=null);if(a.length<2)return'<p class="gm">기록이 이틀 넘게 쌓이면 흐름을 그려요</p>';const lo=Math.min(...a.map(x=>x[1])),hi=Math.max(...a.map(x=>x[1])),sp=hi-lo||1,P_=a.map(([i,x])=>[6+i*21.3,78-(x-lo)/sp*56]);let d="M"+P_[0].map(x=>x.toFixed(1)).join(" ");for(let i=1;i<P_.length;i++){const p=P_[i-1],q=P_[i],m=(p[0]+q[0])/2;d+="C"+[m,p[1],m,q[1],q[0],q[1]].map(x=>x.toFixed(1)).join(" ");}const z=P_[P_.length-1];
  return'<svg class="gs" viewBox="0 0 140 92" aria-hidden="true">'+Array.from({length:36},(_,i)=>'<circle cx="'+(6+i%9*16)+'" cy="'+(16+Math.floor(i/9)*21)+'" r="1" class="gd"/>').join("")+'<path d="'+d+'" class="gln"/><circle cx="'+z[0].toFixed(1)+'" cy="'+z[1].toFixed(1)+'" r="5" fill="#fff"/></svg><span class="gf"><i>7일 전</i><i>'+Math.round(lo)+"–"+Math.round(hi)+'</i><i>어제</i></span>';}
function renderHealth(){const c=ctx(),L=c.L,H=S.health,ref=addDays(TODAY,-1);const n=sleepOn(TODAY)||latestSleep(),s=n?SCORE.sleep(n,sleepsBefore(n.date)):null;
  const root=$("v-health");let hero,partsC="";
  if(waiting())hero=skel(1);
  else if(!H)hero=card(empty("건강 데이터가 아직 없어요",esc(syncState()[2]),reBtn));
  else if(L.score==null)hero=card(empty("오늘 점수는 아직이에요",esc(L.tip),reBtn));
  else{const pl={"수면":"moon","HRV":"pulse","안정심박":"heart","최근 3일 수면":"bed"};
    hero='<div class="ready"><div class="rt bn"><b class="huge">'+nm("rs",L.score)+'</b><div class="rx"><span class="lv" style="--c:var('+lvc(L.score)+')">'+ico(lv5(L.score)[3],"ico-xs")+lv5(L.score)[1]+'</span><p>'+esc(L.tip)+'</p></div></div><div class="rul" style="--p:'+clamp(L.score,0,100)+'%" role="img" aria-label="컨디션 '+L.score+'점, 100점까지"><i></i></div></div>';partsC=hd("점수는 이렇게 나왔어요")+card('<div class="parts">'+L.c.parts.map(p=>'<div class="pt"><span>'+ico(pl[p.k]||"list","ico-xs")+p.k+'</span><i><u style="width:'+Math.round(clamp(p.v,0,1)*100)+'%"></u></i><b>'+Math.round(clamp(p.v,0,1)*100)+'</b></div>').join("")+'</div><button class="lk in" data-info="ready">계산 방법 보기</button>');}
  const ws=weightState(),mt=mealsOf(TODAY),wp=weekPlan();
  /* 도시락 칸: 중요한 것일수록 큰 칸 */
  const tile=(go_,t,big,s,g,cl)=>'<button class="tile tap '+(cl||"")+'" data-go="'+go_+'"><span class="tt">'+t+'</span><b>'+big+'</b><small>'+s+'</small>'+(g||"")+'</button>';
  const stv=c.steps!=null?c.steps:c.ystep,rh=c.rhr?c.rhr.y:metric(ref,"안정심박");
  const w7=lastIds(7),G=goal("step"),W=goal("water"),wt_=today.water,sg=n?[["deep","깊은 잠","--deep"],["core","얕은 잠","--core"],["rem","렘","--rem"],["awakeMin","깸","--awake"]].filter(x=>n[x[0]]):[];
  const stage=sg.length?'<div class="stg">'+sg.map(([k,,c_])=>'<i style="flex:'+n[k]+';background:var('+c_+')"></i>').join("")+'</div><div class="lgd">'+sg.map(([k,l,c_])=>'<div><i style="background:var('+c_+')"></i><small>'+l+'</small><b>'+hm(n[k])+'</b></div>').join("")+'</div>':"";
  const bento='<div class="gcs">'+gCard("sleep",n&&n.date!==TODAY?shortDate(n.date)+" 아침 수면":"지난밤 수면",n?usual(n).replace(/ 더 잤어요$/," 더").replace(/ 덜 잤어요$/," 덜"):"",n?hmHTML(n.asleep):"—",(n?'<p class="gm">'+hhmmStr(n.bed)+" → "+hhmmStr(n.wake)+(s?" · "+s.score+"점":"")+'</p>':'<p class="gm">폰 뒤를 톡톡하면 들어와요</p>')+stage,"w2","수면 "+(n?hm(n.asleep):"기록 없음")+", 자세히")
    +gCard("act",c.steps!=null||stv==null?"걸음":"어제 걸음","",stv!=null?fmtN(stv):"—",lolli(w7,d=>metric(d,"걸음"),G,x=>x%1000?fmtN(x):x/1000+"천"),"","걸음 "+(stv!=null?fmtN(stv)+"보":"기록 없음")+", 자세히")
    +gCard("heart","안정 심박","",rh!=null?Math.round(rh)+"<small>bpm</small>":"—",hline(lastIds(8).slice(0,7),d=>metric(d,"안정심박")),"","안정 심박 "+(rh!=null?Math.round(rh)+", "+(c.rhr?c.rhr.st:""):"기록 없음")+", 자세히")
    +gCard("water","물","",nm("w",wt_)+"<small>/ "+W+"잔</small>",'<button class="addw" data-act="water+" data-lp="water" aria-label="물 한 잔 더하기, 꾹 누르면 한 잔 빼기">'+ico("plus")+'</button><span class="cps" aria-hidden="true">'+Array.from({length:Math.min(W,16)},(_,i)=>'<i class="'+(i<wt_?"on":"")+'"></i>').join("")+'</span>',"w2","물 "+wt_+"잔, 목표 "+W+"잔, 자세히")+'</div><div class="bento">'
    +tile("weight","체중",ws.none?"—":(Math.round(ws.now*10)/10)+"<em>kg</em>",ws.none?"아직 기록이 없어요":ws.phase)+tile("meals","오늘 식사",mt.length?"약 "+fmtN(nutri(mt).kcal)+"<em>kcal</em>":"—",mt.length?mt.length+"가지":"기록 없음")
    +tile("plan2","운동 계획",wp.done+"<em>/ "+wp.n+"번</em>","이번 주",'<span class="wd3" aria-hidden="true">'+Array.from({length:wp.n},(_,i)=>'<i class="'+(i<wp.done?"on":"")+'"></i>').join("")+'</span>')+tile("goals","목표",fmtN(goal("step"))+"<em>보</em>","물 "+goal("water")+"잔 · 수면 7시간")+'</div>';
  const wk=lastIds(7),sc=d=>{const x=SCORE.condition(d);return x.score==null?null:x.score;};
  paint(root,[["head",head("몸",H&&lastHealthAt()?"마지막 백업 "+esc(lastHealthAt().slice(5).replace("-","/")):esc(syncState()[0]),"")],["flag",redFlags().map(x=>'<div class="note warn">'+ico("bell","ico-sm")+'<span><b>'+x[0]+'</b><br>'+x[1]+' · 한 번 더 재 보고, 불편하거나 계속되면 진료를 받아 주세요.</span></div>').join("")],["ready",hero],["rows",bento],["parts",partsC],["sub",'<div class="page-sub" hidden></div>'],["tr",'<button class="card trb tap" data-go="trend"><span class="rm"><b>변화와 패턴</b><small>'+(c1=>c1.ok?(c1.flat?"수면은 그 전 7일과 비슷해요":"수면이 그 전 7일보다 "+hm(Math.abs(c1.d))+" "+(c1.d>0?"늘었어요":"줄었어요")):"지난주 · 지난달 · 6개월을 비교해요")(compare("sleep",7))+'</small></span>'+spark(lastIds(30).map(MET.sleep.f),"var(--accent-ink)")+'</button>'],
    ["wk",wk.filter(d=>sc(d)!=null).length>1?hd("최근 7일 컨디션")+card(bars(wk,sc,{max:100,say:x=>x+"점"})):""],["disc",'<p class="foot">참고용이에요. 증상이 있거나 계속되면 진료를 받아 주세요.</p>']]);settle();}
/* 하루 기록 시트 */
function dayDetail(d){const x=dayData(d)||blankDay(d),c=SCORE.condition(d),n=sleepOn(d),st=metric(d,"걸음");const kv=(k,v)=>'<div class="kv"><small>'+k+'</small><b>'+esc(v)+'</b></div>';
  return'<div class="kvs">'+kv("컨디션",c.score!=null?c.score+"점":"—")+kv("수면",n?hm(n.asleep):"기록 없음")+kv("걸음",st!=null?fmtN(st)+"보":"—")+kv("물",x.water+"잔")+kv("커피",x.coffee+"잔")+kv("운동",x.workout.join(" · ")||"없음")+kv("술",alcText(x.alcohol)||"안 마심")+kv("기분",[x.condition.map(k=>COND[k-1]?COND[k-1][2]:"").join(" · "),x.mood.join(" · ")].filter(Boolean).join(" / ")||"—")+'</div>'+(x.memo?'<div class="memo">'+esc(x.memo)+'</div>':"");}

/* ---------- 나 ---------- */
function renderMe(){const[ss,,msg]=syncState();const age=healthAge();
  paint($("v-me"),[["head",head("나","KORA "+APP_VER,"")],
    ["sync",card(row({go:"link",i:"link",c:ss==="연결됨"?"c-good":"c-heart",t:"연결 · 동기화",s:'<span id="statusLine">'+esc(statusMsg||ss)+'</span>',r:'<i id="netDot" class="net '+statusState+'"></i>'})+row({go:"ai",i:"spark",c:"c-accent",t:"KORA AI",s:ls("ai_token")?(ls("ai_on")==="0"?"꺼짐":"켜짐"):"연결 전"}),"list")],
    ["set",hd("설정")+card(row({go:"look",i:"sun",c:"c-caf",t:"화면",s:({auto:"하루 따라 바뀌는 풍경",dawn:"해 뜰 때 풍경",noon:"낮 풍경",dusk:"노을 풍경",night:"밤 풍경"})[skyMode()]+" · 글자 "+({"1":"보통","1.12":"크게","1.25":"아주 크게"})[ls("ys_font")||"1"]})+row({go:"defaults",i:"check",c:"c-act",t:"기록 기본값",s:lunchDefOn()?"평일 점심 "+esc(lunchPlace()):"점심 자동 기록 꺼짐"})+row({go:"hiddenr",i:"list",c:"c-sleep",t:"안내 규칙",s:RULES.length+"가지 규칙 · 오늘 숨긴 것 "+hidden().length+"개"}),"list")],
    ["info",hd("알아 두기")+card(row({go:"brieftime",i:"bell",c:"c-water",t:"브리핑 시간",s:"아침·저녁 하루 두 번"})+row({go:"quality",i:"pulse",c:"c-heart",t:"자료 상태",s:"빠진 날 · 이상한 값 · 옮기기"})+row({go:"data",i:"shield",c:"c-good",t:"데이터와 개인정보",s:"어디에 저장되는지"}),"list")]]);}

/* ---------- 화면들 ---------- */
const infoB=k=>'<button class="inf" data-info="'+k+'" aria-label="설명 보기">i</button>';
const kv=(k,v,s)=>'<div class="kv"><small>'+k+'</small><b>'+v+'</b>'+(s?'<em>'+s+'</em>':"")+'</div>';
const seg=(act,opts,cur)=>'<div class="seg" role="group">'+opts.map(([v,l])=>'<button data-act="'+act+'" data-v="'+v+'" class="'+(String(v)===String(cur)?"on":"")+'" aria-pressed="'+(String(v)===String(cur))+'">'+l+'</button>').join("")+'</div>';
function noticeRow(b){return'<button class="row tap'+(isUnread(b)?" new":"")+'" data-bid="'+esc(bidOf(b))+'"><span class="ri">'+ico(KIND_ICO[b.kind]||"bell")+'</span><span class="rm"><b>'+esc(noEmo(str(b.headline))||"알림")+'</b><small>'+esc((str(b.kind)||"알림")+" · "+(str(b.date)!==TODAY?shortDate(b.date)+" ":"")+hhmm(b.createdAt))+'</small></span>'+ico("chev","ico-sm rc")+'</button>';}
function openBrief(b){{const r=readIds(),i=bidOf(b);if(!r.includes(i)){r.push(i);ls("ys_read",JSON.stringify(r.slice(-80)));}}const li=(t,r)=>r?'<h3 class="s3">'+t+'</h3><div class="card in list">'+r+'</div>':"";const p=x=>'<div class="row"><span class="rm"><b class="n">'+esc(str(x))+'</b></span></div>';const kvb=a=>a.length?'<div class="kvs">'+a.map(t=>kv(esc(str(t.label)),esc(str(t.value)||"—"),esc(str(t.note)))).join("")+'</div>':"";
  openSheet((str(b.kind)||"알림")+(BRIEF_KINDS.includes(b.kind)?" 브리핑":""),'<h2 class="sh">'+esc(str(b.headline)||"알림")+'</h2><p class="sl">'+esc(korDate(str(b.date)||TODAY)+" "+hhmm(b.createdAt))+'</p>'+(b.sub?'<p class="tx">'+esc(str(b.sub))+'</p>':"")+arr(b.alerts).map(a=>'<div class="note warn">'+ico("bell","ico-sm")+esc(noEmo(str(a)))+'</div>').join("")+
    (b.ai&&(b.ai.condition||b.ai.sleep)?'<p class="tx">'+esc([str(b.ai.condition),str(b.ai.sleep)].filter(Boolean).join(" "))+'</p>':"")+kvb(arr(b.tiles))+li("일정",arr(b.schedule).map(s=>p(str(s.time)+"  "+str(s.text))).join(""))+li("우선순위",arr(b.priorities).map((x,i)=>p((i+1)+". "+str(x))).join(""))+li("업무",arr(b.tasks).map(p).join(""))+li("내용",arr(b.items).map(p).join(""))+(arr(b.markets).length?'<h3 class="s3">지표</h3>'+kvb(arr(b.markets)):"")+
    li("뉴스",arr(b.news).map(n=>{n=n&&typeof n==="object"?n:{text:n};return p((n.tag?str(n.tag)+" · ":"")+str(n.text)+(n.source?" ("+str(n.source)+")":""));}).join(""))+li("답해 주세요",arr(b.questions).map(p).join(""))+arr(b.sections).map(s=>li(esc(str(s.title)),arr(s.items).map(p).join(""))).join("")+(b.quote?'<p class="qt">'+esc(str(b.quote))+'</p>':"")+(b.footnote?'<p class="foot">'+esc(str(b.footnote))+'</p>':""));}
let inboxF="전체";
const PAGES={
sleep:{title:"수면",render(){const H=S.health,D=sleepDates();if(!D.length)return[["e",card(empty("수면 기록이 없어요",esc(syncState()[2]),reBtn))]];
  const last=D[D.length-1];if(!sleepView||!D.includes(sleepView))sleepView=last;const n=sleepOn(sleepView),i=D.indexOf(sleepView),s=SCORE.sleep(n,sleepsBefore(n.date)),prev=sleepsBefore(n.date).slice(0,7),pa=avg(prev.map(x=>x.asleep));
  const debt=sleepDebt(),tb=targetBed(debt),eff=n.inBed?n.asleep/n.inBed:null,R=lastSleeps(rangeS),ids=lastIds(rangeS);const tot=(n.deep||0)+(n.core||0)+(n.rem||0)+(n.awakeMin||0);const sg=[["deep","깊은","--deep"],["core","얕은","--core"],["rem","REM","--rem"],["awakeMin","깸","--awake"]];
  const beds=R.map(x=>bedMin(x.bed)).filter(x=>x!=null),wk=R.map(x=>minOfDay(x.wake)).filter(x=>x!=null),sd=a=>{if(a.length<3)return null;const m=avg(a);return Math.sqrt(avg(a.map(x=>(x-m)*(x-m))));},bsd=sd(beds);const aiT=n.date===TODAY?briefAI("sleep"):"";
  const late=last!==TODAY&&sleepView===last?'<div class="note">'+ico("clock","ico-sm")+'지난밤 기록이 아직 없어서 '+shortDate(last)+' 아침 기록을 보여 줘요.</div>':"";
  return[["scn",scene(hm(n.asleep)+".",usual(n)?usual(n)+".":"",obj("moon"))],["late",late],
  ["n",'<div class="card"><div class="dn"><button class="ib" data-act="sv-" aria-label="이전 밤"'+(i<=0?" disabled":"")+'>'+ico("chev","ico-sm flip")+'</button><b>'+(n.date===TODAY?"지난밤":shortDate(addDays(n.date,-1))+" 밤")+'</b><button class="ib" data-act="sv+" aria-label="다음 밤"'+(i>=D.length-1?" disabled":"")+'>'+ico("chev","ico-sm")+'</button></div><div class="kv3"><div><small>잠든 시각</small><b>'+esc(hhmmStr(n.bed))+'</b></div><div><small>일어난 시각</small><b>'+esc(hhmmStr(n.wake))+'</b></div><div><small>수면 점수</small><b>'+nm("ss",s?s.score:"—")+'</b></div></div>'+
    (tot?'<div class="stg">'+sg.map(([k,,c])=>n[k]?'<i style="flex:'+n[k]+';background:var('+c+')"></i>':"").join("")+'</div><div class="lgd">'+sg.map(([k,l,c])=>'<div><i style="background:var('+c+')"></i><small>'+l+'</small><b>'+hm(n[k])+'</b></div>').join("")+'</div>':"")+'</div>'],
  ["tip",hd("오늘 밤")+card('<div class="kvs two">'+kv("눕는 시각",tb.bed)+kv("일어날 시각",tb.wake)+'</div><p class="tx sm">'+esc(tb.why)+'</p>')],
  ["eff",hd("자세히",infoB("sleep"))+card('<div class="kvs">'+kv("누워 있던 시간",hm(n.inBed))+kv("수면 효율",eff?Math.round(eff*100)+"%":"—",eff?(eff>=.85?"좋음":eff>=.75?"보통":"낮음"):"")+kv("깬 시간",hm(n.awakeMin))+kv("깬 횟수",n.awakeCount!=null?n.awakeCount+"번":"—")+'</div>'+(s?'<div class="parts">'+s.parts.map(p=>'<div class="pt"><span>'+p.k+'</span><i><u style="width:'+Math.round(clamp(p.v,0,1)*100)+'%;background:var(--c-sleep)"></u></i><b>'+Math.round(clamp(p.v,0,1)*p.w)+'<em>/'+p.w+'</em></b></div>').join("")+'</div>':""))],
  ["tr",hd("추세",seg("range",[[7,"7일"],[30,"30일"]],rangeS))+card(bars(ids,d=>{const x=sleepOn(d);return x?x.asleep:null;},{goal:420,goalT:"7시간",fmt:x=>ids.length>10?"":(Math.round(x/6)/10)+"h",say:hm,stack:d=>{const x=sleepOn(d);return x&&(x.deep||x.core||x.rem)?[[x.rem,"--rem"],[x.core,"--core"],[x.deep,"--deep"]]:x?[[1,"--core"]]:null;}})+'<div class="kvs">'+kv("평균 수면",hm(avg(R.map(x=>x.asleep))))+kv("7시간 넘은 날",R.filter(x=>x.asleep>=420).length+" / "+R.length+"일")+kv("평균 잠든 시각",beds.length?clockStr(avg(beds)):"—",bsd==null?"":"±"+hm(bsd))+kv("평균 기상",wk.length?clockStr(avg(wk)):"—")+'</div>')],
  ["ad",hd("제안")+card('<p class="tx">'+esc(aiT||sleepTrendText(R))+'</p><ul class="ul">'+sleepTips(R,bsd).map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul>')]];}},
heart:{title:"심장",render(){const ref=addDays(TODAY,-1);const msg={"안정심박":v=>v.st==="평소 범위"?"내 평소와 비슷해서 안정적이에요.":/높음/.test(v.st)?"평소("+Math.round(v.b.med)+")보다 높아요. 피로·수면 부족·음주·스트레스가 있으면 올라가요.":"평소보다 낮아요. 잘 쉬었을 때 이렇게 내려가요.","HRV":v=>v.st==="평소 범위"?"내 평소 범위 안이라 회복이 무난해요.":/낮음/.test(v.st)?"평소보다 낮아요. 몸이 아직 회복 중이라는 신호일 수 있어요.":"평소보다 높아요. 회복이 잘된 편이에요.","걷기심박":v=>v.st==="평소 범위"?"걸을 때 심박이 평소와 비슷해요.":"걷는 속도·경사에 따라 달라져요."};
  const one=(k,n,u,up,inf)=>{const y=metric(ref,k);if(y==null)return"";const v=vsBase(k,ref);if(!v)return card('<div class="mh"><b>'+n+(inf?infoB(inf):"")+'</b><strong>'+Math.round(y)+'<em>'+u+'</em></strong></div><p class="tx sm">기록이 5일 쌓이면 내 평소 범위와 비교해 드려요.</p>');
    const lo=Math.min(v.b.min,y),hi=Math.max(v.b.max,y),sp=hi-lo||1,p=x=>((x-lo)/sp*100).toFixed(1);const tone=v.st==="평소 범위"||up===null?"ok":(/높음/.test(v.st))===up?"ok":/약간/.test(v.st)?"mid":"bad";
    return card('<div class="mh"><b>'+n+(inf?infoB(inf):"")+'</b><strong>'+Math.round(y)+'<em>'+u+'</em></strong></div><div class="rg"><i style="left:'+p(v.b.q1)+'%;width:'+(p(v.b.q3)-p(v.b.q1)).toFixed(1)+'%"></i><b class="'+tone+'" style="left:'+p(y)+'%"></b></div><div class="rgl"><span>'+Math.round(lo)+'</span><span>평소 '+Math.round(v.b.q1)+'–'+Math.round(v.b.q3)+'</span><span>'+Math.round(hi)+'</span></div><p class="tx sm"><span class="tone '+tone+'">'+v.st+'</span> '+msg[k](v)+'</p>'+bars(lastIds(8).slice(0,7),d=>metric(d,k),{color:"var(--c-heart)",fmt:x=>Math.round(x),say:x=>Math.round(x)+u}));};
  const oth=[["혈중산소","혈중 산소","%","spo2"],["호흡수","수면 중 호흡","회/분","resp"],["VO2max","심폐 체력","","vo2"]].map(([k,n,u,f])=>{const y=metric(ref,k);return y==null?"":'<div class="kv"><small>'+n+infoB(f)+'</small><b>'+(Math.round(y*10)/10)+'<em>'+u+'</em></b></div>';}).join("");
  const a=one("안정심박","안정 심박","bpm",false,"rhr"),b=one("HRV","심박 변이도","ms",true,"hrv"),c=one("걷기심박","걸을 때 심박","bpm",null,"");
  const rv=metric(ref,"안정심박"),rb=vsBase("안정심박",ref);return[["scn",scene(rv!=null?Math.round(rv)+"bpm.":"기록이 없어요.",rv!=null?"어제 안정 심박이에요"+(rb?". "+(rb.st==="평소 범위"?"평소와 비슷해요":"평소보다 "+(/높음/.test(rb.st)?"높아요":"낮아요"))+".":"."):"폰 뒤를 톡톡하면 들어와요.",obj("heart"))],["e",a||b||c?"":card(empty("어제 심장 기록이 없어요",esc(syncState()[2]),reBtn))],["a",a],["b",b],["c",c],["o",oth?hd("호흡 · 산소")+card('<div class="kvs">'+oth+'</div>'):""],["f",'<p class="foot">어제 값과 내 최근 30일을 비교했어요. 띠는 30일 중 가운데 절반이에요. 진단이 아니에요.</p>']];}},
act:{title:"활동",render(){const G=goal("step"),ids=lastIds(7),t=metric(TODAY,"걸음"),ref=addDays(TODAY,-1),past=ids.slice(0,6).map(d=>metric(d,"걸음")).filter(x=>x!=null);const m=(k,n,u,dg)=>{const y=metric(ref,k);return y==null?"":kv(n,(dg?Math.round(y*10)/10:fmtN(y))+'<em>'+u+'</em>');};const o=m("활동에너지","활동량","kcal")+m("운동시간","운동 시간","분")+m("거리","이동 거리","km",1)+m("스탠드시간","서 있던 시간","분");
  if(t==null&&!past.length)return[["e",card(empty("걸음 기록이 없어요",esc(syncState()[2]),reBtn))]];
  return[["scn",scene(t==null?"걸음을 기다려요":fmtN(t)+"걸음.",t==null?"폰 뒤를 톡톡하면 들어와요.":t>=G?"오늘 목표 "+fmtN(G)+"보를 채웠어요.":"목표까지 "+fmtN(G-t)+"걸음 남았어요.",obj(ringOf(t,G)),{p2:t!=null&&t<G?"약 "+Math.ceil((G-t)/110)+"분 걸으면 돼요.":""})],["s",""&&card('<div class="rt">'+dial((t||0)/G,112,11,'<b>'+(t==null?"—":Math.round(t/G*100))+'</b><small>%</small>',"var(--c-act)")+'<div class="rx"><b class="big">'+fmtN(t)+'<small>보</small></b><p>'+(t==null?"오늘 걸음은 아직이에요":t>=G?"목표 "+fmtN(G)+"보를 채웠어요":"목표까지 "+fmtN(G-t)+"보 · 약 "+Math.ceil((G-t)/110)+"분")+'</p></div></div>')],["w",hd("최근 7일")+card(bars(ids,d=>metric(d,"걸음"),{goal:G,goalT:G%1000?fmtN(G):G/1000+"천",color:"var(--c-act)",fmt:x=>x>=1000?(Math.round(x/100)/10)+"k":x,say:x=>fmtN(x)+"보"})+'<p class="tx sm">지난 6일 중 '+past.filter(x=>x>=G).length+'일 목표를 채웠고, 평균 '+fmtN(avg(past))+'보예요.</p>')],["o",o?hd("어제")+card('<div class="kvs">'+o+'</div>'):""]];}},
now:{title:"다음 일정",render(){const c=ctx(),f=focusOf(c),e=f.e,rest=c.items.filter(x=>x!==e&&(x.m==null||x.m>=c.now||x.em>c.now)),K=(k,v)=>v?'<div class="kv"><small>'+k+'</small><b>'+v+'</b></div>':"";
  const L=f.mode==="tmr"?c.tmr.filter(x=>x!==e):rest;
  return[["scn",scene(f.mode==="next"?e.time+".":esc(f.big)+(f.mode==="cur"||f.mode==="tmr"?".":""),e?esc(ttl(e.title))+".":f.mode==="none"?"폰 뒤를 톡톡하면 일정이 들어와요.":c.items.length?"시간 없는 할 일이 남아 있을 수 있어요.":"오늘은 정해진 일정이 없어요.",clockOb(),{p2:f.mode==="next"?(e.m-c.now<1?"지금 시작해요.":until(e.m-c.now)+" 남았어요."):f.mode==="tmr"?"내일 첫 일정이에요.":f.mode==="cur"?"지금 하고 있어요.":""})],
    ["d",e?hd("자세히")+card('<div class="kvs">'+K("시간",e.time?esc(e.time)+(e.end?" – "+esc(e.end):""):"정하지 않음")+K(e.src==="B"?"출처":"목록",esc(e.cal))+K("장소",esc(e.loc))+'</div>'+(e.memo?'<div class="memo">'+esc(e.memo)+'</div>':"")):""],
    ["ask",e&&window.AIP&&ls("ai_token")&&ls("ai_on")!=="0"?'<button class="btn soft wide" data-ask="'+esc("'"+e.title+"' ("+shortDate(f.mode==="tmr"?addDays(TODAY,1):TODAY)+" "+(e.time||"")+") 준비할 것 알려 줘")+'">KORA에게 준비할 것 물어보기</button>':""],
    ["l",hd(f.mode==="tmr"?"내일":"이어지는 하루",'<button class="lk" data-go="plan">일정 전체</button>')+card(L.length?L.map(x=>evRow(x,f.mode==="tmr"?"T":"")).join(""):empty("더 남은 일정이 없어요","오늘 할 일을 모두 지나왔어요"),"flow")]];}},
water:{title:"물",render(){const w=today.water,G=goal("water"),NK=["","한","두","세","네","다섯","여섯","일곱","여덟","아홉","열"],k=n=>(NK[n]||n)+(NK[n]?" ":"")+"잔";const ids=lastIds(7),v=ids.map(d=>{const y=dayData(d);return y?y.water:null;}),past=v.slice(0,6).filter(x=>x!=null);
  return[["scn",scene(w?"물 "+k(w)+".":"물 한 잔부터.",w>=G?"오늘 목표를 채웠어요.":k(G-w)+(w?"만 더 마셔요.":"이 오늘 목표예요."),cupOb(),{c:"cupw",cta:'<button class="btn" data-act="water+">한 잔 마셨어요</button><button class="btn line" data-act="water-"'+(w?"":" disabled")+'>되돌리기</button>'})],
    ["w",hd("최근 7일",'<span class="cap">'+(past.length?"하루 평균 "+(Math.round(avg(past)*10)/10)+"잔":"")+'</span>')+card(bars(ids,(d)=>v[ids.indexOf(d)],{goal:G,goalT:G+"잔",color:"var(--c-water)",say:x=>x+"잔"}))],
    ["g",card(row({go:"goals",i:"check",c:"c-water",t:"하루 목표",s:G+"잔 · 바꾸려면 누르세요"})+row({go:"log",i:"plus",c:"c-accent",t:"오늘 기록",s:"커피 · 식사 · 영양제 · 운동"}),"list")]];}},
wx:{title:"날씨",render(){const c=ctx(),w=wxOf(c),b=morningBrief()||heroBrief(),al=b?arr(b.alerts).map(x=>noEmo(str(x))).filter(x=>wet(x).rain||wet(x).snow||/바람|미세|더위|추위|한파|폭염|기온|우산/.test(x)):[],R=judge(c).filter(o=>["rain","snow","dust"].includes(o.k));const out=c.ev.filter(x=>x.m>c.now&&x.loc);
  return[["scn",scene(esc(w.big==="—"?"소식이 없어요":w.big)+".",w.k==="wet"?(w.big===w.n?wet(w.n).snow&&!wet(w.n).rain?"길이 미끄러울 수 있어요.":"나갈 때 우산 챙기세요.":esc(w.n)+"."):w.k==="none"?"아침 브리핑이 오면 알려 드려요.":w.n?esc(w.n)+".":"아침 브리핑 기준이에요.",obj(w.o))],
    ["d",c.wt?hd("오늘 날씨")+card('<div class="kvs">'+kv("기온 · 하늘",esc(w.v)||"—")+kv("소식",esc(w.n)||"없음")+'</div>'+al.map(x=>'<div class="note warn">'+ico("cloud","ico-sm")+esc(x)+'</div>').join("")):""],
    ["o",out.length?hd("나갈 일정")+card(out.map(x=>evRow(x,"")).join(""),"flow"):""],
    ["f",'<p class="foot">'+(b&&b.createdAt?esc((str(b.date)===TODAY?"오늘 ":shortDate(b.date)+" ")+hhmm(b.createdAt))+" 브리핑에서 가져왔어요. ":"")+'시간별 예보는 아직 들어오지 않아요.</p>']];}},
log:{title:"오늘 기록",render(){const d=today;const ct=(k,n,i,c,g)=>'<div class="ct"><span class="ri '+c+'">'+ico(i)+'</span><span class="rm"><b>'+n+'</b><small>'+(g?"목표 "+g+"잔":"오후 2시 전까지")+'</small></span><button class="pm" data-act="'+k+'-" aria-label="'+n+' 빼기"'+(d[k]<=0?" disabled":"")+'>−</button><strong>'+nm("L"+k,d[k])+'</strong><button class="pm add" data-act="'+k+'+" aria-label="'+n+' 더하기">+</button></div>';
  const meal=(f,l)=>{const v=d[f],op=mealOpts(f).concat(["직접 입력"]);return'<div class="ml"><small>'+l+'</small>'+chips("meal-"+f,v&&!op.includes(v)?[v].concat(op):op,x=>x===v)+'</div>';};
  return[["c",card(ct("water","물","drop","c-water",goal("water"))+ct("coffee","커피","coffee","c-caf"),"list")],["m",hd("컨디션 · 기분")+card(chips("cond",COND.map(([n,e,l])=>[n,'<span class="e">'+e+'</span>'+l]),v=>d.condition.includes(+v),"c5")+chips("mood",MOOD,v=>d.mood.includes(v)))],["w",hd("운동")+card(chips("work",WORK,v=>d.workout.includes(v)))],["f",hd("식사")+card(meal("breakfast","아침")+meal("lunch","점심")+meal("dinner","저녁"))],
    ["s",hd("영양제",'<button class="lk" data-act="picker" data-p="supp">목록 편집</button>')+card(mySupps().length?chips("supp",mySupps(),v=>d.supplement.includes(v)):empty("영양제 목록이 비어 있어요","목록 편집에서 골라 주세요"))],["a",hd("술",'<button class="lk" data-act="picker" data-p="alc">종류 · 잔 수</button>')+card(chips("alc",ALC.map((l,i)=>[i,l]),v=>d.alcohol.lv===+v||+v===0&&!d.alcohol.lv)+(d.alcohol.type?'<p class="tx sm">'+esc(alcText(d.alcohol))+'</p>':""))],
    ["memo",hd("메모")+'<textarea class="field" id="fMemo" rows="3" maxlength="1000" placeholder="오늘 남기고 싶은 말" aria-label="메모">'+esc(d.memo)+'</textarea><p class="foot" id="savedNote">'+esc(savedMsg)+'</p>'],
    ["g",hd("최근 7일 물")+card(bars(lastIds(7),x=>{const y=dayData(x);return y?y.water:null;},{goal:goal("water"),goalT:goal("water")+"잔",color:"var(--c-water)",say:x=>x+"잔"}))]];}},
over:{title:"지난 할 일",render(){const o=ctx().over.slice().reverse();return[["l",o.length?card(o.map(r=>row({i:"list",t:esc(r.title),s:shortDate(str(r.due).slice(0,10))+" · "+esc(str(r.list))})).join(""),"list"):card(empty("밀린 할 일이 없어요","모두 정리됐어요"))],["f",'<p class="foot">최근 14일 안에 완료하지 않은 Apple 미리 알림이에요. 끝낸 일이면 미리 알림에서 완료로 바꿔 주세요.</p>']];}},
inbox:{title:"알림함",vid:"v-brief",render(){const L=S.briefs.filter(x=>inboxF==="브리핑"?BRIEF_KINDS.includes(x.kind):inboxF==="알림"?!BRIEF_KINDS.includes(x.kind):true).slice(0,60);let cur=null,buf=[],out=[["sub",'<div class="page-sub"></div>'],["seg",seg("inbox",[["전체","전체"],["브리핑","브리핑"],["알림","알림"]],inboxF)]];
  const flush_=()=>{if(buf.length)out.push(["d"+cur,hd(cur===TODAY?"오늘":cur===addDays(TODAY,-1)?"어제":korDate(cur))+card(buf.join(""),"list")]);buf=[];};L.forEach(b=>{const d=str(b.date);if(d!==cur){flush_();cur=d;}buf.push(noticeRow(b));});flush_();
  if(!L.length)out.push(["e",card(empty("받은 소식이 없어요","브리핑과 알림은 폰 푸시와 채팅으로 먼저 가요"))]);return out;},left(){markSeen();}},
look:{title:"화면",render(){return[["t",hd("배경")+card('<div class="pk">'+[["auto","하루 따라"],["dawn","해 뜰 때"],["noon","낮"],["dusk","노을"],["night","밤"]].map(([v,l])=>'<button data-act="sky" data-v="'+v+'" class="'+(skyMode()===v?"on":"")+'" aria-pressed="'+(skyMode()===v)+'">'+l+'</button>').join("")+'</div><p class="tx sm">하루 따라를 고르면 해가 뜨고 지는 시각에 맞춰 풍경과 강조색이 바뀌어요.</p>')],["f",hd("글자 크기")+card(seg("font",[["1","보통"],["1.12","크게"],["1.25","아주 크게"]],ls("ys_font")||"1")+'<p class="tx">이 크기로 보여요.</p>')],["m",hd("움직임")+card(seg("motion",[["on","켜기"],["off","줄이기"]],ls("ys_motion")==="off"?"off":"on")+'<p class="tx sm">아이폰의 동작 줄이기를 켜면 여기도 자동으로 줄어요.</p>')]];}},
defaults:{title:"기록 기본값",render(){return[["l",card('<div class="tr"><span><b>평일 점심 자동 기록</b><small>공휴일은 빼고, 오전 11시가 지나면 넣어요</small></span><button class="tg" data-act="lunchdef" role="switch" aria-checked="'+lunchDefOn()+'" aria-label="평일 점심 자동 기록"><i></i></button></div>')],["p",hd("점심 장소")+card('<div class="ar"><input class="field" id="lunchIn" maxlength="30" aria-label="점심 장소" value="'+esc(lunchPlace())+'"><button class="btn" id="lunchSave" data-act="lunchsave">저장</button></div>')]];}},
link:{title:"연결 · 동기화",render(){const[ss,cl,ms]=syncState();const B=S.health&&S.health.sources&&S.health.sources.backup;return[["s",card(row({i:"refresh",c:"c-good",t:ss,s:esc(ms)})+'<div class="pad"><button class="btn soft wide sync-btn" onclick="koraReload()">'+ico("refresh","ico-sm")+'지금 다시 불러오기</button></div>',"list")],["k",hd("앱 비밀번호")+card('<input class="field" id="keyIn" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="비밀번호" aria-label="앱 비밀번호"><button class="btn wide" id="keySave" data-act="keysave">확인하고 저장</button><p class="tx sm" id="keyMsg" role="status">'+(CFG.key?"이 기기에 저장되어 있어요":"")+'</p>')],["h",hd("건강 데이터")+card('<p class="tx">폰 뒤를 두 번 톡톡하면 단축어 "Apple 백업"이 수면·걸음·심박·일정·미리 알림을 한 번에 보내요.</p><p class="tx sm">'+(B?B.ok?"마지막 백업 "+esc(B.at||"—"):"백업 문서를 읽지 못했어요: "+esc(B.error||""):"아직 백업 상태를 받지 못했어요")+'</p>')]];}},
ai:{title:"KORA AI",vid:"v-me2",render(){return[["x",""]];}},
hiddenr:{title:"안내 규칙",render(){const hid=hidden(),J=judge(ctx());const st=r=>hid.includes(r.k)?"오늘 숨김":J.some(o=>o.k===r.k)?"지금 해당":"쉬는 중";const N={ev:"일정",clash:"겹침",rem:"미리 알림",due:"마감",bag:"준비물",wx:"날씨",load:"일정량",sleep:"수면",birth:"생일",over:"지난 할 일",sync:"동기화",body:"몸",water:"물",caf:"카페인",meal:"식사",step:"걸음",supp:"영양제",log:"기록",brief:"브리핑",flag:"몸 신호",trend:"변화",review:"돌아보기"};const g={};RULES.forEach(r=>(g[r.g]=g[r.g]||[]).push(r));
  return[["h",'<p class="foot top">자료가 있을 때만 움직이고, 같은 종류는 하나만 보여 줘요. 세 번 넘게 숨긴 안내는 순서가 내려가요.</p>']].concat(hid.length?[["hid",hd("오늘 숨긴 안내")+card(hid.map(k=>{const r=RULES.find(x=>x.k===k);return r?'<div class="row"><span class="ri">'+ico(r.i)+'</span><span class="rm"><b>'+N[r.g]+'</b><small>'+k+'</small></span><button class="btn soft mini" data-act="unhide" data-v="'+k+'">다시 보기</button></div>':"";}).join(""),"list")]]:[],[["all",card(Object.keys(g).map(k=>row({i:g[k][0].i,t:N[k]+' <em class="ct1">'+g[k].length+'</em>',s:g[k].some(r=>st(r)==="지금 해당")?"지금 안내 중":"조건을 기다리는 중"})).join(""),"list")]]);}},
brieftime:{title:"브리핑 시간",render(){return[["l",card(row({i:"sun",c:"c-caf",t:"아침 브리핑",s:"평일 7:00 · 주말 10:00"})+row({i:"moon",c:"c-sleep",t:"저녁 정리",s:"매일 19:30"})+row({i:"clock",c:"c-act",t:"급한 것만",s:"출발 · 마감 · 비"}),"list")],["f",'<p class="foot">브리핑은 폰 푸시와 채팅으로 와요. 시간을 바꾸려면 Claude에게 말해 주세요.</p>']];}},
data:{title:"데이터와 개인정보",render(){return[["a",card('<p class="tx"><b>기록</b><br>내 구글 시트 "연서의 하루 데이터"에 저장돼요. 이 폰에도 사본이 있어서 인터넷이 없어도 열려요.</p><p class="tx"><b>점수</b><br>앱이 정해진 계산식으로 직접 계산해요. 자료가 부족하면 점수를 만들지 않아요.</p><p class="tx"><b>건강 · 체중 · 영양</b><br>계산과 분석은 이 폰 안에서 해요. 체중과 영양은 이 폰에만 있어요.</p><p class="tx"><b>AI</b><br>변화 화면에서 물을 때는 보낼 요약을 먼저 보여 드리고, 고른 것만 보내요. KORA AI 설정의 "건강 요약을 AI와 공유"가 켜져 있으면 서버의 AI도 7일 평균을 읽어요.</p><p class="tx"><b>안내</b><br>짐작으로 말하지 않고, 안내마다 근거를 볼 수 있어요.</p>')],["v",'<p class="foot">버전 '+APP_VER+'</p>']];}}
};
function renderPage(id){const p=PAGES[id],r=$(p.vid||"b-"+id);if(!p||!r)return;paint(r,p.render());settle();
  if(id==="log"){const f=$("fMemo");if(f&&!f.__b){f.__b=1;f.addEventListener("input",e=>{today.memo=e.target.value;changed(false);});}}}
function renderTab(t){if(t==="home")renderHome();else if(t==="plan")renderPlan();else if(t==="body")renderHealth();else if(t==="me")renderMe();}
function curTab(){return tab;}
function renderAll(){renderTab(tab);layers.forEach(l=>{if(l.type==="page")renderPage(l.id);});if(sheetFn)refreshSheet();}
/* 화면이 막 열렸거나 기간·지표를 바꿨을 때만 막대가 자라난다 (기록 한 번에 그래프 전체가 다시 움직이지 않게) */
function freshen(el){if(!el||RM())return;el.classList.remove("fresh");void el.offsetWidth;el.classList.add("fresh");clearTimeout(el.__ft);el.__ft=setTimeout(()=>el.classList.remove("fresh"),1100);}
window.addEventListener("aip",()=>renderTab(tab));   /* 대화 기능이 늦게 준비돼도 '물어보기'가 바로 보이게 */
function renderBadge(){const l=topLayer();if(!l||l.type!=="page")renderTab(tab);}

/* ---------- 누르기 ---------- */
let lpAt=0;
function bump(k,d){const p=today[k];today[k]=clamp(p+d,0,k==="water"?20:10);if(today[k]===p){toast(d<0?"더 뺄 기록이 없어요":"여기까지만 기록할 수 있어요");return;}changed(true);const n=k==="water"?"물":"커피",u=()=>{today[k]=p;changed(true);toast(n+" 기록을 되돌렸어요");};
  if(d<0)toast(n+" 1잔 뺐어요",u);else if(k==="water"&&today.water===goal("water")&&ls("ys_water_done")!==TODAY){ls("ys_water_done",TODAY);toast("오늘 물 "+goal("water")+"잔을 채웠어요",u);}
  else if(k==="coffee"&&new Date().getHours()>=14)toast("커피 "+today.coffee+"잔 · 오늘 밤잠이 얕아질 수 있어요",u);else toast(n+" "+today[k]+"잔",u);}
function openRule(k){const o=judge(ctx()).find(x=>x.k===k);if(!o)return;openSheet("왜 지금일까요",'<h2 class="sh">'+esc(o.t)+'</h2><p class="sl">'+esc(o.y)+'</p>'+(o.f.length?'<div class="memo"><small>근거</small>'+o.f.map(x=>'<span>'+esc(x)+'</span>').join("")+'</div>':"")+(o.a?'<button class="btn wide" data-run="'+esc(o.a[1])+'" data-k="'+k+'">'+esc(o.a[0])+'</button>':"")+'<button class="btn soft wide" data-hide="'+k+'">오늘은 그만 보기</button>');}
function run(a,k){acted(k);const[x,v]=[a.split(":")[0],a.slice(a.indexOf(":")+1)];
  if(x==="water"){back();bump("water",1);}else if(x==="sync"){back();koraReload();}else if(x==="brief"){const b=heroBrief();if(b)openBrief(b);}
  else if(x==="ev")openEvent(v);else if(x==="pick"){if(v==="lunch")openPicker("점심",()=>chips("meal-lunch",mealOpts("lunch").concat(["직접 입력"]),z=>z===today.lunch));else openPicker(PICKERS[v][0],PICKERS[v][1]);}
  else if(x==="day"){planDay=v==="+1"?addDays(TODAY,1):v;planWeek=weekOf(planDay);setTab("plan");}else if(x==="tab")setTab(v);else if(x==="go")go(v);}
const weekOf=d=>{const s=x=>{const p=parseYmd(x);p.setDate(p.getDate()-p.getDay());return p;};return Math.round((s(d)-s(TODAY))/6048e5);};
document.addEventListener("click",e=>{const q=s=>e.target.closest(s);let b;
  if(b=q("[data-info]")){openSheet(INFO[b.dataset.info][0],infoHTML(b.dataset.info));return;}
  if(b=q("[data-ask]")){const t=b.dataset.ask;if(layers.length)closeAll();window.AIP&&window.AIP.open(t||undefined);return;}
  if(b=q("[data-hide]")){const k=b.dataset.hide;hideRule(k);back();renderTab(tab);toast("오늘은 숨길게요",()=>{unhideRule(k);renderTab(tab);});return;}
  if(b=q("[data-run]")){run(b.dataset.run,b.dataset.k);return;}
  if(b=q("[data-rule]")){openRule(b.dataset.rule);return;}
  if(b=q("[data-bid]")){const x=S.briefs.find(y=>bidOf(y)===b.dataset.bid);if(x)openBrief(x);return;}
  if(b=q("[data-ev]")){openEvent(b.dataset.ev);return;}
  if(b=q("[data-pd]")){planDay=b.dataset.pd;planWeek=weekOf(planDay);renderPlan();return;}
  if(b=q("[data-day]")){openSheet(korDate(b.dataset.day),dayDetail(b.dataset.day));return;}
  if(!(b=q("[data-act]")))return;const a=b.dataset.act,v=b.dataset.v;
  if(/^(water|coffee)[+-]$/.test(a)){if(Date.now()-lpAt<700)return;bump(a.slice(0,-1),a.endsWith("+")?1:-1);}
  else if(a==="allrules")openSheet("지금 챙길 것",'<div class="card in list">'+judge(ctx()).map(o=>'<button class="row tap" data-rule="'+o.k+'"><span class="ri">'+ico(o.i)+'</span><span class="rm"><b>'+esc(o.t)+'</b><small>'+esc(o.y)+'</small></span>'+ico("chev","ico-sm rc")+'</button>').join("")+'</div>');
  else if(a==="wk-"||a==="wk+"){planWeek=clamp(planWeek+(a==="wk+"?1:-1),-1,1);const w=parseYmd(planDay).getDay();planDay=addDays(TODAY,-parseYmd(TODAY).getDay()+planWeek*7+w);renderPlan();}
  else if(a==="today"){planDay=TODAY;planWeek=0;renderPlan();}
  else if(a==="sv-"||a==="sv+"){const D=sleepDates(),i=D.indexOf(sleepView)+(a==="sv+"?1:-1);if(D[i]){sleepView=D[i];renderPage("sleep");}}
  else if(a==="range"){rangeS=+v;renderPage("sleep");freshen($("p-sleep"));}else if(a==="inbox"){inboxF=v;renderPage("inbox");}
  else if(a==="sky"){ls("ys_sky",v);applyTheme();renderPage("look");}else if(a==="font"){ls("ys_font",v);applyTheme();renderPage("look");movePill(true);}else if(a==="motion"){ls("ys_motion",v);applyTheme();renderPage("look");}
  else if(a==="lunchdef"){ls("ys_lunchdef",lunchDefOn()?"off":"on");renderPage("defaults");}
  else if(a==="ring")setRing(+v);
  else if(a==="jump"){const x=heroC&&heroC.timed.find(y=>y.id===v);if(x){pkId=v;heroRun(x.m,()=>peekEnd(6000));}}
  else if(a==="lunchsave"){const x=$("lunchIn").value.trim();if(x){ls("ys_lunchplace",x);$("lunchIn").blur();toast("점심 장소를 바꿨어요");renderPage("defaults");}else toast("장소를 적어 주세요");}
  else if(a==="unhide"){unhideRule(v);renderPage("hiddenr");}
  else if(a==="keysave")saveKey();});
async function saveKey(){const v=$("keyIn").value.trim(),m=$("keyMsg");if(!v){m.textContent="비밀번호를 넣어 주세요";return;}const old=CFG.key;m.textContent="확인하고 있어요";CFG.key=v;let r=null;try{r=await apiGet(true);}catch(e){}
  if(r&&r.ok){ls("ys_key",v);$("keyIn").value="";m.textContent="연결됐어요";toast("연결했어요");load(true);if(dirty)flush();}else{CFG.key=old;m.textContent=r&&r.error==="key"?"비밀번호가 맞지 않아요"+(old?". 이전 비밀번호를 그대로 둘게요":""):"연결을 확인하지 못했어요. 잠시 뒤 다시 해 주세요";}}
function infoHTML(k){const x=INFO[k];return'<p class="tx lead">'+esc(x[1])+'</p><ul class="ul">'+x[2].map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul><p class="tx sm">'+esc(x[3])+'</p><p class="foot">일반적인 정보예요. 걱정되면 진료를 받아 주세요.</p>';}
/* 꾹 누르면 한 잔 빼기 */
(()=>{let t=null,x=0,y=0;const stop=()=>{clearTimeout(t);t=null;};document.addEventListener("pointerdown",e=>{const b=e.target.closest("[data-lp]");if(!b)return;x=e.clientX;y=e.clientY;stop();t=setTimeout(()=>{t=null;lpAt=Date.now();bump(b.dataset.lp,-1);},550);},{passive:true});
  document.addEventListener("pointermove",e=>{if(t&&Math.hypot(e.clientX-x,e.clientY-y)>10)stop();},{passive:true});["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,()=>{if(!t&&Date.now()-lpAt<3000&&lpAt)lpAt=Math.max(lpAt,Date.now()-350);stop();},{passive:true}));document.addEventListener("scroll",stop,{passive:true,capture:true});document.addEventListener("contextmenu",e=>{if(e.target.closest("[data-lp]"))e.preventDefault();});})();
/* 주간 띠를 옆으로 밀어 주 바꾸기 */
(()=>{let g=null;document.addEventListener("touchstart",e=>{const w=e.target.closest&&e.target.closest(".wk");g=w&&e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});document.addEventListener("touchend",e=>{if(!g)return;const t=e.changedTouches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;g=null;if(Math.abs(dx)<44||Math.abs(dx)<Math.abs(dy)*1.5)return;const b=document.querySelector('[data-act="wk'+(dx<0?"+":"-")+'"]');if(b&&!b.disabled)b.click();},{passive:true});})();

/* =====================================================================
   사물과 장면 — 카드마다 입체 사물이 하나씩 있고, 누르면 그 카드가 화면으로 펼쳐진다
   · 시계는 지금 시각, 걸음 고리와 물컵은 오늘 수치, 날씨는 소식에 맞춰 바뀐다
   ===================================================================== */
const IMG=n=>'img/'+n+'.webp?v=1';
const obj=(n,cl)=>'<span class="ob '+(cl||"")+'" aria-hidden="true"><img src="'+IMG(n)+'" alt="" decoding="async" draggable="false"></span>';
const CK_HAND='<svg viewBox="-120 -120 240 240"><defs><filter id="ckS" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="2.5" dy="4" stdDeviation="2" flood-color="#00061a" flood-opacity=".55"/></filter><linearGradient id="ckG" x1="0" x2="1" y1="0" y2="0"><stop stop-color="#fff"/><stop offset=".5" stop-color="#eceef2"/><stop offset=".52" stop-color="#c3c8d0"/><stop offset="1" stop-color="#dfe2e7"/></linearGradient></defs><g filter="url(#ckS)"><rect data-h x="-5.5" y="-64" width="11" height="80" rx="2.5" fill="url(#ckG)"/></g><g filter="url(#ckS)"><rect data-m x="-3.8" y="-98" width="7.6" height="116" rx="2" fill="url(#ckG)"/></g><g filter="url(#ckS)"><g data-s><rect x="-1" y="-104" width="2" height="130" fill="#ff3b2b"/></g></g><circle r="6.5" fill="#e9ebef"/><circle r="2.6" fill="#ff3b2b"/></svg>';
const clockOb=()=>'<span class="ob ckk" aria-hidden="true"><img src="'+IMG("clock")+'" alt="" draggable="false">'+CK_HAND+'</span>';
/* 비스듬히 놓인 시계판에 바늘을 맞추는 원근 변환 */
const PJ=[[.25644,.21429],[.72858,.22249],[.74751,.72893],[.27366,.76339]];
function mtx(w,h){const s=240,[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=PJ.map(p=>[p[0]*w,p[1]*h]),a1=x1-x2,a2=x3-x2,sx=x0-x1+x2-x3,b1=y1-y2,b2=y3-y2,sy=y0-y1+y2-y3,D=a1*b2-a2*b1,g=(sx*b2-a2*sy)/D,k=(a1*sy-sx*b1)/D;
  return"matrix3d("+[(x1-x0+g*x1)/s,(y1-y0+g*y1)/s,0,g/s,(x3-x0+k*x3)/s,(y3-y0+k*y3)/s,0,k/s,0,0,1,0,x0,y0,0,1].join()+")";}
function hands(){const L=document.querySelectorAll(".ckk");if(!L.length)return;const d=new Date(),s=d.getHours()*3600+d.getMinutes()*60+d.getSeconds();L.forEach(c=>{const w=c.offsetWidth;if(!w)return;if(c.__w!==w){c.__w=w;c.lastElementChild.style.transform=mtx(w,w*.94);}[["h",s/120],["m",s/10],["s",s*6]].forEach(([k,a])=>c.querySelector("[data-"+k+"]").setAttribute("transform","rotate("+(a%360).toFixed(2)+")"));});}
const cupLv=()=>Math.round(clamp(today.water/goal("water"),0,1)*8);
const ringOf=(v,G)=>{const p=(v||0)/G*100;return"ring"+(p>=99.5?100:Math.max(5,Math.min(95,Math.round(p/5)*5)));};
function wxOf(c){const t=c.wt;if(!t)return{k:"none",o:"cloud",g:"wx",big:"—",s:"아침 브리핑에서 와요",v:"",n:""};const v=noEmo(str(t.value)).trim(),n=noEmo(str(t.note)).trim(),w=v+" "+n,W_=wet(w),isW=W_.rain||W_.snow,sun=!isW&&/맑|화창|햇/.test(w);
  const short=n&&n.length<=8;return{k:isW?"wet":sun?"sun":"cloud",o:isW?"umb":sun?"sun":"cloud",g:sun?"sun":"wx",big:isW&&short?n:v||n,s:isW&&short?"지금 "+v:n||"아침 브리핑 기준",v,n};}
/* 물이 차오르는 느낌: 바로 전 모습을 겹쳐 두고 서서히 지운다 */
let lvWas=null;
function settle(){hands();const lv=cupLv();if(lvWas!=null&&lvWas!==lv&&!RM())document.querySelectorAll(".cupk").forEach(c=>{const i=document.createElement("img");i.src=IMG("water"+lvWas);i.alt="";i.className="was";c.appendChild(i);if(i.animate)i.animate([{opacity:1},{opacity:0}],{duration:650,easing:"ease",fill:"forwards"}).finished.then(()=>i.remove(),()=>i.remove());else i.remove();});lvWas=lv;}
const cupOb=()=>obj("water"+cupLv(),"cupk");
/* 카드: div인 까닭은 안에 + 단추가 들어갈 수 있어서 */
const scene=(h,p,ob,o)=>{o=o||{};return'<div class="scn"><h1 class="'+(h.length>9?"sm":"")+'">'+h+'</h1>'+(p?'<p>'+p+'</p>':"")+(o.p2?'<p>'+o.p2+'</p>':"")+(o.cta?'<div class="cta">'+o.cta+'</div>':"")+'<div class="sco '+(o.c||"")+'">'+ob+'</div></div>';};
const EXG={now:"now",sleep:"sleep",act:"act",water:"water",heart:"heart"};
const exG=id=>id==="wx"?wxOf(ctx()).g:EXG[id];
const usual=n=>{const a=sleepsBefore(n.date).slice(0,7).map(x=>x.asleep);if(a.length<3)return"";const d=Math.round(n.asleep-avg(a));return Math.abs(d)<10?"평소만큼 잤어요":"평소보다 "+hm(Math.abs(d))+" "+(d>0?"더 잤어요":"덜 잤어요");};
/* 누르면 펼치기 */
function srcOf(id){const v=document.querySelector(".tabv.on");return v&&[...v.querySelectorAll('[data-x="'+id+'"],[data-ring="'+id+'"]')].find(e=>e.offsetWidth&&!e.closest("[inert]"))||null;}
const inset=(r,A,k)=>"inset("+Math.max(0,r.top-A.top)+"px "+Math.max(0,A.right-r.right)+"px "+Math.max(0,A.bottom-r.bottom)+"px "+Math.max(0,r.left-A.left)+"px round "+k+"px)";
function expandIn(l,src){const el=l.el,A=el.getBoundingClientRect(),r=src.getBoundingClientRect(),o=el.querySelector(".sco .ob"),so=src.querySelector(".ob"),op={duration:520,easing:"cubic-bezier(.22,.9,.24,1)",fill:"both"};l.an=[el.animate([{clipPath:inset(r,A,28)},{clipPath:"inset(0px 0px 0px 0px round 0px)"}],op)];
  if(o&&so){const a=o.getBoundingClientRect(),b=so.getBoundingClientRect();o.style.transformOrigin="0 0";if(a.width)l.an.push(o.animate([{transform:"translate("+(b.left-a.left)+"px,"+(b.top-a.top)+"px) scale("+b.width/a.width+")"},{transform:"none"}],op));}
  el.querySelectorAll(".scn>:not(.sco),.bar,.cell:not([data-cell=scn])").forEach(q=>{const pn=q.classList.contains("cell"),t="translate3d(0,"+(pn?80:12)+"px,0)";l.an.push(q.animate([{opacity:0,transform:t},{opacity:0,transform:t,offset:.18},{opacity:1,transform:"none"}],op));});
  const end=()=>{(l.an||[]).forEach(a=>a.cancel());l.an=null;};l.an[0].finished.then(end,()=>{});}
function expandOut(l,done){const el=l.el,src=srcOf(l.id),t=el.style.transform;(l.an||[]).forEach(a=>a.cancel());l.an=null;el.style.transition="none";el.style.pointerEvents="none";
  if(!src||!el.animate){el.animate?el.animate([{opacity:1},{opacity:0}],{duration:200,fill:"forwards"}).finished.then(done,done):done();return;}
  const A=$("stackRoot").getBoundingClientRect(),r=src.getBoundingClientRect(),o=el.querySelector(".sco .ob"),so=src.querySelector(".ob"),op={duration:380,easing:"cubic-bezier(.3,.8,.3,1)",fill:"forwards"},sc=el.querySelector(".scroll");
  if(o&&so&&sc.scrollTop<60&&!t){const a=o.getBoundingClientRect(),b=so.getBoundingClientRect();o.style.transformOrigin="0 0";if(a.width)o.animate([{transform:"none"},{transform:"translate("+(b.left-a.left)+"px,"+(b.top-a.top)+"px) scale("+b.width/a.width+")"}],op);}
  el.querySelectorAll(".scn>:not(.sco),.bar,.cell:not([data-cell=scn])").forEach(q=>q.animate([{opacity:1},{opacity:0,offset:.45},{opacity:0}],op));
  el.animate([{clipPath:"inset(0px 0px 0px 0px round "+(t?34:0)+"px)",transform:t||"none",opacity:1},{opacity:1,offset:.72},{clipPath:inset(r,A,28),transform:"none",opacity:0}],op).finished.then(done,done);setTimeout(done,460);}
document.addEventListener("click",e=>{const b=e.target.closest("[data-x]");if(!b||e.target.closest("[data-act],[data-lp],[data-go]"))return;go(b.dataset.x,b);});
document.addEventListener("keydown",e=>{const b=e.target;if((e.key==="Enter"||e.key===" ")&&b.dataset&&b.dataset.x&&b.tagName==="DIV"){e.preventDefault();go(b.dataset.x,b);}});
/* 펼친 화면을 아래로 끌어 접기 (맨 위에 있을 때만) */
(()=>{let g=null;document.addEventListener("touchstart",e=>{g=null;const l=topLayer();if(!l||!l.ex||e.touches.length!==1||!(l.el.contains(e.target)||e.target.id==="stackRoot")||l.el.querySelector(".scroll").scrollTop>0)return;g={l,x:e.touches[0].clientX,y:e.touches[0].clientY,dy:0,on:false};},{passive:true});
  document.addEventListener("touchmove",e=>{if(!g)return;if(e.touches.length!==1||topLayer()!==g.l){end(false);return;}const dx=e.touches[0].clientX-g.x,dy=e.touches[0].clientY-g.y;if(!g.on){if(Math.abs(dx)>10&&Math.abs(dx)>=dy||dy<-4){g=null;return;}if(dy<10)return;g.on=true;g.y+=10;g.l.an&&g.l.an.forEach(a=>a.cancel());g.l.an=null;}
    if(e.cancelable)e.preventDefault();g.dy=Math.max(0,e.touches[0].clientY-g.y);const s=g.l.el.style;s.transition="none";s.transform="translate3d(0,"+(g.dy*.42)+"px,0) scale("+(1-Math.min(g.dy,320)/2400)+")";s.borderRadius="34px";s.overflow="hidden";},{passive:false});
  const end=ok=>{const q=g;g=null;if(!q||!q.on||topLayer()!==q.l)return;if(ok&&q.dy>96)back();else glide(q.l.el,"translate3d(0,0,0)",260,()=>{q.l.el.style.transform="";q.l.el.style.borderRadius="";q.l.el.style.overflow="";});};
  document.addEventListener("touchend",()=>end(true),{passive:true});document.addEventListener("touchcancel",()=>end(false),{passive:true});})();
setInterval(()=>{if(document.visibilityState==="visible")hands();},1000);window.addEventListener("resize",hands);
/* =====================================================================
   건강 화면: 변화 · 패턴 · 체중 · 식사 · 운동 계획 · 목표 · 자료 상태
   ===================================================================== */
let tK="sleep",tR="week",tSel=null,qaT="",qaA=null;
const has=v=>v!=null;
/* 말하듯 기록 */
let sayT="",sayP=null;
function sayHTML(){const P=sayP;let r="";
  if(P&&P.care)r='<div class="note warn"><span><b>혼자 견디지 않아도 돼요.</b><br>지금 많이 힘들다면 자살예방 상담전화 109에 24시간 전화할 수 있어요. 가까운 사람에게 곁에 있어 달라고 말해 주세요. 지금 위험하다면 119나 112로 바로 연락해 주세요.</span></div><a class="btn wide" href="tel:109">109에 전화하기</a>';
  else if(P&&P.danger)r='<div class="note warn"><span><b>기록보다 먼저 도움을 받아 주세요.</b><br>갑자기 시작됐거나 심하면 바로 119에 전화하세요. 가벼워도 반복되면 진료를 받아 주세요. KORA는 진단할 수 없어요.</span></div><a class="btn wide" href="tel:119">119에 전화하기</a>';
  else if(P&&(P.foods.length||P.adds.length||P.unknown.length)){const N=nutri(P.foods.map(x=>({n:x.f[0],q:x.q})));
    if(P.foods.length||P.unknown.length)r+='<div class="card in"><div class="seg">'+[["breakfast","아침"],["lunch","점심"],["dinner","저녁"]].map(([k,l])=>'<button data-act="sayslot" data-v="'+k+'" class="'+(P.slot===k?"on":"")+'" aria-pressed="'+(P.slot===k)+'">'+l+'</button>').join("")+'</div>'+P.foods.map((x,i)=>'<div class="fd"><span class="rm"><b>'+esc(x.f[0])+'</b><small>약 '+fmtN(x.f[2]*x.q)+'kcal · '+Math.round(x.f[1]*x.q)+'g</small></span><button class="pm sm" data-act="fd-" data-v="'+i+'" aria-label="'+esc(x.f[0])+' 줄이기">−</button><strong>'+x.q+'<em>인분</em></strong><button class="pm sm" data-act="fd+" data-v="'+i+'" aria-label="'+esc(x.f[0])+' 늘리기">+</button></div>').join("")+P.unknown.map((w,i)=>'<div class="fd"><span class="rm"><b>'+esc(w)+'</b><small>표에 없어서 이름만 적어요</small></span><button class="lk" data-act="undrop" data-v="'+i+'" aria-label="'+esc(w)+' 빼기">빼기</button></div>').join("")+(P.foods.length?'<p class="tx sm">모두 약 '+fmtN(N.kcal)+'kcal · 탄 '+Math.round(N.c)+' · 단 '+Math.round(N.p)+' · 지 '+Math.round(N.f)+'g. 식약처 외식 자료의 평균이라 실제와 다를 수 있어요.</p>':"")+'</div>';
    if(P.adds.length)r+='<div class="pk adds">'+P.adds.map((a,i)=>'<button data-act="adddrop" data-v="'+i+'" aria-label="'+esc(a.t)+' 빼기">'+esc(a.t)+' ✕</button>').join("")+'</div>';
    r+='<button class="btn wide" data-act="saysave">이대로 기록하기</button>';}
  else if(sayT.trim().length>3)r='<p class="tx sm">아직 알아듣지 못했어요. 음식 이름이나 "물 두 잔"처럼 적어 보세요.</p>';
  return r;}
function openSay(t){sayT=t||"";sayP=t?parseLog(t):null;openSheet("말하듯 기록",'<textarea class="field" id="sayIn" rows="2" maxlength="300" placeholder="오늘 점심은 김치찌개와 밥 먹었어" aria-label="말하듯 기록"></textarea><p class="tx sm">키보드의 마이크를 누르면 말로 적을 수 있어요. 풀이는 이 폰 안에서만 해요.</p><div class="ask in">'+["물 두 잔 마셨어","하체 운동했어","피곤해"].map(x=>'<button class="chip" data-act="sayex" data-v="'+x+'">'+x+'</button>').join("")+'</div><div id="sayOut" aria-live="polite"></div>');
  const f=$("sayIn");f.value=sayT;f.addEventListener("input",()=>{sayT=f.value;sayP=parseLog(sayT);$("sayOut").innerHTML=sayHTML();});$("sayOut").innerHTML=sayHTML();}
function saySave(){const P=sayP;if(!P)return;const before=JSON.parse(JSON.stringify(today)),mB=mealsOf(TODAY),bB=bodyLog()[TODAY]?Object.assign({},bodyLog()[TODAY]):null;let n=0;
  if(P.foods.length||P.unknown.length){const t=P.foods.map(x=>x.f[0]+(x.q!==1?" "+x.q+"인분":"")).concat(P.unknown).join(", ");today[P.slot]=(today[P.slot]&&today[P.slot]!==lunchPlace()?today[P.slot]+", ":"")+t;today[P.slot]=today[P.slot].slice(0,200);saveMeals(TODAY,mB.concat(P.foods.map(x=>({s:P.slot,n:x.f[0],q:x.q})),P.unknown.map(w=>({s:P.slot,n:w,q:1}))));n++;}
  P.adds.forEach(a=>{n++;if(a.k==="water")today.water=clamp(today.water+a.v,0,20);else if(a.k==="coffee")today.coffee=clamp(today.coffee+a.v,0,10);else if(a.k==="alc")today.alcohol={lv:today.alcohol.lv>0?today.alcohol.lv:2,type:a.type,n:clamp((today.alcohol.type===a.type?today.alcohol.n||0:0)+a.v,0,30)};else if(a.k==="work"){if(!today.workout.includes(a.v))today.workout=today.workout.concat([a.v]);}else if(a.k==="cond")today.condition=[a.v];else if(a.k==="kg")saveBody(TODAY,a.v,(bodyLog()[TODAY]||{}).fat);else if(a.k==="fat"){const b=bodyLog()[TODAY];if(b&&b.kg)saveBody(TODAY,b.kg,a.v);else toast("체지방률은 체중과 함께 적어 주세요");}});
  back();changed(true);toast("기록했어요",()=>{Object.assign(today,before);saveMeals(TODAY,mB);if(bB)saveBody(TODAY,bB.kg,bB.fat);else delBody(TODAY);changed(true);toast("기록을 되돌렸어요");});}
/* AI에 보내기 전: 보낼 내용을 보여 주고 고르게 한다 */
let sendL=[];
function askAI(q,lines){if(!(window.AIP&&ls("ai_token")&&ls("ai_on")!=="0")){toast("KORA AI를 먼저 연결해 주세요");return;}sendL=lines.map(t=>({t,on:true}));const draw=()=>'<h2 class="sh">이 내용만 보낼까요?</h2><p class="sl">날짜별 원본은 보내지 않고, 아래 요약만 질문에 붙여요.</p><div class="card in list">'+sendL.map((x,i)=>'<button class="row tap" data-act="sendpick" data-v="'+i+'" role="switch" aria-checked="'+x.on+'"><span class="ck'+(x.on?" on":"")+'">'+ico("check","ico-xs")+'</span><span class="rm"><b class="n">'+esc(x.t)+'</b></span></button>').join("")+'</div><button class="btn wide" data-act="sendgo">질문 창에 넣기</button><p class="foot">무료 AI는 입력 내용이 서비스 개선에 쓰일 수 있어요.</p>';openSheet("KORA에게 묻기",draw());sheetFn=draw;askAI.q=q;}
/* 변화 화면 */
function trendData(){const M=MET[tK],y=TODAY;if(tR==="half"){const W=[];for(let i=25;i>=0;i--){const e=addDays(addDays(y,-1),-i*7),v=vals(tK,span(e,7));W.push({d:e,x:v.length>=2?avg(v):null,n:v.length,l:shortDate(addDays(e,-6)).replace(/\(.*/,"")+"–"+shortDate(e).replace(/\(.*/,"")});}return W;}
  return span(y,tR==="week"?7:30).map(d=>({d,x:M.f(d),l:korDate(d)}));}
function trendCard(){const M=MET[tK],D=trendData(),v=D.map(x=>x.x).filter(has);if(!v.length)return card(empty(M.n+" 기록이 아직 없어요",tK==="weight"?"체중 화면에서 한 번 적으면 시작돼요":"Apple 백업이 들어오면 채워져요"));
  const lo=tK==="weight"||tK==="rhr"?Math.min(...v)-(Math.max(...v)-Math.min(...v)||2)*.6:0,hi=Math.max(...v),sel=D.find(x=>x.d===tSel&&has(x.x))||null,AV=vals(tK,span(lastDay(tK),tR==="week"?7:tR==="month"?30:182)),A=AV.length?avg(AV):avg(v);
  return card('<div class="mh"><span><small class="cap">'+(sel?esc(sel.l):tR==="week"?"최근 7일 평균":tR==="month"?"최근 30일 평균":"최근 6개월 평균")+'</small><strong class="blk">'+M.t(sel?sel.x:A)+'</strong></span>'+(sel?'<button class="lk" data-act="tclr">평균 보기</button>':"")+'</div><div class="bars'+(D.length>10?" many":"")+' sel" style="--c:var('+M.c+')">'+D.map((x,i)=>{const p=has(x.x)?Math.max(4,(x.x-lo)/(hi-lo||1)*100):0;return'<button class="bc'+(x.d===tSel&&sel?" pick":"")+(has(x.x)?"":" none")+'" data-act="tsel" data-v="'+x.d+'" aria-label="'+esc(x.l)+' '+(has(x.x)?M.t(x.x):"기록 없음")+'" aria-pressed="'+(x.d===tSel)+'"><span class="ba"><u style="height:'+p.toFixed(1)+'%"></u></span><small>'+(tR==="week"?(x.d===TODAY?"오늘":WEEK[parseYmd(x.d).getDay()]):tR==="month"?(i%5===4?parseYmd(x.d).getDate():""):(i%4===3?(parseYmd(x.d).getMonth()+1)+"월":""))+'</small></button>';}).join("")+'</div><p class="tx sm">'+v.length+(tR==="half"?"주":"일")+' 기록 · 빈 곳은 기록이 없는 '+(tR==="half"?"주예요":"날이에요")+'. 막대를 누르면 값이 보여요.'+(LIVE.includes(tK)?" 오늘 값은 아직 쌓이는 중이라 평균에서 뺐어요.":"")+'</p>');}
function cmpText(k,n,lab){const M=MET[k],c=compare(k,n);if(!c.ok)return'<b>'+lab+'</b> 비교하려면 '+M.n+' 기록이 양쪽에 '+c.need+'일씩 필요해요 <em>(지금 '+c.have+'일 · 전 '+c.had+'일)</em>';return'<b>'+lab+'</b> '+(c.flat?"비슷해요":(c.d>0?"늘었어요":"줄었어요"))+' <em>'+M.t(c.was)+' → '+M.t(c.now)+' ('+c.m+'일 · '+c.n+'일 기록)</em>';}
function heat(){const M=MET[tK],d0=addDays(TODAY,-parseYmd(TODAY).getDay()-25*7),V=[];for(let i=0;i<182;i++){const d=addDays(d0,i);V.push(d>TODAY?undefined:M.f(d));}const v=V.filter(has).sort((a,b)=>a-b);if(v.length<21)return"";const q=x=>v.findIndex(y=>y>=x)/v.length;
  return hd("6개월 한눈에")+card('<div class="heat" role="img" aria-label="'+M.n+' 최근 6개월, 기록 '+v.length+'일" style="--c:var('+M.c+')">'+V.map(x=>'<i class="'+(x===undefined?"fu":!has(x)?"no":"h"+(1+Math.min(3,Math.floor(q(x)*4))))+'"></i>').join("")+'</div><p class="tx sm">진할수록 내 기록 중 높은 날이에요. 빈칸은 기록이 없는 날이에요.</p>');}
let patK="",patV=null;function patOnce(){const k=TODAY+"|"+(S.loadedAt?+S.loadedAt:0)+"|"+Object.keys(S.days).length;if(patK!==k){patK=k;patV=patterns(90);}return patV;}
const Q0=["지난달 평균 수면","이번 주 가장 많이 걸은 날","최근 30일 평균 안정 심박"];
Object.assign(PAGES,{
trend:{title:"변화",render(){const pt=patOnce();return[["k",'<div class="mchips" data-hs role="group" aria-label="지표 고르기">'+Object.keys(MET).map(k=>'<button data-act="tk" data-v="'+k+'" class="'+(tK===k?"on":"")+'" aria-pressed="'+(tK===k)+'">'+MET[k].n+'</button>').join("")+'</div>'],["r",seg("tr",[["week","7일"],["month","30일"],["half","6개월"]],tR)],["c",trendCard()],
  ["cmp",hd("전과 비교하면")+card('<ul class="cmp"><li>'+cmpText(tK,7,"그 전 7일보다")+'</li><li>'+cmpText(tK,30,"그 전 30일보다")+'</li><li>'+cmpText(tK,90,"그 전 90일보다")+'</li></ul>')],["h",heat()],
  ["q",hd("내 기록에 묻기")+card('<div class="ar"><input class="field" id="qaIn" enterkeyhint="search" maxlength="80" placeholder="지난달 평균 수면" aria-label="내 기록에 묻기" value="'+esc(qaT)+'"><button class="btn" data-act="qa">찾기</button></div>'+(qaA?'<p class="tx qa" role="status"><b>'+esc(qaA.t)+'</b>'+(qaA.note?'<small>'+esc(qaA.note)+'</small>':"")+'</p>':'<div class="ask in">'+Q0.map(x=>'<button class="chip" data-act="qaex" data-v="'+x+'">'+x+'</button>').join("")+'</div>')+'<p class="tx sm">인터넷 없이 이 폰 안의 기록만으로 답해요.</p>')],
  ["p",hd("함께 움직인 것")+card(pt.found.length?pt.found.slice(0,4).map(x=>'<div class="pat"><b>'+esc(x.text)+'</b><small>'+x.n+'일 비교 · 관련 '+(Math.abs(x.r)>=.5?"뚜렷함":"약간")+'</small></div>').join("")+'<p class="tx sm">같이 변했다는 뜻이고, 원인이라는 뜻은 아니에요.</p>':empty(pt.tested?"뚜렷한 관련은 없어요":"아직 비교할 기록이 부족해요",pt.tested?"9가지 조합 중 "+pt.tested+"가지를 비교했어요. 우연일 수 있는 건 말하지 않아요":"두 가지 기록이 함께 있는 날이 14일 넘게 필요해요"))],
  ["ai",'<button class="btn soft wide" data-act="asktrend">'+ico("spark","ico-sm")+'KORA AI에게 더 묻기</button>'],["f",'<p class="foot">건강 기록은 이 폰에 최대 13개월 보관돼요. 생활 관리를 돕는 참고용이고 진단이 아니에요.</p>']];}},
weight:{title:"체중",render(){const b=bodyLog(),cf=bodyCfg(),st=weightState(),ds=Object.keys(b).sort().reverse(),last=ds[0]?b[ds[0]]:null,t=b[TODAY]||{};
  const L=span(TODAY,60).map(d=>[b[d]?b[d].kg:null,smooth(d)]),v=L.flat().filter(has),lo=Math.min(...v)-.5,hi=Math.max(...v)+.5,X=i=>(i/59*320).toFixed(1),Y=x=>(120-(x-lo)/(hi-lo||1)*110).toFixed(1);const pts=L.map((x,i)=>b[addDays(TODAY,i-59)]?X(i)+","+Y(x[1]):null).filter(Boolean);
  return[["in",card('<div class="wi"><label><small>체중</small><span><input class="field" id="wKg" enterkeyhint="done" inputmode="decimal" maxlength="5" value="'+(t.kg||"")+'" placeholder="'+(last?last.kg:"00.0")+'" aria-label="체중 kg"><em>kg</em></span></label><label><small>체지방률 (선택)</small><span><input class="field" id="wFat" enterkeyhint="done" inputmode="decimal" maxlength="4" value="'+(t.fat||"")+'" placeholder="'+(last&&last.fat||"00.0")+'" aria-label="체지방률 퍼센트"><em>%</em></span></label></div><button class="btn wide" data-act="wsave">오늘 기록</button><p class="tx sm" id="wMsg" role="status">이 폰에만 저장돼요. 매일 재지 않아도 괜찮아요.</p>')],
  ["st",st.none?"":hd("흐름")+card('<div class="mh"><span><small class="cap">7일 평균</small><strong class="blk">'+(Math.round(st.now*10)/10)+'<em>kg</em></strong></span><span class="phase">'+st.phase+'</span></div>'+(v.length>1?'<svg class="wl" viewBox="0 -6 320 132" preserveAspectRatio="none" role="img" aria-label="최근 60일 체중, '+(Math.round(Math.min(...L.map(x=>x[0]).filter(has))*10)/10)+'에서 '+(Math.round(Math.max(...L.map(x=>x[0]).filter(has))*10)/10)+'kg">'+L.map((x,i)=>has(x[0])?'<path d="M'+X(i)+' '+Y(x[0])+'h.01" class="wd0"/>':"").join("")+(pts.length>1?'<polyline class="wln" points="'+pts.join(" ")+'"/>':"")+'</svg><div class="rgl"><span>60일 전</span><span>점은 그날, 선은 7일 평균</span><span>오늘</span></div>':"")+'<p class="tx sm">'+esc(st.why)+'</p>'+(st.fast?'<div class="note warn"><span><b>조금 빠르게 줄고 있어요.</b><br>일주일에 체중의 1%가 넘어요. 일부러 줄인 게 아니거나 어지럽고 기운이 없으면 진료를 받아 주세요.</span></div>':"")+(has(st.fat)?'<p class="tx sm">체지방률 7일 평균 '+(Math.round(st.fat*10)/10)+'%</p>':""))],
  ["g",hd("목표")+card('<div class="wi"><label><small>목표 체중</small><span><input class="field" id="wGoal" enterkeyhint="done" inputmode="decimal" maxlength="5" value="'+(cf.goal||"")+'" aria-label="목표 체중 kg"><em>kg</em></span></label><label><small>키</small><span><input class="field" id="wCm" enterkeyhint="done" inputmode="decimal" maxlength="5" value="'+(cf.cm||"")+'" aria-label="키 cm"><em>cm</em></span></label></div><button class="btn soft wide" data-act="wgoal">목표 저장</button><p class="tx sm" id="gMsg" role="status">'+(cf.goal?st.path?"지금 흐름이 이어지면 약 "+st.path[0]+(st.path[1]&&st.path[1]!==st.path[0]?"~"+st.path[1]:"")+"주"+(st.path[1]?"":" 이상")+" 뒤예요. 예상일 뿐이라 범위로 보여 드려요.":"3주 동안 8번 넘게 기록하면 예상 범위를 보여 드려요. 지금 흐름이 목표 쪽이 아니면 예상은 만들지 않아요.":"목표는 없어도 돼요. 흐름만 봐도 충분해요.")+'</p>')],
  ["l",ds.length?hd("기록")+card(ds.slice(0,10).map(d=>'<div class="row"><span class="rm"><b>'+b[d].kg+'kg'+(b[d].fat?' · '+b[d].fat+'%':"")+'</b><small>'+korDate(d)+'</small></span><button class="lk" data-act="wdel" data-v="'+d+'" aria-label="'+korDate(d)+' 체중 지우기">지우기</button></div>').join(""),"list"):""],["f",'<p class="foot">체중은 먹고 마신 양에 따라 하루에도 오르내려요. 하루 숫자보다 흐름을 봐 주세요.</p>']];}},
meals:{title:"식사",render(){const m=mealsOf(TODAY),N=nutri(m),nx={breakfast:"아침",lunch:"점심",dinner:"저녁"},A=alc30(),out=metric(addDays(TODAY,-1),"활동에너지"),rest=metric(addDays(TODAY,-1),"휴식에너지");const sum=4*N.c+4*N.p+9*N.f||1;const W=span(TODAY,7).map(d=>[d,mealsOf(d)]);
  return[["b",'<button class="askb tap" data-act="say">'+ico("mic","c-accent")+'<span>말하듯 기록하기</span></button>'],["t",hd("오늘")+card(m.length?'<div class="mh"><span><small class="cap">기록한 것만 더하면</small><strong class="blk">약 '+fmtN(N.kcal)+'<em>kcal</em></strong></span></div><div class="stg">'+[[4*N.c,"--deep"],[4*N.p,"--rem"],[9*N.f,"--core"]].map(([x,c])=>x?'<i style="flex:'+Math.max(1,x/sum*100)+';background:var('+c+')"></i>':"").join("")+'</div><div class="lgd three">'+[["탄수화물",N.c,"--deep"],["단백질",N.p,"--rem"],["지방",N.f,"--core"]].map(([l,x,c])=>'<div><i style="background:var('+c+')"></i><small>'+l+'</small><b>'+Math.round(x)+'g</b></div>').join("")+'</div>'+(N.un?'<p class="tx sm">표에 없는 '+N.un+'가지는 계산에 넣지 않았어요.</p>':""):empty("오늘 적은 식사가 없어요","한 끼만 적어도 괜찮아요"))],
  ["l",m.length?card(m.map((x,i)=>{const f=FOOD.find(y=>y[0]===x.n);return'<div class="row"><span class="rm"><b>'+esc(x.n)+(x.q!==1?" "+x.q+"인분":"")+'</b><small>'+nx[x.s]+(f?" · 약 "+fmtN(f[2]*x.q)+"kcal":" · 이름만 기록")+'</small></span><button class="lk" data-act="mdel" data-v="'+i+'" aria-label="'+esc(x.n)+' 지우기">지우기</button></div>';}).join(""),"list"):""],
  ["w",W.some(x=>x[1].length)?hd("최근 7일")+card('<div class="kvs">'+kv("적은 날",W.filter(x=>x[1].length).length+"일")+kv("적은 음식",W.reduce((a,x)=>a+x[1].length,0)+"개")+'</div><p class="tx sm">빠진 끼니가 있을 수 있어서 하루 평균 열량은 계산하지 않아요.</p>'):""],
  ["e",has(out)?hd("어제 쓴 에너지")+card('<div class="kvs">'+kv("활동",fmtN(out)+"<em>kcal</em>")+(has(rest)?kv("가만히 있을 때",fmtN(rest)+"<em>kcal</em>"):"")+'</div><p class="tx sm">워치 추정치예요. 먹은 양도 어림값이라 서로 빼서 보지 않는 게 좋아요.</p>'):""],
  ["a",hd("술")+card(A.rec>=7?'<div class="kvs">'+kv("최근 30일",A.days+"일 <em>/ 기록 "+A.rec+"일</em>")+kv("알코올 양",A.g?A.g+"<em>g</em>":"—")+'</div><p class="tx sm">'+esc(alcInsight()||"술 마신 날과 아닌 날이 3일씩 쌓이면 다음 날 수면 차이를 보여 드려요.")+'</p>':empty("기록이 7일 쌓이면 보여 드려요","술 기록은 '오늘 기록'에서 남겨요"))],["f",'<p class="foot">열량·영양은 식품의약품안전처 외식 영양성분 자료집(2012·2017)의 1인분 평균이에요. 밥·라면·닭가슴살은 공개 칼로리표의 참고치예요. 사진으로 기록하기는 AI 서버가 사진을 받게 된 뒤에 넣을 수 있어요.</p>']];}},
plan2:{title:"운동 계획",render(){const P=weekPlan(),av=wcfg().avoid;return[["p",card('<div class="mh"><span><small class="cap">이번 주</small><strong class="blk">'+P.done+'<em>/ '+P.n+'번</em></strong></span></div>'+(P.low?'<div class="note">'+ico("bed","ico-sm")+'<span>오늘 컨디션이 낮아서 쉬는 날로 뒀어요. 가볍게 걷기는 괜찮아요.</span></div>':"")+'<div class="wp">'+P.days.map(x=>'<div class="'+(x.done?"done":x.w?"todo":"")+(x.d===TODAY?" td":"")+'"><small>'+(x.d===TODAY?"오늘":WEEK[parseYmd(x.d).getDay()])+'</small><b>'+(x.done?ico("check","ico-xs"):"")+esc(x.w?x.w.split(" · ")[0]+(x.w.includes("·")?" +"+(x.w.split(" · ").length-1):""):"쉼")+'</b></div>').join("")+'</div>')],
  ["n",hd("일주일에 몇 번")+card('<div class="ct solo"><span class="rm"><b>근력·유산소</b><small>하루 이상 띄워서 나눠요</small></span><button class="pm" data-act="gw-" aria-label="운동 횟수 줄이기">−</button><strong>'+P.n+'</strong><button class="pm add" data-act="gw+" aria-label="운동 횟수 늘리기">+</button></div>')],
  ["a",hd("쉬게 할 부위")+card('<div class="pk">'+["손목","어깨","무릎"].map(x=>'<button data-act="avoid" data-v="'+x+'" class="'+(av.includes(x)?"on":"")+'" aria-pressed="'+av.includes(x)+'">'+x+'</button>').join("")+'</div><p class="tx sm">고른 부위에 부담이 큰 날을 빼고 짜요. 통증이 있으면 운동보다 진료가 먼저예요.</p>')],["b",'<button class="btn soft wide" data-act="picker" data-p="work">오늘 운동 기록</button>']];}},
goals:{title:"목표",render(){const G=goals(),p=goalPace(),one=(k,l,i,c,o,tip)=>'<div class="gl"><span class="ri '+c+'">'+ico(i)+'</span><span class="rm"><b>'+l+'</b><small>이번 주 '+o.hit+'일 채움'+(o.exp!=null?' · 이대로면 약 '+o.exp+'일':"")+'</small></span>'+tip+'</div>',st=(k,t,s)=>'<span class="stp"><button class="pm sm" data-act="'+k+'-" aria-label="줄이기">−</button><strong>'+t+'</strong><button class="pm sm" data-act="'+k+'+" aria-label="늘리기">+</button></span>';
  return[["g",card(one("step","걸음","foot","c-act",p.step,st("gs",fmtN(G.step)))+one("water","물","drop","c-water",p.water,st("ga",G.water+"잔"))+one("sleep","수면 7시간","moon","c-sleep",p.sleep,'<span class="rr">권장</span>'),"list")],["f",'<p class="foot">"이대로면"은 최근 4주에 채운 비율을 남은 날에 그대로 곱한 값이에요. 기록이 14일보다 적으면 예상하지 않아요. 성인 수면은 하루 7시간 이상이 권장이에요.</p>']];}},
quality:{title:"자료 상태",render(){const q=quality(30);return[["m",hd("최근 30일에 빠진 날")+card('<div class="kvs">'+Object.keys(q.miss).map(k=>kv(k,q.miss[k]?q.miss[k]+"일":"없음")).join("")+'</div><p class="tx sm">이 폰에 '+q.days+'일치가 모여 있어요. 빠진 날은 0으로 치지 않고 계산에서 빼요.</p>')],["o",hd("이상한 값")+card(q.odd.length||q.dup?q.odd.slice(0,8).map(x=>'<div class="row"><span class="rm"><b>'+esc(x[1])+" "+esc(x[2])+'</b><small>'+esc(x[0])+' · 계산에서 뺐어요</small></span></div>').join("")+(q.dup?'<div class="row"><span class="rm"><b>겹친 수면 '+q.dup+'건</b><small>긴 기록 하나만 써요</small></span></div>':""):empty("이상한 값이 없어요","말이 되는 범위를 벗어난 값은 자동으로 빼요"),q.odd.length||q.dup?"list":"")],
  ["b",hd("이 폰의 기록 옮기기")+card('<p class="tx sm">체중·식사 영양·목표·보관한 건강 기록이에요. 폰을 바꾸거나 앱을 지우기 전에 저장해 두세요.</p><button class="btn soft wide" data-act="export">파일로 저장</button><label class="btn soft wide">파일에서 되살리기<input type="file" id="impF" accept=".json,application/json" class="vh" aria-label="백업 파일 고르기"></label><p class="tx sm" id="impMsg" role="status"></p>')],["d",'<button class="btn soft wide danger" data-act="wipe">이 폰의 건강 기록 지우기</button>'],["f",'<p class="foot">하루 기록(물·컨디션·식사 이름)은 내 구글 시트에도 있어서 지워지지 않아요.</p>']];}}
});
P.mic='<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>';
function lines(){const o=[];Object.keys(MET).forEach(k=>{const c=compare(k,30);if(has(c.now))o.push("최근 30일 평균 "+MET[k].n+" "+MET[k].t(c.now)+(c.ok?" (그 전 30일 "+MET[k].t(c.was)+")":""));});return o;}
const dec=id=>{const v=$(id).value.trim().replace(",",".");return v===""?null:/^\d+(\.\d+)?$/.test(v)?+v:NaN;};
let wipeAt=0;
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act,v=b.dataset.v,re=()=>{$("sayOut").innerHTML=sayHTML();};
  if(a==="say")openSay();else if(a==="sayex"){sayT=v;$("sayIn").value=v;sayP=parseLog(v);re();}else if(a==="sayslot"){sayP.slot=v;re();}
  else if(a==="fd+"||a==="fd-"){const x=sayP.foods[+v];if(a==="fd-"&&x.q<=.5)sayP.foods.splice(+v,1);else x.q=clamp(x.q+(a==="fd+"?.5:-.5),.5,10);re();}
  else if(a==="undrop"){sayP.unknown.splice(+v,1);re();}else if(a==="adddrop"){sayP.adds.splice(+v,1);re();}else if(a==="saysave")saySave();
  else if(a==="tk"){tK=v;tSel=null;renderPage("trend");freshen($("p-trend"));}else if(a==="tr"){tR=v;tSel=null;renderPage("trend");freshen($("p-trend"));}else if(a==="tsel"){tSel=tSel===v?null:v;renderPage("trend");}else if(a==="tclr"){tSel=null;renderPage("trend");}
  else if(a==="qa"||a==="qaex"){qaT=a==="qaex"?v:$("qaIn").value.trim();if(document.activeElement)document.activeElement.blur();qaA=qaT?askLocal(qaT)||{t:"수면·걸음·심박·물·체중처럼 기록이 있는 것만 답할 수 있어요"}:null;renderPage("trend");}
  else if(a==="asktrend")askAI("위 요약을 보고 생활 습관에서 살펴볼 점을 알려 줘. 진단은 하지 말고, 근거가 부족하면 부족하다고 말해 줘.",lines());
  else if(a==="sendpick"){sendL[+v].on=!sendL[+v].on;refreshSheet();}else if(a==="sendgo"){const t=sendL.filter(x=>x.on).map(x=>"- "+x.t).join("\n"),q=askAI.q;closeAll();window.AIP.open((t?t+"\n\n":"")+q);}
  else if(a==="wsave"){const k=dec("wKg"),f=dec("wFat"),m=$("wMsg");if(k==null||!(k>=30&&k<=250)){m.textContent="체중을 30~250 사이 숫자로 적어 주세요";return;}if(f!=null&&!(f>=3&&f<=70)){m.textContent="체지방률을 3~70 사이 숫자로 적어 주세요";return;}if(document.activeElement)document.activeElement.blur();const p=bodyLog()[TODAY]?Object.assign({},bodyLog()[TODAY]):null;saveBody(TODAY,k,f);renderPage("weight");toast("체중을 기록했어요",()=>{if(p)saveBody(TODAY,p.kg,p.fat);else delBody(TODAY);renderPage("weight");});}
  else if(a==="wdel"){const p=Object.assign({},bodyLog()[v]);delBody(v);renderPage("weight");toast("지웠어요",()=>{saveBody(v,p.kg,p.fat);renderPage("weight");});}
  else if(a==="wgoal"){const g=dec("wGoal"),c=dec("wCm"),m=$("gMsg");if(g==null){ls("ys_bodycfg",JSON.stringify(c>0?{cm:c}:{}));if(document.activeElement)document.activeElement.blur();renderPage("weight");toast("목표를 비웠어요");return;}const er=Number.isNaN(g)||Number.isNaN(c)?"숫자로 적어 주세요":goalCheck(g,c);if(er){m.textContent=er;return;}if(document.activeElement)document.activeElement.blur();ls("ys_bodycfg",JSON.stringify({goal:g,cm:c}));renderPage("weight");toast("목표를 저장했어요");}
  else if(a==="mdel"){const l=mealsOf(TODAY),x=l[+v];if(!x)return;saveMeals(TODAY,l.filter((_,i)=>i!==+v));renderPage("meals");toast("지웠어요",()=>{const c=mealsOf(TODAY);c.splice(+v,0,x);saveMeals(TODAY,c);renderPage("meals");});}
  else if(/^g[swa][+-]$/.test(a)){const k={s:"step",w:"work",a:"water"}[a[1]],s={step:500,work:1,water:1}[k]*(a[2]==="+"?1:-1);setGoal(k,goal(k)+s);renderAll();}
  else if(a==="avoid"){const w=wcfg();w.avoid=tog(w.avoid,v);ls("ys_work",JSON.stringify(w));renderPage("plan2");}
  else if(a==="export"){const u=URL.createObjectURL(new Blob([dump()],{type:"application/json"})),f=new File([dump()],"KORA-"+TODAY+".json",{type:"application/json"});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(()=>{});else{const x=document.createElement("a");x.href=u;x.download=f.name;x.click();}setTimeout(()=>URL.revokeObjectURL(u),4000);}
  else if(a==="wipe"){if(Date.now()-wipeAt>4000){wipeAt=Date.now();toast("한 번 더 누르면 지워요");return;}wipeAt=0;const old=dump();["ys_hist","ys_body","ys_bodycfg","ys_meals"].forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});HIST=null;BLOG=null;renderAll();toast("지웠어요",()=>{restore(old);HIST=null;renderAll();});}});
document.addEventListener("change",e=>{if(e.target.id!=="impF"||!e.target.files[0])return;e.target.files[0].text().then(t=>{const er=restore(t);HIST=null;renderAll();const m=$("impMsg");if(m)m.textContent=er||"되살렸어요";});});

/* ---------- 테마 · 글자 크기 · 움직임 ---------- */
function applyTheme(){const R=document.documentElement;R.setAttribute("data-theme","dark");R.style.fontSize=(16*(+ls("ys_font")||1))+"px";R.classList.toggle("calm-motion",RM());paintSky(nowMin());}
if(mq){const f=()=>applyTheme();mq.addEventListener?mq.addEventListener("change",f):mq.addListener(f);}
/* ---------- 새 버전 · 날짜 · 들어오고 나갈 때 ---------- */
async function checkUpdate(){try{const r=await fetch("version.txt?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;const v=(await r.text()).trim();
  if(v&&v!==APP_VER&&!dirty&&!saving&&!layers.length){try{if(sessionStorage.getItem("ys_upd")===v)return;sessionStorage.setItem("ys_upd",v);}catch(e){}location.replace(location.pathname+"?v="+encodeURIComponent(v)+"#"+tab);}}catch(e){}}
function dayRoll(){const n=ymd(new Date());if(n!==TODAY){if(dirty)stash(bodyOf(today),localEditAt);clearTimeout(saveTimer);dirty=false;localEditAt=0;retryN=0;savedMsg="";sleepView=null;SIXH=null;TODAY=n;planDay=null;planWeek=0;today=S.days[n]?normDay(n,S.days[n]):blankDay(n);renderAll();if(navigator.onLine)sendPend();}}
function wake(){dayRoll();if(dirty)flush();load(false);checkUpdate();tickView();}
function leave(){if(dirty&&!saving){clearTimeout(saveTimer);flush(true);}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")wake();else leave();});
window.addEventListener("pagehide",leave);window.addEventListener("pageshow",e=>{if(e.persisted)wake();});
window.addEventListener("online",()=>{wake();renderAll();});window.addEventListener("offline",()=>{setStatus("오프라인 · 기록은 이 기기에 저장돼요","off");renderAll();});
window.addEventListener("resize",()=>movePill(true));
window.koraReload=function(){if(syncing)return Promise.resolve();const sp=on=>{syncing=on;document.querySelectorAll(".sync-btn").forEach(b=>b.classList.toggle("spin",on));};sp(true);
  return load(true).then(()=>toast(!CFG.key?"먼저 연결해 주세요":statusState==="off"?statusMsg.split(" · ")[0]:S.healthErr&&!S.health?"건강 데이터를 못 불러왔어요":"새로 불러왔어요")).finally(()=>sp(false));};
/* 1분마다 '몇 분 뒤'를 새로 고친다. 손가락이 닿아 있거나 다른 화면이면 미룬다 */
function tickView(){if(document.visibilityState!=="visible"||document.documentElement.classList.contains("dragging"))return;if(!layers.length&&(tab==="home"||tab==="plan"))renderTab(tab);else{const l=topLayer();if(l&&l.id==="now"&&!l.an)renderPage("now");}}
function minute(){setTimeout(()=>{dayRoll();tickView();minute();},60000-Date.now()%60000+50);}
/* ---------- 시작 ---------- */
$("tabs").innerHTML='<span class="pill" id="tabPill" aria-hidden="true"></span>'+TABS.map(([k,l,i])=>'<button role="tab" data-tab="'+k+'" aria-label="'+l+'">'+ico(i)+'<span>'+l+'</span></button>').join("");
$("tabKora").innerHTML='<span class="core">'+KORA_MARK+'</span><i class="pip"></i>';$("tabKora").onclick=()=>{if(window.AIP)window.AIP.open();else go("ai");};
$("ptr").innerHTML=ico("refresh");
document.querySelectorAll(".tabv>[data-scroll]").forEach(bindScroller);
applyTheme();loadCache();loadLocal();
{const h=(location.hash||"").slice(1);const s0=history.state;
  /* 받침 칸: 화면을 닫는 도중 뒤로 가기가 겹쳐도 앱 밖으로 나가지 않게, 돌아갈 곳이 있는 브라우저에서만 한 칸 깔아 둔다 */
  const base=(!s0&&history.length>1&&!(navigator.standalone||matchMedia("(display-mode: standalone)").matches))||(s0&&s0.d===-1);if(base){history.replaceState({d:-1},"","#"+tab);history.pushState({d:0},"","#"+tab);}else history.replaceState({d:0},"","#"+tab);const id=OLD[h]||h;if(["plan","body","me"].includes(id))tab=id;setTab(tab,true);if(PAGES[id])go(id);}
syncInert();
if(!CFG.key)setStatus("연결이 필요해요","off");else{load(true);if(dirty)flush();}
checkUpdate();minute();
setInterval(()=>{if(document.visibilityState==="visible"&&!dirty)load(false);},5*60000);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>movePill(true));
/* 못 받은 배경 그림은 인터넷이 돌아오거나 앱을 다시 열 때 한 번 더 받는다 */
function skyRetry(){document.querySelectorAll("#sky img").forEach(i=>{if(i.complete&&!i.naturalWidth){const u=i.getAttribute("src");i.src="";i.src=u;}});}
let skyN=0;$("sky").addEventListener("error",()=>{if(skyN++<6)setTimeout(skyRetry,500*skyN);},true);setTimeout(skyRetry,500);
window.addEventListener("online",()=>{skyN=0;skyRetry();});document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")skyRetry();});
if("serviceWorker" in navigator&&location.protocol==="https:")window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
/* 늦게 끝난 옛 버전이 되살려 놓은 저장본을 치운다 (새 버전이 맡은 뒤에만) */
function tidyCaches(){if(!("serviceWorker" in navigator)||!window.caches)return;navigator.serviceWorker.getRegistration().then(r=>{if(!r||!r.active||r.waiting||r.installing)return;return caches.keys().then(k=>k.includes("kora-"+APP_VER)&&Promise.all(k.filter(x=>/^kora-20/.test(x)&&x!=="kora-"+APP_VER).map(x=>caches.delete(x))));}).catch(()=>{});}
setTimeout(tidyCaches,4000);
window.__app={S,SCORE,ico,esc,openSheet,closeSheet,toast,mark:KORA_MARK,go,back,layer:chatLayer,top:topLayer,view:()=>aiName(viewNow()),_t:{ctx,judge,RULES,focusOf,clash,planItems,layers,paint,today:()=>today,set:d=>{today=Object.assign(today,d);},renderAll,setTab,go,back,hidden,hideRule,pace,until,norm,targetBed,setToday:x=>{TODAY=x;},metric,sleepOn},_h:{parseLog,sane,hist,keep,quality,compare,patterns,MET,avg,addDays,weightState,goalCheck,askLocal,redFlags,setGoal,goal,weekPlan,dump,restore,saveBody,bodyLog,resetBody:()=>{BLOG=null;}}};

})();
