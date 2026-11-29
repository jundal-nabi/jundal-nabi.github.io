import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Home, About, Updates, Contact, NotFound } from './pages/Public.jsx'
import ContactLinks from './components/ContactLinks.jsx'
import { FaSun, FaMoon } from 'react-icons/fa6'
import { NewsList, NewsArticle } from './pages/News.jsx'

const links = [['/', 'Home'], ['/news', 'News'], ['/about', 'About'], ['/updates', 'Updates'], ['/contact', 'Contact']]

export default function App() {
  const [content, setContent] = useState(null)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme')
    if (saved) return saved
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])
  const { pathname } = useLocation()

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}content.json`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then(setContent)
      .catch(() => setError('Could not load the content. Check content.json and refresh.'))
  }, [])

  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

    useEffect(() => {
    const script = document.getElementById('goatcounter')
    const count = () => window.goatcounter?.count?.({ path: pathname })

    if (window.goatcounter?.count) count()
    else script?.addEventListener('load', count)

    return () => script?.removeEventListener('load', count)
  }, [pathname])

  if (error) return <p className="status">{error}</p>
  if (!content) return <p className="status">Loading…</p>

  const menu = links.map(([to, label]) => (
    <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>
  ))

  return (
    <>
      <header>
        <div className="container brandbar">
          <Link to="/" className="brand" onClick={() => setOpen(false)}>
                        <img className="logo" src={`${import.meta.env.BASE_URL}logo.jpg`} alt="" />
            <span>
              <strong>{content.siteName}</strong>
              <small>{content.tagline}</small>
            </span>
          </Link>
          <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>

            {theme === 'dark' ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}

          </button>
          <button className="menu-button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? '✕ Close' : '☰ Menu'}
          </button>
        </div>
        <nav className={open ? 'open' : ''}>
          <div className="container">{menu}</div>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home c={content} />} />
          <Route path="/news" element={<NewsList />} />
          <Route path="/news/:id" element={<NewsArticle />} />
          <Route path="/about" element={<About c={content} />} />
          <Route path="/updates" element={<Updates c={content} />} />
          <Route path="/contact" element={<Contact c={content} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer>
        <div className="container columns">
          <div>
                        <p>{content.intro}</p>
            <ContactLinks contact={content.contact} iconsOnly />
          </div>
          <div className="footer-links">
            <h3>Quick links</h3>
            {menu}
          </div>
        </div>
        <p className="copyright">© {new Date().getFullYear()} {content.siteName}</p>
      </footer>
    </>
  )
}