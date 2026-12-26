// Runs the site on your computer while you edit it: npm run dev
// Only for previewing. The live site on GitHub doesn't use this file.
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2",
};
const RELOAD = `<script>new EventSource("/__reload").onmessage = () => location.reload();</script>`;
const pages = new Set();

const server = http.createServer((req, res) => {
  let name;
  try { name = decodeURIComponent(req.url.split("?")[0]); } catch { res.writeHead(400).end(); return; }
  if (name === "/__reload") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
    res.write("\n");
    pages.add(res);
    req.on("close", () => pages.delete(res));
    return;
  }
  const file = path.join(ROOT, name.endsWith("/") ? name + "index.html" : name);
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (error, data) => {
    if (error) { res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found: " + name); return; }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, { "Content-Type": TYPES[ext] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(ext === ".html" ? data.toString().replace("</body>", RELOAD + "\n</body>") : data);
  });
});

// Refresh the browser shortly after a file is saved
let timer;
fs.watch(ROOT, { recursive: true }, (event, name) => {
  if (name && /^(\.git|node_modules)([\\/]|$)/.test(name)) return;
  clearTimeout(timer);
  timer = setTimeout(() => pages.forEach((page) => page.write("data: reload\n\n")), 120);
});

let port = 4321;
server.on("error", (error) => {
  if (error.code !== "EADDRINUSE" || port > 4340) throw error;
  server.listen(++port, "localhost");      // that one is busy, so try the next
});
server.on("listening", () => {
  console.log(`\n  Your site is running at  http://localhost:${port}/\n\n  Save a file and the browser refreshes. Press Ctrl+C to stop.\n`);
});
server.listen(port, "localhost");
