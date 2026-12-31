/* Writes one finished HTML file per page, plus sitemap.xml and robots.txt. Run: cd tools && npm i && node build.mjs */
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import crypto from 'crypto'; import { transformSync } from 'esbuild';
const root = path.resolve(import.meta.dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
/* one small stylesheet and one small script, named by their content so browsers can keep them for good */
const CSS = ['site','smooth','kota','deck','topnav','house3d','glass','clean'].map(f => `css/${f}.css`), JS = ['data.js', 'overrides.js', 'seo.js', 'pages.js', 'app.js', 'vendor/lenis.min.js', 'smooth.js', 'kota.js', 'deck.js', 'topnav.js', 'marquee.js', 'stats.js', 'booth3d.js', 'promo.js'].map(f => 'js/' + f);
fs.rmSync(path.join(root, 'dist'), { recursive:true, force:true }); fs.mkdirSync(path.join(root, 'dist'));
const pack = (list, ext, join) => { const { code } = transformSync(list.map(rd).join(join), { loader:ext, minify:true, minifyIdentifiers:ext === 'css', target:['es2019','safari14','chrome90'], legalComments:'none' }); const f = `/dist/site.${crypto.createHash('sha1').update(code).digest('hex').slice(0, 10)}.${ext}`; fs.writeFileSync(path.join(root, f), code); return f; };
// the styles go straight into each page, which saves a round trip before anything can be drawn
const css = transformSync(CSS.map(rd).join('\n'), { loader:'css', minify:true, target:['safari14','chrome90'], legalComments:'none' }).code.replace(/\.\.\/assets\//g, '/assets/').replace(/<\//g, '<\\/').trim(), js = pack(JS, 'js', '\n;');
const els = {}, el = k => els[k] ||= { innerHTML:'', addEventListener(){} };
const ctx = { window:{}, document:{ documentElement:{ classList:{ add(){} } }, querySelector:el, querySelectorAll:() => [] }, console };
vm.runInNewContext(['data','overrides','seo','pages'].map(f => rd(`js/${f}.js`)).join('\n;') + '\n;renderChrome(); globalThis.X = {DATA,NAV,PAGES,SEO,GAL_CATS,SITE};', ctx);
const { DATA, NAV, PAGES, SEO, GAL_CATS, SITE } = ctx.X, tpl = rd('tools/template.html');
const q = s => String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const page = p => { const [a, b] = p.split('/').filter(Boolean); return !a ? PAGES.home() : a==='work' && b ? PAGES.case(b) : a==='services' && b ? PAGES.service(b) : (PAGES[a] || PAGES.notfound)(); };
function write(p, file){
  const m = SEO.get(p), found = !!m.url;
  const head = `<title>${q(m.title)}</title>
${found ? `<meta name="description" content="${q(m.desc)}">
<link rel="canonical" href="${m.url}">
<meta name="robots" content="index,follow,max-image-preview:large">` : '<meta name="robots" content="noindex">'}
<meta property="og:site_name" content="Opus Communications">
<meta property="og:locale" content="en_US">
<meta property="og:type" content="website">
<meta property="og:title" content="${q(m.title)}">
<meta property="og:description" content="${q(m.desc)}">
<meta property="og:url" content="${m.url || SITE + '/'}">
<meta property="og:image" content="${m.image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ '@context':'https://schema.org', '@graph':m.graph }).replace(/</g,'\\u003c')}</script>`;
  const fill = { HEAD:head, NAV:NAV.map(([h,l]) => `<a class="btn3d${p.startsWith(h) ? ' is-on' : ''}" href="${h}"${p.startsWith(h) ? ' aria-current="page"' : ''}>${l}</a>`).join(''), MENU:els['#menuNav'].innerHTML, PATH:found ? p : '404', MAIN:page(p).html, FOOTER:els['#footer'].innerHTML };
  const out = tpl.replace(/<!--(HEAD|NAV|MENU|PATH|MAIN|FOOTER)-->/g, (_, k) => fill[k]).replace('%CSS%', () => css).replace('%JS%', js);
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive:true }); fs.writeFileSync(path.join(root, file), out);
}
for(const d of ['work','services']) fs.rmSync(path.join(root, d), { recursive:true, force:true });
const all = SEO.paths(); all.forEach(p => write(p, p === '/' ? 'index.html' : p.slice(1) + '.html')); write('/404', '404.html');
const day = new Date().toISOString().slice(0, 10), abs = u => q(u.startsWith('http') ? u : SITE + u);
const imgs = p => { const h = page(p).html, s = new Set(); for(const m of h.matchAll(/<img src="([^"]+)" alt="[^"]+"/g)) if(!/clients\/|logo-white/.test(m[1])) s.add(m[1].replace(/&amp;/g,'&')); return [...s].slice(0, 300); };
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${all.map(p => `<url><loc>${SITE}${p}</loc><lastmod>${day}</lastmod>${imgs(p).map(u => `<image:image><image:loc>${abs(u)}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
for(const p of all){ const m = SEO.get(p); console.log(String(m.title.length).padStart(3), String(m.desc.length).padStart(4), p); }
