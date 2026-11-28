// Runs after the build. Creates one small page per article so that
// WhatsApp, Telegram, X and Facebook can show its title and image.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const SITE = 'https://jundal-nabi.github.io/'
const news = JSON.parse(readFileSync('public/news.json', 'utf8'))
const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const seen = new Set()

for (const n of news) {
  if (!/^[a-z0-9-]+$/.test(n.id) || seen.has(n.id))
    throw new Error(`Bad or repeated id "${n.id}". Use unique lowercase letters, numbers and hyphens.`)
  seen.add(n.id)
  if (!n.title || !n.date) throw new Error(`Article "${n.id}" needs a title and a date.`)
  if (n.image && !existsSync(`public/${n.image}`))
    throw new Error(`Image not found: public/${n.image}`)

  const image = esc(new URL(n.image || 'logo.jpg', SITE).href)
  const url = `${SITE}news/${n.id}/`

  mkdirSync(`dist/news/${n.id}`, { recursive: true })
  writeFileSync(`dist/news/${n.id}/index.html`, `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(n.title)} | JundAlNabi</title>
<meta name="description" content="${esc(n.summary)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="JundAlNabi">
<meta property="og:title" content="${esc(n.title)}">
<meta property="og:description" content="${esc(n.summary)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(n.title)}">
<meta name="twitter:description" content="${esc(n.summary)}">
<meta name="twitter:image" content="${image}">
<script>location.replace('/#/news/${n.id}')</script>
</head>
<body><a href="/#/news/${n.id}">Read: ${esc(n.title)}</a></body>
</html>
`)
}
console.log(`Created ${news.length} share page(s).`)
