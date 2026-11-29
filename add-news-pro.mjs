// Upgrades the news page with search, categories, rich formatting and animated cards.
// Requires: npm install framer-motion react-markdown remark-gfm remark-breaks fuse.js
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'

writeFileSync('src/pages/News.jsx', readFileSync(new URL('./src_pages_News.jsx', import.meta.url)))

let css = readFileSync('src/styles.css', 'utf8')
if (!css.includes('/* news search */')) {
  css = css.replace(
    /\.story-body\s*{\s*white-space:\s*pre-line;\s*overflow-wrap:\s*anywhere;\s*}/,
    '.story-body { overflow-wrap: anywhere; }'
  )
  css += `
/* news search */
.news-toolbar { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; margin-bottom: 24px; }
.news-toolbar input[type="search"] { flex: 1; min-width: 200px; padding: 10px 14px; border: 1px solid #cfd6e4; border-radius: 6px; background: var(--surface); color: var(--ink); font: inherit; }
.pills { display: flex; flex-wrap: wrap; gap: 8px; }
.pill { padding: 6px 14px; border: 1px solid var(--blue); border-radius: 999px; background: none; color: var(--blue); font-size: .85rem; cursor: pointer; }
.pill.active, .pill:hover { background: var(--blue); color: #fff; }
.tag { display: inline-block; margin: 4px 0; padding: 2px 10px; border-radius: 999px; background: var(--gold); color: var(--navy); font-size: .75rem; font-weight: 700; text-transform: uppercase; }
.story-body :first-child { margin-top: 0; }
.story-body h1, .story-body h2, .story-body h3 { color: var(--heading); margin: 28px 0 10px; }
.story-body p { margin: 0 0 16px; }
.story-body a { color: var(--blue); }
.story-body img { display: block; width: 100%; height: auto; margin: 20px 0; border-radius: 6px; }
.story-body ul, .story-body ol { padding-left: 22px; margin: 0 0 16px; }
.story-body blockquote { margin: 0 0 16px; padding: 10px 18px; border-left: 4px solid var(--gold); background: var(--bg); color: var(--ink-soft); }
`
  writeFileSync('src/styles.css', css)
}

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
let changed = false
for (const [dep, ver] of Object.entries({
  'framer-motion': '^12.0.0',
  'react-markdown': '^9.0.0',
  'remark-gfm': '^4.0.0',
  'remark-breaks': '^4.0.0',
  'fuse.js': '^7.0.0',
})) {
  if (!pkg.dependencies[dep]) { pkg.dependencies[dep] = ver; changed = true }
}
if (changed) writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n')

console.log('News page upgraded with search, categories, rich formatting and animation.')
