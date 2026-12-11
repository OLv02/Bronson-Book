// Practice tools: metronome with speed trainer, one-minute change counter, tuning notes.
// Metronome timing follows Chris Wilson's lookahead scheduler (github.com/cwilso/metronome, MIT):
// a 25 ms timer schedules every click on the Web Audio clock about 100 ms ahead, so clicks stay exact
// even when the page is busy. The speed trainer (raise the tempo by N bpm every N bars or seconds,
// stop at a target) follows omnibs/metronome and hutstep/pocket-metronome (MIT); beat muting
// follows pocket-metronome; gap bars (play some bars, then silent bars) test your inner pulse.
// Tuning notes use the Karplus-Strong plucked-string algorithm, retuned with playbackRate so each
// note is exact.
(function(){
"use strict";
const el=(tag,attrs,...kids)=>{const e=document.createElement(tag);if(attrs)for(const[k,v]of Object.entries(attrs)){
  if(v==null||v===false)continue;if(k==="class")e.className=v;else if(k.startsWith("on"))e.addEventListener(k.slice(2),v);
  else if(k==="text")e.textContent=v;else e.setAttribute(k,v===true?"":v)}
  for(const k of kids.flat()){if(k==null||k===false)continue;e.append(k.nodeType?k:document.createTextNode(String(k)))}return e};
const LS={get(k,d){try{const v=localStorage.getItem("bbt-"+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem("bbt-"+k,JSON.stringify(v))}catch(e){}}};

// Shared audio clock: the player's ensure() creates or revives the context inside the tap (iPhone-safe).
function audio(){try{if(typeof ensure==="function"){if(!ensure())return null;return ctx}}catch(e){}
  try{if(!audio.c)audio.c=new(window.AudioContext||window.webkitAudioContext)();audio.c.resume();return audio.c}catch(e){return null}}
function playerStop(){try{if(typeof mode!=="undefined"&&mode&&typeof stop==="function")stop()}catch(e){}}
let wake=null;
async function wakeOn(){try{if(navigator.wakeLock&&!wake){wake=await navigator.wakeLock.request("screen");wake.addEventListener("release",()=>{wake=null})}}catch(e){}}
function wakeOff(){try{if(wake){wake.release();wake=null}}catch(e){}}
let noiseBuf=null,noiseCtx=null;
function noise(c){if(noiseBuf&&noiseCtx===c)return noiseBuf;noiseCtx=c;const n=Math.floor(c.sampleRate*0.05);noiseBuf=c.createBuffer(1,n,c.sampleRate);
  const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);return noiseBuf}

// ---------------- metronome ----------------
const M=Object.assign({bpm:80,beats:4,sub:1,accent:true,sound:"click",vol:0.8,muted:[],
  gapOn:false,gapPlay:2,gapMute:2,trOn:false,trBy:"bars",trEvery:4,trStep:2,trTarget:120,trAt:"hold",timer:0},LS.get("metro",{}));
let c=null,out=null,timerId=null,nextT=0,beat=0,subI=0,bar=0,running=false,startBpm=M.bpm,lastStep=0,endAt=0,raf=0,vq=[],onEnd=null;
function save(){const{bpm,beats,sub,accent,sound,vol,muted,gapOn,gapPlay,gapMute,trOn,trBy,trEvery,trStep,trTarget,trAt,timer}=M;
  LS.set("metro",{bpm,beats,sub,accent,sound,vol,muted,gapOn,gapPlay,gapMute,trOn,trBy,trEvery,trStep,trTarget,trAt,timer})}
function tick(t,level){ // level 2 accent, 1 beat, 0 subdivision
  const g=c.createGain();g.connect(out);
  if(M.sound==="wood"){const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=noise(c);f.type="bandpass";f.frequency.value=level===2?2600:level===1?1900:1400;f.Q.value=6;
    s.connect(f);f.connect(g);g.gain.setValueAtTime(level?1.6:0.8,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.06);s.start(t);s.stop(t+0.07)}
  else{const o=c.createOscillator();o.type=M.sound==="beep"?"square":"sine";o.frequency.value=level===2?1760:level===1?1320:880;o.connect(g);
    const v=(level===2?0.55:level===1?0.38:0.18)*(M.sound==="beep"?0.35:1);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.002);g.gain.exponentialRampToValueAtTime(0.001,t+0.045);o.start(t);o.stop(t+0.06)}
}
function sched(){
  if(!c)return;
  const now=c.currentTime;
  if(M.timer&&endAt&&now>=endAt){finish();return}
  if(M.trOn&&M.trBy==="seconds"&&now-lastStep>=M.trEvery){lastStep=now;step()}
  while(nextT<now+0.1){
    const gapped=M.gapOn&&(bar%(M.gapPlay+M.gapMute))>=M.gapPlay;
    const muted=M.muted.includes(beat);
    const level=subI?0:(beat===0&&M.accent?2:1);
    if(!gapped&&!muted)tick(nextT,level);
    if(!subI)vq.push({t:nextT,beat,gapped});
    nextT+=60/M.bpm/M.sub;
    if(++subI>=M.sub){subI=0;if(++beat>=M.beats){beat=0;bar++;
      if(M.trOn&&M.trBy==="bars"&&bar%M.trEvery===0)step()}}
  }
}
function step(){
  let n=M.bpm+M.trStep;const up=M.trStep>=0;
  if(up?n>=M.trTarget:n<=M.trTarget){
    if(M.bpm===M.trTarget&&M.trAt==="restart")n=startBpm;else n=M.trTarget}
  setBpm(n,true);
}
function draw(){
  if(!running)return;raf=requestAnimationFrame(draw);if(!c)return;
  let cur=null;while(vq.length&&vq[0].t<=c.currentTime)cur=vq.shift();
  if(cur&&ui.beats){ui.beats.classList.toggle("gap",cur.gapped);
    [...ui.beats.children].forEach((b,i)=>b.classList.toggle("hit",i===cur.beat))}
  if(ui.status){let s="";if(M.trOn){s=M.bpm===M.trTarget?(M.trAt==="restart"?"At the target. It starts again from "+startBpm+" bpm next step.":"At the target: holding "+M.trTarget+" bpm."):
      M.trBy==="bars"?("Next +"+M.trStep+" bpm in "+(M.trEvery-(bar%M.trEvery))+" bar"+(M.trEvery-(bar%M.trEvery)===1?"":"s")):("Next +"+M.trStep+" bpm in "+Math.max(0,Math.ceil(M.trEvery-(c.currentTime-lastStep)))+" s")}
    if(M.timer&&endAt){const left=Math.max(0,Math.ceil(endAt-c.currentTime));s=(s?s+" · ":"")+Math.floor(left/60)+":"+String(left%60).padStart(2,"0")+" left"}
    if(M.gapOn)s=(s?s+" · ":"")+(((bar%(M.gapPlay+M.gapMute))>=M.gapPlay)?"Silent bars: keep going":"Gap click: "+M.gapPlay+" on, "+M.gapMute+" off");
    ui.status.textContent=s||"Bar "+(bar+1)}
}
function start(){
  playerStop();c=audio();if(!c){if(ui.status)ui.status.textContent="Sound isn't available in this browser.";return}
  out=c.createGain();out.gain.value=M.vol;out.connect(c.destination);
  beat=0;subI=0;bar=0;vq=[];nextT=c.currentTime+0.08;startBpm=M.bpm;lastStep=c.currentTime;endAt=M.timer?nextT+M.timer:0;
  clearInterval(timerId);timerId=setInterval(sched,25);running=true;wakeOn();cancelAnimationFrame(raf);draw();renderState();
}
function halt(){clearInterval(timerId);timerId=null;running=false;cancelAnimationFrame(raf);
  if(out){try{out.gain.setValueAtTime(0,c.currentTime);const o=out;setTimeout(()=>{try{o.disconnect()}catch(e){}},80)}catch(e){}out=null}
  try{if(typeof keep!=="undefined"&&keep&&!(typeof mode!=="undefined"&&mode))keep.pause()}catch(e){}
  if(!counter.running)wakeOff();if(ui.beats){ui.beats.classList.remove("gap");[...ui.beats.children].forEach(b=>b.classList.remove("hit"))}
  if(M.trOn&&startBpm!==M.bpm&&ui.status)ui.status.textContent="Stopped at "+M.bpm+" bpm (started at "+startBpm+").";else if(ui.status)ui.status.textContent="";
  renderState()}
function finish(){const t=c.currentTime+0.02;tick(t,2);tick(t+0.18,2);tick(t+0.36,2);halt();if(ui.status)ui.status.textContent="Time. "+(M.timer>=60?M.timer/60+" minute"+(M.timer>60?"s":""):M.timer+" seconds")+" done.";if(onEnd){const f=onEnd;onEnd=null;f()}}
function setBpm(n,fromTrainer){M.bpm=Math.max(30,Math.min(300,Math.round(n)));if(!fromTrainer)startBpm=M.bpm;
  if(ui.bpm)ui.bpm.firstChild.textContent=M.bpm;if(ui.slider)ui.slider.value=M.bpm;save()}
let taps=[];
function tap(){const t=performance.now();if(taps.length&&t-taps[taps.length-1]>2000)taps=[];taps.push(t);if(taps.length>5)taps.shift();
  if(taps.length>=2){const d=(taps[taps.length-1]-taps[0])/(taps.length-1);setBpm(60000/d)}}

// ---------------- one-minute change counter ----------------
const counter={running:false,n:0,end:0,id:null,last:null,secs:60};
function counterStart(){counter.n=0;counter.running=true;counter.end=performance.now()+counter.secs*1000;wakeOn();
  const c2=audio();if(c2){const g=c2.createGain();g.connect(c2.destination);const o=c2.createOscillator();o.frequency.value=1320;o.connect(g);
    const t=c2.currentTime+0.02;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.4,t+0.005);g.gain.exponentialRampToValueAtTime(0.001,t+0.15);o.start(t);o.stop(t+0.2)}
  clearInterval(counter.id);counter.id=setInterval(counterTick,100);renderCounter()}
function counterTick(){const left=counter.end-performance.now();if(left<=0){counterDone();return}if(ui.cTime)ui.cTime.textContent=Math.ceil(left/1000)+" s"}
function counterDone(){clearInterval(counter.id);counter.running=false;counter.last={n:counter.n,secs:counter.secs,at:Date.now()};
  const c2=audio();if(c2){const g=c2.createGain();g.connect(c2.destination);[0,0.2].forEach(d=>{const o=c2.createOscillator();o.frequency.value=1760;o.connect(g);const t=c2.currentTime+0.02+d;g.gain.setValueAtTime(0.4,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.15);o.start(t);o.stop(t+0.16)})}
  if(!running)wakeOff();renderCounter();if(T.onCount)T.onCount(counter.last)}
function counterHit(){if(!counter.running)return;counter.n++;if(ui.cN)ui.cN.textContent=counter.n}

// ---------------- tuner ----------------
const TUNINGS={standard:{name:"Standard (E A D G B E)",m:[40,45,50,55,59,64]},dropd:{name:"Dropped D (D A D G B E)",m:[38,45,50,55,59,64]},
  dadgad:{name:"DADGAD",m:[38,45,50,55,57,62]},openg:{name:"Open G (D G D G B D)",m:[38,43,50,55,59,62]}};
const NOTE=["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"];
const TU=Object.assign({tuning:"standard",a4:440,mode:"pluck"},LS.get("tuner",{}));
let tunerNodes=[],repeatId=null,tunerOn=-1;
function freq(m){return TU.a4*Math.pow(2,(m-69)/12)}
const ksCache=new Map();
function ksBuffer(c2,f){ // Karplus-Strong: a noise burst through a delay line of N samples with a two-point average.
  const sr=c2.sampleRate,N=Math.max(8,Math.floor(sr/f-0.5)),key=sr+":"+N;
  let buf=ksCache.get(key);
  if(!buf){const len=Math.floor(sr*3.5);buf=c2.createBuffer(1,len,sr);const d=buf.getChannelData(0);
    let prev=0;for(let i=0;i<N;i++){const r=Math.random()*2-1;d[i]=(r+prev)*0.5;prev=r} // softened pick
    const decay=f<120?0.9985:0.997;
    for(let i=N;i<len;i++)d[i]=decay*0.5*(d[i-N]+(i-N-1>=0?d[i-N-1]:0));
    ksCache.set(key,buf)}
  return {buf,rate:f*(N+0.5)/sr}; // the averaged loop's period is N+0.5 samples; playbackRate makes the pitch exact
}
function tunerStop(){clearInterval(repeatId);repeatId=null;tunerNodes.forEach(n=>{try{n.stop()}catch(e){}});tunerNodes=[];tunerOn=-1;
  if(!running&&!counter.running)wakeOff();renderTuner()}
function pluckString(i){const c2=audio();if(!c2)return;const m=TUNINGS[TU.tuning].m[i],f=freq(m);
  const {buf,rate}=ksBuffer(c2,f),s=c2.createBufferSource(),g=c2.createGain(),lp=c2.createBiquadFilter();
  s.buffer=buf;s.playbackRate.value=rate;lp.type="lowpass";lp.frequency.value=Math.min(6000,f*14);s.connect(lp);lp.connect(g);g.connect(c2.destination);
  const t=c2.currentTime+0.01;g.gain.setValueAtTime(0.9,t);g.gain.setValueAtTime(0.9,t+2.6);g.gain.linearRampToValueAtTime(0,t+3.3);s.start(t);s.stop(t+3.4);tunerNodes.push(s)}
function droneString(i){const c2=audio();if(!c2)return;const f=freq(TUNINGS[TU.tuning].m[i]);
  const o=c2.createOscillator(),o2=c2.createOscillator(),g=c2.createGain(),g2=c2.createGain(),lp=c2.createBiquadFilter();
  o.type="triangle";o.frequency.value=f;o2.type="sine";o2.frequency.value=f*2;g2.gain.value=0.35;lp.type="lowpass";lp.frequency.value=2400;
  o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(c2.destination);const t=c2.currentTime+0.01;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.32,t+0.08);o.start(t);o2.start(t);tunerNodes.push(o,o2)}
function tunerPlay(i){playerStop();if(running)halt();tunerStop();tunerOn=i;wakeOn();
  if(TU.mode==="drone")droneString(i);else{pluckString(i);if(TU.mode==="repeat")repeatId=setInterval(()=>pluckString(i),2600)}renderTuner()}
function playAll(){playerStop();if(running)halt();tunerStop();let k=0;const order=[0,1,2,3,4,5];
  const go=()=>{if(k>=order.length){tunerOn=-1;renderTuner();return}tunerOn=order[k];renderTuner();pluckString(order[k]);k++};go();repeatId=setInterval(go,1500)}

// ---------------- UI ----------------
const ui={};
function numIn(id,val,min,max,on){return el("input",{type:"number",id,value:val,min,max,inputmode:"numeric",onchange:e=>{let v=+e.target.value;if(!isFinite(v))v=min;v=Math.max(min,Math.min(max,v));e.target.value=v;on(v);save()}})}
function selIn(id,opts,val,on){const s=el("select",{id},opts.map(([v,t])=>el("option",{value:v,selected:String(v)===String(val)},t)));s.onchange=()=>{on(s.value);save()};return s}
function chk(id,val,on,label){const i=el("input",{type:"checkbox",id,checked:val,onchange:e=>{on(e.target.checked);save();renderState()}});return el("label",{for:id},i,label)}
function seg(label,opts,val,on){const g=el("div",{class:"seg",role:"group","aria-label":label});
  opts.forEach(([v,t,aria])=>g.append(el("button",{type:"button","aria-pressed":String(String(v)===String(val)),"aria-label":aria||null,onclick:e=>{on(v);[...g.children].forEach(b=>b.setAttribute("aria-pressed",String(b===e.currentTarget)));save()}},t)));return g}
function beatsUI(){ui.beats.replaceChildren(...Array.from({length:M.beats},(_,i)=>el("button",{type:"button",class:(i===0&&M.accent?"acc ":"")+(M.muted.includes(i)?"mute":""),
  "aria-label":"Beat "+(i+1)+(M.muted.includes(i)?", muted":"")+". Tap to "+(M.muted.includes(i)?"unmute":"mute"),onclick:()=>{M.muted=M.muted.includes(i)?M.muted.filter(x=>x!==i):[...M.muted,i];save();beatsUI()}},i+1)))}
function renderState(){if(ui.go){ui.go.textContent=running?"Stop":"Start";ui.go.classList.toggle("primary",true)}
  if(ui.trBox)ui.trBox.disabled=!M.trOn;if(ui.gapBox)ui.gapBox.disabled=!M.gapOn}
function renderCounter(){if(!ui.cBtn)return;ui.cN.textContent=counter.running?counter.n:(counter.last?counter.last.n:0);
  ui.cTime.textContent=counter.running?Math.ceil((counter.end-performance.now())/1000)+" s":(counter.last?"changes in "+counter.last.secs+" s":"Ready");
  ui.cStart.textContent=counter.running?"Stop":"Start "+counter.secs+" s";ui.cBtn.disabled=!counter.running}
function renderTuner(){if(!ui.strings)return;const t=TUNINGS[TU.tuning];
  ui.strings.replaceChildren(...t.m.map((m,i)=>el("button",{type:"button",class:i===tunerOn?"on":"","aria-pressed":String(i===tunerOn),
    "aria-label":"String "+(6-i)+", "+NOTE[m%12]+(Math.floor(m/12)-1),onclick:()=>i===tunerOn&&TU.mode!=="pluck"?tunerStop():tunerPlay(i)},
    el("b",null,NOTE[m%12]),el("span",null,(6-i)+" · "+freq(m).toFixed(1)+" Hz"))));
  if(ui.tStop)ui.tStop.disabled=tunerOn<0&&!repeatId}

function mount(root){
  if(root.dataset.mounted)return;root.dataset.mounted="1";
  // metronome
  ui.bpm=el("div",{class:"bpm",role:"status","aria-live":"off"},String(M.bpm),el("small",null,"beats per minute"));
  ui.slider=el("input",{type:"range",min:30,max:260,value:M.bpm,"aria-label":"Tempo",oninput:e=>setBpm(+e.target.value)});
  ui.beats=el("div",{class:"mbeats","aria-label":"Beats in the bar. Tap a beat to mute it."});beatsUI();
  ui.go=el("button",{type:"button",class:"primary bigbtn",onclick:()=>running?halt():start()},"Start");
  ui.status=el("p",{class:"tstatus",role:"status"});
  ui.trBox=el("fieldset",{},el("legend",null,"Speed trainer"),
    el("div",{class:"inline"},"Raise by",numIn("trStep",M.trStep,-20,40,v=>M.trStep=v),"bpm every",numIn("trEvery",M.trEvery,1,120,v=>M.trEvery=v),
      selIn("trBy",[["bars","bars"],["seconds","seconds"]],M.trBy,v=>M.trBy=v)),
    el("div",{class:"inline"},"up to",numIn("trTarget",M.trTarget,30,300,v=>M.trTarget=v),"bpm, then",
      selIn("trAt",[["hold","hold there"],["restart","start again"]],M.trAt,v=>M.trAt=v)));
  ui.gapBox=el("fieldset",{},el("legend",null,"Gap click"),el("div",{class:"inline"},"Play",numIn("gapPlay",M.gapPlay,1,16,v=>M.gapPlay=v),"bars, then silent for",numIn("gapMute",M.gapMute,1,16,v=>M.gapMute=v)),
    el("p",{class:"note",style:"margin:0"},"Keep playing through the silent bars. If you land with the click when it comes back, your pulse is steady."));
  const metro=el("section",{class:"panel metro","aria-labelledby":"mH"},
    el("div",{class:"between"},el("h2",{id:"mH"},"Metronome"),el("button",{type:"button",class:"btn small",onclick:tap},"Tap tempo")),
    el("div",{class:"bpmrow"},el("button",{type:"button","aria-label":"Slower",onclick:()=>setBpm(M.bpm-(M.bpm>120?2:1))},"−"),ui.bpm,el("button",{type:"button","aria-label":"Faster",onclick:()=>setBpm(M.bpm+(M.bpm>=120?2:1))},"+")),
    ui.slider,ui.beats,ui.go,ui.status,
    el("div",{class:"mgrid"},
      el("fieldset",{},el("legend",null,"Bar and sound"),
        el("div",{class:"inline"},"Beats per bar",selIn("mBeats",[1,2,3,4,5,6,7,8,9,12].map(n=>[n,n]),M.beats,v=>{M.beats=+v;M.muted=M.muted.filter(x=>x<M.beats);beatsUI()})),
        el("div",{class:"inline"},"Clicks per beat",seg("Clicks per beat",[[1,"1"],[2,"2"],[3,"3"],[4,"4"]],M.sub,v=>M.sub=+v)),
        el("div",{class:"inline"},selIn("mSound",[["click","Click"],["wood","Woodblock"],["beep","Beep"]],M.sound,v=>M.sound=v),chk("mAcc",M.accent,v=>{M.accent=v;beatsUI()},"Accent beat 1")),
        el("div",{class:"inline"},"Timer",selIn("mTimer",[[0,"Off"],[30,"30 s"],[60,"60 s"],[120,"2 min"],[300,"5 min"],[600,"10 min"]],M.timer,v=>M.timer=+v))),
      el("div",{class:"stack"},chk("trOn",M.trOn,v=>M.trOn=v,"Speed up as I play"),ui.trBox,chk("gapOn",M.gapOn,v=>M.gapOn=v,"Gap click"),ui.gapBox)),
    el("p",{class:"note",style:"margin:0"},"For 6/8 jigs, set 2 beats per bar and 3 clicks per beat, with the tempo in dotted quarters, the same way the play-along counts them."));
  // counter
  ui.cN=el("span",{class:"tapcount"},"0");ui.cTime=el("span",{class:"muted"},"Ready");
  ui.cStart=el("button",{type:"button",class:"btn",onclick:()=>counter.running?counterDone():counterStart()},"Start 60 s");
  ui.cBtn=el("button",{type:"button",class:"primary bigbtn",disabled:true,onclick:counterHit},"Clean change: tap");
  const count=el("section",{class:"panel stack","aria-labelledby":"cH"},el("div",{class:"between"},el("h2",{id:"cH"},"One-minute changes"),ui.cStart),
    el("p",{class:"lede"},"Start the timer, then change between the two chords as fast as you can cleanly. Tap the big button (or press Enter) for every change where all the strings ring."),
    el("div",{class:"inline",style:"gap:12px;align-items:baseline"},ui.cN,ui.cTime),ui.cBtn);
  document.addEventListener("keydown",e=>{if(counter.running&&(e.key==="Enter"||e.code==="Space")&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)){e.preventDefault();counterHit()}});
  // tuner
  ui.strings=el("div",{class:"strings"});
  ui.tStop=el("button",{type:"button",class:"btn",onclick:tunerStop},"Stop");
  const tuner=el("section",{class:"panel stack","aria-labelledby":"tH"},
    el("div",{class:"between"},el("h2",{id:"tH"},"Tuning notes"),el("div",{class:"btnrow"},el("button",{type:"button",class:"btn",onclick:playAll},"Play all six"),ui.tStop)),
    el("div",{class:"inline"},selIn("tTuning",Object.entries(TUNINGS).map(([k,v])=>[k,v.name]),TU.tuning,v=>{TU.tuning=v;LS.set("tuner",TU);tunerStop()}),
      seg("Sound",[["pluck","Pluck"],["repeat","Repeat"],["drone","Drone"]],TU.mode,v=>{TU.mode=v;LS.set("tuner",TU);tunerStop()}),
      el("label",{class:"inline small",for:"tA4"},"A =",selIn("tA4",[438,439,440,441,442,443,444].map(n=>[n,n+" Hz"]),TU.a4,v=>{TU.a4=+v;LS.set("tuner",TU);ksCache.clear();tunerStop()}))),
    ui.strings,
    el("details",null,el("summary",null,"How to tune by ear"),el("div",{class:"stack small",style:"margin-top:8px"},
      el("p",null,"Tap a string's button, then play that open string while the note sounds. Drone holds the note so you can listen as long as you need; Repeat plucks it every few seconds."),
      el("p",null,"If you hear a slow wobble (\"beats\"), the two notes are close but not equal. Turn the peg slowly: the wobble gets slower as you get closer and stops when you're in tune. If it speeds up, turn the other way."),
      el("p",null,"Tune up to the note: if you're sharp, go below it first and come back up. The string holds its pitch better."),
      el("p",null,"Dropped D is for the week 37 dropped D module and Fei Ho's Wild Mountain Thyme (#58). DADGAD and Open G are here for year 2."))));
  root.append(metro,count,tuner);renderState();renderCounter();renderTuner();
}

const T=window.BBtools={mount,
  metro:{set(o){if(o.bpm)setBpm(o.bpm);if(o.timer!=null){M.timer=o.timer;const s=document.getElementById("mTimer");if(s)s.value=String(o.timer)}
      if(o.beats){M.beats=o.beats;M.muted=[];const s=document.getElementById("mBeats");if(s)s.value=String(o.beats);if(ui.beats)beatsUI()}
      if(o.sub){M.sub=o.sub}save()},
    start,stop:halt,get running(){return running},get bpm(){return M.bpm},onEnd(f){onEnd=f}},
  counter:{get last(){return counter.last},stop(){if(counter.running)counterDone()}},
  tuner:{stop:tunerStop},
  stopAll(){if(running)halt();tunerStop();if(counter.running)counterDone()},
  onCount:null,wakeOn,wakeOff};
})();
