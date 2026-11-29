// Adds a light/dark theme toggle to the existing site. Safe to run more than once.
import { readFileSync, writeFileSync } from 'node:fs'

const edit = (file, text, pattern, replacement, label) => {
  if (!pattern.test(text)) throw new Error(`Could not find "${label}" in ${file}. Nothing was changed.`)
  return text.replace(pattern, replacement)
}

// ---- 1. index.html: set the theme before the page paints, so there's no flash ----
let html = readFileSync('index.html', 'utf8')
if (!html.includes('data-theme-init')) {
  html = edit('index.html', html, /<meta charset="UTF-8" \/>\n/,
    (m) => `${m}    <script data-theme-init>try {\n` +
      `      var t = localStorage.getItem('theme')\n` +
      `      if (!t) t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'\n` +
      `      document.documentElement.setAttribute('data-theme', t)\n` +
      `    } catch (e) {}</script>\n`, 'the charset meta tag')
  writeFileSync('index.html', html)
}

// ---- 2. src/App.jsx: the toggle button and its logic ----
let app = readFileSync('src/App.jsx', 'utf8')
if (!app.includes('FaSun')) {
  app = edit('src/App.jsx', app, /import ContactLinks[^\n]*\n/,
    (m) => `${m}import { FaSun, FaMoon } from 'react-icons/fa6'\n`, 'the ContactLinks import')

  app = edit('src/App.jsx', app, /const \[open, setOpen\] = useState\(false\)\n/,
    (m) => `${m}  const [theme, setTheme] = useState(() => {\n` +
      `    const saved = localStorage.getItem('theme')\n` +
      `    if (saved) return saved\n` +
      `    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'\n` +
      `  })\n\n` +
      `  useEffect(() => {\n` +
      `    document.documentElement.setAttribute('data-theme', theme)\n` +
      `    localStorage.setItem('theme', theme)\n` +
      `  }, [theme])\n`, 'the open/setOpen state line')

  app = edit('src/App.jsx', app, /(\s*)<button className="menu-button"/,
    (m, indent) => `${indent}<button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}` +
      ` aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>\n` +
      `${indent}  {theme === 'dark' ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}\n` +
      `${indent}</button>${m}`, 'the menu button')

  writeFileSync('src/App.jsx', app)
}

// ---- 3. src/styles.css: dark colors and the toggle button's look ----
let css = readFileSync('src/styles.css', 'utf8')
if (!css.includes('data-theme="dark"')) {
  css = edit('src/styles.css', css, /:root\s*{\s*--navy: #0a1f3c;\s*--blue: #143a66;\s*--gold: #d4a62a;\s*--bg: #f3f5f8;\s*}/,
    () => `:root {
    --navy: #0a1f3c;
    --blue: #143a66;
    --gold: #d4a62a;
    --bg: #f3f5f8;
    --surface: #ffffff;
    --ink: #1c2433;
    --ink-soft: #5b6679;
    --heading: var(--navy);
}

[data-theme="dark"] {
    --bg: #0b1220;
    --surface: #141c2e;
    --ink: #e7ecf5;
    --ink-soft: #9aa7bd;
    --blue: #2f6fc2;
    --gold: #e3bd55;
    --heading: #eef2f8;
}`, 'the :root color variables')

  css = edit('src/styles.css', css, /background: var\(--bg\);\n    color: #1c2433;/,
    () => `background: var(--bg);\n    color: var(--ink);\n    transition: background-color .2s, color .2s;`,
    'the body background and color')

  css = edit('src/styles.css', css, /article {\n    background: #fff;/,
    (m) => m.replace('#fff', 'var(--surface)'), 'the article background')

  css = edit('src/styles.css', css, /\.tiles a {\n(?:.*\n)*?    background: #fff;/,
    (m) => m.replace('#fff', 'var(--surface)'), 'the tiles background')

  css = edit('src/styles.css', css, /h2 {\n    font-family: Georgia, serif;\n    color: var\(--navy\);/,
    (m) => m.replace('var(--navy)', 'var(--heading)'), 'the h2 heading color')

  css = edit('src/styles.css', css, /article h3 {\n    margin: 4px 0;\n    color: var\(--navy\);/,
    (m) => m.replace('var(--navy)', 'var(--heading)'), 'the article h3 color')

  css = edit('src/styles.css', css, /time {\n    color: #667;/,
    () => `time {\n    color: var(--ink-soft);`, 'the time color')

  css = edit('src/styles.css', css,
    /\.contacts a,\n\.contacts li>div {\n(?:.*\n)*?    background: #fff;\n(?:.*\n)*?    color: var\(--navy\);/,
    (m) => m.replace('background: #fff;', 'background: var(--surface);').replace('color: var(--navy);', 'color: var(--heading);'),
    'the contacts card colors')

  css += `
/* theme toggle */
.theme-toggle {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 1px solid #fff6;
    border-radius: 50%;
    background: none;
    color: #fff;
    font-size: 1.1rem;
    cursor: pointer;
}
.theme-toggle:hover {
    background: #ffffff1a;
}
`
  writeFileSync('src/styles.css', css)
}

console.log('Theme toggle added.')
