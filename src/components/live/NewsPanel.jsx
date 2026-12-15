import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import useDebounce from '../../hooks/useDebounce'
import { fetchSportsNews, NEWS_CATEGORIES } from '../../services/newsService'
import './Live.css'

function formatDate(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function StoryCard({ article, compact = false }) {
  const [imageSrc, setImageSrc] = useState(article.image || article.fallbackImage)
  const [usingFallback, setUsingFallback] = useState(false)

  const handleImageError = () => {
    if (!usingFallback && article.fallbackImage && imageSrc !== article.fallbackImage) {
      setUsingFallback(true)
      setImageSrc(article.fallbackImage)
      return
    }
    setImageSrc('')
  }

  return <article className={`news-card ${compact ? 'news-card--compact' : ''}`}>
    <a className={`news-thumb ${imageSrc ? 'news-thumb--image' : ''}`} href={article.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${article.headline}`}>
      {imageSrc ? <img src={imageSrc} alt="" loading="lazy" onError={handleImageError} /> : <span aria-hidden="true">{article.symbol || '🏅'}</span>}
    </a>
    <div className="news-card-content">
      <div className="news-meta"><span className="news-category">{article.category}</span></div>
      <h3><a href={article.url} target="_blank" rel="noopener noreferrer">{article.headline}</a></h3>
      {!compact && <p>{article.description}</p>}
      <div className="news-byline"><span>{article.source}</span><span aria-hidden="true">·</span><time>{formatDate(article.published)}</time>
        <a className="news-read-more" href={article.url} target="_blank" rel="noopener noreferrer">Read more <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </article>
}

function LoadingSkeleton() {
  return <div className="news-skeleton-grid" aria-label="Loading sports news" aria-live="polite">{[1, 2, 3].map((item) => <div className="news-skeleton" key={item}><span /><i /><i /><b /></div>)}</div>
}

const sportNewsCategory = (sport) => ({ soccer: 'Football', football: 'Football', cricket: 'Cricket', basketball: 'Basketball', tennis: 'Tennis' })[sport] || 'Other Sports'

export default function NewsPanel({ full = false, favoriteSports = [] }) {
  const [category, setCategory] = useState('All Sports')
  const [query, setQuery] = useState('')
  const [result, setResult] = useState({ articles: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const debouncedQuery = useDebounce(query, 180)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    fetchSportsNews(controller.signal).then((news) => {
      setResult(news)
      setError('')
    }).catch((err) => {
      if (err.name !== 'AbortError') { setError(err.message || 'Please try again shortly.'); setResult({ articles: [] }) }
    }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [attempt])

  const articles = useMemo(() => {
    const term = debouncedQuery.trim().toLowerCase()
    const matching = result.articles.filter((article) => {
      const inCategory = category === 'All Sports' || article.category === category
      const inSearch = !term || `${article.headline} ${article.description} ${article.source} ${article.category}`.toLowerCase().includes(term)
      return inCategory && inSearch
    })
    const priority = new Map(favoriteSports.map((sport, index) => [sportNewsCategory(sport), index]))
    return [...matching].sort((a, b) => (priority.get(a.category) ?? 99) - (priority.get(b.category) ?? 99)).slice(0, full ? 18 : 3)
  }, [result.articles, debouncedQuery, full, category, favoriteSports])

  return <section className={`live-box news-panel ${full ? 'news-panel--full' : 'news-panel--compact'}`}>
    <header className="live-head news-heading"><div><h2>Sports news</h2></div>{!full && <Link to="/news">View all <span aria-hidden="true">→</span></Link>}</header>

    {full && <div className="news-controls">
      <div className="news-filters" role="group" aria-label="Filter sports news">
        {NEWS_CATEGORIES.map((item) => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
      </div>
      {full && <label className="news-search"><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search headlines" aria-label="Search headlines" /></label>}
    </div>}

    {loading && <LoadingSkeleton />}
    {error && !loading && <p className="news-empty" role="alert">{error} <button type="button" onClick={() => setAttempt((value) => value + 1)}>Try again</button></p>}
    {!loading && !error && !articles.length && <p className="news-empty">{result.articles.length ? 'No live headlines match your search. Try another term or category.' : 'No recent sports headlines are available.'}</p>}
    {!loading && articles.length > 0 && <div className={full ? 'news-grid' : 'news-list'}>{articles.map((article) => <StoryCard key={article.id} article={article} compact={!full} />)}</div>}
    {full && <p className="news-source">Latest stories from live publisher feeds.</p>}
  </section>
}
