import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ShareButtons from '../components/ShareButtons.jsx'

const asset = (path) => `${import.meta.env.BASE_URL}${path}`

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

  return (
    <>
      <div className="page-title"><div className="container"><h1>News</h1></div></div>
      <div className="container section">
        {error && <p>Could not load the news. Check news.json.</p>}
        {!error && !items && <p>Loading…</p>}
        {items?.length === 0 && <p>No news yet.</p>}
        <div className="cards">
          {items?.map((n) => (
            <article key={n.id} className="news-card">
              {n.image && (
                <Link to={`/news/${n.id}`} tabIndex={-1}>
                  <img src={asset(n.image)} alt="" loading="lazy" />
                </Link>
              )}
              <time dateTime={n.date}>{n.date}</time>
              <h3><Link to={`/news/${n.id}`}>{n.title}</Link></h3>
              <p>{n.summary}</p>
              <ShareButtons id={n.id} title={n.title} />
            </article>
          ))}
        </div>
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
        <>
          <h1 dir="auto">{n.title}</h1>
          <time dateTime={n.date}>{n.date}</time>
          {n.image && <img src={asset(n.image)} alt="" />}
          <p dir="auto" className="story-body">{n.body}</p>
          <ShareButtons key={n.id} id={n.id} title={n.title} />
        </>
      ) : (
        <h1>Article not found</h1>
      )}
    </div>
  )
}
