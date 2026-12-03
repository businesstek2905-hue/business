import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join, relative } from 'node:path';
import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const require = createRequire(import.meta.url);
rmSync('dist', { recursive: true, force: true });
execFileSync(process.execPath, [join(dirname(require.resolve('expo/package.json')), 'bin/cli'), 'export', '--platform', 'web'], { stdio: 'inherit' });
const htmlPath = 'dist/index.html';
const bundle = readdirSync('dist/_expo/static/js/web').find(file => file.endsWith('.js'));
const build = createHash('sha256').update(readFileSync('dist/_expo/static/js/web/' + bundle)).digest('hex').slice(0,16);
let html = readFileSync(htmlPath, 'utf8').replace('lang="en"', 'lang="tr"');
html = html.replace('</head>', `
<meta name="duyduy-build" content="${build}">
<meta name="theme-color" content="#4776E6">
<meta name="description" content="DuyDuy ile müziksel işitmeni geliştir, yetenek sınavına hazırlan.">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="DuyDuy">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/icon-180.png">
<link rel="icon" type="image/png" href="/icons/icon-192.png">
</head>`).replace('</body>', '<script>' + readFileSync('public/pwa-register.js','utf8') + '</script></body>');
writeFileSync(htmlPath, html);
mkdirSync('dist/guncel', {recursive:true});
writeFileSync('dist/guncel/index.html',html);
writeFileSync('dist/version.json',JSON.stringify({build}));
function files(dir) { return readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]); }
const staticFiles = files('dist').filter(p => !p.endsWith('metadata.json') && !p.endsWith('sw.js') && !p.endsWith('vercel.json'));
const hash = createHash('sha256');
for (const file of staticFiles.sort()) hash.update(relative('dist', file)).update(readFileSync(file));
const urls = staticFiles.map(p => '/' + relative('dist', p).split('\\').join('/'));
const worker = readFileSync('scripts/sw-template.js', 'utf8')
  .replace('__CACHE_VERSION__', hash.digest('hex').slice(0, 16))
  .replace('__PRECACHE_URLS__', JSON.stringify(urls));
writeFileSync('dist/sw.js', worker);
console.log(`DuyDuy PWA hazır: ${urls.length} çevrimdışı dosya.`);
