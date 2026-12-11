// Local preview of the built app: wraps dist/practice.html in the same skeleton the artifact host adds,
// and serves sheets/, vendor/ and the private book PDF (books/) from the repo. Without claude.ai the app saves to localStorage.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "..");
const SKELETON = '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>';
const TYPES = { ".js": "text/javascript", ".png": "image/png", ".gif": "image/gif", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".html": "text/html", ".pdf": "application/pdf" };
const port = +(process.env.PORT || 8765);
http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/" || url === "/index.html") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(SKELETON + fs.readFileSync(path.join(here, "dist/practice.html"), "utf8") + "</body></html>");
    return;
  }
  // books/ is served from the git-ignored private/ folder, the same path the published artifact uses.
  const file = url.startsWith("/books/hatfield.pdf") ? path.join(root, "private/hatfield-rhythm-manual.pdf") : path.join(root, url);
  if (!file.startsWith(path.join(root, "sheets")) && !file.startsWith(path.join(root, "vendor")) && !file.startsWith(path.join(root, "private"))) { res.writeHead(404); res.end(); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(buf);
  });
}).listen(port, () => console.log("Preview at http://localhost:" + port));
