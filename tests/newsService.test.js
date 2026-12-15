import test from 'node:test'
import assert from 'node:assert/strict'
import { fetchSportsNews, NEWS_CATEGORIES, sortNewsArticles } from '../src/services/newsService.js'

test('news exposes the configured sports categories', () => {
  assert.deepEqual(NEWS_CATEGORIES, ['All Sports', 'Football', 'Cricket', 'Basketball', 'Tennis', 'Other Sports'])
})

test('news prioritizes Indian publishers, then sorts each group by publication time', () => {
  const ordered = sortNewsArticles([
    { source: 'BBC Sport', published: '2026-12-15T12:00:00Z', headline: 'BBC latest' },
    { source: 'Times of India', published: '2026-12-14T08:00:00Z', headline: 'Indian older' },
    { source: 'The Indian Express', published: '2026-12-15T09:00:00Z', headline: 'Indian newer' },
  ])
  assert.deepEqual(ordered.map((article) => article.headline), ['Indian newer', 'Indian older', 'BBC latest'])
})

test('news reports unavailable live feeds instead of returning demo headlines', async () => {
  const originalFetch = globalThis.fetch
  const originalWarn = console.warn
  let attempts = 0
  globalThis.fetch = async () => { attempts += 1; throw new TypeError('network unavailable') }
  console.warn = () => {}
  try {
    await assert.rejects(fetchSportsNews(), /Could not reach the live sports feeds/)
    assert.equal(attempts, 6)
  } finally {
    globalThis.fetch = originalFetch
    console.warn = originalWarn
  }
})
