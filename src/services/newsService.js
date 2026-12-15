// Publisher RSS feeds provide live headlines without API keys or a backend.
// cors.dev adds the CORS headers needed by browser apps; direct requests are retried
// for feeds that permit cross-origin access themselves.
export const NEWS_CATEGORIES = ['All Sports', 'Football', 'Cricket', 'Basketball', 'Tennis', 'Other Sports']

const CORS_RELAY = 'https://proxy.cors.dev/'
const MEDIA_RSS = 'http://search.yahoo.com/mrss/'
const CONTENT_RSS = 'http://purl.org/rss/1.0/modules/content/'
const FEEDS = [
  { name: 'The Indian Express', url: 'https://indianexpress.com/section/sports/feed/' },
  { name: 'Times of India', url: 'https://timesofindia.indiatimes.com/rssfeeds/4719148.cms' },
  { name: 'BBC Sport', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
]
const INDIA_FIRST_SOURCES = new Set(['The Indian Express', 'Times of India'])

const CATEGORY_TERMS = {
  Cricket: /\b(cricket|ipl|t20|odi|bcci|test match|ashes|wicket|batter|bowler|icc|vijay hazare|ranji trophy|world test championship)\b/i,
  Football: /\b(football|soccer|premier league|champions league|fifa|uefa|arsenal|chelsea|liverpool|manchester city|real madrid|barcelona)\b/i,
  Basketball: /\b(basketball|nba|wnba|ncaa basketball|euroleague|slam dunk)\b/i,
  Tennis: /\b(tennis|atp|wta|wimbledon|french open|us open|australian open)\b/i,
  Other: /\b(golf|rugby|baseball|hockey|athletics|olympic|formula 1|f1|motorsport|cycling|boxing|mma|volleyball|badminton)\b/i,
}

const PHOTO_FALLBACKS = {
  Football: 'https://images.unsplash.com/photo-1508098682722-e99c643e7f0b?auto=format&fit=crop&w=800&q=82',
  Cricket: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=82',
  Basketball: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=82',
  Tennis: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=800&q=82',
  'Other Sports': 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=82',
}

let cachedNews = null
let cacheExpiresAt = 0
let inFlightNews = null

function categorize(title) {
  for (const [category, matcher] of Object.entries(CATEGORY_TERMS)) {
    if (matcher.test(title)) return category === 'Other' ? 'Other Sports' : category
  }
  return 'Other Sports'
}

export function sortNewsArticles(articles) {
  return [...articles].sort((a, b) => {
    const sourcePriority = Number(!INDIA_FIRST_SOURCES.has(a.source)) - Number(!INDIA_FIRST_SOURCES.has(b.source))
    return sourcePriority || new Date(b.published || 0) - new Date(a.published || 0)
  })
}

function readText(item, tagName) {
  return item.querySelector(tagName)?.textContent?.trim() || ''
}

function parseArticle(item, feedName) {
  const headline = readText(item, 'title')
  const url = readText(item, 'link')
  if (!headline || !url) return null

  let parsedUrl
  try { parsedUrl = new URL(url) } catch { return null }
  if (!['http:', 'https:'].includes(parsedUrl.protocol)) return null

  const content = item.getElementsByTagNameNS(CONTENT_RSS, 'encoded')[0]?.textContent
    || readText(item, 'description')
  const contentDoc = new DOMParser().parseFromString(content, 'text/html')
  const description = (contentDoc.body.textContent || '').replace(/\s+/g, ' ').trim()
  const publisherCategories = [...item.querySelectorAll('category')].map((node) => node.textContent || '').join(' ')
  const category = categorize(`${headline} ${description} ${publisherCategories} ${feedName} ${url}`)
  const media = item.getElementsByTagNameNS(MEDIA_RSS, 'thumbnail')[0]
    || item.getElementsByTagNameNS(MEDIA_RSS, 'content')[0]
  const enclosure = item.querySelector('enclosure')
  const articleImage = media?.getAttribute('url') || enclosure?.getAttribute('url')
    || contentDoc.querySelector('img')?.getAttribute('src')
  const validImage = articleImage && /^https:\/\//i.test(articleImage) ? articleImage : ''
  const dateText = readText(item, 'pubDate')
  const date = dateText && !Number.isNaN(Date.parse(dateText)) ? new Date(dateText).toISOString() : ''
  const source = readText(item, 'source') || feedName

  return {
    id: parsedUrl.href,
    category,
    headline,
    description: description || 'Open the original story to read the full report.',
    source,
    published: date,
    url: parsedUrl.href,
    image: validImage || PHOTO_FALLBACKS[category],
    fallbackImage: PHOTO_FALLBACKS[category],
    symbol: category === 'Football' ? '⚽' : category === 'Cricket' ? '🏏' : category === 'Basketball' ? '🏀' : category === 'Tennis' ? '🎾' : '🏅',
    demo: false,
  }
}

async function readFeed(feed) {
  const endpoints = [`${CORS_RELAY}${feed.url}`, feed.url]
  let lastError

  for (const endpoint of endpoints) {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000)
    try {
      const response = await fetch(endpoint, { signal: controller.signal, credentials: 'omit' })
      if (!response.ok) {
        lastError = new Error(`${feed.name} returned ${response.status}`)
        continue
      }
      const xml = new DOMParser().parseFromString(await response.text(), 'application/xml')
      if (xml.querySelector('parsererror')) {
        lastError = new Error(`${feed.name} returned invalid RSS`)
        continue
      }
      const articles = [...xml.querySelectorAll('item')].map((item) => parseArticle(item, feed.name)).filter(Boolean)
      if (articles.length) return articles
      lastError = new Error(`${feed.name} has no current stories`)
    } catch (error) {
      lastError = error
    } finally {
      clearTimeout(timeoutId)
    }
  }

  console.warn(`Sports feed unavailable (${feed.name}):`, lastError?.message || 'no stories')
  return []
}

async function loadLiveNews() {
  // Merge several independent live feeds so one publisher outage cannot blank the page.
  const feedResults = await Promise.allSettled(FEEDS.map(readFeed))
  const articles = sortNewsArticles(feedResults.flatMap((result) => result.status === 'fulfilled' ? result.value : []))
    .filter((article, index, all) => all.findIndex((item) => item.url === article.url) === index)

  if (!articles.length) throw new Error('Could not reach the live sports feeds. Check your connection and try again.')
  cachedNews = { articles, source: 'live' }
  cacheExpiresAt = Date.now() + 5 * 60 * 1000
  return cachedNews
}

export function fetchSportsNews(signal) {
  if (signal?.aborted) return Promise.reject(new DOMException('Request aborted', 'AbortError'))
  if (cachedNews && Date.now() < cacheExpiresAt) return Promise.resolve(cachedNews)
  if (!inFlightNews) inFlightNews = loadLiveNews().finally(() => { inFlightNews = null })
  if (!signal) return inFlightNews

  return new Promise((resolve, reject) => {
    const abort = () => reject(new DOMException('Request aborted', 'AbortError'))
    signal.addEventListener('abort', abort, { once: true })
    inFlightNews.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort))
  })
}
