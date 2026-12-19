// Browser test harness: serves the built app with a FAKE claude.ai runtime (an in-memory db kept in localStorage,
// so it survives a reload like the real store). It tests the app's own logic only: it says nothing about whether
// the real claude.ai store or any agent can reach the data. Synthetic data only.
// Run: node app/tests/harness.mjs   then open http://localhost:8766/
//   ?mode=local      no claude runtime (the app's browser-only fallback)
//   ?fail=bandmate   writes to bandmate/* fail (the practice log still saves)
//   ?fail=all        every write fails
//   window.__fake.setFail("bandmate"|"all"|"") switches failure mode live; window.__fake.dump() shows the store.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), app = path.join(here, "..");
// The same skeleton the artifact host adds (copied from serve.mjs), including its [hidden] rule.
const SKELETON = '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>';
const FAKE = `<script>
(function(){
const q=new URLSearchParams(location.search);if(q.get("mode")==="local")return;
let fail=q.get("fail")||"";const KEY="fakedb";
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}};let store=load();
const save=()=>localStorage.setItem(KEY,JSON.stringify(store));
const subs=[];let n=0;
const err=(code,msg)=>Object.assign(new Error(msg||code),{code});
function check(p){if(fail==="all"||(fail==="bandmate"&&p.startsWith("bandmate/")))throw err("unavailable","fake store is down")}
const snapDoc=p=>({exists:p in store,id:p.split("/").pop(),data:()=>store[p]?JSON.parse(JSON.stringify(store[p])):undefined,metadata:{fromCache:false,hasPendingWrites:false}});
function colDocs(c,o){let ds=Object.keys(store).filter(k=>k.startsWith(c+"/")&&k.split("/").length===c.split("/").length+1).map(k=>({id:k.split("/").pop(),data:()=>JSON.parse(JSON.stringify(store[k])),_v:store[k]}));
  if(o&&o.field)ds.sort((a,b)=>(o.dir==="desc"?-1:1)*((a._v[o.field]||0)-(b._v[o.field]||0)));if(o&&o.lim)ds=ds.slice(0,o.lim);return {docs:ds,size:ds.length,metadata:{fromCache:false,hasPendingWrites:false}}}
function notify(){subs.forEach(s=>setTimeout(()=>s.fn(s.doc?snapDoc(s.doc):colDocs(s.col,s.o)),5))}
const db={
  doc:p=>({set:async v=>{await new Promise(r=>setTimeout(r,20));check(p);store[p]=JSON.parse(JSON.stringify(v));save();notify()},
    ["delete"]:async()=>{await new Promise(r=>setTimeout(r,20));check(p);const k=p;store=Object.fromEntries(Object.entries(store).filter(([x])=>x!==k));save();notify()},
    get:async()=>snapDoc(p),onSnapshot:(fn,e)=>{subs.push({doc:p,fn});setTimeout(()=>fn(snapDoc(p)),5);return ()=>{}}}),
  collection:c=>{const mk=o=>({orderBy:(f,d)=>mk(Object.assign({},o,{field:f,dir:d})),limit:l=>mk(Object.assign({},o,{lim:l})),
    onSnapshot:(fn,e)=>{subs.push({col:c,o,fn});setTimeout(()=>fn(colDocs(c,o)),5);return ()=>{}},
    add:async v=>{await new Promise(r=>setTimeout(r,20));check(c);const id="fake"+Date.now().toString(36)+(n++);store[c+"/"+id]=JSON.parse(JSON.stringify(v));save();notify();return {id}}});return mk({})}};
window.claude={use:async name=>name==="db"?db:null};
window.__fake={setFail:f=>{fail=f},dump:()=>JSON.parse(JSON.stringify(store)),reset:()=>{store={};save()}};
})();
</script>`;
const port = +(process.env.PORT || 8766);
// Optional page to serve, e.g. ../private/practice.html for the private build (default: dist).
const PAGE = process.argv[2] ? path.resolve(process.argv[2]) : path.join(app, "dist/practice.html");
http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(SKELETON + FAKE + fs.readFileSync(PAGE, "utf8") + "</body></html>");
    return;
  }
  // Local-only test helper: the git-ignored book PDF, so the book viewer can be tested. Never committed or published.
  const pdf = path.join(app, "..", "private/hatfield-rhythm-manual.pdf");
  if (url === "/__private/book.pdf" && fs.existsSync(pdf)) {
    res.writeHead(200, { "content-type": "application/pdf" });
    res.end(fs.readFileSync(pdf));
    return;
  }
  res.writeHead(404); res.end();
}).listen(port, () => console.log("Test harness at http://localhost:" + port));
