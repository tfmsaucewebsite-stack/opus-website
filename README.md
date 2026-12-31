# opusbd.com
Text and images: `js/data.js`, `js/overrides.js`. Page layouts: `js/pages.js`. Titles, descriptions, structured data: `js/seo.js`. Shared shell: `tools/template.html`.
After any change to these, run `cd tools && npm i && node build.mjs` and commit the generated `.html`, `sitemap.xml` and `robots.txt`. CSS and JS are bundled into `dist/` with content-based names. After changing photos run `python3 tools/thumbs.py`.
