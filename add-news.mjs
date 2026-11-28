// Connects the news page to the existing website. Safe to run more than once.
import { readFileSync, writeFileSync } from 'node:fs'

let app = readFileSync('src/App.jsx', 'utf8')
if (!app.includes('./pages/News.jsx')) {
  const edit = (pattern, text) => {
    if (!pattern.test(app)) throw new Error(`Could not update src/App.jsx (${pattern}). Nothing was changed.`)
    app = app.replace(pattern, text)
  }
  edit(/import ContactLinks[^\n]*\n/, (m) => `${m}import { NewsList, NewsArticle } from './pages/News.jsx'\n`)
  edit(/\[\s*(['"])\/\1,\s*(['"])Home\2\s*\],/, (m) => `${m} ['/news', 'News'],`)
  edit(/<Route path=(['"])\/about\1/, (m) =>
    `<Route path="/news" element={<NewsList />} />\n          <Route path="/news/:id" element={<NewsArticle />} />\n          ${m}`)
}

const marker = '/* news page */'
let css = readFileSync('src/styles.css', 'utf8')
if (!css.includes(marker)) css += `
${marker}
.news-card img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 4px; }
.news-card h3 a { color: inherit; text-decoration: none; }
.share { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 16px; }
.share a, .share button { display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 50%; background: var(--navy); color: #fff; font-size: 1.1rem; cursor: pointer; }
.share a:hover, .share button:hover { background: var(--blue); color: var(--gold); }
.story { max-width: 820px; }
.story img { display: block; width: 100%; height: auto; margin: 20px 0; border-radius: 6px; }
.story-body { white-space: pre-line; overflow-wrap: anywhere; }
`

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
pkg.scripts.build = 'vite build && node scripts/share-pages.mjs'

writeFileSync('src/App.jsx', app)
writeFileSync('src/styles.css', css)
writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n')
console.log('News page added.')
