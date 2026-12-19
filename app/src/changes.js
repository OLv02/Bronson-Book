// Chord change trainer: pick chords and voicings, then practise moving between them in time.
// The NEXT chord is shown big in the middle with a countdown over the "move" beats; the chord you are holding
// sits in a corner. You strum on the downbeat. After every full round through the list the tempo goes up.
//
// Chord shapes: chords-db by David Rubert (github.com/tombatossals/chords-db, MIT), compacted into
// vendor/chords-guitar.min.json by app/tools/fetch-chords.mjs. Chord boxes are drawn here as plain SVG.
// Timing follows Chris Wilson's lookahead scheduler (github.com/cwilso/metronome, MIT), the same way tools.js
// does: a 25 ms timer places every click on the Web Audio clock about 100 ms ahead.
//
// Runs on the public songbook site (changes.html, saved songs in localStorage) and inside Practice Stand
// (saved songs in the practice log's database). The host passes in a store; this file knows no database.
// In the page: window.BBchanges. In Node (tests): module.exports, with the pure functions only.
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.BBchanges=api})(typeof self!=="undefined"?self:this,function(){
"use strict";
const MIN_BPM=20,MAX_BPM=300,DROP=4;
const DEFAULTS={bpm:30,move:3,step:4,target:100,at:"hold",order:"list"};
const ENHARM={Db:"C#",Cs:"C#","D#":"Eb",Gb:"F#","G#":"Ab","A#":"Bb",Cb:"B",Fb:"E","E#":"F","B#":"C"};
const BASS_ALT={"C#":"Db",Db:"C#","D#":"Eb",Eb:"D#","F#":"Gb",Gb:"F#","G#":"Ab",Ab:"G#","A#":"Bb",Bb:"A#"};
// Chord types in plain words. Slash chords are described from their parts.
const PLAIN={major:"major",minor:"minor",dim:"diminished",dim7:"diminished 7th",sus:"suspended",sus2:"suspended 2nd",sus4:"suspended 4th",
  sus2sus4:"suspended 2nd and 4th","7sus4":"7th, suspended 4th","7/G":"7th with G in the bass",alt:"altered 7th",aug:"augmented","5":"power chord (root and 5th only)",
  "6":"6th","69":"6th with added 9th","7":"7th","7b5":"7th, flat 5th",aug7:"augmented 7th","9":"9th","9b5":"9th, flat 5th",aug9:"augmented 9th",
  "7b9":"7th, flat 9th","7#9":"7th, sharp 9th","11":"11th","9#11":"9th, sharp 11th","13":"13th",maj7:"major 7th",maj7b5:"major 7th, flat 5th",
  "maj7#5":"major 7th, sharp 5th",maj7sus2:"major 7th, suspended 2nd",maj9:"major 9th",maj11:"major 11th",maj13:"major 13th",m6:"minor 6th",
  m69:"minor 6th with added 9th",m7:"minor 7th",m7b5:"minor 7th, flat 5th (half-diminished)",m9:"minor 9th",m11:"minor 11th",mmaj7:"minor with a major 7th",
  mmaj7b5:"minor with a major 7th, flat 5th",mmaj9:"minor with a major 9th",mmaj11:"minor with a major 11th",add9:"major with added 9th",madd9:"minor with added 9th",add11:"major with added 11th"};
// What people type for a chord type, mapped to the library's name for it.
const ALIAS={"":"major",M:"major",maj:"major",major:"major",m:"minor",min:"minor",minor:"minor","-":"minor",M7:"maj7",ma7:"maj7","Δ":"maj7","Δ7":"maj7",
  min7:"m7","-7":"m7","°":"dim",o:"dim","°7":"dim7",o7:"dim7","+":"aug","ø":"m7b5","ø7":"m7b5","m7-5":"m7b5",sus4:"sus4",sus2:"sus2",add2:"add9",
  min6:"m6",min9:"m9",mM7:"mmaj7",mmaj7:"mmaj7","7sus":"7sus4",power:"5"};

// ---------- the chord library ----------
function parseVoicing(s){const [f,g,b,bar,capo]=s.split("/");const rel=[...f].map(c=>c==="x"?-1:+c),base=+b||1;
  return {rel,fingers:[...g].map(Number),base,barres:bar?bar.split(",").map(Number):[],capo:capo==="c",
    frets:rel.map(r=>r<0?-1:r===0?0:base+r-1)}}
function nameOf(key,suffix){return key+(suffix==="major"?"":suffix==="minor"?"m":suffix)}
function plainOf(suffix){if(PLAIN[suffix])return PLAIN[suffix];const m=/^(.*)\/(.+)$/.exec(suffix);
  if(m)return (m[1]===""?"major":m[1]==="m"?"minor":PLAIN[m[1]]||m[1])+" with "+m[2]+" in the bass";return suffix}
function load(data){
  const chords=[],byId={},byName={};
  for(const [ki,si,vs] of data.chords){const key=data.keys[ki],suffix=data.suffixes[si];const id=key+"|"+suffix;
    const c={id,key,suffix,ki,si,name:nameOf(key,suffix),plain:plainOf(suffix),voicings:vs.map(parseVoicing)};chords.push(c);byId[id]=c;byName[c.name]=c}
  chords.sort((a,b)=>a.ki-b.ki||a.si-b.si);
  return {keys:data.keys,suffixes:data.suffixes,chords,byId,byName,count:chords.reduce((n,c)=>n+c.voicings.length,0)}}
// Root note as the library spells it (C#, Eb, F#, Ab, Bb), or null.
function normRoot(r){if(!r)return null;r=r[0].toUpperCase()+r.slice(1);return ENHARM[r]||r}
function splitName(s){s=String(s||"").trim().replace(/♯/g,"#").replace(/♭/g,"b");const m=/^([A-Ga-g])([#b]?)(.*)$/.exec(s);if(!m)return null;
  return {root:normRoot(m[1]+m[2]),rest:m[3]}}
// Find one chord by name ("Am7", "C#m", "Dbm", "G/B", "F#m"). Null if the library has no such chord.
function find(lib,name){const p=splitName(name);if(!p||!lib.keys.includes(p.root))return null;
  let rest=p.rest;const slash=/^(.*?)\/([A-Ga-g][#b]?)$/.exec(rest);
  const tries=[];
  if(slash){const q=ALIAS[slash[1]]!=null?ALIAS[slash[1]]:slash[1];const pre=q==="major"?"":q==="minor"?"m":q;const b=slash[2][0].toUpperCase()+slash[2].slice(1);
    tries.push(pre+"/"+b);if(BASS_ALT[b])tries.push(pre+"/"+BASS_ALT[b])}
  else tries.push(ALIAS[rest]!=null?ALIAS[rest]:rest);
  for(const s of tries){const c=lib.byId[p.root+"|"+s];if(c)return c}return null}
// Search by name prefix ("Am", "C#m7") or by type words ("sus4", "minor 7th"), with optional key and type filters.
function search(lib,q,opt){opt=opt||{};q=String(q||"").trim();let list=lib.chords;
  if(opt.key)list=list.filter(c=>c.key===opt.key);if(opt.type)list=list.filter(c=>c.suffix===opt.type);
  if(!q)return opt.key||opt.type?list:[];
  const exact=find(lib,q);const p=splitName(q);const ql=q.toLowerCase();
  let hits;
  if(p&&lib.keys.includes(p.root)&&(p.rest===""||/^[#b]?[mMaj0-9susdimaug+°øΔ\/\-A-G#b]*$/.test(p.rest))){const pre=p.root+p.rest;hits=list.filter(c=>c.key===p.root&&c.name.startsWith(pre))}
  else hits=list.filter(c=>c.plain.toLowerCase().includes(ql)||c.suffix.toLowerCase()===ql||c.name.toLowerCase().includes(ql));
  if(exact&&list.includes(exact))hits=[exact,...hits.filter(c=>c!==exact)];
  return hits}
// A short, plain description of where a voicing sits on the neck.
function describe(v){const played=v.frets.filter(f=>f>=0);const low=Math.min(...played.filter(f=>f>0).concat([99]));
  if(v.barres.length)return "barre at fret "+(v.base+v.barres[0]-1);
  if(v.base===1)return v.frets.includes(0)?"open":"near the nut";return "around fret "+low}
function shapeString(v){return v.frets.map(f=>f<0?"x":f>9?"("+f+")":String(f)).join("")}

// ---------- tempo and order ----------
function clampBpm(n){return Math.max(MIN_BPM,Math.min(MAX_BPM,Math.round(+n||0)))}
function settings(s){const o=Object.assign({},DEFAULTS,s||{});o.bpm=clampBpm(o.bpm);o.target=clampBpm(o.target);o.move=Math.max(1,Math.min(8,Math.round(+o.move||3)));
  o.step=Math.max(-20,Math.min(40,Math.round(+o.step||0)));o.at=o.at==="restart"?"restart":"hold";o.order=o.order==="shuffle"?"shuffle":"list";return o}
// The tempo for the next round. start: the tempo this run began at (for "start again").
function afterRound(set,bpm,start){if(!set.step)return bpm;const up=set.step>0;
  if(up?bpm>=set.target:bpm<=set.target)return set.at==="restart"&&bpm===set.target?clampBpm(start):bpm;
  const n=bpm+set.step;return clampBpm(up?Math.min(n,set.target):Math.max(n,set.target))}
function roundOrder(n,shuffle,prevLast,rand){const a=[...Array(n).keys()];if(!shuffle||n<2)return a;rand=rand||Math.random;
  for(let i=n-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  if(a[0]===prevLast){const k=1+Math.floor(rand()*(n-1));[a[0],a[k]]=[a[k],a[0]]}return a}

// ---------- the beat timeline (pure: the scheduler asks it for one beat at a time) ----------
// Every chord takes one strum beat (the downbeat) and then `move` beats to get to the next chord.
// A count-in of move+1 beats comes first, and again after a pause, leading into the strum of the chord on screen.
function timeline(n,setIn,startBpm,rand){const set=settings(setIn);const bpm0=clampBpm(startBpm!=null?startBpm:set.bpm);
  const st={phase:"count",left:set.move+1,order:roundOrder(n,set.order==="shuffle",-1,rand),pos:0,nextOrder:null,cur:null,nxt:null,
    round:1,bpm:bpm0,start:bpm0,hold:false,roundMin:bpm0,rounds:0,best:null,last:null,beats:0};
  const upcoming=()=>st.pos<st.order.length?st.order[st.pos]:(st.nextOrder||(st.nextOrder=roundOrder(n,set.order==="shuffle",st.order[st.order.length-1],rand)))[0];
  function next(){st.beats++;
    if(st.phase==="count"){const ev={phase:"count",n:st.left,cur:st.cur,next:upcoming(),bpm:st.bpm,round:st.round};if(--st.left<=0)st.phase="strum";return ev}
    if(st.phase==="strum"){
      if(st.pos>=st.order.length){st.order=st.nextOrder||roundOrder(n,set.order==="shuffle",st.order[st.order.length-1],rand);st.nextOrder=null;st.pos=0;st.round++;
        if(!st.hold)st.bpm=afterRound(set,st.bpm,st.start);st.hold=false;st.roundMin=st.bpm}
      st.cur=st.order[st.pos];const last=st.pos===st.order.length-1;st.pos++;st.nxt=upcoming();
      const ev={phase:"strum",n:0,cur:st.cur,next:st.nxt,bpm:st.bpm,round:st.round,roundStart:st.pos===1};
      if(last){st.rounds++;st.last=st.roundMin;st.best=Math.max(st.best||0,st.roundMin)}
      st.phase="move";st.left=set.move;return ev}
    const ev={phase:"move",n:st.left,cur:st.cur,next:st.nxt,bpm:st.bpm,round:st.round};if(--st.left<=0)st.phase="strum";return ev}
  return {next,set,state:st,
    snapshot(){return JSON.parse(JSON.stringify(st))},
    restore(s){Object.assign(st,JSON.parse(JSON.stringify(s)))},
    // After a pause: count in again, leading into the strum of the chord that is due next.
    recount(){st.phase="count";st.left=set.move+1},
    tooFast(){st.bpm=clampBpm(st.bpm-DROP);st.roundMin=Math.min(st.roundMin,st.bpm);st.hold=true;return st.bpm},
    stats(){return {rounds:st.rounds,startBpm:st.start,endBpm:st.bpm,bestBpm:st.best,lastBpm:st.last}}}}

// ---------- saved songs ----------
function newId(){return "s"+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function iso(d){d=d||new Date();const p=x=>String(x).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())}
// Record a finished run on a saved song: its best and last full-round tempo. Returns a new object.
function applyRun(song,stats,date){const s=JSON.parse(JSON.stringify(song));if(!stats||!stats.rounds)return s;date=date||iso();
  s.last={bpm:stats.lastBpm,date};if(!s.best||stats.bestBpm>s.best.bpm)s.best={bpm:stats.bestBpm,date};s.updated=Date.now();return s}
function cleanSong(x){if(!x||typeof x!=="object")return null;const chords=(Array.isArray(x.chords)?x.chords:[]).filter(c=>c&&typeof c.k==="string"&&typeof c.s==="string")
    .map(c=>({k:c.k,s:c.s,p:Math.max(0,Math.min(9,Math.round(+c.p||0)))}));if(!chords.length)return null;
  const tempo=t=>t&&isFinite(+t.bpm)?{bpm:clampBpm(t.bpm),date:/^\d{4}-\d\d-\d\d$/.test(t.date)?t.date:null}:null;
  return {id:typeof x.id==="string"&&/^[\w-]{1,40}$/.test(x.id)?x.id:newId(),name:String(x.name||"Untitled").slice(0,80),chords,set:settings(x.set),
    best:tempo(x.best),last:tempo(x.last),updated:+x.updated||Date.now()}}
function exportSongs(songs){return JSON.stringify({app:"bronson-chord-changes",v:1,exported:iso(),songs:songs.map(cleanSong).filter(Boolean)},null,1)}
function importSongs(text){let j;try{j=JSON.parse(text)}catch(e){throw new Error("That file isn't a saved-songs file.")}
  const list=Array.isArray(j)?j:j&&Array.isArray(j.songs)?j.songs:null;if(!list)throw new Error("That file has no saved songs in it.");return list.map(cleanSong).filter(Boolean)}
// Saved songs in this browser only (the public page, or the Stand when it has no database).
function localStore(key){key=key||"bbchg-songs";let subs=[];
  const read=()=>{try{const v=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(v)?v.map(cleanSong).filter(Boolean):[]}catch(e){return []}};
  const write=l=>{localStorage.setItem(key,JSON.stringify(l));subs.forEach(f=>f())};
  return {local:true,list:read,
    save(s){const l=read().filter(x=>x.id!==s.id);l.push(s);write(l);return Promise.resolve(s)},
    remove(id){write(read().filter(x=>x.id!==id));return Promise.resolve()},
    onChange(f){subs.push(f)}}}
// The shape nearest the nut (lowest highest-fret; the library's order breaks ties), for chords picked by name.
function lowestShape(c){let best=0,score=99;c.voicings.forEach((v,i)=>{const m=Math.max(...v.frets);if(m<score){score=m;best=i}});return best}
// A songbook tune's chords, in the order they first appear, as library chords (the shape nearest the nut). Unknown names are returned separately.
function chordsFromNames(lib,names){const out=[],missing=[],seen=new Set();
  for(const nm of names){if(seen.has(nm))continue;seen.add(nm);const c=find(lib,nm);if(c)out.push({k:c.key,s:c.suffix,p:lowestShape(c)});else missing.push(nm)}return {chords:out,missing}}

// ---------- chord box (SVG) ----------
// Six strings, low E on the left. Dots carry the finger number; a bar shows a barre; x = don't play, o = open.
function diagramSVG(v,label){const F=4,sx=20,fy=24,left=26,top=24,W=left+sx*5+16,H=top+fy*F+8;const X=i=>left+i*sx,Y=f=>top+(f-0.5)*fy;
  let s=`<svg class="chg-box" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label||"Chord shape"}">`;
  for(let j=0;j<=F;j++)s+=`<line x1="${X(0)}" x2="${X(5)}" y1="${top+j*fy}" y2="${top+j*fy}" class="fr${j===0&&v.base===1?" nut":""}"/>`;
  for(let i=0;i<6;i++)s+=`<line x1="${X(i)}" x2="${X(i)}" y1="${top}" y2="${top+F*fy}" class="st"/>`;
  if(v.base>1)s+=`<text x="${left-8}" y="${Y(1)+5}" text-anchor="end" class="bf">${v.base}</text>`;
  v.rel.forEach((r,i)=>{if(r<0)s+=`<text x="${X(i)}" y="${top-7}" text-anchor="middle" class="mx">×</text>`;else if(r===0)s+=`<circle cx="${X(i)}" cy="${top-11}" r="5" class="op"/>`});
  const covered=new Set();
  v.barres.forEach(b=>{let a=-1,z=-1;v.rel.forEach((r,i)=>{if(v.capo?r>=b:r===b){if(a<0)a=i;z=i}});if(v.capo)z=5;if(a<0||z<=a)return;
    const fg=v.fingers[a]||1;for(let i=a;i<=z;i++)if(v.rel[i]===b&&v.fingers[i]===fg)covered.add(i);
    s+=`<rect x="${X(a)-9}" y="${Y(b)-9}" width="${X(z)-X(a)+18}" height="18" rx="9" class="dot"/><text x="${(X(a)+X(z))/2}" y="${Y(b)+5}" text-anchor="middle" class="fg">${fg}</text>`});
  v.rel.forEach((r,i)=>{if(r>0&&!covered.has(i)){s+=`<circle cx="${X(i)}" cy="${Y(r)}" r="9" class="dot"/>`;if(v.fingers[i])s+=`<text x="${X(i)}" y="${Y(r)+5}" text-anchor="middle" class="fg">${v.fingers[i]}</text>`}});
  return s+"</svg>"}

// ---------- the page ----------
function mount(root,opt){
  opt=opt||{};if(root.dataset.chgMounted)return mount.api;root.dataset.chgMounted="1";
  const lib=opt.lib||load(opt.data||JSON.parse(document.getElementById("chordsdb").textContent).db);
  const book=opt.book||[];const store=opt.store||localStore();
  const el=(tag,attrs,...kids)=>{const e=document.createElement(tag);if(attrs)for(const[k,v]of Object.entries(attrs)){
      if(v==null||v===false)continue;if(k==="class")e.className=v;else if(k.startsWith("on")&&typeof v==="function")e.addEventListener(k.slice(2),v);
      else if(k==="text")e.textContent=v;else if(k==="svg")e.innerHTML=v;else e.setAttribute(k,v===true?"":v)}
    for(const k of kids.flat(Infinity)){if(k==null||k===false)continue;e.append(k.nodeType?k:document.createTextNode(String(k)))}return e};
  const put=(e,...k)=>{e.replaceChildren();k.flat(Infinity).forEach(x=>{if(x!=null&&x!==false)e.append(x.nodeType?x:document.createTextNode(String(x)))})};
  const chordOf=c=>lib.byId[c.k+"|"+c.s];
  const voicingOf=c=>{const ch=chordOf(c);return ch?ch.voicings[Math.min(c.p,ch.voicings.length-1)]:null};
  const labelOf=c=>{const ch=chordOf(c);return ch?ch.name:c.k+c.s};
  const box=(c,cls)=>{const v=voicingOf(c);return el("div",{class:"chg-diag "+(cls||""),svg:v?diagramSVG(v,labelOf(c)+", "+describe(v)):""})};
  let view="home",draft=null,msg="";

  // --- home: saved songs ---
  function songs(){return (store.list()||[]).slice().sort((a,b)=>String(a.name).localeCompare(String(b.name)))}
  function renderHome(){
    const list=songs();
    const bookSel=book.length?el("select",{"aria-label":"Start from a songbook tune's chords",onchange:e=>{const n=+e.target.value;e.target.value="";if(n)fromBook(n)}},
      el("option",{value:""},"Start from a songbook tune…"),book.map(b=>el("option",{value:b.n},"#"+b.n+" "+b.t))):null;
    const cards=list.map(s=>{const names=s.chords.map(labelOf);
      return el("li",{class:"chg-song"},
        el("div",{class:"chg-song-h"},el("b",null,s.name),el("span",{class:"small muted"},s.chords.length+" chords")),
        el("p",{class:"chg-names"},names.join("  →  ")),
        el("p",{class:"small muted"},s.best?"Fastest full round: "+s.best.bpm+" bpm"+(s.best.date?" ("+s.best.date+")":""):"Not practised yet",
          s.last?" · Last time: "+s.last.bpm+" bpm":""),
        el("div",{class:"btnrow"},
          el("button",{type:"button",class:s.last?"btn":"primary",onclick:()=>practise(s,s.set.bpm)},"Start at "+s.set.bpm+" bpm"),
          s.last&&s.last.bpm!==s.set.bpm?el("button",{type:"button",class:"primary",onclick:()=>practise(s,s.last.bpm)},"Pick up where I left off ("+s.last.bpm+" bpm)"):null,
          el("button",{type:"button",class:"btn",onclick:()=>edit(s)},"Edit"),
          el("button",{type:"button",class:"btn",onclick:()=>{const c=cleanSong(Object.assign({},s,{id:newId(),name:s.name+" (copy)",best:null,last:null}));save(c)}},"Copy"),
          el("button",{type:"button",class:"btn ghost",onclick:()=>{if(confirm("Delete \""+s.name+"\"? This can't be undone."))Promise.resolve(store.remove(s.id)).then(render,e=>{msg="Couldn't delete: "+e.message;render()})}},"Delete")))});
    const io=store.local&&opt.exportImport!==false?el("details",{class:"chg-io"},el("summary",null,"Back up or move your songs"),
      el("p",{class:"small"},"Your saved songs live in this browser only. Save a backup file to keep them safe, or to move them to another device."),
      el("div",{class:"btnrow"},el("button",{type:"button",class:"btn",onclick:doExport},"Save a backup file"),
        el("label",{class:"btn chg-file"},"Load a backup file",el("input",{type:"file",accept:".json,application/json",onchange:doImport})))):null;
    return [el("section",{class:"panel stack"},
      el("h2",null,"Chord changes"),
      el("p",{class:"lede"},"Practise moving between chords in time. The big screen shows the next chord and counts down, so your fingers can get there before you strum. Each time you get through all the chords, it speeds up a little."),
      el("div",{class:"btnrow"},el("button",{type:"button",class:"primary",onclick:()=>edit(null)},"New song"),bookSel),
      msg?el("p",{class:"chg-msg",role:"status"},msg):null,
      list.length?el("ul",{class:"chg-songs"},cards):el("p",{class:"muted"},"No saved songs yet. Make one with New song: pick the chords once, and they're here next time."),
      io,
      el("p",{class:"small muted chg-credit"},"Chord shapes: chords-db by David Rubert (MIT licence), "+lib.chords.length+" chords and "+lib.count+" shapes."))]}
  function doExport(){const blob=new Blob([exportSongs(store.list()||[])],{type:"application/json"});const a=el("a",{href:URL.createObjectURL(blob),download:"chord-changes-"+iso()+".json"});
    document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
  function doImport(e){const f=e.target.files&&e.target.files[0];if(!f)return;f.text().then(t=>{const got=importSongs(t);const have=new Set((store.list()||[]).map(s=>s.id));
      return Promise.all(got.map(s=>store.save(have.has(s.id)?Object.assign(s,{id:newId()}):s))).then(()=>{msg="Loaded "+got.length+" song"+(got.length===1?"":"s")+".";render()})})
    .catch(err=>{msg=err.message;render()})}
  function fromBook(n){const b=book.find(x=>x.n===n);if(!b)return;const r=chordsFromNames(lib,b.chords);
    draft=cleanSong({id:newId(),name:"#"+b.n+" "+b.t,chords:r.chords.length?r.chords:[{k:"G",s:"major",p:0}]});draft._new=true;
    msg=r.missing.length?"Not in the chord library, so left out: "+r.missing.join(", ")+".":"";view="edit";render()}
  function save(s){return Promise.resolve(store.save(s)).then(()=>{render();return s},e=>{msg="Couldn't save: "+((e&&e.message)||"try again");render();throw e})}

  // --- editor ---
  let q="",fKey="",fType="",shown=24;
  function edit(s){draft=s?cleanSong(s):cleanSong({id:newId(),name:"",chords:[{k:"G",s:"major",p:0}]});if(!s){draft.chords=[];draft._new=true}
    q="";fKey="";fType="";shown=24;msg="";view="edit";render()}
  function initialChords(){const h=/(?:^|[#&])chords=([^&]+)/.exec(location.hash||"");if(!h)return;const names=decodeURIComponent(h[1]).split(/[,\s]+/).filter(Boolean);
    const r=chordsFromNames(lib,names);if(!r.chords.length)return;draft=cleanSong({id:newId(),name:names.join(" – "),chords:r.chords});draft._new=true;view="edit";
    msg=r.missing.length?"Not in the chord library: "+r.missing.join(", ")+".":""}
  function renderEdit(){const d=draft,set=d.set;
    const strip=el("ol",{class:"chg-strip"},d.chords.map((c,i)=>{const v=voicingOf(c);
      return el("li",{class:"chg-chip"},el("b",null,labelOf(c)),box(c,"sm"),el("span",{class:"small muted"},v?describe(v):""),
        el("div",{class:"chg-chipbtns"},
          el("button",{type:"button",class:"btn small","aria-label":"Move "+labelOf(c)+" earlier",disabled:i===0,onclick:()=>{const a=d.chords;[a[i-1],a[i]]=[a[i],a[i-1]];render()}},"←"),
          el("button",{type:"button",class:"btn small","aria-label":"Move "+labelOf(c)+" later",disabled:i===d.chords.length-1,onclick:()=>{const a=d.chords;[a[i+1],a[i]]=[a[i],a[i+1]];render()}},"→"),
          el("button",{type:"button",class:"btn small","aria-label":"Add "+labelOf(c)+" again",onclick:()=>{d.chords.splice(i+1,0,Object.assign({},c));render()}},"+1"),
          el("button",{type:"button",class:"btn small","aria-label":"Remove "+labelOf(c),onclick:()=>{d.chords.splice(i,1);render()}},"✕")))}));
    const results=search(lib,q,{key:fKey,type:fType});
    const res=el("div",{class:"chg-results"},
      !q&&!fKey&&!fType?el("p",{class:"muted small"},"Type a chord name, or pick a key, to see its shapes."):
      !results.length?el("p",{class:"muted small"},"No chords match. Try a name like G, Am7, D/F# or C#m, or a type like sus4."):
      results.slice(0,shown).map(ch=>el("div",{class:"chg-res"},el("div",{class:"chg-res-h"},el("b",null,ch.name),el("span",{class:"small muted"},ch.plain)),
        el("div",{class:"chg-vs"},ch.voicings.map((v,p)=>el("button",{type:"button",class:"chg-v",title:"Add this shape",
          "aria-label":"Add "+ch.name+", shape "+(p+1)+": "+describe(v),onclick:()=>{d.chords.push({k:ch.key,s:ch.suffix,p});render();const st=root.querySelector(".chg-strip");if(st)st.lastElementChild&&st.lastElementChild.scrollIntoView({block:"nearest",inline:"nearest"})}},
          el("span",{class:"chg-diag sm",svg:diagramSVG(v,ch.name+", "+describe(v))}),el("span",{class:"small"},describe(v))))))),
      results.length>shown?el("button",{type:"button",class:"btn",onclick:()=>{shown+=48;render()}},"Show more ("+(results.length-shown)+" more)"):null);
    const num=(label,k,min,max,after)=>el("label",{class:"inline"},label,el("input",{type:"number",min,max,value:set[k],inputmode:"numeric",
      onchange:e=>{set[k]=e.target.value;Object.assign(set,settings(set));e.target.value=set[k]}}),after||"");
    const sel=(label,k,opts)=>el("label",{class:"inline"},label,el("select",{onchange:e=>{set[k]=e.target.value}},opts.map(([v,t])=>el("option",{value:v,selected:set[k]===v},t))));
    const can=d.chords.length>=2;
    const qIn=el("input",{type:"search",class:"chg-q",placeholder:"Type a chord: G, Am7, D/F#, C#m, sus4…",value:q,"aria-label":"Find a chord",
      oninput:e=>{q=e.target.value;shown=24;renderResultsOnly()}});
    function renderResultsOnly(){const r=root.querySelector(".chg-results");if(!r){render();return}const keep=document.activeElement===qIn;render();if(keep){const n=root.querySelector(".chg-q");n.focus();n.setSelectionRange(n.value.length,n.value.length)}}
    return [el("section",{class:"panel stack"},
      el("div",{class:"between"},el("h2",null,d._new?"New song":"Edit song"),el("button",{type:"button",class:"btn ghost",onclick:()=>{draft=null;msg="";view="home";render()}},"Cancel")),
      msg?el("p",{class:"chg-msg",role:"status"},msg):null,
      el("label",{class:"stack tight"},el("span",{class:"small"},"Name"),el("input",{type:"text",class:"chg-name",maxlength:80,value:d.name,placeholder:"For example: Redwing, rhythm",oninput:e=>{d.name=e.target.value}})),
      el("h3",null,"Your chords, in playing order"),
      d.chords.length?strip:el("p",{class:"muted small"},"No chords yet. Find them below and tap a shape to add it."),
      d.chords.length===1?el("p",{class:"small muted"},"Add at least one more chord: a change needs two."):null,
      el("h3",null,"Find chords"),qIn,
      el("div",{class:"chg-keys",role:"group","aria-label":"Key"},[["","All keys"],...lib.keys.map(k=>[k,k])].map(([k,t])=>el("button",{type:"button",class:"btn small","aria-pressed":String(fKey===k),onclick:()=>{fKey=k;shown=24;render()}},t))),
      el("label",{class:"inline"},"Type",el("select",{onchange:e=>{fType=e.target.value;shown=24;render()}},el("option",{value:""},"All types"),
        lib.suffixes.filter(s=>!s.includes("/")).map(s=>el("option",{value:s,selected:fType===s},plainOf(s)+" ("+nameOf("C",s).slice(1).replace(/^$/,"no symbol")+")")),
        el("option",{value:"",disabled:true},"── chords with a different bass note ──"),
        lib.suffixes.filter(s=>s.includes("/")).map(s=>el("option",{value:s,selected:fType===s},plainOf(s))))),
      res,
      el("fieldset",{class:"chg-set"},el("legend",null,"How to practise it"),
        num("Start at","bpm",MIN_BPM,MAX_BPM," beats per minute"),
        num("Beats to move to the next chord:","move",1,8,". You strum on the beat after."),
        el("div",{class:"inline"},num("After each round, speed up by","step",-20,40," bpm"),num("up to","target",MIN_BPM,MAX_BPM," bpm,"),sel("then","at",[["hold","hold there"],["restart","start again from the start tempo"]])),
        sel("Order","order",[["list","as listed"],["shuffle","mixed up each round"]]),
        el("p",{class:"small muted"},"A round is once through all your chords. At 30 bpm with 3 beats to move, each chord gets 8 seconds: strum, then 3 beats to get to the next one.")),
      el("div",{class:"btnrow"},
        el("button",{type:"button",class:"primary",disabled:!can,onclick:()=>finishEdit(true)},"Save and practise"),
        el("button",{type:"button",class:"btn",disabled:!can,onclick:()=>finishEdit(false)},"Save")))]}
  function finishEdit(go){const d=draft;if(!d.name.trim())d.name=d.chords.map(labelOf).join(" – ");const s=cleanSong(d);
    save(s).then(()=>{draft=null;msg="Saved \""+s.name+"\".";view="home";render();if(go)practise(s,s.set.bpm)},()=>{})}

  // --- practice screen ---
  let run=null;
  function audioCtx(){try{if(opt.audio){const c=opt.audio();if(c)return c}}catch(e){}
    try{if(!audioCtx.c)audioCtx.c=new(window.AudioContext||window.webkitAudioContext)();audioCtx.c.resume();return audioCtx.c}catch(e){return null}}
  function click(c,out,t,strong){const o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.value=strong?1760:1320;o.connect(g);g.connect(out);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(strong?0.6:0.35,t+0.002);g.gain.exponentialRampToValueAtTime(0.001,t+0.05);o.start(t);o.stop(t+0.07)}
  let wake=null;
  async function wakeOn(){try{if(navigator.wakeLock&&!wake){wake=await navigator.wakeLock.request("screen");wake.addEventListener("release",()=>{wake=null})}}catch(e){}}
  function wakeOff(){try{if(wake){wake.release();wake=null}}catch(e){}}
  function practise(song,bpm){stop(true);if(opt.onStart)try{opt.onStart()}catch(e){}
    const c=audioCtx();const chords=song.chords;
    const ui={};
    ui.status=el("p",{class:"chg-status",role:"status"});
    ui.pause=el("button",{type:"button",class:"btn",onclick:()=>run&&(run.paused?resume():pause())},"Pause");
    ui.slow=el("button",{type:"button",class:"btn",onclick:()=>{if(!run)return;const b=run.tl.tooFast();ui.status.textContent="Slowed to "+b+" bpm. It stays there for the next round."}},"Too fast");
    ui.stop=el("button",{type:"button",class:"primary",onclick:()=>stop()},"Stop");
    ui.nowName=el("div",{class:"chg-nowname"});ui.nowBox=el("div",{class:"chg-diag md"});ui.nowHow=el("div",{class:"small muted"});
    ui.nextLab=el("div",{class:"chg-lab"},"Next");ui.nextName=el("div",{class:"chg-nextname"});ui.nextBox=el("div",{class:"chg-diag lg"});ui.nextHow=el("div",{class:"chg-how"});
    ui.count=el("div",{class:"chg-count","aria-live":"off"});
    ui.dots=el("div",{class:"chg-dots"});
    ui.sum=el("div",{class:"chg-sum",hidden:true});
    const set=settings(song.set);
    ui.dots.replaceChildren(...Array.from({length:set.move+1},(_,i)=>el("i",{class:i===0?"s":""})));
    const scr=el("div",{class:"chg-run",role:"dialog","aria-modal":"true","aria-label":"Chord changes: "+song.name},
      el("div",{class:"chg-top"},el("div",null,el("b",null,song.name),ui.status),el("div",{class:"btnrow"},ui.pause,ui.slow,ui.stop)),
      el("div",{class:"chg-stage"},
        el("div",{class:"chg-now"},el("div",{class:"chg-lab"},"Now"),ui.nowName,ui.nowBox,ui.nowHow),
        el("div",{class:"chg-next"},ui.nextLab,ui.nextName,ui.nextBox,ui.nextHow),
        el("div",{class:"chg-beat"},ui.count,ui.dots)),
      el("p",{class:"chg-keys-hint small muted"},"Space: pause or go on · Esc: stop"),ui.sum);
    document.body.append(scr);document.documentElement.classList.add("chg-open");
    run={song,ui,scr,c,tl:timeline(chords.length,song.set,bpm),vq:[],nextT:0,timer:0,raf:0,out:null,paused:false,played:0,since:0,shownNext:-1,shownCur:-2};
    if(!c){ui.status.textContent="Sound isn't available in this browser, so the countdown runs without clicks.";}
    show({phase:"count",n:set.move+1,cur:null,next:run.tl.state.order[0],bpm:run.tl.state.bpm,round:1});
    begin();wakeOn();
    ui.stop.focus();
  }
  function now(){return run.c?run.c.currentTime:performance.now()/1000}
  function begin(){const r=run;r.paused=false;r.ui.pause.textContent="Pause";
    if(r.c){r.out=r.c.createGain();r.out.gain.value=opt.volume||0.9;r.out.connect(r.c.destination)}
    r.nextT=now()+0.12;r.since=now();clearInterval(r.timer);r.timer=setInterval(sched,25);cancelAnimationFrame(r.raf);r.raf=requestAnimationFrame(draw)}
  function sched(){const r=run;if(!r||r.paused)return;const t0=now();
    while(r.nextT<t0+0.1){const before=r.tl.snapshot();const ev=r.tl.next();if(r.c&&r.out)click(r.c,r.out,r.nextT,ev.phase==="strum");
      r.vq.push({t:r.nextT,ev,before});r.nextT+=60/ev.bpm}}
  function draw(){const r=run;if(!r||r.paused)return;r.raf=requestAnimationFrame(draw);const t=now();let cur=null;while(r.vq.length&&r.vq[0].t<=t)cur=r.vq.shift();if(cur)show(cur.ev)}
  function setChord(nameEl,boxEl,howEl,i){const c=run.song.chords[i];const v=c&&voicingOf(c);nameEl.textContent=c?labelOf(c):"–";
    boxEl.innerHTML=v?diagramSVG(v,labelOf(c)+", "+describe(v)):"";if(howEl)howEl.textContent=v?describe(v)+" · "+shapeString(v):""}
  function show(ev){const r=run,ui=r.ui,set=r.tl.set;
    if(ev.next!==r.shownNext){r.shownNext=ev.next;setChord(ui.nextName,ui.nextBox,ui.nextHow,ev.next)}
    const curKey=ev.cur==null?-1:ev.cur;if(curKey!==r.shownCur){r.shownCur=curKey;if(ev.cur==null){ui.nowName.textContent="Get ready";ui.nowBox.innerHTML="";ui.nowHow.textContent=""}else setChord(ui.nowName,ui.nowBox,ui.nowHow,ev.cur)}
    ui.nextLab.textContent=ev.phase==="count"&&ev.cur==null?"First chord":"Next";
    r.scr.classList.toggle("strum",ev.phase==="strum");
    if(ev.phase==="strum"){ui.count.textContent="STRUM";[...ui.dots.children].forEach((d,i)=>d.classList.toggle("hit",i===0))}
    else{ui.count.textContent=String(ev.n);const k=ev.phase==="count"?-1:set.move-ev.n+1;[...ui.dots.children].forEach((d,i)=>d.classList.toggle("hit",i===k))}
    if(r.c&&!r.paused){const up=r.tl.state.hold?"next round stays at this tempo (Too fast)":set.step?set.step>0?(ev.bpm>=set.target?(set.at==="restart"?"at the target: next round starts again":"at the target: holding"):"next round +"+set.step):"next round "+set.step:"steady tempo";
      ui.status.textContent=(ev.phase==="count"?"Count-in · ":"")+"Round "+ev.round+" · "+ev.bpm+" bpm · "+up+(set.step?" (target "+set.target+")":"")}}
  function pause(){const r=run;if(!r||r.paused)return;r.paused=true;clearInterval(r.timer);cancelAnimationFrame(r.raf);r.played+=now()-r.since;
    // Beats already scheduled but not yet shown are taken back, then a fresh count-in leads into the chord on screen.
    if(r.vq.length)r.tl.restore(r.vq[0].before);r.vq=[];r.tl.recount();
    if(r.out){try{r.out.gain.setValueAtTime(0,r.c.currentTime);const o=r.out;setTimeout(()=>{try{o.disconnect()}catch(e){}},100)}catch(e){}r.out=null}
    r.ui.pause.textContent="Go on";r.ui.count.textContent="Paused";r.scr.classList.remove("strum");r.ui.status.textContent="Paused. Go on counts you in again.";wakeOff()}
  function resume(){if(!run||!run.paused)return;wakeOn();begin()}
  // Stop the run. quiet: no summary (another run or a page change is taking over).
  function stop(quiet){const r=run;if(!r)return;if(!r.paused){clearInterval(r.timer);cancelAnimationFrame(r.raf);r.played+=now()-r.since;r.paused=true;if(r.vq.length)r.tl.restore(r.vq[0].before);r.vq=[]}
    if(r.out){try{r.out.gain.setValueAtTime(0,r.c.currentTime);const o=r.out;setTimeout(()=>{try{o.disconnect()}catch(e){}},100)}catch(e){}r.out=null}
    wakeOff();run=null;const st=r.tl.stats();const seconds=Math.round(r.played);
    const summary={songId:r.song.id,name:r.song.name,chords:r.song.chords.map(labelOf),seconds,minutes:Math.round(seconds/6)/10,rounds:st.rounds,
      startBpm:st.startBpm,endBpm:st.endBpm,bestBpm:st.bestBpm,lastBpm:st.lastBpm};
    const updated=st.rounds?applyRun(r.song,st):null;
    if(updated)Promise.resolve(store.save(updated)).then(()=>render(),e=>{msg="Couldn't save your tempo: "+((e&&e.message)||"try again");render()});
    if(opt.onFinish&&seconds>=20)try{opt.onFinish(summary)}catch(e){}
    if(quiet){close(r);return}
    r.scr.querySelector(".chg-stage").hidden=true;r.scr.querySelector(".chg-top .btnrow").hidden=true;r.scr.querySelector(".chg-keys-hint").hidden=true;r.ui.status.textContent="";
    const mm=Math.floor(seconds/60),ss=seconds%60;
    put(r.ui.sum,el("h2",null,st.rounds?"Done: "+st.rounds+" round"+(st.rounds===1?"":"s"):"Stopped"),
      el("p",{class:"lede"},st.rounds?"You started at "+st.startBpm+" bpm. Your fastest full round was "+st.bestBpm+" bpm"+(st.lastBpm!==st.bestBpm?", and your last one was "+st.lastBpm+" bpm":"")+".":
        "You didn't get through all the chords once, so no tempo was saved. Try a slower start, or more beats to move."),
      el("p",{class:"small muted"},"Time playing: "+(mm?mm+" min ":"")+ss+" s."+(updated&&updated.best&&updated.best.bpm===st.bestBpm&&(!r.song.best||st.bestBpm>r.song.best.bpm)?" That's a new best for this song.":"")),
      el("div",{class:"btnrow"},el("button",{type:"button",class:"primary",onclick:()=>{close(r)}},"Done"),
        el("button",{type:"button",class:"btn",onclick:()=>{close(r);practise(updated||r.song,st.rounds?st.lastBpm:r.song.set.bpm)}},st.rounds?"Go again at "+st.lastBpm+" bpm":"Try again")));
    r.ui.sum.hidden=false;const b=r.ui.sum.querySelector("button");if(b)b.focus()}
  function close(r){r.scr.remove();if(!document.querySelector(".chg-run"))document.documentElement.classList.remove("chg-open")}
  document.addEventListener("keydown",e=>{if(!run)return;if(["INPUT","TEXTAREA","SELECT"].includes(document.activeElement&&document.activeElement.tagName))return;
    if(e.code==="Space"){e.preventDefault();run.paused?resume():pause()}else if(e.key==="Escape"){e.preventDefault();stop()}});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&run&&!run.paused)pause()});

  function render(){if(view==="edit"&&draft)put(root,renderEdit());else{view="home";put(root,renderHome())}}
  if(store.onChange)store.onChange(()=>{if(view==="home")render()});
  initialChords();render();
  // close(): stop any run and take down the practice screen and its summary (the host is leaving the trainer).
  const api={render,stop:()=>stop(true),close(){stop(true);document.querySelectorAll(".chg-run").forEach(e=>e.remove());document.documentElement.classList.remove("chg-open")},get running(){return !!run},lib};
  mount.api=api;return api}

return {mount,load,find,search,describe,shapeString,nameOf,plainOf,settings,afterRound,roundOrder,timeline,applyRun,cleanSong,
  exportSongs,importSongs,localStore,chordsFromNames,lowestShape,diagramSVG,DEFAULTS,MIN_BPM,MAX_BPM,DROP,
  stop(){if(mount.api)mount.api.stop()},close(){if(mount.api)mount.api.close()},get running(){return !!(mount.api&&mount.api.running)}};
});
