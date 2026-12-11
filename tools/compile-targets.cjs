// Run with Node.js and Chrome installed. Downloads the pinned MindAR compiler
// into a temporary directory; writes only assets/three-cards.mind to the project.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'cat-target-compiler-'));
const fetched = new Set();
async function download(name) {
  if (fetched.has(name)) return;
  fetched.add(name);
  const response = await fetch('https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/' + name);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  const source = await response.text();
  fs.writeFileSync(path.join(temp, name), source);
  const imports = [...source.matchAll(/["']\.\/([^"']+\.js)["']/g)].map(m => m[1]);
  await Promise.all(imports.map(download));
}
async function main() {
  await download('mindar-image.prod.js');
  console.log('Compiler downloaded:', fetched.size, 'modules');
  const html = `<!doctype html><script type="module">
    import {Compiler} from '/compiler/mindar-image.prod.js';
    try {
      const compiler = new Compiler();
      const images = await Promise.all(['cat-card.png','item-card.png','third-cat-card.png'].map(name => new Promise((resolve,reject) => {
        const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = '/assets/' + name;
      })));
      await compiler.compileImageTargets(images, progress => {
        const step = Math.floor(progress / 10) * 10;
        if (step !== window.lastStep) { window.lastStep = step; fetch('/progress', {method:'POST',body:String(step)}); }
      });
      const buffer = compiler.exportData();
      const verified = new Compiler().importData(buffer);
      if (verified.length !== 3) throw new Error('Expected three targets');
      await fetch('/result', {method:'POST',body:buffer});
    } catch (error) { await fetch('/error', {method:'POST',body:String(error.stack || error)}); }
  </script>`;
  let browser;
  const server = http.createServer((req, res) => {
    if (req.method === 'POST') {
      const chunks = [];
      req.on('data', chunk => chunks.push(chunk));
      req.on('end', () => {
        const body = Buffer.concat(chunks);
        res.end('ok');
        if (req.url === '/progress') console.log('Compile:', body.toString() + '%');
        if (req.url === '/result' || req.url === '/error') {
          if (req.url === '/result') {
            fs.writeFileSync(path.join(root, 'assets/three-cards.mind'), body);
            console.log('Verified 3 targets. Saved', body.length, 'bytes');
          } else { console.error(body.toString()); process.exitCode = 1; }
          browser.kill(); server.close(); clearTimeout(timeout);
        }
      });
      return;
    }
    if (req.url === '/') { res.setHeader('Content-Type', 'text/html'); res.end(html); return; }
    const name = path.basename(req.url);
    const file = req.url.startsWith('/compiler/') ? path.join(temp, name) : path.join(root, 'assets', name);
    if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.setHeader('Content-Type', name.endsWith('.js') ? 'text/javascript' : 'image/png');
    res.end(fs.readFileSync(file));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const executable = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  browser = spawn(executable, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', '--user-data-dir=' + path.join(temp, 'profile'), 'http://127.0.0.1:' + server.address().port], {windowsHide:true, stdio:'ignore'});
  const timeout = setTimeout(() => { console.error('Compilation timed out'); browser.kill(); server.close(); process.exitCode = 1; }, 600000);
  browser.on('error', error => { console.error(error); clearTimeout(timeout); server.close(); process.exitCode = 1; });
}
main().catch(error => { console.error(error); process.exitCode = 1; });
