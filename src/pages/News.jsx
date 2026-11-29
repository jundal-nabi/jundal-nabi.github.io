import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import Fuse from 'fuse.js'
import ShareButtons from '../components/ShareButtons.jsx'

const asset = (path) => `${import.meta.env.BASE_URL}${path}`
const PAGE_SIZE = 6

function useNews() {
  const [state, setState] = useState({ items: null, error: false })

  useEffect(() => {
    fetch(asset('news.json'), { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then((items) => setState({
        items: [...items].sort((a, b) => b.date.localeCompare(a.date)),
        error: false,
      }))
      .catch(() => setState({ items: null, error: true }))
  }, [])

  return state
}

export function NewsList() {
  const { items, error } = useNews()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [visible, setVisible] = useState(PAGE_SIZE)

  const categories = useMemo(() => {
    if (!items) return ['All']
    return ['All', ...new Set(items.map((n) => n.category || 'General'))]
  }, [items])

  const fuse = useMemo(() => {
    if (!items) return null
    return new Fuse(items, { keys: ['title', 'summary'], threshold: 0.35 })
  }, [items])

  const filtered = useMemo(() => {
    if (!items) return []
    let list = category === 'All' ? items : items.filter((n) => (n.category || 'General') === category)
    if (query.trim() && fuse) {
      const matchIds = new Set(fuse.search(query).map((r) => r.item.id))
      list = list.filter((n) => matchIds.has(n.id))
    }
    return list
  }, [items, category, query, fuse])

  useEffect(() => { setVisible(PAGE_SIZE) }, [query, category])

  const shown = filtered.slice(0, visible)

  return (
    <>
      <div className="page-title"><div className="container"><h1>News</h1></div></div>
      <div className="container section">
        {error && <p>Could not load the news. Check news.json.</p>}
        {!error && !items && <p>Loading…</p>}

        {items && (
          <div className="news-toolbar">
            <input
              type="search"
              placeholder="Search news…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search news"
            />
            <div className="pills">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={c === category ? 'pill active' : 'pill'}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {items && filtered.length === 0 && <p>No news matches your search.</p>}

        <div className="cards">
          <AnimatePresence>
            {shown.map((n) => (
              <motion.article
                key={n.id}
                className="news-card"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {n.image && (
                  <Link to={`/news/${n.id}`} tabIndex={-1}>
                    <img src={asset(n.image)} alt="" loading="lazy" />
                  </Link>
                )}
                <time dateTime={n.date}>{n.date}</time>
                {n.category && <span className="tag">{n.category}</span>}
                <h3><Link to={`/news/${n.id}`}>{n.title}</Link></h3>
                <p>{n.summary}</p>
                <ShareButtons id={n.id} title={n.title} />
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {visible < filtered.length && (
          <button type="button" className="button" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
            Load more
          </button>
        )}
      </div>
    </>
  )
}

export function NewsArticle() {
  const { id } = useParams()
  const { items, error } = useNews()

  if (error) return <p className="status">Could not load the news.</p>
  if (!items) return <p className="status">Loading…</p>

  const n = items.find((item) => item.id === id)

  return (
    <div className="container section story">
      <Link to="/news">← All news</Link>
      {n ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <h1 dir="auto">{n.title}</h1>
          <time dateTime={n.date}>{n.date}</time>
          {n.image && <img src={asset(n.image)} alt="" />}
          <div dir="auto" className="story-body">
            <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>{n.body}</ReactMarkdown>
          </div>
          <ShareButtons key={n.id} id={n.id} title={n.title} />
        </motion.div>
      ) : (
        <h1>Article not found</h1>
      )}
    </div>
  )
}
