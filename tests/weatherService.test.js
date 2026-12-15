import test from 'node:test'
import assert from 'node:assert/strict'
import { describe, findPlace, forecastUrl, playAdvice } from '../src/services/weatherService.js'

test('weather code mapping covers clear, rain, and storms', () => {
  assert.equal(describe(0), 'Clear')
  assert.equal(describe(61), 'Rain')
  assert.equal(describe(95), 'Thunderstorm')
})

test('outdoor match advice warns for storms, heat, and wind', () => {
  assert.equal(playAdvice({ weather_code: 95 }).level, 'stop')
  assert.equal(playAdvice({ weather_code: 0, precipitation: 0, apparent_temperature: 35, wind_speed_10m: 5 }).level, 'warn')
  assert.equal(playAdvice({ weather_code: 0, precipitation: 0, apparent_temperature: 20, wind_speed_10m: 32 }).level, 'warn')
})

test('forecast URL requests current conditions and five daily forecasts', () => {
  const url = forecastUrl({ latitude: 28.61, longitude: 77.21 })
  assert.match(url, /latitude=28\.61&longitude=77\.21/)
  assert.match(url, /relative_humidity_2m/)
  assert.match(url, /forecast_days=5/)
})

test('city lookup encodes query and maps the first result', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (url) => {
    assert.match(url, /name=New%20Delhi/)
    return { ok: true, json: async () => ({ results: [{ name: 'New Delhi', country: 'India', latitude: 28.6, longitude: 77.2 }] }) }
  }
  try { assert.deepEqual(await findPlace('New Delhi'), { name: 'New Delhi, India', latitude: 28.6, longitude: 77.2 }) }
  finally { globalThis.fetch = originalFetch }
})

test('city lookup returns null when no match is available', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => ({ ok: true, json: async () => ({}) })
  try { assert.equal(await findPlace('No Such Place'), null) }
  finally { globalThis.fetch = originalFetch }
})

test('city lookup propagates an API failure for the UI to handle', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => ({ ok: false, status: 503 })
  try { await assert.rejects(findPlace('Mumbai'), /503/) }
  finally { globalThis.fetch = originalFetch }
})
