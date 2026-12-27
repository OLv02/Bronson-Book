// Practice Stand v2: the learning layer around the Backing Guitar player.
// Three separate stores (Khan Academy's model): the curriculum (static, compiled into the page), the learner's
// state (a level for every check and skill), and history (every attempt). Today's session is worked out from state.
(function(){
"use strict";
const CUR=JSON.parse(document.getElementById("cur").textContent);
const LESSONS=CUR.lessons,UNITS=CUR.units,SKILLS=CUR.skills,SK=Object.fromEntries(SKILLS.map(s=>[s.id,s]));
const LN=Object.fromEntries(LESSONS.map(l=>[l.n,l]));
const CHECK={};LESSONS.forEach(l=>l.checks.forEach(c=>{c.lesson=l.n;CHECK[c.id]=c}));
const SKILL_CHECKS={};LESSONS.forEach(l=>l.checks.forEach(c=>c.skills.forEach(s=>(SKILL_CHECKS[s]=SKILL_CHECKS[s]||[]).push(c))));
const DAYS=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const DAYFN=["Find the weak spot","Fix it","Fix it, then vary it","Put it back together","Play like you're in a band","Old tunes and ear training","Check day"];
const LV=["Not started","Practising","Survival","Solid","Owned"];
const LEN={15:[2,6,4,2,1],30:[4,10,8,4,4],45:[5,14,12,7,7]};
const SLOTK=["calibrate","bottleneck","integrate","ear","play"];
const SLOTNAME={calibrate:"Warm-up",bottleneck:"Fix the weak spot",integrate:"Play the tune",ear:"Ears and review",play:"Play for fun",cold:"Cold check",check:"Lesson check",review:"Memory check",remedy:"Go back a step",skill:"Skill check"};
const CODES={L:"Left hand",P:"Pick direction",X:"String crossing",T:"Timing",M:"Memory",C:"Chord change",B:"Bass order"};
// What each kind of mistake looks like, in the words shown on the buttons.
const CODEHINT={L:"Left hand: buzzing or muted notes, fingers in the wrong place",P:"Pick direction: down and up strokes got mixed up",X:"String crossing: hit the wrong string",T:"Timing: rushed, dragged or lost the beat",M:"Memory: forgot what comes next",C:"Chord change: late or messy change",B:"Bass note: wrong bass string or order"};
const FIX={L:"a slow placement drill with anchor fingers",P:"saying the pick directions aloud, with a mirror check",X:"two-string loops with a smaller picking motion",T:"the click on beats 2 and 4 only, counting aloud",M:"chunking the passage and lilting it before you play it",C:"one-minute changes, getting ready on the last beat before the change",B:"saying the bass pattern aloud (\"root, fifth\"), then bass notes only through the change, then adding the strums back"};
const LADDER=[1,7,28,84];
const TARGET={Reel:200,Breakdown:200,Hornpipe:150,Jig:110,Polka:130,Waltz:120,March:100,Jam:140,Song:100};
const DIAG=[
  ["D1","Pulse","Strum muted strings with the click at 70 for 60 seconds.","3 no drift · 2 one drift · 1 two or three · 0 lost it",["R1"],{metro:{bpm:70,timer:60}}],
  ["D2","Chords","G–C–G–D, one bar each at 60, any shapes you know.","3 all on time and clean · 0 can't form the shapes",["R2"],{metro:{bpm:60}}],
  ["D3","Changes per minute","Count clean G–C changes in 60 seconds.","Enter the number",["R3"],{counter:true},true],
  ["D4","Bluegrass rhythm","Bass–strum on G, then G–C–D at 60.","3 bass and strum distinct, on the right strings",["R4"],{metro:{bpm:60}}],
  ["D5","Picking","G scale, one octave, in eighths at 60 (the warm-up scale in Learn melody).","3 even and alternate · 0 can't",["L1","L2"],{metro:{bpm:60}}],
  ["D6","Melody by ear","Loop bar 1 of #53 in the player and copy the phrase.","3 in two tries or fewer",["E4"],{tune:53,loop:[1,1],tempo:60}],
  ["D7","Memory","Learn #53 bars 1–2, then play them again 10 minutes later with no help.","3 intact",["L5"],{tune:53}],
  ["D8","Form","Listen to #19 and call \"A\" and \"B\" at each part change.","3 all correct",["E3"],{tune:19}],
  ["D9","Tune type","Name the type of six tunes in the player: a reel, jig, hornpipe, polka, waltz and march.","3 six correct · 2 four or five",["E6"],null],
  ["D10","Lilt","Lilt the A part of a tune you know from dancing, along with the player's melody.","3 in time and in tune",["E1"],null],
  ["D11","Play-along","Back #53 with the player at 70 for one full verse.","3 no stops",["E8"],{tune:53,tempo:70}],
  ["D12","Self-diagnosis","After D11, write what went wrong. Then listen back to your recording and compare.","3 your note matched the recording",[],null]];
const DIMS=[["Timing and rhythmic consistency","60 s of the current rhythm tune with the click on 2 and 4 only"],["Cleanliness of notes","8 bars of the current melody: count buzzes and dead notes"],
  ["Chord-transition fluency","One-minute changes on the month's hardest pair"],["Picking accuracy","Current melody: pick-direction and crossing errors per 8 bars"],
  ["Comfortable playing tempo","Tempo ratio (reliable ÷ target) for one rhythm and one melody tune"],["Repertoire retention","Three earlier tunes, cold"],
  ["Musical phrasing","One recorded tune: dynamics, lift, phrase shape (would a dancer dance?)"],["Ability to accompany others","Back a recording or a person, not the player"],
  ["Learning unfamiliar material","An unseen phrase or part, learned by ear in 15 minutes"],["Transfer of skills","Use this month's technique on an untaught passage"]];
const QUARTER={13:["A recorded 10-minute set","Every core tune so far, cold, at survival or better","The ten areas, scored","Back an unseen three-chord tune from the player","Play along with a recording","Adjust next quarter's plan"],
  26:["A 12-minute set: 2 reels, 2 jigs, a polka, a waltz, a country song","Every core tune so far, cold","The ten areas, scored","Learn an 8-bar part of an untaught songbook tune by ear","First outside feedback: a lesson or a jam","Adjust next quarter's plan"],
  39:["A 15-minute set with modal tunes, hornpipes and a song","Every core tune so far, cold","The ten areas, scored","Back a tune at a live session","A session visit","Adjust next quarter's plan"],
  52:["A 15–20 minute final set from the year","Every core tune, cold; tunes at solid become owned","The ten areas, scored and compared with weeks 13, 26 and 39","Learn a whole new tune by ear","Play for or with others","Write version 2.0 of your plan"]};

// ---------- helpers ----------
function put(el,...k){el.replaceChildren(...k.flat(Infinity).filter(x=>x!=null&&x!==false).map(x=>x.nodeType?x:document.createTextNode(String(x))))}
const $$=id=>document.getElementById(id);
function h(tag,attrs,...kids){const e=document.createElement(tag);if(attrs)for(const[k,v]of Object.entries(attrs)){
  if(v==null||v===false)continue;if(k==="class")e.className=v;else if(k.startsWith("on")&&typeof v==="function")e.addEventListener(k.slice(2),v);
  else if(k==="text")e.textContent=v;else if(k==="html")e.innerHTML=v;else e.setAttribute(k,v===true?"":v)}
  for(const k of kids.flat(Infinity)){if(k==null||k===false)continue;e.append(k.nodeType?k:document.createTextNode(String(k)))}return e}
function iso(d){d=d||new Date();const p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())}
const today=()=>iso();
function addDays(s,n){const d=new Date(s+"T12:00:00");d.setDate(d.getDate()+n);return iso(d)}
function daysBetween(a,b){return Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/864e5)}
function monday(s){const d=new Date(s+"T12:00:00");const k=(d.getDay()+6)%7;d.setDate(d.getDate()-k);return iso(d)}
function niceDate(s){const d=new Date(s+"T12:00:00");return d.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}
function tuneInfo(n){return CUR.tunes[n]||allTunes()[n]||null}
function tuneName(n){const t=tuneInfo(n);return "#"+n+" "+(t?t.t:"Tune "+n)}
function tuneShort(n){const t=tuneInfo(n);return t?t.t.replace(/\s*\(.*\)$/,"").split(" / ")[0]:"#"+n}
function pill(lv,mus){return h("span",{class:"lv l"+lv},LV[lv],mus?h("span",{class:"mus","aria-label":"musical"}," ♪"):null)}
function lsGet(k,d){try{const v=localStorage.getItem("bbapp-"+k);return v===null?d:JSON.parse(v)}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem("bbapp-"+k,JSON.stringify(v))}catch(e){}}
function pick(arr,n){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)}

// ---------- state ----------
const ATTEMPT_LIMIT=800,ASSESS_LIMIT=200;
const S={db:null,assets:null,local:false,loaded:false,saveErr:"",meta:{},
  profile:{len:15,weeklyTarget:4,focus:null,diag:false,skipped:[]},items:{},skills:{},attempts:[],assess:[],changes:{},
  view:"today",session:null,lesson:null,returnTo:null,playCtx:null};

// ---------- persistence ----------
let wq=Promise.resolve();
function queue(fn){wq=wq.then(fn).then(()=>{if(S.saveErr){S.saveErr="";renderChrome()}},e=>{S.saveErr="Couldn't save: "+((e&&e.message)||"the log is unreachable")+". Your last change may not be kept. Try again in a moment.";renderChrome();});return wq}
function persistLocal(){lsSet("state",{profile:S.profile,items:S.items,skills:S.skills,attempts:S.attempts.slice(0,ATTEMPT_LIMIT),assess:S.assess})}
function setProfile(p){Object.assign(S.profile,p);if(S.local)persistLocal();else if(S.db)queue(()=>S.db.doc("profile/me").set(S.profile));scheduleRender()}
function putItem(id,v){S.items[id]=v;if(S.local)persistLocal();else if(S.db)queue(()=>S.db.doc("items/"+id).set(v))}
function putSkill(id,v){S.skills[id]=v;if(S.local)persistLocal();else if(S.db)queue(()=>S.db.doc("skills/"+id).set(v))}
function addAttempt(a){a=JSON.parse(JSON.stringify(a));a.ts=a.ts||Date.now();a.date=a.date||today();S.attempts.unshift(a);if(S.local)persistLocal();else if(S.db)queue(()=>S.db.collection("attempts").add(a));scheduleRender()}
function addAssess(a){a.ts=Date.now();a.date=today();S.assess.unshift(a);if(S.local)persistLocal();else if(S.db)queue(()=>S.db.collection("assessments").add(a));scheduleRender()}
// Chord change trainer: saved songs live in their own changes/ collection (one doc per song), or in this browser without the log.
const chgSubs=[];let _chgLocal=null;
const chgLocal=()=>_chgLocal||(_chgLocal=BBchanges.localStore("bbapp-changes"));
const chgNotify=()=>chgSubs.forEach(f=>{try{f()}catch(e){}});
const CHG_STORE={get local(){return !S.db},
  list(){return S.db?Object.values(S.changes):chgLocal().list()},
  save(song){if(!S.db)return chgLocal().save(song);S.changes[song.id]=song;chgNotify();return queue(()=>S.db.doc("changes/"+song.id).set(song))},
  remove(id){if(!S.db)return chgLocal().remove(id);const k=id;S.changes=Object.fromEntries(Object.entries(S.changes).filter(([x])=>x!==k));chgNotify();return queue(()=>S.db.doc("changes/"+k)["delete"]())},
  onChange(f){chgSubs.push(f);chgLocal().onChange(f)}};

async function initStore(){
  let db=null;
  try{db=await Promise.race([window.claude&&window.claude.use?window.claude.use("db"):null,new Promise(r=>setTimeout(()=>r(null),10000))])}catch(e){db=null}
  if(!db){S.local=true;const st=lsGet("state",null);if(st){Object.assign(S.profile,st.profile||{});S.items=st.items||{};S.skills=st.skills||{};S.attempts=st.attempts||[];S.assess=st.assess||[]}
    S.loaded=true;scheduleRender();return}
  S.db=db;
  try{S.assets=await window.claude.use("assets")}catch(e){S.assets=null}
  let pending=5;const done=()=>{if(--pending<=0&&!S.loaded){S.loaded=true;scheduleRender();bmSchedule()}};
  const err=e=>{S.saveErr="Couldn't read your practice log: "+((e&&e.message)||"unavailable")+".";done();renderChrome()};
  // seen(): remember whether each view is confirmed by the store (not a cached copy, no unconfirmed writes), for the bandmate summary.
  const seen=(k,s)=>{const m=s&&s.metadata;S.meta[k]=m?{cache:!!m.fromCache,pending:!!m.hasPendingWrites}:{unknown:true};bmSchedule()};
  db.doc("profile/me").onSnapshot(s=>{if(s.exists)Object.assign(S.profile,s.data());seen("profile",s);done();scheduleRender()},err);
  db.collection("items").onSnapshot(q=>{S.items=Object.fromEntries(q.docs.map(d=>[d.id,d.data()]));seen("items",q);done();scheduleRender()},err);
  db.collection("skills").onSnapshot(q=>{S.skills=Object.fromEntries(q.docs.map(d=>[d.id,d.data()]));seen("skills",q);done();scheduleRender()},err);
  db.collection("attempts").orderBy("ts","desc").limit(ATTEMPT_LIMIT).onSnapshot(q=>{S.attempts=q.docs.map(d=>Object.assign({_id:d.id},d.data()));seen("attempts",q);done();scheduleRender()},err);
  db.collection("assessments").orderBy("ts","desc").limit(ASSESS_LIMIT).onSnapshot(q=>{S.assess=q.docs.map(d=>Object.assign({_id:d.id},d.data()));seen("assess",q);done();scheduleRender()},err);
  db.collection("changes").onSnapshot(q=>{S.changes=Object.fromEntries(q.docs.map(d=>[d.id,d.data()]));chgNotify()},e=>{});
  setTimeout(()=>{if(!S.loaded){S.loaded=true;scheduleRender()}},10000);
}

// ---------- levels ----------
const lvItem=id=>(S.items[id]&&S.items[id].s)||0;
function lvSkill(id){let m=(S.skills[id]&&S.skills[id].s)||0;(SKILL_CHECKS[id]||[]).forEach(c=>{m=Math.max(m,lvItem(c.id))});
  if(!m&&practisedSkills().has(id))m=1;return m}
let _ps=null,_psKey="";
function practisedSkills(){const key=S.attempts.length+":"+(S.attempts[0]&&S.attempts[0].ts);if(_ps&&_psKey===key)return _ps;
  _ps=new Set();S.attempts.forEach(a=>{if(a.lesson&&LN[a.lesson])LN[a.lesson].focus.forEach(s=>_ps.add(s));(a.skills||[]).forEach(s=>_ps.add(s))});_psKey=key;return _ps}
function lessonLevel(l){if(!l.checks.length)return 0;return Math.min(...l.checks.map(c=>lvItem(c.id)))||(S.attempts.some(a=>a.lesson===l.n)?1:0)}
function testedOut(l){return !l.checkpoint&&l.focus.length&&l.focus.every(s=>((S.skills[s]&&S.skills[s].s)||0)>=3)}
function passed(l){if(l.checkpoint)return S.assess.some(a=>a.lesson===l.n)||(S.profile.skipped||[]).includes(l.n);
  if(!l.checks.length)return S.attempts.some(a=>a.lesson===l.n&&a.kind==="practice");
  return l.checks.every(c=>lvItem(c.id)>=3)||testedOut(l)}
function frontier(){return LESSONS.find(l=>!passed(l))||null}
// Lessons held back by one check: every other check in the lesson is Solid, this one isn't yet. The current lesson comes first.
function holdups(){const out=[];LESSONS.forEach(l=>{if(l.checkpoint||l.checks.length<2||passed(l))return;
    const open=l.checks.filter(c=>lvItem(c.id)<3);if(open.length===1)out.push({lesson:l,check:open[0]})});
  const c=current();out.sort((a,b)=>((b.lesson===c)-(a.lesson===c))||(a.lesson.n-b.lesson.n));return out}
function holdNote(x){const v=S.items[x.check.id]||{},s=v.s||0;
  const st=v.warm&&s<3?"You passed it warmed up on "+niceDate(v.warm)+". Now it needs one pass with no warm-up.":s===2?"So far you're at Survival on it.":v.at?"You've practised it but haven't passed it cold yet.":"You haven't tried this one yet.";
  const nx=x.lesson===current()?LESSONS.find(l=>l.n>x.lesson.n&&!passed(l)):null;
  return st+(nx?" Pass it and you move on to lesson "+nx.n+(nx.primaryIds.length?" ("+nx.primaryIds.map(tuneShort).join(", ")+")":"")+".":"")}
function current(){const f=S.profile.focus&&LN[S.profile.focus];if(f&&!passed(f))return f;return frontier()}
function unitStats(u){const ids=u.lessons.flatMap(n=>LN[n].checks.map(c=>c.id));const c=[0,0,0,0,0];ids.forEach(id=>c[lvItem(id)]++);return {n:ids.length,c}}
function courseStats(){const c=[0,0,0,0,0];SKILLS.forEach(s=>c[lvSkill(s.id)]++);return {n:SKILLS.length,c,solid:c[3]+c[4]}}
function repertoire(){const r={R:{},M:{}};LESSONS.forEach(l=>l.checks.forEach(c=>{const lv=lvItem(c.id);if(!lv)return;
    c.tunes.forEach(t=>{(c.role==="B"?["R","M"]:[c.role]).forEach(role=>{r[role][t]=Math.max(r[role][t]||0,lv)})})}));return r}
function tuneLevels(n){let R=0,M=0,mus=false;LESSONS.forEach(l=>l.checks.forEach(c=>{if(!c.tunes.includes(n))return;const lv=lvItem(c.id);
  if(c.role!=="M")R=Math.max(R,lv);if(c.role!=="R")M=Math.max(M,lv);if(S.items[c.id]&&S.items[c.id].mus)mus=true}));return {R,M,mus}}

// ---------- mastery rules ----------
// res: 0 not yet · 2 survival · 3 solid · 5 solid and musical. cold = no warm-up on this item today.
function applyResult(store,id,res,cold,val){
  const get=store==="skill"?S.skills:S.items;const cur=Object.assign({s:0},get[id]||{});const from=cur.s||0,t=today();
  if(val!=null&&val!==""&&isFinite(val))cur.best=Math.max(cur.best||0,+val);
  if(res>=3){
    if(!cold){cur.s=Math.max(from,2);cur.warm=t}
    else if(from>=3){const k=Math.max(0,LADDER.indexOf(cur.iv));const nk=Math.min(LADDER.length-1,k+1);
      if(from===3&&cur.iv===7)cur.s=4;cur.iv=LADDER[nk];cur.due=addDays(t,cur.iv);cur.fails=0}
    else{cur.s=3;cur.iv=1;cur.due=addDays(t,1);cur.fails=0}
    if(cold){delete cur.warm;cur.lastCold=t}
    if(res===5&&cur.s>=3)cur.mus=true;
  }else if(res===2){
    if(cold&&from>=3){cur.s=from===4&&!(cur.fails>=1)?4:Math.max(2,from-1);cur.fails=(cur.fails||0)+1;cur.iv=from===4?7:1;cur.due=addDays(t,cur.iv);cur.lastCold=t}
    else cur.s=Math.max(from,2);
  }else{
    if(cold&&from===4){cur.fails=(cur.fails||0)+1;if(cur.fails>=2){cur.s=3;cur.fails=0;cur.iv=1}else cur.iv=7;cur.due=addDays(t,cur.iv);delete cur.mus}
    else if(cold&&from===3){cur.s=2;cur.iv=1;delete cur.due;delete cur.mus}
    else if(cold&&from===2)cur.s=1;
    else cur.s=Math.max(from,1);
    if(cold)cur.lastCold=t;
  }
  cur.at=Date.now();
  if(store==="skill")putSkill(id,cur);else putItem(id,cur);
  return {id,store,from,to:cur.s,mus:!!cur.mus};
}
function itemLabel(store,id){if(store==="skill")return SK[id]?SK[id].name:id;const c=CHECK[id];return c?(c.say||c.text):id}

// ---------- the recommender ----------
function dayIndex(l){const dates=new Set(S.attempts.filter(a=>a.lesson===l.n&&a.date<today()&&a.kind!=="free").map(a=>a.date));
  let d=dates.size;if(l.n===1&&S.profile.diag)d+=1;return d%7}
function coldQueue(){const t=today(),warm=[],due=[];
  Object.entries(S.items).forEach(([id,v])=>{if(!CHECK[id])return;if(v.warm&&v.warm<t&&(v.s||0)<3)warm.push({store:"item",id,why:"You met this warmed up on "+niceDate(v.warm)+". Now show it cold.",k:v.warm});
    else if((v.s||0)>=3&&v.due&&v.due<=t)due.push({store:"item",id,why:v.iv>=7?"Retention check: it's been "+(v.iv>=28?"a while":"a week")+".":"Next-day retest.",k:v.due})});
  Object.entries(S.skills).forEach(([id,v])=>{if(!SK[id])return;if((v.s||0)>=2&&v.due&&v.due<=t)due.push({store:"skill",id,why:v.src==="diagnostic"?"Confirm your diagnostic result.":"Retention check.",k:v.due})});
  warm.sort((a,b)=>a.k<b.k?-1:1);due.sort((a,b)=>a.k<b.k?-1:1);return warm.concat(due)}
function dominantCode(){const ps=S.attempts.filter(a=>a.kind==="practice"&&a.code).slice(0,3);
  return ps.length===3&&ps.every(a=>a.code===ps[0].code)?ps[0].code:null}
function stepBackSkill(l){const cand=[];l.focus.forEach(s=>(SK[s]?SK[s].pre:[]).forEach(p=>{if(SK[p]&&lvSkill(p)<3)cand.push(p)}));
  cand.sort((a,b)=>lvSkill(a)-lvSkill(b));return cand[0]||null}
// ---------- books: page references in activity text ("(Hatfield p. 16)", "(Hatfield pp. 20–21)") ----------
const BOOKS=CUR.books||{};
const BOOKRE=/\((Hatfield) pp?\. (\d+)(?:\s*[–-]\s*(\d+))?/g;
function bookRefsIn(t){const out=[];for(const m of String(t||"").matchAll(BOOKRE)){const id=m[1].toLowerCase();if(BOOKS[id])out.push({book:id,page:+m[2],to:+(m[3]||m[2])})}return out}
function bookPagesIn(t){return bookRefsIn(t).flatMap(r=>Array.from({length:r.to-r.page+1},(_,i)=>r.page+i))}
function pageLabel(id,pg){const b=BOOKS[id];if(!b)return "";let best=null;b.contents.forEach(([p,t])=>{if(p<=pg)best=t});return best||""}
function addThinks(acts){acts.forEach(a=>{const l=a.lesson&&LN[a.lesson];if(!l||!l.think||a.think)return;const pg=bookPagesIn(a.text).find(p=>l.think[p]);if(pg)a.think=l.think[pg]});return acts}
function r20Live(){const c=current();return lvSkill("R20")>=1||(c&&c.n>=5)}
function lc(s){s=String(s||"");return /^[A-Z][a-z]/.test(s)?s[0].toLowerCase()+s.slice(1):s}
function firstClause(s){return String(s||"").split(/;\s+|(?<=[a-z0-9)])\.\s+/)[0].replace(/[.\s]+$/,"")}
const RHY=/backing|rhythm|boom|bass|strum|chuck|changes|comp|accompan|vamp/i;
function lessonSlots(l,d){const r=lessonSlots0(l,d);if(Array.isArray(r)&&l.dayText&&l.dayText[d])r[1]=l.dayText[d];return r}
function lessonSlots0(l,d){
  const dly=CUR.daily[String(l.n)];
  if(dly&&dly.days[DAYS[d]]&&dly.days[DAYS[d]].length>=5)return dly.days[DAYS[d]].slice(0,5);
  if(dly&&dly.days[DAYS[d]]&&dly.days[DAYS[d]].length===1)return {whole:dly.days[DAYS[d]][0]};
  const tune=l.primaryIds.length?l.primaryIds.map(tuneShort).join(" and "):"this lesson's material";
  const dp=l.dp,app=l.application,rev="Keep old tunes alive: play one from memory, with no warm-up: "+(l.review||"anything from earlier lessons")+".";
  const warm="Timing warm-up: rest your left hand lightly on the strings so they don't ring, and strum down once per click with the metronome at 70 for 60 seconds.";
  const free="Play anything you like, just for fun.";
  const ear="Ear training: in the player, turn the melody on and the guitar off. In each bar, call out the chord number (1, 4 or 5) before you hear it change.";
  switch(d){
    case 0:return [warm,"Find your weak spot: play "+tune+" once, cold, and record it. Listen back and pick the kind of mistake that happened most (the list of mistake types is at the bottom of this screen). That's what you'll work on this week.",app,rev,free];
    case 1:return [warm,"Fix the weak spot, slowly, until it is clean five times in a row. Today's practice: "+lc(dp),app,ear,free];
    case 2:return [warm,"The same fix as yesterday, then try it somewhere new: another bar, another speed or another tune. "+dp,app,rev,free];
    case 3:return [warm,"Small pieces: loop the hardest 2 bars in the player until they're clean, then 4 bars, then the whole part.","Play the whole tune with the player, at the fastest speed you can play it cleanly: "+app,rev,free];
    case 4:return [warm,"Stop and come back in: while playing with the player, stop on purpose, then come back in on the next beat 1. Do it 5 times.","Play like you're in a band: with the player, swap between chords and melody each time through (turn the melody volume to 0 when you play the melody). "+app,rev,free];
    case 5:return [warm,"Spend this block on whatever still feels weakest this week. If nothing stands out, practise this: "+lc(firstClause(dp))+".","Old tunes from memory, no warm-up: "+(l.review||"earlier tunes")+".","Ear training: hum or sing the tune, then find one phrase on the guitar by ear, without TAB.","A longer stretch of playing anything you like."];
    default:return null;
  }
}
function buildToday(){
  const l=current();if(!l)return {done:true};
  if(l.n===1&&!S.profile.diag&&dayIndex(l)===0)return {special:"diagnostic",lesson:l};
  if(l.checkpoint)return {special:l.assess==="quarterly"?"quarterly":"unit",lesson:l};
  const len=S.profile.len||15,mins=(LEN[len]||LEN[15]).slice(),acts=[];let d=dayIndex(l);
  // A lesson that carries the month's unit check runs it on day 6, once.
  if(l.assess==="unit"&&d===5&&!S.assess.some(a=>a.lesson===l.n))return {special:"unit",lesson:l,inline:true};
  const cold=coldQueue(),take={15:1,30:2,45:3}[len]||1;
  cold.slice(0,take).forEach(c=>acts.push({kind:c.store==="skill"?"skill":(S.items[c.id]&&S.items[c.id].warm&&(S.items[c.id].s||0)<3?"cold":"review"),
    title:c.store==="skill"?"Skill check: "+c.id+" "+SK[c.id].name:(CHECK[c.id].tunes[0]?tuneShort(CHECK[c.id].tunes[0])+": ":"")+"cold check",
    text:itemLabel(c.store,c.id),why:c.why,minutes:2,items:[{store:c.store,id:c.id}],lesson:c.store==="item"?CHECK[c.id].lesson:null,cold:true}));
  // The last check holding this lesson back opens every session, so ordinary practice days can finish the lesson.
  const hold=holdups().find(x=>x.lesson===l);
  if(hold&&d!==6&&!acts.some(a=>a.items&&a.items.some(i=>i.id===hold.check.id)))acts.unshift({kind:"check",title:"Lesson "+l.n+": the one check left",
    text:hold.check.say||hold.check.text,why:"Everything else in this lesson is Solid. Pass this once, with no warm-up, and you move on.",minutes:2,items:[{store:"item",id:hold.check.id}],lesson:l.n,cold:true});
  const usedCold=acts.length*2;
  if(d===6){
    const open=l.checks.filter(c=>lvItem(c.id)<3);
    if(open.length)acts.push({kind:"check",title:"Lesson "+l.n+" check, cold",text:"No warm-up for these. Play each one once, then score it honestly below.",why:CUR.dayNotes.Sun||"",
      minutes:Math.max(3,Math.min(10,open.length*3)),items:open.map(c=>({store:"item",id:c.id})),lesson:l.n,cold:true});
    acts.push({kind:"integrate",title:"Whatever needs it most",text:"Spend the rest of the session on whichever check went worst. Today's practice idea: "+firstClause(l.dp)+".",minutes:Math.max(2,len-usedCold-(acts[acts.length-1].minutes||0)-2),lesson:l.n});
    acts.push({kind:"play",title:"Play for fun",text:"Play anything you like, at any speed.",minutes:2,lesson:l.n});
    return {lesson:l,day:d,acts:addThinks(fitMinutes(acts,len))};
  }
  const slots=lessonSlots(l,d);
  if(slots&&slots.whole&&/Monthly check/i.test(slots.whole))return {special:"unit",lesson:l,inline:true,text:slots.whole};
  if(slots&&slots.whole){acts.push({kind:"integrate",title:DAYFN[d],text:slots.whole,minutes:len,lesson:l.n});return {lesson:l,day:d,acts}}
  const code=dominantCode(),back=code?stepBackSkill(l):null;
  SLOTK.forEach((k,i)=>{let text=slots[i];let kind=k,title=SLOTNAME[k];
    if(k==="bottleneck"&&code){kind="remedy";title="Step back: "+CODES[code];
      text="Your last three sessions had the same main mistake: "+CODES[code].toLowerCase()+". Today, go back a step and work on it by "+FIX[code]+"."+(back?" Then revisit an earlier skill, "+SK[back].name+": "+SK[back].intro:"")}
    if(k==="ear"&&acts.length&&cold.length)return; // the cold checks took the review slot
    let m=mins[i];if(k==="calibrate")m=Math.max(1,m-usedCold);
    acts.push({kind,title,text,minutes:m,lesson:l.n,skills:k==="bottleneck"&&back?[back]:null});
  });
  if(len===15){const e=acts.findIndex(a=>a.kind==="ear"),p=acts.findIndex(a=>a.kind==="play");
    if(e>=0&&p>=0){acts[e].minutes+=acts[p].minutes;acts[e].text=acts[e].text.replace(/[.\s]*$/,".")+" For the last minute, play anything you like, just for fun.";acts.splice(p,1)}}
  if(!acts.some(a=>RHY.test(a.text))){const p=acts.find(a=>a.kind==="play");if(p){p.kind="integrate";p.title="Rhythm";p.text="Rhythm every day: pick any tune you've already learned and play its chords with boom-chuck in the player (bass note on beats 1 and 3, strum on 2 and 4) for the rest of the session.";}}
  return {lesson:l,day:d,acts:addThinks(fitMinutes(acts,len))};
}
function fitMinutes(acts,len){let tot=acts.reduce((a,x)=>a+(x.minutes||0),0);const flex=acts.filter(a=>!a.cold);
  let i=0;while(tot>len&&flex.length&&i<50){const a=flex[i%flex.length];if(a.minutes>1){a.minutes--;tot--}i++}
  i=0;while(tot<len&&flex.length&&i<50){const a=flex.find(x=>x.kind==="bottleneck"||x.kind==="remedy")||flex[0];a.minutes++;tot++;i++}return acts}

// ---------- presets: read the activity text and set up the player or metronome ----------
function presetFor(act){
  const t=act.text||"",p={},l=act.lesson&&LN[act.lesson];
  const ids=(t.match(/#(\d+)/g)||[]).map(x=>+x.slice(1)).filter(n=>CUR.tunes[n]);
  let tune=ids[0]||(act.items&&act.items[0]&&act.items[0].store==="item"&&CHECK[act.items[0].id].tunes[0])||null;
  const tempo=/\bat (\d{2,3})\b/.exec(t)||/tempo (\d{2,3})/.exec(t);
  const pulse=/pulse|metronome|muted (?:down)?strum|click at|one-minute|changes|\bplace\b.*×|open[- ]strings?|scale in eighths/i.test(t);
  const songish=/player|backing|melody|with the page|play along|play-along|AABB|A part|B part|boom-chuck|verse|chorus|loop|bars? \d/i.test(t);
  if(!tune&&!pulse&&l&&l.primaryIds.length&&songish&&!/older tune|earlier tune|any earlier/i.test(t))tune=l.primaryIds[0];
  if(tune&&CUR.tunes[tune]){p.tune=tune;if(tempo)p.tempo=+tempo[1];
    const mv=/melody(?: volume)? (\d+)%/i.exec(t)||/melody volume 0|melody 0\b/i.exec(t);
    if(/guitar off|guitar volume 0/i.test(t))p.vol=0;
    if(mv)p.mel=mv[1]!=null?+mv[1]:0;else if(/melody volume 50/i.test(t))p.mel=50;
    if(/alternating[- ]bass/i.test(t))p.alt=true;
    if(/easy capo|capo \d/i.test(t))p.easy=true;else if(/regular chords/i.test(t))p.easy=false;
    const bar=/(?:tap |loop (?:on )?)?bars? (\d+)(?:\s*[–-]\s*(\d+))?/i.exec(t);
    if(/loop/i.test(t)&&bar)p.loop=[+bar[1],+(bar[2]||bar[1])];else if(/loop/i.test(t))p.loopAll=true;
    if(/melody|from memory|A part|B part|picking|notes/i.test(t)&&!/guitar off/i.test(t)&&!/chords? /i.test(t))p.view="melody";
  }
  const br=bookRefsIn(t)[0];if(br){p.book=br;if(!p.tune&&!pulse&&tempo&&!/older tune|earlier tune/i.test(t))p.metro={bpm:+tempo[1],timer:0}}
  if(pulse&&!p.tune){p.metro={bpm:tempo?+tempo[1]:70,timer:/60[- ]?s|60 seconds|one-minute|1 min/i.test(t)?60:0};if(/one-minute|changes\/min|changes per minute|change count/i.test(t))p.counter=true}
  return p;
}
function presetChips(p){const c=[];if(p.tune)c.push(tuneName(p.tune));if(p.tempo)c.push(p.tempo+" beats per minute");if(p.mel!=null)c.push("melody volume "+p.mel+"%");if(p.vol===0)c.push("guitar off");
  if(p.loop)c.push("loop bar"+(p.loop[0]!==p.loop[1]?"s "+p.loop[0]+"–"+p.loop[1]:" "+p.loop[0]));else if(p.loopAll)c.push("loop");if(p.alt)c.push("alternating bass on");if(p.easy)c.push("easy chords with a capo");if(p.view==="melody")c.push("fretboard showing the melody");
  if(p.metro)c.push("metronome at "+p.metro.bpm+" beats per minute"+(p.metro.timer?", "+p.metro.timer+"-second timer":""));if(p.counter)c.push("chord-change counter");return c}

// ---------- player bridge ----------
let range=null,speed=Object.assign({on:false,step:2,target:120},lsGet("speed",{}));
window.BBrange=null;
function setRange(r){range=r;window.BBrange=r;const a=$$("rFrom"),b=$$("rTo");if(a&&b){a.value=r?String(r.fi):"";b.value=r?String(r.ti):""}}
function barsList(){try{return build(song,false).bars}catch(e){return []}}
function rangeFor(fi,ti){const bars=barsList();if(!bars.length||fi==null)return null;const L=Math.max(fi,ti);
  const end=bars[L+1]?bars[L+1].t:build(song,false).len;return {fi:Math.min(fi,ti),ti:L,start:bars[Math.min(fi,ti)].t,end}}
function applyPreset(p){
  if(!p||!p.tune)return;
  if(typeof mode!=="undefined"&&mode)stop();
  if(p.easy!=null&&typeof easy!=="undefined"&&easy!==p.easy){const b=document.querySelector('#capoSeg button[data-easy="'+(p.easy?1:0)+'"]');if(b)b.click()}
  if(curN!==p.tune)loadSong(p.tune);
  if(p.view){const b=document.querySelector('#viewSeg button[data-v="'+p.view+'"]');if(b&&!$$("modes").hidden)b.click()}
  if(p.tempo){$$("tempo").value=p.tempo;$$("tempo").dispatchEvent(new Event("input"))}
  if(p.mel!=null){$$("melv").value=p.mel;$$("melv").dispatchEvent(new Event("input"))}
  if(p.vol!=null){$$("vol").value=p.vol;$$("vol").dispatchEvent(new Event("input"))}
  if(p.alt!=null){$$("alt").checked=p.alt;$$("alt").dispatchEvent(new Event("change"))}
  $$("countin").checked=true;
  if(p.loop){const bars=barsList();const fi=bars.findIndex(b=>b.bi===p.loop[0]-1),ti=bars.findIndex(b=>b.bi===p.loop[1]-1);
    if(fi>=0){$$("loop").checked=true;renderTrainer();setRange(rangeFor(fi,ti>=0?ti:fi))}}
  else{setRange(null);if(p.loopAll)$$("loop").checked=true;renderTrainer()}
}
function renderTrainer(){
  const box=$$("pTrainer");if(!box||typeof song==="undefined"||!song)return;
  const bars=barsList();const seen=new Set();const opts=[h("option",{value:""},"Whole tune")];
  bars.forEach((b,i)=>{const key=b.part+":"+b.bi;if(seen.has(key))return;seen.add(key);
    const lab=(song.labels&&song.labels[b.part])||(b.part.length<=2?b.part+" part":b.part);opts.push(h("option",{value:i},lab+", bar "+(b.bi+1)))});
  const from=h("select",{id:"rFrom",class:"inp","aria-label":"Loop from bar"},opts.map(o=>o.cloneNode(true)));
  const to=h("select",{id:"rTo",class:"inp","aria-label":"Loop to bar"},opts.map(o=>o.cloneNode(true)));to.firstChild.textContent="—";
  const upd=()=>{if(from.value===""){setRange(null);return}const fi=+from.value,ti=to.value===""?fi:+to.value;$$("loop").checked=true;setRange(rangeFor(fi,ti))};
  from.onchange=()=>{if(to.value===""||+to.value<+from.value)to.value=from.value;upd()};to.onchange=upd;
  const on=h("input",{type:"checkbox",id:"spOn",checked:speed.on,onchange:e=>{speed.on=e.target.checked;lsSet("speed",speed)}});
  const st=h("input",{type:"number",id:"spStep",value:speed.step,min:1,max:20,onchange:e=>{speed.step=Math.max(1,Math.min(20,+e.target.value||2));lsSet("speed",speed)}});
  const tg=h("input",{type:"number",id:"spTarget",value:speed.target,min:40,max:220,onchange:e=>{speed.target=Math.max(40,Math.min(220,+e.target.value||120));lsSet("speed",speed)}});
  put(box,
    h("div",{class:"inline"},h("span",null,"Loop"),from,h("span",null,"to"),to),
    h("div",{class:"inline"},h("label",{for:"spOn"},on,"Speed up each time through:"),"+",st,"bpm, up to",tg));
  if(range){from.value=String(range.fi);to.value=String(range.ti)}
}
function onLoop(){if(!speed.on)return;const t=$$("tempo"),v=+t.value;if(v>=speed.target)return;t.value=Math.min(speed.target,v+speed.step);t.dispatchEvent(new Event("input"));
  $$("status").textContent="Speed trainer: "+t.value+" bpm"}
function renderMyState(){const box=$$("myState");if(!box||typeof curN==="undefined")return;const n=curN;const tl=tuneLevels(n);
  const ls=LESSONS.filter(l=>l.primaryIds.includes(n)||l.supportIds.includes(n)).map(l=>l.n);
  put(box,h("span",{class:"lab"},"You:"),h("span",null,"Rhythm ",pill(tl.R)),h("span",null,"Melody ",pill(tl.M,tl.mus)),
    ls.length?h("span",{class:"lab"},"Lesson"+(ls.length>1?"s":"")):null,ls.slice(0,4).map(k=>h("a",{href:"#lesson-"+k,class:"linkish"},String(k))),
    h("button",{type:"button",class:"btn small",onclick:()=>openLog(n)},"Log practice"));}

// ---------- chrome, router ----------
const VIEWS=["today","course","skills","play","tools","progress","session","book","changes"];
function route(){
  let v=(location.hash||"#today").slice(1);let lesson=null;
  if(/^tune-\d+$/.test(v))v="play";else if(/^book-\d+$/.test(v)){S.bookPage=+v.split("-")[1];v="book"}else if(/^lesson-\d+$/.test(v)){lesson=+v.split("-")[1];v="course"}
  if(!VIEWS.includes(v))v="today";if(v==="session"&&!S.session)v="today";
  S.view=v;S.lesson=lesson&&LN[lesson]?lesson:null;
  VIEWS.forEach(k=>{$$("v-"+k).hidden=k!==v});
  document.querySelectorAll(".tabs a").forEach(a=>{const on=a.dataset.v===v||(v==="skills"&&a.dataset.v==="course")||(v==="session"&&a.dataset.v==="today")||(v==="changes"&&a.dataset.v==="tools");if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  if(v!=="play"&&typeof mode!=="undefined"&&mode&&!S.session)stop();
  if(v!=="changes")BBchanges.close();
  if(v==="tools"){BBtools.mount($$("v-tools"));chgCard();renderBookIndex()}
  if(v==="changes")mountChanges();
  if(v==="book")renderBook();
  if(v==="play"){renderMyState();renderTrainer();try{if(/^#tune-/.test(location.hash)===false)history.replaceState(null,"","#tune-"+curN)}catch(e){}}
  render();renderChrome();unzoom();window.scrollTo(0,0);
}
function unzoom(){try{const vv=window.visualViewport;if(!vv||Math.abs(vv.scale-1)<0.01)return;const m=document.querySelector('meta[name="viewport"]');if(!m)return;const c0=m.getAttribute("content");
  m.setAttribute("content",c0.replace(/,?\s*maximum-scale=[\d.]+/,"")+",maximum-scale=1");setTimeout(()=>m.setAttribute("content",c0),400)}catch(e){}}
// ---------- the book viewer (pdf.js, loaded from cdnjs on first use) ----------
const PDFJS="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
let pdfLib=null,bookDoc={},bookZoom=1,bookTask=null;
function loadScript(src){return new Promise((ok,no)=>{const sc=document.createElement("script");sc.src=src;sc.onload=ok;sc.onerror=()=>no(new Error("couldn't load "+src));document.head.append(sc)})}
async function pdfjs(){if(pdfLib)return pdfLib;
  // Loading the worker as a plain script first makes pdf.js run it on the page itself: no cross-origin worker needed.
  await loadScript(PDFJS+"pdf.worker.min.js");await loadScript(PDFJS+"pdf.min.js");
  pdfLib=window.pdfjsLib;pdfLib.GlobalWorkerOptions.workerSrc=PDFJS+"pdf.worker.min.js";return pdfLib}
async function bookBytes(id){const b=BOOKS[id];
  try{const r=await fetch(b.file);if(r.ok){const buf=await r.arrayBuffer();if(buf.byteLength>1000)return buf}}catch(e){}
  const aid=S.profile.books&&S.profile.books[id];
  if(aid){try{const r=await fetch("/_blob/"+aid);if(r.ok)return await r.arrayBuffer()}catch(e){}}
  try{const blob=await idbGet("book-"+id);if(blob)return await blob.arrayBuffer()}catch(e){}
  return null}
async function bookOpen(id){if(bookDoc[id])return bookDoc[id];const lib=await pdfjs();const bytes=await bookBytes(id);if(!bytes)return null;
  bookDoc[id]=await lib.getDocument({data:new Uint8Array(bytes)}).promise;return bookDoc[id]}
function openBook(id,page){S.bookId=id;go("book-"+page)}
async function addBookFile(id,file,st){st.textContent="Saving the book…";
  try{await idbPut("book-"+id,file)}catch(e){}
  if(S.assets){try{const r=await S.assets.upload(file);setProfile({books:Object.assign({},S.profile.books,{[id]:r.id})})}catch(e){st.textContent="Saved on this device only ("+((e&&e.message)||"upload failed")+")."}}
  delete bookDoc[id];renderBook()}
function renderBook(){
  const root=$$("v-book"),id=S.bookId||"hatfield",b=BOOKS[id];if(!b){put(root,h("p",{class:"empty"},"No book."));return}
  const pg=Math.max(1,Math.min(b.pages,S.bookPage||1));S.bookPage=pg;
  const inSess=S.session&&!S.session.finished;
  const cap=h("span",{class:"bpage"},"p. "+pg+" of "+b.pages);
  const nav=d=>{const n=Math.max(1,Math.min(b.pages,pg+d));if(n!==pg){try{history.replaceState(null,"","#book-"+n)}catch(e){}S.bookPage=n;renderBook()}};
  const bar=h("div",{class:"bookbar"},
    h("button",{type:"button",class:"btn small","aria-label":"Previous page",onclick:()=>nav(-1),disabled:pg<=1},"‹"),cap,
    h("button",{type:"button",class:"btn small","aria-label":"Next page",onclick:()=>nav(1),disabled:pg>=b.pages},"›"),
    h("button",{type:"button",class:"btn small","aria-label":"Zoom out",onclick:()=>zoomTo(bookZoom/1.25)},"−"),
    h("button",{type:"button",class:"btn small","aria-label":"Zoom in",onclick:()=>zoomTo(bookZoom*1.25)},"+"),
    h("button",{type:"button",class:"btn small","aria-label":"Fit the page to the screen width",onclick:()=>zoomTo(1)},"Fit"));
  const canvas=h("canvas",{class:"bookcanvas","aria-label":b.title+", page "+pg});
  const stage=h("div",{class:"bookstage"},canvas);
  const status=h("p",{class:"small muted",role:"status"},"Opening the book…");
  put(root,h("div",{class:"between"},h("div",null,h("p",{class:"eyebrow"},b.author),h("h2",null,b.title)),
      inSess?h("button",{type:"button",class:"primary",onclick:()=>go("session")},"Back to session"):h("a",{href:"#tools",class:"linkish"},"Contents")),
    h("p",{class:"small"},h("b",null,pageLabel(id,pg))),bar,h("p",{class:"small muted"},"Drag to move the page. Pinch or use + and − to zoom; double-tap to zoom in or back out."),status,stage);
  // Touch: one finger drags the page around, two fingers pinch to zoom, a double tap swaps between fit and 2×.
  // The stage handles these itself (touch-action:none), so the app around it never zooms or slides sideways.
  const pts=new Map();let pinch=null,drag=null,lastTap=0;
  const zoomTo=(z,cx,cy)=>{z=Math.max(1,Math.min(4,z));const r=stage.getBoundingClientRect();const mx=cx==null?stage.clientWidth/2:cx-r.left,my=cy==null?stage.clientHeight/2:cy-r.top;
    const k=z/bookZoom,sl=stage.scrollLeft,stp=stage.scrollTop;bookZoom=z;draw(()=>{stage.scrollLeft=(sl+mx)*k-mx;stage.scrollTop=(stp+my)*k-my})};
  stage.addEventListener("gesturestart",e=>e.preventDefault());
  stage.addEventListener("pointerdown",e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);try{stage.setPointerCapture(e.pointerId)}catch(x){}
    if(pts.size===2){const [p,q]=[...pts.values()];pinch={d0:Math.hypot(p[0]-q[0],p[1]-q[1])||1,cx:(p[0]+q[0])/2,cy:(p[1]+q[1])/2,r:1};drag=null}
    else if(pts.size===1){drag={x:e.clientX,y:e.clientY,sl:stage.scrollLeft,st:stage.scrollTop,moved:false}}});
  stage.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pinch&&pts.size===2){const [p,q]=[...pts.values()];pinch.r=Math.max(1/bookZoom,Math.min(4/bookZoom,Math.hypot(p[0]-q[0],p[1]-q[1])/pinch.d0));
      const r=stage.getBoundingClientRect();canvas.style.transformOrigin=(pinch.cx-r.left+stage.scrollLeft)+"px "+(pinch.cy-r.top+stage.scrollTop)+"px";canvas.style.transform="scale("+pinch.r+")"}
    else if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>6)drag.moved=true;stage.scrollLeft=drag.sl-dx;stage.scrollTop=drag.st-dy}});
  const end=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);
    if(pinch&&pts.size<2){const z=bookZoom*pinch.r,c=pinch;pinch=null;canvas.style.transform="";zoomTo(z,c.cx,c.cy);return}
    if(drag&&pts.size===0){if(!drag.moved&&e.type==="pointerup"){const now=Date.now();if(now-lastTap<320){lastTap=0;zoomTo(bookZoom>1.05?1:2,e.clientX,e.clientY)}else lastTap=now}drag=null}};
  ["pointerup","pointercancel"].forEach(ev=>stage.addEventListener(ev,end));
  let docP=null;
  async function draw(after){try{docP=docP||bookOpen(id);const doc=await docP;
      if(!doc){bookMissing(root,id,pg,status);return}
      const page=await doc.getPage(Math.min(pg,doc.numPages));const w=Math.max(240,(stage.clientWidth||root.clientWidth||360)-2)*bookZoom;
      const v1=page.getViewport({scale:1}),dpr=Math.min(3,window.devicePixelRatio||1),vp=page.getViewport({scale:w/v1.width*dpr});
      canvas.width=Math.round(vp.width);canvas.height=Math.round(vp.height);canvas.style.width=Math.round(w)+"px";canvas.style.height=Math.round(vp.height/dpr)+"px";if(after)after();
      if(bookTask){try{bookTask.cancel()}catch(e){}}bookTask=page.render({canvasContext:canvas.getContext("2d"),viewport:vp});await bookTask.promise;bookTask=null;status.textContent=""}
    catch(e){if(e&&e.name==="RenderingCancelledException")return;bookMissing(root,id,pg,status,e)}}
  draw();
}
function bookMissing(root,id,pg,status,err){const b=BOOKS[id];
  const inp=h("input",{type:"file",id:"bookFile",accept:"application/pdf"});const st=h("p",{class:"savenote",role:"status"});
  inp.onchange=()=>{if(inp.files[0])addBookFile(id,inp.files[0],st)};
  status.replaceWith(h("div",{class:"panel stack"},h("p",null,err&&!/couldn't load/.test(err.message||"")?"The book couldn't be shown here ("+(err.message||"unknown error")+").":"The book isn't available on this device yet."),
    h("div",{class:"field"},h("label",{for:"bookFile"},"Add the book (PDF) once, and the app keeps it"),inp),st,
    b.drive?h("a",{href:b.drive,target:"_blank",rel:"noopener",class:"btn",style:"justify-self:start;text-decoration:none;display:inline-flex;align-items:center"},"Open in Google Drive (p. "+pg+")"):null))}
// ---------- chord changes (src/changes.js) ----------
function chgCard(){const host=$$("v-tools");if($$("chgCard"))return;
  host.prepend(h("section",{class:"panel stack",id:"chgCard"},h("div",{class:"between"},h("h2",null,"Chord changes"),
      h("button",{type:"button",class:"primary",onclick:()=>go("changes")},"Open")),
    h("p",{class:"lede"},"Pick the chords you need once and save them as a song. Then practise the changes in time: the next chord shows big with a countdown, you strum on the beat, and it speeds up a little after every round.")))}
function mountChanges(){const d=JSON.parse($$("chordsdb").textContent);
  BBchanges.mount($$("v-changes"),{data:d.db,book:d.book,store:CHG_STORE,exportImport:true,
    audio:()=>{try{if(typeof ensure==="function"&&ensure())return ctx}catch(e){}return null},
    onStart:()=>{stopSound()},
    // A run of 20 seconds or more is logged as practice, so it counts for the streaks.
    onFinish:r=>addAttempt({kind:"changes",minutes:Math.max(1,Math.round(r.seconds/60)),seconds:r.seconds,chords:r.chords.slice(0,24),
      rounds:r.rounds,startBpm:r.startBpm,endBpm:r.endBpm,bestBpm:r.bestBpm,lastBpm:r.lastBpm})})}
function renderBookIndex(){const host=$$("v-tools");let box=$$("bookIndex");if(!box){box=h("section",{class:"panel stack",id:"bookIndex"});host.append(box)}
  const parts=[];Object.entries(BOOKS).forEach(([id,b])=>{
    parts.push(h("h3",null,"In the book: "+b.title),h("p",{class:"small muted"},b.author+". Each page lists the lessons and skills that use it."),
      h("ol",{class:"bookidx"},b.contents.map(([pg,t])=>{const ls=LESSONS.filter(l=>(l.refs||[]).some(r=>r.book===id&&r.page===pg)).map(l=>l.n);
        const sk=Object.entries(b.skills).filter(([k,v])=>v.includes(pg)).map(([k])=>k);
        return h("li",null,h("button",{type:"button",class:"linkish",onclick:()=>openBook(id,pg)},"p. "+pg+" "+t),
          ls.length||sk.length?h("span",{class:"small muted"},[ls.length?"Lesson"+(ls.length>1?"s ":" ")+ls.join(", "):null,sk.length?"Skill"+(sk.length>1?"s ":" ")+sk.join(", "):null].filter(Boolean).join(" · ")):null)})))});
  put(box,parts)}
function go(v){if(location.hash==="#"+v)route();else location.hash=v}
function renderChrome(){
  const st=streaks();const chip=$$("streakChip");
  put(chip,h("span",{class:"sk"},h("b",null,String(st.week)),h("small",null,"week streak")),
    h("span",{class:"wdots","aria-label":st.thisWeek+" of "+(S.profile.weeklyTarget||4)+" practice days this week"},st.dots.map(x=>h("i",{class:(x.on?"on ":"")+(x.today?"today":"")}))),
    h("span",{class:"sk"},h("b",null,String(st.day)),h("small",null,"day streak")));
  const bar=$$("sessBar");const inSess=S.session&&!S.session.finished&&S.view!=="session"&&S.view!=="book";bar.hidden=!inSess;
  if(inSess){const a=S.session.acts[S.session.i];put(bar,h("div",null,h("span",null,S.session.special?"Check in progress":"Session: "+(S.session.i+1)+" of "+S.session.acts.length+(a?" · "+a.title:"")),h("button",{type:"button",onclick:()=>go("session")},"Back to session")))}
}
function streaks(){const days=new Set(S.attempts.filter(a=>a.kind!=="skip").map(a=>a.date));const t=today();
  let day=0,d=days.has(t)?t:addDays(t,-1);while(days.has(d)){day++;d=addDays(d,-1)}
  const target=S.profile.weeklyTarget||4,count=w=>{let n=0;for(let i=0;i<7;i++)if(days.has(addDays(w,i)))n++;return n};
  const w0=monday(t),thisWeek=count(w0);let week=thisWeek>=target?1:0,w=addDays(w0,-7);while(count(w)>=target){week++;w=addDays(w,-7)}
  const dots=Array.from({length:7},(_,i)=>{const x=addDays(w0,i);return {on:days.has(x),today:x===t}});
  return {day,week,thisWeek,dots,target}}

let rq=0;function scheduleRender(){if(rq)return;rq=setTimeout(()=>{rq=0;render();renderChrome()},16)}
function render(){
  const v=S.view;
  if(v==="today")renderToday();else if(v==="course")S.lesson?renderLesson(S.lesson):renderCourse();else if(v==="skills")renderSkills();
  else if(v==="progress")renderProgress();else if(v==="play")renderMyState();
}

// ---------- Today ----------
function renderToday(){
  const root=$$("v-today");
  if(!S.loaded){put(root,h("div",{class:"panel"},h("p",{class:"empty"},"Opening your practice log…")));return}
  const T=buildToday();const kids=[];
  if(S.saveErr)kids.push(h("p",{class:"banner"},S.saveErr));
  if(S.local)kids.push(h("p",{class:"banner"},"Saving on this device only: sign in to claude.ai as the owner to keep your log in sync."));
  const st=streaks();
  kids.push(h("div",{class:"todayhead"},h("div",null,h("p",{class:"eyebrow"},new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})),
      h("h2",null,T.done?"Year 1 complete":"Today's practice")),
    h("p",{class:"small muted"},st.thisWeek+" of "+st.target+" days this week"+(st.thisWeek>=st.target?". This week counts.":""))));
  if(S.profile.focus&&LN[S.profile.focus]&&!passed(LN[S.profile.focus])){const f=frontier();
    kids.push(h("div",{class:"banner"},h("span",null,"Today follows lesson "+S.profile.focus+", your choice."+(f&&f.n!==S.profile.focus?" The suggested path is at lesson "+f.n+".":"")),
      h("button",{type:"button",onclick:()=>setProfile({focus:null})},"Back to the suggested path")))}
  const hu=T.done?[]:holdups();
  if(hu.length)kids.push(h("section",{class:"panel stack","aria-labelledby":"huH"},
    h("p",{class:"eyebrow"},"One check away"),
    h("h3",{id:"huH"},hu.length===1?"One thing is holding you back":"One thing is holding back each of "+hu.length+" lessons"),
    h("ul",{class:"checklist"},hu.map(x=>h("li",null,h("div",{class:"stack tight",style:"flex:1"},h("span",null,h("b",null,"Lesson "+x.lesson.n+": "),x.check.say||x.check.text),h("span",{class:"small muted"},holdNote(x))),
      h("button",{type:"button",class:"btn",onclick:()=>checkNow([{store:"item",id:x.check.id}],"Lesson "+x.lesson.n+" check, cold",x.lesson.n)},"Do it now, cold")))),
    h("p",{class:"note",style:"margin:0"},"Everything else in "+(hu.length===1?"that lesson":"those lessons")+" is already Solid. Pass this once with no warm-up and the lesson is done. Its songs keep coming back as retention checks.")));
  if(T.done){kids.push(h("section",{class:"panel"},h("p",null,"Every lesson in year 1 is passed. Keep your owned tunes alive with the retention checks, and look at the Progress tab for your year.")));}
  else if(T.special){kids.push(specialCard(T));}
  else{
    const l=T.lesson,u=UNITS.find(x=>x.id===l.unit);
    const lens=h("div",{class:"seg",role:"group","aria-label":"Session length"},[15,30,45].map(n=>h("button",{type:"button","aria-pressed":String((S.profile.len||15)===n),onclick:()=>setProfile({len:n})},n+" min")));
    kids.push(h("section",{class:"panel hero stack","aria-labelledby":"sessH"},
      h("div",{class:"between"},h("div",null,h("p",{class:"eyebrow"},"Lesson "+l.n+" · day "+(T.day+1)+" of 7 · "+DAYFN[T.day]),h("h3",{id:"sessH"},l.title)),lens),
      h("ol",{class:"acts"},T.acts.map(a=>h("li",null,h("span",{class:"min num"},String(a.minutes),h("small",null,"min")),
        h("div",{class:"stack tight"},h("span",{class:"kind "+(a.cold?"cold":"")},SLOTNAME[a.kind]||a.kind),a.title!==SLOTNAME[a.kind]?h("span",{class:"t"},a.title):firstSentence(a.text).endsWith("…")?null:h("span",{class:"t"},firstSentence(a.text)),h("span",{class:"d"},a.title!==SLOTNAME[a.kind]?a.text:restOf(a.text)))))),
      h("button",{type:"button",class:"primary bigbtn",onclick:()=>startSession(T.acts,{lesson:l.n,day:T.day})},"Start "+(S.profile.len||15)+"-minute session"),
      T.acts.some(a=>a.cold)?h("p",{class:"note",style:"margin:0"},"The session opens with a cold check: play it before you warm up on it."):null));
    // lesson card
    const dn=CUR.dayNotes[DAYS[T.day]];
    kids.push(h("section",{class:"panel stack","aria-labelledby":"lesH"},
      h("div",{class:"between"},h("div",null,h("p",{class:"eyebrow"},"Unit "+u.id+" · "+u.title),h("h3",{id:"lesH"},"Lesson "+l.n+": what you're working toward")),h("a",{href:"#lesson-"+l.n,class:"linkish"},"Open lesson")),
      dn?h("p",{class:"lede"},dn):null,
      h("ul",{class:"checklist"},l.checks.map(c=>h("li",null,pill(lvItem(c.id),S.items[c.id]&&S.items[c.id].mus),h("span",null,c.say||c.text)))),
      h("p",{class:"note",style:"margin:0"},"A check turns Solid when you pass it cold, and Owned when it still holds the next day and a week later.")));
    const more=coldQueue().length-T.acts.filter(a=>a.cold).length;
    if(more>0)kids.push(h("p",{class:"note"},more+" more retention check"+(more>1?"s are":" is")+" due. They'll come up in the next sessions, or run them now from Progress."));
  }
  // mission and quick tools
  const cs=courseStats(),cu=current(),u=cu&&UNITS.find(x=>x.id===cu.unit),us=u&&unitStats(u);
  kids.push(h("section",{class:"panel stack"},
    h("div",{class:"between"},h("h3",null,"Missions"),h("a",{href:"#course",class:"linkish"},"Course map")),
    h("div",{class:"stack tight"},h("div",{class:"between small"},h("span",null,"This week: "+st.thisWeek+" of "+st.target+" practice days"),h("span",{class:"muted"},st.week+"-week streak")),meter([0,0,0,Math.min(st.thisWeek,st.target),0],st.target)),
    u?h("div",{class:"stack tight"},h("div",{class:"between small"},h("span",null,"Unit "+u.id+" "+u.title+": "+(us.c[3]+us.c[4])+" of "+us.n+" checks Solid"),h("span",{class:"muted"},Math.round(100*(us.c[3]+us.c[4])/Math.max(1,us.n))+"%")),meter(us.c,us.n)):null,
    h("div",{class:"stack tight"},h("div",{class:"between small"},h("span",null,"Year 1: "+cs.solid+" of "+cs.n+" skills Solid or better"),h("span",{class:"muted"},Math.round(100*cs.solid/cs.n)+"%")),meter(cs.c,cs.n))));
  kids.push(h("nav",{class:"quick","aria-label":"Tools"},h("a",{href:"#tools"},"Metronome",h("span",null,"Speed trainer, gap click")),h("a",{href:"#tools"},"Tuner",h("span",null,"Tuning notes")),h("a",{href:"#changes"},"Chord changes",h("span",null,"Changes in time, getting faster")),
    h("a",{href:"#play"},"Songbook",h("span",null,CUR.songbook?"All "+CUR.songbook.count+" tunes":"All tunes"))));
  kids.push(h("button",{type:"button",class:"btn",onclick:()=>openLog(null)},"Log practice you did on your own"));
  put(root,...kids);
}
// A short title from the start of an activity: its first sentence, or its first few words when that's too long.
function firstSentence(t){t=String(t||"");const m=/^(.{0,100}?[.:])(\s|$)/.exec(t);if(m)return m[1].replace(/[.:]$/,"");const w=t.slice(0,60).replace(/\s+\S*$/,"");return w+"…"}
function restOf(t){const f=firstSentence(t);if(f.endsWith("…"))return String(t||"");const r=String(t||"").slice(f.length).replace(/^[.:]\s*/,"");return r.charAt(0).toUpperCase()+r.slice(1)}
function meter(c,n){return h("div",{class:"meter",role:"img","aria-label":(c[3]+c[4])+" of "+n},[4,3,2,1].map(k=>c[k]?h("i",{class:"m"+k,style:"width:"+(100*c[k]/Math.max(1,n))+"%"}):null))}
function specialCard(T){const l=T.lesson;
  if(T.special==="diagnostic")return h("section",{class:"panel hero stack"},h("p",{class:"eyebrow"},"Before lesson 1"),h("h3",null,"Starting diagnostic"),
    h("p",{class:"lede"},CUR.special.diagnostic),h("p",{class:"small"},"About 45 minutes, 12 short tasks. Anything you score 3 on is marked Solid and checked again a week later, so you can skip lessons you've already got."),
    h("div",{class:"btnrow"},h("button",{type:"button",class:"primary",onclick:()=>startDiagnostic()},"Start the diagnostic"),
      h("button",{type:"button",class:"btn",onclick:()=>{if(S.session&&S.session.special&&!S.session.finished)S.session=null;setProfile({diag:true})}},"Skip it and start lesson 1")));
  const q=T.special==="quarterly";
  return h("section",{class:"panel hero stack"},h("p",{class:"eyebrow"},"Lesson "+l.n+" · "+(q?"quarterly challenge":"unit check")),h("h3",null,l.title),
    h("p",{class:"lede"},q?"A bigger checkpoint: a recorded set, every core tune cold, the ten areas scored, a transfer test and some outside feedback. Spread it over one or two days.":CUR.special.monthly),
    h("p",{class:"small"},l.objective),
    h("div",{class:"btnrow"},h("button",{type:"button",class:"primary",onclick:()=>startAssessment(l,q?"quarterly":"unit")},q?"Start the quarterly challenge":"Start the unit check"),
      h("button",{type:"button",class:"btn",onclick:()=>{if(T.inline)addAttempt({kind:"skip",lesson:l.n,minutes:0});else setProfile({skipped:[...(S.profile.skipped||[]),l.n]})}},"Not now: move on")));
}

// ---------- session ----------
function startSession(acts,meta){S.session=Object.assign({acts:acts.map(a=>Object.assign({},a)),i:0,started:Date.now(),changes:[],done:0,minutes:0},meta||{});
  BBtools.wakeOn();go("session");renderSession()}
let tmr={id:null,left:0,run:false,total:0};
function stopTimer(){clearInterval(tmr.id);tmr.id=null;tmr.run=false}
function renderSession(){
  const root=$$("v-session"),s=S.session;if(!s){go("today");return}
  if(s.i>=s.acts.length){renderResults();return}
  const a=s.acts[s.i];const p=presetFor(a);stopTimer();tmr.left=tmr.total=(a.minutes||1)*60;
  const out=h("output",{class:"num"},fmt(tmr.left));const tw=h("div",{class:"timer"},out);
  const tb=h("button",{type:"button",class:"btn small",onclick:()=>{if(tmr.run){stopTimer();tb.textContent="Resume"}else{tmr.run=true;tb.textContent="Pause";tmr.id=setInterval(()=>{tmr.left--;out.textContent=fmt(Math.max(0,tmr.left));if(tmr.left<=0){stopTimer();tw.classList.add("done");out.textContent="Time";tb.textContent="Restart";tmr.left=tmr.total;ding()}},1000)}}},"Start timer");
  tw.append(tb);
  const chips=presetChips(p);
  const opens=[];
  if(p.tune)opens.push(h("button",{type:"button",class:"primary",onclick:()=>{S.returnTo="session";S.session.opened=true;applyPreset(p);go("tune-"+p.tune)}},"Open the player set up for this"));
  if(p.metro)opens.push(h("button",{type:"button",class:p.tune?"btn":"primary",onclick:()=>{BBtools.mount($$("v-tools"));BBtools.metro.set(p.metro);go("tools");}},"Open the metronome at "+p.metro.bpm));
  if(p.book)opens.push(h("button",{type:"button",class:p.tune||p.metro?"btn":"primary",onclick:()=>{S.session.opened=true;openBook(p.book.book,p.book.page)}},"Open the book at p. "+p.book.page));
  if(p.counter)opens.push(h("button",{type:"button",class:"btn",onclick:()=>{BBtools.mount($$("v-tools"));go("tools");setTimeout(()=>{const x=$$("cH");if(x)x.scrollIntoView({block:"start"})},50)}},"Open the change counter"));
  const terms=glossaryFor(a.text);
  put(root,
    h("div",{class:"prog","aria-label":"Activity "+(s.i+1)+" of "+s.acts.length},s.acts.map((x,i)=>h("i",{class:i<s.i?"done":i===s.i?"now":""}))),
    h("section",{class:"panel stack"},
      h("div",{class:"acthead"},h("div",null,h("span",{class:"kind "+(a.cold?"cold":"")},(SLOTNAME[a.kind]||a.kind)+" · "+a.minutes+" min"),h("h2",null,a.title)),tw),
      a.why?h("p",{class:"lede"},a.why):null,
      a.think?h("p",{class:"think"},h("b",null,"Think first: "),a.think):null,
      a.items&&a.items.length&&a.cold?null:h("p",{class:"acttext"},a.text),
      p.tune&&p.view!=="melody"&&r20Live()&&!(a.items&&a.items.length)?h("p",{class:"note small"},"Kick off and end it properly: a double strum or a crash on beat 1 to start, a full strum on a strong beat to finish (Hatfield pp. 20–21)."):null,
      chips.length?h("div",{class:"presets"},h("span",{class:"small muted"},"The button below sets up:"),chips.map(c=>h("span",{class:"chip"},c))):null,
      opens.length?h("div",{class:"btnrow"},opens):null,
      terms.length?h("details",null,h("summary",null,"Words in this activity"),h("dl",{class:"facts",style:"margin-top:8px"},terms.map(g=>h("div",null,h("dt",null,g.t),h("dd",null,g.d))))):null,
      captureFor(a)),
    h("div",{class:"btnrow"},h("button",{type:"button",class:"btn ghost",onclick:()=>{s.i++;renderSession();window.scrollTo(0,0)}},"Skip this one"),
      h("button",{type:"button",class:"btn ghost",onclick:()=>endSession()},"End session")));
}
function fmt(sec){return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0")}
function ding(){try{const c=typeof ensure==="function"&&ensure()?ctx:null;if(!c)return;[0,0.25].forEach(d=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=1046;o.connect(g);g.connect(c.destination);const t=c.currentTime+0.02+d;g.gain.setValueAtTime(0.3,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.4);o.start(t);o.stop(t+0.45)})}catch(e){}}
function glossaryFor(t){const low=String(t||"").toLowerCase();return (CUR.glossary||[]).filter(g=>g.m.some(m=>low.includes(m.toLowerCase()))).slice(0,6)}

function choice(name,opts,cls){let val=null;const g=h("div",{class:"choice "+(cls||""),role:"group","aria-label":name});
  opts.forEach(([v,t])=>g.append(h("button",{type:"button","aria-pressed":"false","data-v":String(v),onclick:e=>{val=val===v?null:v;[...g.children].forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===String(val))))}},t)));
  g.get=()=>val;return g}
function codeChoice(){return choice("Main mistake",Object.keys(CODES).map(k=>[k,CODEHINT[k]]),"codes")}
function recInput(id){const inp=h("input",{type:"file",id,accept:"video/*,audio/*"});
  return h("div",{class:"field rec-in"},h("label",{for:id},"Recording (optional)"),inp,
    h("span",{class:"small muted"},S.assets?"Videos are saved to your log. Audio-only recordings stay on this device.":"Recordings stay on this device."))}
// Capo quiz (R10, after Hatfield p. 11). Questions are our own; answers are worked out, not copied.
const NOTE_PC={C:0,"B#":0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,Fb:4,F:5,"E#":5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11,Cb:11};
const PC_NAME=["C","C♯/D♭","D","D♯/E♭","E","F","F♯/G♭","G","G♯/A♭","A","A♯/B♭","B"];
const CAPO_Q=[
  {q:"You capo at fret 4 and play G shapes. What key does a fiddler with no capo hear?",ask:"key",shape:"G",fret:4},
  {q:"The band is in F. You want to play D shapes. Which fret does the capo go on?",ask:"fret",shape:"D",key:"F"},
  {q:"A singer wants the key of E. Your capo is on fret 4. Which shapes do you play?",ask:"shape",key:"E",fret:4},
  {q:"Capo on fret 2, playing C shapes. What key is the song in?",ask:"key",shape:"C",fret:2},
  {q:"The song is in A. You want G shapes. Which fret does the capo go on?",ask:"fret",shape:"G",key:"A"},
  {q:"Capo on fret 5, playing D shapes. What key does the mandolin player hear?",ask:"key",shape:"D",fret:5},
  {q:"The singer wants B♭. You want G shapes. Which fret?",ask:"fret",shape:"G",key:"Bb"},
  {q:"A second guitarist capos at 2 while the song is in D. Which shapes are they playing?",ask:"shape",key:"D",fret:2}];
function pcOf(x){const m=/^\s*([A-Ga-g])\s*(#|♯|sharp|b|♭|flat)?/i.exec(String(x||""));if(!m)return null;let n=m[1].toUpperCase();const acc=(m[2]||"").toLowerCase();
  if(acc==="#"||acc==="♯"||acc==="sharp")n+="#";else if(acc==="b"||acc==="♭"||acc==="flat")n+="b";return n in NOTE_PC?NOTE_PC[n]:null}
function fretOf(x){const w={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,first:1,second:2,third:3,fourth:4,fifth:5};const t=String(x||"").toLowerCase();const d=/(\d+)/.exec(t);if(d)return +d[1];for(const k in w)if(t.includes(k))return w[k];return null}
function capoAnswer(q){if(q.ask==="key")return (NOTE_PC[q.shape]+q.fret)%12;if(q.ask==="fret")return ((pcOf(q.key)-NOTE_PC[q.shape])%12+12)%12;return ((pcOf(q.key)-q.fret)%12+12)%12}
function capoRight(q,v){if(q.ask==="fret")return fretOf(v)===capoAnswer(q);return pcOf(v)===capoAnswer(q)}
function capoText(q){const a=capoAnswer(q);return q.ask==="fret"?"fret "+a:PC_NAME[a]+(q.ask==="shape"?" shapes":"")}
function quizBox(k){const qs=pick(CAPO_Q,3);let score=null;
  const ins=qs.map((q,i)=>h("input",{type:"text",class:"inp",id:"q"+k+"_"+i,autocomplete:"off",autocapitalize:"characters",placeholder:q.ask==="fret"?"fret":q.ask==="shape"?"shapes":"key"}));
  const fb=qs.map(()=>h("span",{class:"small qfb",role:"status"}));
  const out=h("p",{class:"savenote",role:"status"});
  const mark=h("button",{type:"button",class:"btn",onclick:()=>{let n=0;qs.forEach((q,i)=>{const ok=capoRight(q,ins[i].value);if(ok)n++;fb[i].textContent=ok?"Right":"Not quite: "+capoText(q);fb[i].className="small qfb "+(ok?"ok":"no")});
    score=n;out.textContent=n+" of 3 right: "+(n===3?"Solid.":n===2?"Survival. Work through the chart again (Hatfield p. 11).":"Not yet. Count up the frets from the shape's name, one note per fret.")}},"Mark my answers");
  const box=h("div",{class:"quiz"},h("p",{class:"small muted"},"Type a key (like B or B♭), a fret number, or a shape name. Write your answers before you check the chart."),
    h("ol",null,qs.map((q,i)=>h("li",null,h("label",{for:"q"+k+"_"+i},q.q),h("div",{class:"inline"},ins[i],fb[i])))),mark,out);
  box.score=()=>score;return box}
function captureFor(a){
  const box=h("div",{class:"capture"});
  if(a.items&&a.items.length){
    const rows=a.items.map((it,k)=>{const c=it.store==="skill"?null:CHECK[it.id];const m=c?c.metric:{kind:"pass"};const lv=it.store==="skill"?((S.skills[it.id]||{}).s||0):lvItem(it.id);
      const quiz=m.kind==="quiz"?quizBox(k):null;
      const res=quiz?{get:()=>{const n=quiz.score();return n==null?null:n>=3?3:n===2?2:0}}:choice("Result",[[0,"Not yet"],[2,"Survival"],[3,"Solid"],[5,"Solid and musical"]],"res");
      const num=m.kind!=="pass"&&!quiz?h("input",{type:"number",id:"cv"+k,inputmode:"numeric",placeholder:m.kind==="count"?"changes":"bpm"}):null;
      const code=codeChoice();
      const row=h("div",{class:"citem"},h("div",{class:"between"},h("span",{class:"ct"},itemLabel(it.store,it.id)),pill(lv)),
        it.store==="skill"&&SK[it.id]?h("p",{class:"small muted"},"Mastery: "+SK[it.id].mastery):null,
        m.kind!=="pass"&&!quiz?h("p",{class:"small muted"},"Target: "+m.target+" "+m.unit+(m.kind==="tempo"?" (survival can be slower or simplified)":"")):null,
        quiz||res,num?h("div",{class:"inline"},h("label",{for:"cv"+k,class:"small"},m.kind==="count"?"Changes in 60 s":"Tempo you played"),num,
          m.kind==="count"&&BBtools.counter.last?h("button",{type:"button",class:"btn small",onclick:()=>{num.value=BBtools.counter.last.n}},"Use counter: "+BBtools.counter.last.n):null):null,
        h("details",null,h("summary",{class:"small"},"What went wrong most, if anything"),code),recInput("cr"+k));
      row.get=()=>({it,res:res.get(),val:num?num.value:quiz?quiz.score():null,code:code.get(),file:row.querySelector("input[type=file]").files[0]||null});return row});
    const cold=h("label",{class:"inline small"},h("input",{type:"checkbox",id:"wasCold",checked:true}),"I didn't warm up on these first (cold)");
    const note=h("textarea",{id:"cNote",placeholder:"Note for next time (optional)"});
    const st=h("p",{class:"savenote",role:"status"});
    box.append(...rows,cold,note,st,h("button",{type:"button",class:"primary bigbtn",onclick:async e=>{
      const vals=rows.map(r=>r.get());if(vals.some(v=>v.res==null)){st.textContent="Choose a result for each item (Not yet is fine), and mark any quiz.";st.classList.add("err");return}
      e.currentTarget.disabled=true;st.textContent="Saving…";const isCold=$$("wasCold").checked;
      const changes=[];for(const v of vals){changes.push(applyResult(v.it.store,v.it.id,v.res,isCold,v.val))}
      let rec=null;const f=vals.find(v=>v.file);if(f)rec=await saveRecording(f.file,st);
      addAttempt({kind:"check",lesson:a.lesson||null,act:a.kind,cold:isCold,minutes:a.minutes,items:vals.map(v=>({store:v.it.store,id:v.it.id,res:v.res,val:v.val?+v.val:null,code:v.code})),
        code:(vals.find(v=>v.code)||{}).code||null,tempo:+(vals.find(v=>v.val&&CHECK[v.it.id]&&CHECK[v.it.id].metric.kind==="tempo")||{}).val||null,
        tune:(a.items[0].store==="item"&&CHECK[a.items[0].id].tunes[0])||null,player:playerCtx(),changes:changes.map(c=>({id:c.id,store:c.store,from:c.from,to:c.to})),rec,note:note.value.trim().slice(0,400)});
      nextAct(changes,a.minutes)}},"Save and continue"));
    return box;
  }
  // practice capture
  const out=choice("How did it go?",[["clean","Clean: no real mistakes"],["shaky","Shaky: got through with slips"],["broke","Broke down: had to stop"]]);
  const tempo=h("input",{type:"number",id:"pTempo",inputmode:"numeric",placeholder:"bpm"});
  const code=codeChoice();
  const l=a.lesson&&LN[a.lesson];const open=l?l.checks.filter(c=>lvItem(c.id)<3):[];
  const warm=open.length>0&&["bottleneck","integrate","remedy"].includes(a.kind)?h("fieldset",null,h("legend",null,"Did you hit a lesson target, warmed up?"),
    open.map((c,k)=>h("label",{class:"inline small",for:"wm"+k},h("input",{type:"checkbox",id:"wm"+k,"data-id":c.id}),c.say||c.text)),
    h("p",{class:"note",style:"margin:0"},"Ticking one makes it Survival now and puts a cold check at the start of your next session.")):null;
  const note=h("textarea",{id:"pNote",placeholder:"One line: what changed, what's next (optional)"});
  const st=h("p",{class:"savenote",role:"status"});
  box.append(...[h("div",{class:"field"},h("span",{class:"lab"},"How did it go?"),out),
    h("div",{class:"inline"},h("label",{for:"pTempo",class:"small"},"Fastest speed you could play it cleanly (beats per minute)"),tempo,S.session&&S.session.opened?h("button",{type:"button",class:"btn small",onclick:()=>{tempo.value=$$("tempo").value}},"Use player tempo ("+$$("tempo").value+")"):null),
    h("div",{class:"field"},h("span",{class:"lab"},"What went wrong most? Pick one, if anything did"),code),warm,
    h("details",null,h("summary",{class:"small"},"Add a recording (optional)"),recInput("pr")),note,st,
    h("button",{type:"button",class:"primary bigbtn",onclick:async e=>{
      if(out.get()==null){st.textContent="Choose how it went first (Broke down is fine).";st.classList.add("err");return}
      e.currentTarget.disabled=true;st.classList.remove("err");st.textContent="Saving…";
      const changes=[];if(warm)warm.querySelectorAll("input:checked").forEach(i=>changes.push(applyResult("item",i.dataset.id,3,false,tempo.value)));
      let rec=null;const f=$$("pr")&&$$("pr").files[0];if(f)rec=await saveRecording(f,st);
      const p=presetFor(a);
      addAttempt({kind:"practice",lesson:a.lesson||null,act:a.kind,day:S.session?S.session.day:null,minutes:a.minutes,outcome:out.get(),tempo:+tempo.value||null,code:code.get(),
        tune:p.tune||null,skills:a.skills||null,player:playerCtx(),changes:changes.map(c=>({id:c.id,store:c.store,from:c.from,to:c.to})),rec,note:note.value.trim().slice(0,400)});
      nextAct(changes,a.minutes)}},"Save and continue")].filter(Boolean));
  return box;
}
function nextAct(changes,min){const s=S.session;if(!s)return;s.changes.push(...changes.filter(c=>c.from!==c.to));s.done++;s.minutes+=min||0;s.i++;s.opened=false;
  stopSound();renderSession();window.scrollTo(0,0)}
// Ending a session also silences anything it started: the player, the metronome, the tuning notes.
function stopSound(){try{if(typeof mode!=="undefined"&&mode)stop()}catch(e){}try{BBtools.stopAll()}catch(e){}}
function endSession(){const s=S.session;if(!s)return;stopSound();s.i=s.acts.length;renderSession();window.scrollTo(0,0)}
// A check (diagnostic, unit check, quarterly) can be left without saving anything.
function leaveCheck(){stopSound();BBtools.wakeOff();S.session=null;go("today")}
function leaveBtn(){return h("button",{type:"button",class:"btn ghost",onclick:()=>leaveCheck()},"Leave without saving")}
function renderResults(){
  const s=S.session,root=$$("v-session");stopTimer();BBtools.wakeOff();
  const st=streaks(),T=buildToday(),next=T.acts?T.acts[0]:null;
  put(root,h("section",{class:"panel hero stack"},
    h("p",{class:"eyebrow"},"Session done"),h("h2",null,s.done?"Good work.":"Session ended"),
    h("div",{class:"tiles"},h("div",{class:"tile"},h("b",null,String(s.done)),h("span",null,"activities logged")),h("div",{class:"tile"},h("b",null,String(s.minutes)),h("span",null,"minutes")),
      h("div",{class:"tile"},h("b",null,String(st.week)),h("span",null,"week streak · "+st.thisWeek+" of "+st.target+" days")),h("div",{class:"tile"},h("b",null,String(st.day)),h("span",null,"day streak"))),
    h("h3",null,"What changed"),
    s.changes.length?h("ul",{class:"changes"},s.changes.map(c=>h("li",null,h("span",null,itemLabel(c.store,c.id)),pill(c.from),h("span",{class:"arrow"},"→"),pill(c.to)))):
      h("p",{class:"empty"},"No level changes this time. Levels move when you pass a check, or tick a lesson target you hit while warmed up."),
    next?h("p",{class:"small"},"Next session starts with: ",h("b",null,next.title),"."):null,
    h("div",{class:"btnrow"},h("button",{type:"button",class:"primary",onclick:()=>{S.session=null;go("today")}},"Done"),
      h("button",{type:"button",class:"btn",onclick:()=>{const t=buildToday();S.session=null;if(t.acts)startSession(t.acts,{lesson:t.lesson.n,day:t.day});else go("today")}},"Keep going: another session"))));
  S.session.finished=true;renderChrome();
}

// ---------- recordings ----------
function idb(){return new Promise((ok,no)=>{try{const r=indexedDB.open("bbapp-rec",1);r.onupgradeneeded=()=>r.result.createObjectStore("rec");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}})}
async function idbPut(key,blob){const d=await idb();return new Promise((ok,no)=>{const tx=d.transaction("rec","readwrite");tx.objectStore("rec").put(blob,key);tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})}
async function idbGet(key){const d=await idb();return new Promise((ok,no)=>{const tx=d.transaction("rec","readonly");const r=tx.objectStore("rec").get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function saveRecording(file,st){
  if(S.assets&&file.type.startsWith("video/")){try{st.textContent="Uploading the video…";const r=await S.assets.upload(file,{contentType:file.type});return {kind:"asset",id:r.id,type:r.contentType,name:file.name.slice(0,80)}}
    catch(e){st.textContent=(e&&e.message)||"The video couldn't be uploaded.";st.classList.add("err")}}
  try{const key="r"+Date.now();await idbPut(key,file);return {kind:"local",key,type:file.type,name:file.name.slice(0,80)}}
  catch(e){st.textContent="The recording couldn't be saved on this device.";st.classList.add("err");return null}
}
async function recEl(rec){if(!rec)return null;const video=/^video/.test(rec.type);
  if(rec.kind==="asset")return h(video?"video":"audio",{controls:true,preload:"metadata",src:"/_blob/"+rec.id});
  try{const b=await idbGet(rec.key);if(!b)return h("span",{class:"hm"},"Recording kept on another device.");return h(video?"video":"audio",{controls:true,preload:"metadata",src:URL.createObjectURL(b)})}
  catch(e){return h("span",{class:"hm"},"Recording kept on another device.")}}

// ---------- free practice log ----------
// Course tunes plus every songbook tune that is not in the course (e.g. #60 Faded Love), so any tune can be logged and named.
function allTunes(){const o=Object.assign({},CUR.tunes);try{if(typeof SB!=="undefined"&&SB&&SB.songs)SB.songs.forEach(x=>{if(x&&x.n&&!o[x.n])o[x.n]={t:x.title}})}catch(e){}return o}
function openLog(tune){
  const sh=$$("sheet"),inn=$$("sheetIn");
  const ts=h("select",{id:"lgTune",class:"inp"},h("option",{value:""},"No particular tune"),Object.entries(allTunes()).sort((a,b)=>a[0]-b[0]).map(([n,t])=>h("option",{value:n,selected:+n===tune},"#"+n+" "+t.t)));
  const role=choice("Role",[["R","Rhythm"],["M","Melody"]]);const out=choice("How did it go?",[["clean","Clean: no real mistakes"],["shaky","Shaky: got through with slips"],["broke","Broke down: had to stop"]]);
  const min=h("input",{type:"number",id:"lgMin",value:10,min:1,max:240});const tp=h("input",{type:"number",id:"lgTempo",placeholder:"bpm",value:""});
  // The player's tempo is only a setting, so it is offered, not filled in: the box means the fastest clean speed.
  const fromPlayer=tune&&typeof curN!=="undefined"&&curN===tune&&$$("tempo")?+$$("tempo").value:0;
  const useTp=fromPlayer?h("button",{type:"button",class:"btn small",onclick:()=>{tp.value=String(fromPlayer)}},"Use player tempo ("+fromPlayer+")"):null;
  const code=codeChoice(),note=h("textarea",{id:"lgNote",placeholder:"What you worked on (optional)"}),st=h("p",{class:"savenote",role:"status"});
  const close=()=>{sh.hidden=true;put(inn,)};
  put(inn,h("div",{class:"between"},h("h2",{id:"sheetTitle"},"Log practice"),h("button",{type:"button",class:"btn small",onclick:close},"Cancel")),
    h("div",{class:"field"},h("label",{for:"lgTune"},"Tune"),ts),h("div",{class:"field"},h("span",{class:"lab"},"Role"),role),
    h("div",{class:"inline"},h("label",{for:"lgMin",class:"small"},"Minutes"),min,h("label",{for:"lgTempo",class:"small"},"Fastest clean speed (beats per minute)"),tp,useTp),
    h("div",{class:"field"},h("span",{class:"lab"},"How did it go?"),out),h("details",null,h("summary",{class:"small"},"What went wrong most, if anything"),code),
    h("details",null,h("summary",{class:"small"},"Add a recording (optional)"),recInput("lgRec")),note,st,
    h("button",{type:"button",class:"primary bigbtn",onclick:async e=>{
      if(out.get()==null){st.textContent="Choose how it went first (Broke down is fine).";st.classList.add("err");return}
      e.currentTarget.disabled=true;st.classList.remove("err");let rec=null;const f=$$("lgRec").files[0];if(f)rec=await saveRecording(f,st);
      addAttempt({kind:"free",tune:+ts.value||null,role:role.get(),minutes:+min.value||0,tempo:+tp.value||null,outcome:out.get(),code:code.get(),rec,note:note.value.trim().slice(0,400)});
      close()}},"Save"));
  sh.hidden=false;sh.onclick=e=>{if(e.target===sh)close()};
}

// ---------- diagnostic and assessments ----------
function startDiagnostic(){
  const root=$$("v-session");S.session={acts:[],i:0,special:true,changes:[]};go("session");
  const rows=DIAG.map(([id,name,task,score,skills,pre,raw],k)=>{const g=raw?h("input",{type:"number",id:"dg"+k,inputmode:"numeric",placeholder:"changes"}):choice(name,[[0,"0"],[1,"1"],[2,"2"],[3,"3"]]);
    const btn=pre?h("button",{type:"button",class:"btn small",onclick:()=>{if(pre.metro){BBtools.mount($$("v-tools"));BBtools.metro.set(pre.metro);S.returnTo="diag";go("tools")}
      else if(pre.counter){BBtools.mount($$("v-tools"));go("tools")}else if(pre.tune){applyPreset({tune:pre.tune,tempo:pre.tempo,loop:pre.loop});go("tune-"+pre.tune)}}},pre.metro?"Metronome":pre.counter?"Counter":"Player"):null;
    const r=h("div",{class:"citem"},h("div",{class:"between"},h("span",{class:"ct"},id+" "+name),btn),h("p",{class:"small"},task),h("p",{class:"small muted"},score),g);
    r.get=()=>raw?(g.value===""?null:+g.value):g.get();return r});
  const st=h("p",{class:"savenote",role:"status"});
  put(root,h("section",{class:"panel stack"},h("p",{class:"eyebrow"},"Starting diagnostic · about 45 minutes"),h("h2",null,"Where you're starting"),
    h("p",{class:"lede"},CUR.special.diagnostic+" Record everything on your phone if you can. You can leave this screen to use the player or metronome: use Back to session at the top to return."),
    ...rows,st,h("button",{type:"button",class:"primary bigbtn",onclick:()=>{
      const sc=rows.map(r=>r.get());const changes=[];
      DIAG.forEach(([id,,,,skills,,raw],k)=>{let v=sc[k];if(v==null)return;if(raw)v=v>=30?3:v>=15?2:v>0?1:0;
        skills.forEach(sid=>{const cur=Object.assign({s:0},S.skills[sid]);const from=cur.s||0;
          if(v>=3){cur.s=Math.max(from,3);cur.iv=7;cur.due=addDays(today(),7);cur.src="diagnostic"}else if(v===2){cur.s=Math.max(from,2);cur.src="diagnostic"}else if(v===1)cur.s=Math.max(from,1);
          if(cur.s!==from){putSkill(sid,cur);changes.push({id:sid,store:"skill",from,to:cur.s})}})});
      addAssess({kind:"diagnostic",lesson:null,scores:Object.fromEntries(DIAG.map(([id],k)=>[id,sc[k]]))});
      addAttempt({kind:"diag",minutes:45,changes});setProfile({diag:true});
      S.session={acts:[],i:0,done:1,minutes:45,changes,special:true};renderResults()}},"Save the diagnostic"),leaveBtn()));
  renderChrome();
}
function startAssessment(l,kind){
  const root=$$("v-session");S.session={acts:[],i:0,special:true,changes:[]};go("session");
  const dims=DIMS.map(([name,test],k)=>{const g=choice(name,[[0,"0"],[1,"1"],[2,"2"],[3,"3"],[4,"4"]]);const r=h("div",{class:"citem"},h("span",{class:"ct"},name),h("p",{class:"small muted"},test),g);r.get=()=>g.get();return r});
  const earlier=Object.entries(S.items).filter(([id,v])=>CHECK[id]&&(v.s||0)>=3&&CHECK[id].lesson<l.n).map(([id])=>id);
  const draw=pick(earlier,3).map(id=>{const g=choice("Retention",[[3,"Held up"],[0,"Shaky"]],"res");const r=h("div",{class:"citem"},h("span",{class:"ct"},CHECK[id].say||CHECK[id].text),g);r.get=()=>({id,res:g.get()});return r});
  const parts=kind==="quarterly"?(QUARTER[l.n]||QUARTER[13]).map((t,k)=>h("label",{class:"inline small",for:"qp"+k},h("input",{type:"checkbox",id:"qp"+k}),String.fromCharCode(65+k)+". "+t)):[];
  const note=h("textarea",{id:"aNote",placeholder:kind==="quarterly"?"Outside feedback, and what to change next quarter":"What you'll focus on next"});
  put(root,h("section",{class:"panel stack"},h("p",{class:"eyebrow"},"Lesson "+l.n+" · "+(kind==="quarterly"?"Quarterly challenge":"Unit check")),h("h2",null,l.title),
    h("p",{class:"lede"},"Cold, no warm-up on the items you're testing. Record the run-throughs. Score each area 0 to 4: the lowest two become next month's focus."),
    kind==="quarterly"?h("fieldset",null,h("legend",null,"Parts"),parts):null,
    h("h3",null,"Ten areas"),...dims,
    h("h3",null,"Retention draw"),draw.length?draw:[h("p",{class:"empty"},"Nothing earlier is Solid yet, so there's nothing to draw. That's normal early on.")],
    note,h("button",{type:"button",class:"primary bigbtn",onclick:()=>{const sc=dims.map(d=>d.get());const changes=[];
      draw.forEach(d=>{const v=d.get();if(v.res!=null)changes.push(applyResult("item",v.id,v.res,true))});
      const ranked=sc.map((v,i)=>[v,i]).filter(x=>x[0]!=null).sort((a,b)=>a[0]-b[0]).slice(0,2).map(x=>DIMS[x[1]][0]);
      addAssess({kind,lesson:l.n,unit:l.unit,scores:sc,low:ranked,parts:parts.map(p=>p.querySelector("input").checked),note:note.value.trim().slice(0,600)});
      addAttempt({kind:"assess",lesson:l.n,minutes:kind==="quarterly"?90:40,changes:changes.map(c=>({id:c.id,store:c.store,from:c.from,to:c.to}))});
      S.session={acts:[],i:0,done:1,minutes:kind==="quarterly"?90:40,changes:changes.filter(c=>c.from!==c.to),special:true};renderResults()}},"Save the "+(kind==="quarterly"?"challenge":"check")),leaveBtn()));
  renderChrome();
}
function checkNow(items,title,lesson){startSession([{kind:"check",title,text:"No warm-up on these. Play each once and score it honestly.",minutes:Math.max(2,items.length*2),items,lesson,cold:true}],{lesson})}

// ---------- Course ----------
function renderCourse(){
  const root=$$("v-course"),cs=courseStats(),cu=current(),f=frontier();
  const diagDone=S.assess.some(a=>a.kind==="diagnostic");
  put(root,
    h("div",{class:"between"},h("div",null,h("p",{class:"eyebrow"},"Year 1 · Backing and flatpicking"),h("h2",null,"Course map")),h("a",{href:"#skills",class:"btn",style:"display:inline-flex;align-items:center;text-decoration:none"},"Skills: "+cs.solid+" of "+cs.n)),
    h("div",{class:"stack tight"},meter(cs.c,cs.n),h("p",{class:"small muted"},"Course mastery counts skills at Solid or Owned. Any lesson is open: pick one and Today follows it until you go back to the suggested path.")),
    h("div",{class:"hub"},
      h("button",{type:"button",onclick:()=>startDiagnostic()},diagDone?"Redo the diagnostic":"Starting diagnostic",h("span",null,diagDone?"Taken "+niceDate(S.assess.find(a=>a.kind==="diagnostic").date):"12 tasks, about 45 min. Skip what you can already do.")),
      h("button",{type:"button",onclick:()=>{const l=cu||LESSONS[0];const due=coldQueue();if(due.length)startSession(due.slice(0,6).map(c=>({kind:c.store==="skill"?"skill":"review",title:c.store==="skill"?"Skill check":"Memory check",text:itemLabel(c.store,c.id),why:c.why,minutes:2,items:[{store:c.store,id:c.id}],lesson:c.store==="item"?CHECK[c.id].lesson:null,cold:true})),{});else alert0("Nothing is due for a memory check right now.")}},"Memory checks",h("span",null,coldQueue().length+" due now"))),
    ...UNITS.map(u=>{const us=unitStats(u);return h("section",{class:"panel unit","aria-labelledby":"u"+u.id},
      h("div",{class:"uh"},h("div",null,h("span",{class:"uq"},u.quarter+" · Unit "+u.id),h("h3",{id:"u"+u.id},u.title)),h("span",{class:"small muted num"},(us.c[3]+us.c[4])+"/"+us.n)),meter(us.c,us.n),
      h("ol",{class:"lessons"},u.lessons.map(n=>{const l=LN[n],lv=lessonLevel(l),ok=passed(l);
        return h("li",null,h("a",{href:"#lesson-"+n,class:cu&&cu.n===n?"cur":""},h("span",{class:"ln"},String(n)),
          h("span",{class:"stack tight"},h("span",{class:"lt"},l.title),h("span",{class:"ls"},l.checkpoint?(l.assess==="quarterly"?"Quarterly challenge":"Unit check and consolidation"):(l.primaryIds.map(tuneShort).join(", ")||"Exercises")+(f&&f.n===n?" · suggested next":""))),
          ok?h("span",{class:"lv l4"},l.checkpoint?"Done":testedOut(l)&&!l.checks.every(c=>lvItem(c.id)>=3)?"Tested out":"Passed"):l.checkpoint?h("span",{class:"lv l0"},"Check"):pill(lv)))})))}));
}
let alertTimer=0;function alert0(msg){const b=h("p",{class:"banner",role:"status"},msg);const v=$$("v-"+S.view);v.prepend(b);clearTimeout(alertTimer);alertTimer=setTimeout(()=>b.remove(),3500)}
function bookPagesPanel(refs,title){if(!refs||!refs.length)return null;
  return h("section",{class:"panel stack"},h("h3",null,title||"Book pages"),h("ul",{class:"bookrefs"},refs.map(r=>h("li",null,
    h("button",{type:"button",class:"linkish",onclick:()=>openBook(r.book,r.page)},(BOOKS[r.book]?BOOKS[r.book].short:r.book)+" p. "+r.page),h("span",{class:"small muted"},r.label||pageLabel(r.book,r.page))))),
    h("p",{class:"small muted"},BOOKS.hatfield?BOOKS.hatfield.title+", by "+BOOKS.hatfield.author+". Opens inside the app.":""))}
function renderLesson(n){
  const l=LN[n],u=UNITS.find(x=>x.id===l.unit),root=$$("v-course"),cu=current(),isFocus=S.profile.focus===n,ok=passed(l);
  const ad=/Faster:\s*(.*?)\s*Slower:\s*(.*)$/.exec(l.adaptation||"");
  put(root,
    h("a",{href:"#course",class:"linkish"},"← Course map"),
    h("section",{class:"panel stack"},h("p",{class:"eyebrow"},"Unit "+u.id+" "+u.title+" · Lesson "+n),h("h2",null,l.title),
      h("p",{class:"lede"},l.objective),
      h("div",{class:"why"},l.holds?h("div",null,h("b",null,"What it is"),h("span",null,l.holds)):null,l.why?h("div",null,h("b",null,"Why"),h("span",null,l.why)):null,l.builds?h("div",null,h("b",null,"Leads to"),h("span",null,l.builds)):null),
      h("div",{class:"btnrow"},
        l.checkpoint?h("button",{type:"button",class:"primary",onclick:()=>startAssessment(l,l.assess==="quarterly"?"quarterly":"unit")},l.assess==="quarterly"?"Start the quarterly challenge":"Start the unit check"):
        cu&&cu.n===n?h("a",{href:"#today",class:"primary",style:"display:inline-flex;align-items:center;justify-content:center;padding:0 14px;border-radius:10px;text-decoration:none"},"This is today's lesson"):
        h("button",{type:"button",class:"primary",onclick:()=>{setProfile({focus:n});go("today")}},ok?"Practise this again":"Make this today's lesson"),
        isFocus?h("button",{type:"button",class:"btn",onclick:()=>setProfile({focus:null})},"Back to the suggested path"):null,
        l.checks.length?h("button",{type:"button",class:"btn",onclick:()=>checkNow(l.checks.map(c=>({store:"item",id:c.id})),"Test out of lesson "+n,n)},"Test out: check it all cold"):null)),
    l.checks.length?h("section",{class:"panel stack"},h("h3",null,"Checks"),h("ul",{class:"checklist"},l.checks.map(c=>{const it=S.items[c.id]||{};
      return h("li",null,pill(it.s||0,it.mus),h("div",{class:"stack tight"},h("span",null,c.say||c.text),
        h("span",{class:"small muted"},[c.role==="R"?"Rhythm":c.role==="M"?"Melody":"Rhythm and melody",it.best?"best "+it.best+(c.metric.kind==="count"?" changes":" bpm"):null,it.due&&(it.s||0)>=3?"next check "+niceDate(it.due):null,it.warm&&(it.s||0)<3?"met warm "+niceDate(it.warm)+": cold check pending":null].filter(Boolean).join(" · ")),
        h("button",{type:"button",class:"linkish small",style:"align-self:flex-start",onclick:()=>checkNow([{store:"item",id:c.id}],"Check: "+(c.tunes[0]?tuneShort(c.tunes[0]):"lesson "+n),n)},"Check now")))}))):null,
    (l.primaryIds.length||l.supportIds.length)?h("section",{class:"panel stack"},h("h3",null,"Tunes"),h("div",{class:"tunebtns"},
      [...new Set([...l.primaryIds,...l.supportIds])].map(t=>h("button",{type:"button",onclick:()=>{applyPreset({tune:t});go("tune-"+t)}},tuneName(t),l.supportIds.includes(t)&&!l.primaryIds.includes(t)?" (supporting)":"")))):null,
    h("section",{class:"panel stack"},h("h3",null,"The plan"),h("dl",{class:"facts"},
      [["Repertoire",l.primary+(l.supporting&&l.supporting!=="—"?" Supporting: "+l.supporting:"")],["What to practise",l.dp],["Put it to use",l.application],["Old tunes to keep playing",l.review]].filter(x=>x[1]).map(([k,v])=>h("div",null,h("dt",null,k),h("dd",null,v)))),
      ad?h("details",null,h("summary",null,"If it's going faster or slower"),h("p",{style:"margin-top:6px"},h("b",null,"Faster: "),ad[1]),h("p",{style:"margin-top:6px"},h("b",null,"Slower: "),ad[2])):null,
      l.listen&&BOOKS.hatfield?h("p",{class:"note"},BOOKS.hatfield.listen.text):null,
      l.focus.length?h("div",{class:"stack tight"},h("span",{class:"small muted"},"Skills"),h("div",{class:"presets"},l.focus.filter(s=>SK[s]).map(s=>h("a",{href:"#skills",class:"chip",style:"text-decoration:none",onclick:()=>{S.openSkill=s}},s+" "+SK[s].name+" · "+LV[lvSkill(s)])))):null),
    bookPagesPanel(l.refs));
}

// ---------- Skills ----------
function renderSkills(){
  const root=$$("v-skills"),cs=courseStats();
  put(root,h("a",{href:"#course",class:"linkish"},"← Course map"),
    h("div",null,h("p",{class:"eyebrow"},"Year 1"),h("h2",null,"Skills"),h("p",{class:"lede"},cs.solid+" of "+cs.n+" skills are Solid or Owned. A skill's level is the best level of the checks that train it, or a direct skill check.")),meter(cs.c,cs.n),
    h("div",{class:"tracks"},Object.entries(CUR.TRACK).map(([t,name])=>{const list=SKILLS.filter(s=>s.track===t);
      return h("section",{class:"panel","aria-labelledby":"tr"+t},h("h3",{id:"tr"+t},name+" ("+list.filter(s=>lvSkill(s.id)>=3).length+" of "+list.length+")"),
        list.map(s=>{const lv=lvSkill(s.id),d=h("details",{class:"skillrow",open:S.openSkill===s.id},h("summary",null,h("span",{class:"sid"},s.id),h("span",null,s.name),pill(lv)),
          h("div",{class:"sbody"},s.pre.length?h("div",{class:"presets"},h("span",{class:"small muted"},"Needs"),s.pre.map(p=>h("span",{class:"chip"},p+" · "+LV[lvSkill(p)]))):null,
            h("p",null,h("b",null,"Start with: "),s.intro),h("p",null,h("b",null,"Mastery: "),s.mastery),
            Object.entries(BOOKS).map(([id,b])=>(b.skills[s.id]||[]).length?h("div",{class:"presets"},h("span",{class:"small muted"},"In the book"),b.skills[s.id].map(pg=>h("button",{type:"button",class:"chip chipbtn",onclick:()=>openBook(id,pg)},b.short+" p. "+pg+" · "+pageLabel(id,pg)))):null),
            BOOKS.hatfield&&BOOKS.hatfield.listen.skills.includes(s.id)?h("p",{class:"note small"},BOOKS.hatfield.listen.text):null,
            s.tunes.length?h("div",{class:"tunebtns"},s.tunes.filter(n=>CUR.tunes[n]).slice(0,6).map(n=>h("button",{type:"button",onclick:()=>{applyPreset({tune:n});go("tune-"+n)}},tuneName(n)))):null,
            h("button",{type:"button",class:"btn small",style:"justify-self:start",onclick:()=>checkNow([{store:"skill",id:s.id}],"Skill check: "+s.id,null)},"Check this skill now")));return d}))})));
  if(S.openSkill){const id=S.openSkill;S.openSkill=null;setTimeout(()=>{const d=[...root.querySelectorAll("details.skillrow")].find(x=>x.querySelector(".sid").textContent===id);if(d)d.scrollIntoView({block:"center"})},30)}
}

// ---------- Progress ----------
function renderProgress(){
  const root=$$("v-progress"),cs=courseStats(),st=streaks(),rep=repertoire(),t=today(),w0=monday(t);
  const minsWeek=S.attempts.filter(a=>a.date>=w0).reduce((x,a)=>x+(a.minutes||0),0);
  const cnt=(o,k)=>Object.values(o).filter(v=>v>=k).length;
  const kids=[h("div",null,h("p",{class:"eyebrow"},"Your record"),h("h2",null,"Progress")),
    h("div",{class:"tiles"},
      h("div",{class:"tile"},h("b",null,cs.solid+"/"+cs.n),h("span",null,"skills Solid or Owned")),
      h("div",{class:"tile"},h("b",null,String(cnt(rep.R,3))),h("span",null,"tunes you can back (Solid+), "+cnt(rep.R,4)+" owned")),
      h("div",{class:"tile"},h("b",null,String(cnt(rep.M,3))),h("span",null,"melodies Solid+, "+cnt(rep.M,4)+" owned")),
      h("div",{class:"tile"},h("b",null,String(minsWeek)),h("span",null,"minutes this week")),
      h("div",{class:"tile"},h("b",null,String(st.week)),h("span",null,"week streak (target "+st.target+" days)")),
      h("div",{class:"tile"},h("b",null,String(st.day)),h("span",null,"day streak")))];
  // 12-week heat strip
  const days=new Map();S.attempts.forEach(a=>days.set(a.date,(days.get(a.date)||0)+(a.minutes||5)));
  const start=addDays(w0,-77);const cells=[];for(let i=0;i<84;i++){const d=addDays(start,i);const m=days.get(d)||0;cells.push({d,m})}
  kids.push(h("section",{class:"panel stack"},h("h3",null,"Last 12 weeks"),
    h("div",{class:"heat",role:"img","aria-label":"Practice days over the last 12 weeks"},Array.from({length:7},(_,r)=>Array.from({length:12},(_,c)=>{const x=cells[c*7+r];return h("i",{class:x.d>t?"":x.m>=30?"h3":x.m>=15?"h2":x.m>0?"h1":"",title:x.d+(x.m?": "+x.m+" min":"")})}))),
    h("p",{class:"small muted"},"Each column is a week, Monday at the top.")));
  // units
  kids.push(h("section",{class:"panel stack"},h("h3",null,"Units"),...UNITS.map(u=>{const us=unitStats(u);return h("div",{class:"stack tight"},h("div",{class:"between small"},h("span",null,u.id+" "+u.title),h("span",{class:"muted num"},(us.c[3]+us.c[4])+"/"+us.n)),meter(us.c,us.n))})));
  // tempo history
  const byTune={};S.attempts.slice().reverse().forEach(a=>{if(a.tune&&a.tempo)(byTune[a.tune]=byTune[a.tune]||[]).push(a.tempo)});
  const tt=Object.entries(byTune).filter(([,v])=>v.length>=1);
  kids.push(h("section",{class:"panel stack"},h("h3",null,"Tempo by tune"),tt.length?tt.map(([n,v])=>{const ty=(CUR.tunes[n]||{}).ty,tg=TARGET[ty]||120,last=v[v.length-1];
    return h("div",{class:"spark"},h("span",null,tuneName(n)),spark(v),h("span",{class:"small num"},last+" bpm · "+(last/tg).toFixed(2)+" of session tempo"))}):h("p",{class:"empty"},"Tempos you log will chart here, with your ratio to session tempo.")));
  // recent changes
  const ch=[];S.attempts.forEach(a=>(a.changes||[]).forEach(c=>{if(c.from!==c.to)ch.push({c,date:a.date})}));
  kids.push(h("section",{class:"panel stack"},h("h3",null,"Recent level changes"),ch.length?h("ul",{class:"changes"},ch.slice(0,20).map(({c,date})=>h("li",null,h("span",{class:"small muted"},niceDate(date)),h("span",null,itemLabel(c.store,c.id)),pill(c.from),h("span",{class:"arrow"},"→"),pill(c.to)))):h("p",{class:"empty"},"Nothing yet. Your first check will show here.")));
  // assessments
  if(S.assess.length)kids.push(h("section",{class:"panel stack"},h("h3",null,"Checks and challenges"),S.assess.slice(0,8).map(a=>h("div",{class:"stack tight"},h("div",{class:"between small"},h("b",null,a.kind==="diagnostic"?"Diagnostic":a.kind==="quarterly"?"Quarterly challenge (lesson "+a.lesson+")":"Unit check (lesson "+a.lesson+")"),h("span",{class:"muted"},niceDate(a.date))),
    Array.isArray(a.scores)?h("div",{class:"dims"},DIMS.map(([n],i)=>h("div",null,h("span",null,n),h("span",{class:"meter"},h("i",{class:"m3",style:"width:"+((a.scores[i]||0)*25)+"%"})),h("span",{class:"num"},a.scores[i]==null?"–":String(a.scores[i]))))):null,
    a.low&&a.low.length?h("p",{class:"small"},"Focus next: "+a.low.join(" and ")):null))));
  // history and recordings
  const hist=h("ul",{class:"hist"});
  S.attempts.slice(0,30).forEach(a=>{const li=h("li",null,h("span",null,h("b",null,a.kind==="check"?"Check":a.kind==="free"?"Own practice":a.kind==="changes"?"Chord changes":a.kind==="diag"?"Diagnostic":a.kind==="assess"?"Assessment":SLOTNAME[a.act]||"Practice"),
      a.kind==="changes"&&a.chords?" · "+a.chords.join(" "):"",
      a.lesson?" · lesson "+a.lesson:"",a.tune?" · "+tuneShort(a.tune):""),
    h("span",{class:"hm"},[niceDate(a.date),a.minutes?a.minutes+" min":null,a.tempo?a.tempo+" bpm":null,a.kind==="changes"?(a.rounds?a.rounds+" rounds, "+a.startBpm+" to "+a.lastBpm+" bpm":"no full round"):null,a.outcome,a.code?"error "+a.code:null,a.note].filter(Boolean).join(" · ")));
    if(a.rec)recEl(a.rec).then(e=>{if(e)li.append(e)});hist.append(li)});
  kids.push(h("section",{class:"panel stack"},h("h3",null,"History"),S.attempts.length?hist:h("p",{class:"empty"},"Your sessions and checks will be listed here, with any recordings.")));
  // settings
  kids.push(h("section",{class:"panel stack"},h("h3",null,"Settings"),
    h("div",{class:"inline"},h("span",{class:"small"},"Session length"),h("div",{class:"seg",role:"group","aria-label":"Session length"},[15,30,45].map(n=>h("button",{type:"button","aria-pressed":String((S.profile.len||15)===n),onclick:()=>setProfile({len:n})},n+" min")))),
    h("div",{class:"inline"},h("label",{for:"wkT",class:"small"},"Practice days that make a week count"),h("select",{id:"wkT",class:"inp",style:"width:auto",onchange:e=>setProfile({weeklyTarget:+e.target.value})},[3,4,5,6,7].map(n=>h("option",{value:n,selected:(S.profile.weeklyTarget||4)===n},String(n))))),
    h("p",{class:"small muted"},S.local?"Your log is saved in this browser only.":"Your log is saved to your private claude.ai log and syncs between your devices. Audio-only recordings stay on the device that made them."),
    CUR.songbook?h("p",{class:"small muted"},"Songbook in this version: "+CUR.songbook.count+" songs, up to #"+CUR.songbook.last+"."):null));
  kids.push(bmPanel());
  put(root,...kids);
}
function spark(v){const w=120,hh=28,mx=Math.max(...v),mn=Math.min(...v),r=Math.max(1,mx-mn);
  const pts=v.map((x,i)=>[v.length===1?w/2:4+i*(w-8)/(v.length-1),hh-4-(x-mn)/r*(hh-8)]);
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 "+w+" "+hh);svg.setAttribute("aria-hidden","true");
  const p=document.createElementNS(svg.namespaceURI,"path");p.setAttribute("d",pts.map((q,i)=>(i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)).join(" "));svg.append(p);
  const c=document.createElementNS(svg.namespaceURI,"circle");const L=pts[pts.length-1];c.setAttribute("cx",L[0]);c.setAttribute("cy",L[1]);c.setAttribute("r",3);svg.append(c);return svg}

// ---------- bandmate connection ----------
// A sanitized summary of the log (app/src/bandmate.js) for an AI bandmate, written to the same private store as the log
// (bandmate/snapshot). It's written only from what the store has confirmed, on its own path: a failure here never
// touches the practice log or its save banner. Sharing is off until the owner turns it on. See docs/integrations/.
const BM=window.BBbandmate||null;
const bm={timer:0,busy:false,again:false,retry:0,waits:0,st:Object.assign(lsGet("bandmate",{}),{lastErr:null})}; // errors are retried on load, so an old one isn't shown
function playerCtx(){if(!S.session||!S.session.opened||typeof curN==="undefined"||!curN)return null;
  let loop=null;if(range){const bars=barsList(),a=bars[range.fi],b=bars[range.ti];if(a&&b)loop={from:{part:a.part,bar:a.bi+1},to:{part:b.part,bar:b.bi+1}}}
  const melody=typeof view!=="undefined"&&view==="melody"&&!$$("viewSeg").hidden;
  return {tune:curN,tempo:+$$("tempo").value||null,fretboard:melody?"melody":"chords",loop}}
const bmShare=()=>!!(S.profile.bandmate&&S.profile.bandmate.share);
const bmTz=()=>(S.profile.bandmate&&S.profile.bandmate.tz)||(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){return "UTC"}})();
function bmConfirmed(){const ks=["profile","items","skills","attempts","assess"];if(!ks.every(k=>S.meta[k]))return false;
  if(ks.some(k=>S.meta[k].cache||S.meta[k].pending))return false;return ks.every(k=>S.meta[k].unknown)?null:true}
function bmDerived(){const c=current();let T=null;try{T=buildToday()}catch(e){}
  const lvl=n=>BM.LEVELS[n]||"not-started";
  return {
    currentLesson:c?{id:c.n,title:c.title,unit:c.unit,unitTitle:(UNITS.find(u=>u.id===c.unit)||{}).title||null,objective:c.objective||null,checkpoint:!!c.checkpoint,
      day:T&&T.day!=null?T.day+1:null,dayFunction:T&&T.day!=null?DAYFN[T.day]:null,special:T&&T.special||null,
      chosenByUser:S.profile.focus===c.n,suggestedPathLessonId:(frontier()||{}).n||null,
      focusSkills:c.focus.filter(s=>SK[s]),
      tunes:[...new Set([...c.primaryIds,...c.supportIds])].filter(n=>CUR.tunes[n]).map(n=>({id:n,title:CUR.tunes[n].t,primary:c.primaryIds.includes(n)})),
      checks:c.checks.map(k=>({id:k.id,text:k.text,role:k.role==="R"?"rhythm":k.role==="M"?"melody":"rhythm-and-melody",tunes:k.tunes,level:lvl(lvItem(k.id)),nextCheckDue:(S.items[k.id]||{}).due||null}))}:null,
    today:T&&T.acts?T.acts.map(a=>{const p=presetFor(a);return {slot:a.kind,title:a.title,minutes:a.minutes,cold:!!a.cold,tune:p.tune||null,tempoBpm:p.tempo||null}}):null,
    currentLessonTunes:c?[...new Set([...c.primaryIds,...c.supportIds])]:[],
    courseComplete:!!(T&&T.done),retentionDue:coldQueue().length,solidSkills:courseStats().solid,dominantCode:dominantCode(),
    skillLevels:Object.fromEntries(SKILLS.map(s=>[s.id,lvSkill(s.id)])),
    tuneLevels:Object.fromEntries(Object.keys(CUR.tunes).map(n=>[n,tuneLevels(+n)]))};
}
function bmBuild(){return BM.buildSnapshot({state:{profile:S.profile,attempts:S.attempts,assess:S.assess,items:S.items,skills:S.skills},
  cur:{tunes:allTunes(),skills:SK,lessons:LN,checks:CHECK,dims:DIMS.map(d=>d[0])},derived:bmDerived(),now:Date.now(),timeZone:bmTz(),
  limits:{attempts:ATTEMPT_LIMIT,assess:ASSESS_LIMIT},source:{storage:S.local?"local":S.db?"db":"unknown",confirmed:bmConfirmed(),saveError:!!S.saveErr}})}
function bmSave(){lsSet("bandmate",bm.st);bmRenderStatus()}
function bmSchedule(delay){if(!BM||!S.db||!S.loaded||(!bmShare()&&!bm.st.clearPending))return;clearTimeout(bm.timer);bm.timer=setTimeout(bmRun,delay==null?3000:delay);bmRenderStatus()}
async function bmRun(){bm.timer=0;
  if(bm.busy){bm.again=true;return}
  if(!BM||!S.db){bmRenderStatus();return}
  if(!bmShare()){if(bm.st.clearPending)await bmClear();else bmRenderStatus();return}
  // Wait for practice saves to settle and for the store to confirm what we'd summarize.
  if(S.saveErr){bm.st.waiting="save-error";bmSave();bm.timer=setTimeout(bmRun,60000);return}
  if(bmConfirmed()===false&&bm.waits<20){bm.waits++;bm.timer=setTimeout(bmRun,3000);return}
  bm.waits=0;bm.st.waiting=null;
  let snap;try{snap=bmBuild()}catch(e){bm.st.lastErr="build: "+((e&&e.message)||"failed");bmSave();return}
  const dg=BM.digest(snap);if(dg===bm.st.digest&&bm.st.lastOk){bmSave();return}
  bm.busy=true;bm.st.lastTry=Date.now();
  try{await wq;await S.db.doc("bandmate/snapshot").set(snap);bm.st.lastOk=Date.now();bm.st.digest=dg;bm.st.lastErr=null;bm.retry=0}
  catch(e){bm.st.lastErr=(e&&e.code)||"unavailable";bm.retry++;bm.timer=setTimeout(bmRun,Math.min(600000,15000*2**bm.retry))}
  finally{bm.busy=false;bmSave();if(bm.again){bm.again=false;bmSchedule(500)}}
}
async function bmSetShare(on,st){
  setProfile({bandmate:Object.assign({},S.profile.bandmate,{share:on})});
  bm.st.lastErr=null;
  if(on){bm.st.digest=null;bm.st.clearPending=false;bmSchedule(200);return}
  clearTimeout(bm.timer);bm.timer=0;bm.retry=0;bm.st.clearPending=true;bmSave();
  if(S.db)await bmClear()}
// Replaces the shared summary with a record that says sharing is off. Retried until it succeeds.
async function bmClear(){if(bm.busy){bm.again=true;return}bm.busy=true;
  try{await wq;await S.db.doc("bandmate/snapshot").set(BM.disabledSnapshot(Date.now()));bm.st.digest=null;bm.st.cleared=Date.now();bm.st.clearPending=false;bm.st.lastErr=null;bm.retry=0}
  catch(e){bm.st.lastErr=(e&&e.code)||"unavailable";bm.retry++;bm.timer=setTimeout(bmRun,Math.min(600000,15000*2**bm.retry))}
  finally{bm.busy=false;bmSave();if(bm.again){bm.again=false;bmSchedule(500)}}}
function bmStatus(){if(!BM)return ["err","The bandmate connection isn't built into this copy of the app."];
  if(S.local)return ["off","This device saves only in this browser, so your bandmate can't see this log. Your practice is still saved here. Export a summary below if you want to share it."];
  if(!bmShare()&&bm.st.clearPending)return ["warn","Sharing is off, but the summary your bandmate could already see hasn't been cleared yet"+(bm.st.lastErr?" ("+bm.st.lastErr+")":"")+". Nothing new is shared. The app keeps trying while it's open."];
  if(!bmShare())return ["off","Sharing is off. Your bandmate gets nothing new from this app."];
  if(S.saveErr)return ["warn","Waiting: your practice log has a save problem (see Today). The summary updates once your practice is saved."];
  if(bm.st.lastErr)return ["warn","Couldn't update your bandmate's summary ("+bm.st.lastErr+"). Your practice is saved; the app tries again while it's open."];
  if(bm.timer||bm.busy)return ["busy","Connected, updates pending."];
  if(bm.st.lastOk)return ["ok","Connected, summary up to date."];
  return ["busy","Connected, preparing the first summary."]}
function bmRenderStatus(){const el=$$("bmStatus");if(!el)return;const [k,msg]=bmStatus();el.className="bmstatus "+k;el.textContent=msg;
  const w=$$("bmWhen");if(w)w.textContent=bm.st.lastOk?"Last updated "+new Date(bm.st.lastOk).toLocaleString(undefined,{weekday:"short",hour:"numeric",minute:"2-digit"})+" from this device.":""}
function bmPanel(){
  const on=bmShare(),st=h("p",{class:"savenote",role:"status"});
  const pre=h("pre",{class:"bmjson"});const prev=h("details",null,h("summary",{class:"small"},"Preview what's shared"),pre);
  prev.addEventListener("toggle",()=>{if(prev.open&&BM)pre.textContent=JSON.stringify(bmBuild(),null,2)});
  const copy=h("button",{type:"button",class:"btn small",onclick:async()=>{const txt=JSON.stringify(bmBuild(),null,2);
    try{await navigator.clipboard.writeText(txt);st.textContent="Copied the summary."}catch(e){prev.open=true;pre.textContent=txt;const r=document.createRange();r.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(r);st.textContent="Selected below: copy it with your keyboard or menu."}}},"Copy summary (JSON)");
  const dl=h("button",{type:"button",class:"btn small",hidden:true,onclick:async()=>{try{const d=await window.claude.use("downloads");
    await d.save({filename:"practice-snapshot-"+today()+".json",data:new Blob([JSON.stringify(bmBuild(),null,2)],{type:"application/json"})});st.textContent="Saved."}catch(e){st.textContent=(e&&e.message)||"The file wasn't saved."}}},"Download summary");
  try{if(window.claude&&window.claude.use)Promise.resolve(window.claude.use("downloads")).then(d=>{if(d)dl.hidden=false}).catch(()=>{})}catch(e){}
  const tzs=(()=>{try{return Intl.supportedValuesOf("timeZone")}catch(e){return []}})();const dev=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){return "UTC"}})();
  const tz=h("select",{id:"bmTz",class:"inp",style:"width:auto;max-width:100%",onchange:e=>{setProfile({bandmate:Object.assign({},S.profile.bandmate,{tz:e.target.value||null})});bm.st.digest=null;bmSchedule()}},
    h("option",{value:""},"This device ("+dev+")"),tzs.map(z=>h("option",{value:z,selected:(S.profile.bandmate||{}).tz===z},z)));
  const sec=h("section",{class:"panel stack",id:"bmPanel","aria-labelledby":"bmH"},
    h("h3",{id:"bmH"},"Bandmate connection"),
    h("p",{class:"small"},"Lets an AI bandmate you've set up in your Claude account see a summary of your practice: when you practised, which lessons and tunes, tempos, results, levels and what's next. It never gets your notes or recordings, and it can't change your log."),
    S.local?null:h("label",{class:"inline small",for:"bmOn"},h("input",{type:"checkbox",id:"bmOn",checked:on,onchange:e=>bmSetShare(e.target.checked,st)}),"Share a practice summary with my bandmate"),
    h("p",{id:"bmStatus",class:"bmstatus",role:"status"}),h("p",{id:"bmWhen",class:"small muted"}),
    h("p",{class:"small muted"},"Where it goes: a summary record (bandmate/snapshot) in this app's private claude.ai storage, next to your log. Only you can open it, and agents working as you in Claude can read it. Turning sharing off clears it; those agents can still read the log itself until you remove their access in Claude. ",h("b",null,"Practising never depends on this.")),
    h("div",{class:"inline"},h("label",{for:"bmTz",class:"small"},"Time zone for your week"),tz),
    h("div",{class:"btnrow"},copy,dl),prev,st);
  setTimeout(bmRenderStatus,0);return sec}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)bmSchedule()});

// ---------- sheet viewer ----------
let zoomW=1;
function openZoom(src,cap){const z=$$("zoom"),img=$$("zoomImg");img.src=src;img.alt=cap||"Sheet music";$$("zoomCap").textContent=cap||"Sheet music";z.hidden=false;
  img.onload=()=>{zoomW=Math.min(1,($$("zoomBody").clientWidth-8)/img.naturalWidth);sizeZoom()};if(img.complete&&img.naturalWidth)img.onload();$$("zoomClose").focus()}
function sizeZoom(){const img=$$("zoomImg");if(img.naturalWidth)img.style.width=Math.round(img.naturalWidth*zoomW)+"px"}
$$("zoomIn").onclick=()=>{zoomW=Math.min(4,zoomW*1.25);sizeZoom()};$$("zoomOut").onclick=()=>{zoomW=Math.max(0.2,zoomW/1.25);sizeZoom()};
$$("zoomClose").onclick=()=>{$$("zoom").hidden=true};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if(!$$("zoom").hidden)$$("zoom").hidden=true;else if(!$$("sheet").hidden){$$("sheet").hidden=true}}});
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[data-zoom]");if(!a)return;e.preventDefault();const cap=a.closest("figure")&&a.closest("figure").querySelector("figcaption");
  openZoom(a.dataset.zoom,(typeof curN!=="undefined"?tuneName(curN):"Sheet music")+(cap?" · "+cap.textContent:""))});

// ---------- wiring ----------
window.BBapp={onSong(n){if(S.view==="play"){try{history.replaceState(null,"","#tune-"+n)}catch(e){}}setRange(null);renderMyState();renderTrainer()},
  onLoop,onPlay(){try{BBtools.stopAll()}catch(e){}}};
// Play starts at the loop range when one is set.
$$("play").onclick=()=>{if(mode){stop();return}if(range){const bars=build(song,true).bars;const i=bars.findIndex(b=>b.t>=range.start-1e-9);begin(i>0?i:0)}else begin(0)};
$$("loop").addEventListener("change",()=>{if(!$$("loop").checked)setRange(null)});
document.querySelectorAll("#capoSeg button,#viewSeg button").forEach(b=>b.addEventListener("click",()=>setTimeout(()=>{setRange(null);renderTrainer()},0)));
window.addEventListener("hashchange",route);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)scheduleRender()});
renderTrainer();renderMyState();route();initStore();
})();
