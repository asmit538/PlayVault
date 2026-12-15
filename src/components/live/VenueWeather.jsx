import { useState } from 'react'
import { useFetch } from '../../hooks/useFetch'
import { loadPlace, findPlace, describe, playAdvice } from '../../services/weatherService'
import { getMatchStart, toISODate } from '../../utils/dateUtils'
import './Live.css'

// Each venue can have its own city. Until you set one, the campus city
// (the one chosen on the Weather page) is used.
const KEY = 'playvault_venue_places'
const readPlaces = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} }
}

export default function VenueWeather({ match, venue, editable = false }) {
  const [place, setPlace] = useState(() => readPlaces()[venue?.id] || loadPlace())
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const { data, loading, error } = useFetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
    '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation' +
    '&hourly=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation,precipitation_probability' +
    '&timezone=auto&forecast_days=16'
  )

  if (!match || match.status === 'completed' || match.status === 'cancelled') return null

  const live = match.status === 'live'
  let weather = null
  if (data && live) weather = data.current
  else if (data) {
    const start = getMatchStart(match)
    const hour = `${toISODate(start)}T${String(start.getHours()).padStart(2, '0')}:00`
    const i = data.hourly.time.indexOf(hour)
    if (i !== -1) weather = Object.fromEntries(Object.entries(data.hourly).map(([k, v]) => [k, v[i]]))
  }

  const save = async (e) => {
    e.preventDefault()
    if (!query.trim()) return
    try {
      const found = await findPlace(query.trim())
      if (!found) return setMessage('No city by that name.')
      try {
        localStorage.setItem(KEY, JSON.stringify({ ...readPlaces(), [venue?.id]: found }))
      } catch { /* storage blocked: applies to this visit only */ }
      setPlace(found)
      setQuery('')
      setMessage('')
    } catch {
      setMessage('City search failed. Try again.')
    }
  }

  const advice = weather && playAdvice(weather)

  return (
    <div className="venue-weather">
      {loading && <span>Loading weather…</span>}
      {error && <span>Weather did not load.</span>}
      {data && !weather && <span>No forecast yet for this date.</span>}
      {weather && (
        <span>
          <strong>{Math.round(weather.temperature_2m)}°C, {describe(weather.weather_code)}</strong>
          {live ? ' now' : ' at start time'} in {place.name}
          {!live && ` (${weather.precipitation_probability ?? 0}% rain)`}
        </span>
      )}
      {editable && advice && <p className={`live-advice live-advice--${advice.level}`}>{advice.text}</p>}
      {editable && (
        <form className="live-search" onSubmit={save}>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="City of this venue" aria-label="City of this venue" />
          <button type="submit">Set city</button>
        </form>
      )}
      {message && <p role="alert">{message}</p>}
    </div>
  )
}
