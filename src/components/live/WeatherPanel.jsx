import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import { loadPlace, savePlace, forecastUrl, findPlace, describe, playAdvice } from '../../services/weatherService'
import { Icon } from '../common/Icons'
import './Live.css'

const weatherGlyph = (code) => {
  if (code === 0) return '☀️'
  if (code <= 3) return '⛅'
  if (code <= 48) return '🌫️'
  if (code <= 67 || code <= 82) return '🌧️'
  if (code <= 86) return '❄️'
  return '⛈️'
}

function WeatherStat({ icon, label, value, detail }) {
  return <div className="weather-stat"><span className="weather-stat-icon" aria-hidden="true">{icon}</span><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></div>
}

export default function WeatherPanel({ full = false }) {
  const [place, setPlace] = useState(loadPlace)
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [searching, setSearching] = useState(false)
  const { data, loading, error, reload } = useFetch(forecastUrl(place))

  const choose = (next) => {
    setPlace(next)
    savePlace(next)
    setQuery('')
    setMessage('')
  }

  const search = async (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setSearching(true)
    try {
      const found = await findPlace(query.trim())
      if (found) choose(found)
      else setMessage('No city found. Check the spelling and try again.')
    } catch {
      setMessage('City search failed. Check your connection and try again.')
    } finally { setSearching(false) }
  }

  const useMyLocation = () => {
    if (!navigator.geolocation) return setMessage('Your browser cannot share location.')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => choose({ name: 'Your location', latitude: coords.latitude, longitude: coords.longitude }),
      () => setMessage('Location was blocked. Search for your city instead.')
    )
  }

  const now = data?.current
  const advice = now && playAdvice(now)
  const daily = data?.daily

  return (
    <section className={`live-box weather-panel ${full ? 'weather-panel--full' : 'weather-panel--compact'}`}>
      <header className="live-head weather-heading">
        <div><span className="module-eyebrow">PLAYVAULT · CONDITIONS</span><h2>Weather intelligence</h2></div>
        {!full && <Link to="/weather">View forecast <span aria-hidden="true">→</span></Link>}
      </header>

      {full && <form className="weather-search" onSubmit={search}>
        <Icon name="search" size={18} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a city or location" aria-label="Search a city or location" />
        <button type="submit" disabled={searching}>{searching ? 'Searching…' : 'Search'}</button>
        <button type="button" className="weather-location-button" onClick={useMyLocation}>Use my location</button>
      </form>}
      {message && <p className="live-message" role="alert">{message}</p>}

      {loading && <div className="weather-loading" aria-label="Loading weather"><span /><span /><span /><span /></div>}
      {error && <p className="live-error" role="alert">Weather data is unavailable right now. <button className="live-link" onClick={reload}>Try again</button></p>}

      {now && (
        <>
          <div className="weather-current">
            <div className="weather-current-copy">
              <p className="weather-place"><Icon name="map-pin" size={15} /> {place.name}</p>
              <p className="weather-temp">{Math.round(now.temperature_2m)}<span>°C</span></p>
              <p className="weather-condition">{describe(now.weather_code)} <span>·</span> Feels like {Math.round(now.apparent_temperature)}°</p>
            </div>
            <div className="weather-illustration" aria-label={describe(now.weather_code)} role="img">{weatherGlyph(now.weather_code)}</div>
            {advice && <div className={`weather-suitability weather-suitability--${advice.level}`}><span className="suitability-dot" /><div><small>OUTDOOR MATCH SUITABILITY</small><strong>{advice.level === 'good' ? 'Good to play' : advice.level === 'warn' ? 'Use caution' : 'Weather alert'}</strong><p>{advice.text}</p></div></div>}
          </div>

          <div className="weather-stats">
            <WeatherStat icon="◌" label="Humidity" value={`${now.relative_humidity_2m ?? '—'}%`} detail="Relative humidity" />
            <WeatherStat icon="↗" label="Wind" value={`${Math.round(now.wind_speed_10m)} km/h`} detail="10 m wind speed" />
            <WeatherStat icon="☂" label="Precipitation" value={`${now.precipitation ?? 0} mm`} detail="Current rainfall" />
            {full && <WeatherStat icon="◉" label="Visibility" value={Number.isFinite(now.visibility) ? `${(now.visibility / 1000).toFixed(1)} km` : '—'} detail="Horizontal range" />}
          </div>

          {full && daily && <div className="weather-forecast-wrap">
            <div className="weather-forecast-title"><div><span className="module-eyebrow">PLAN AHEAD</span><h3>5-day forecast</h3></div><span>High / low · Rain chance</span></div>
            <div className="weather-forecast">
              {daily.time.slice(0, 5).map((day, i) => (
                <article className="forecast-day" key={day}>
                  <span className="forecast-weekday">{i === 0 ? 'Today' : new Date(`${day}T00:00`).toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                  <span className="forecast-icon" aria-hidden="true">{weatherGlyph(daily.weather_code[i])}</span>
                  <span className="forecast-condition">{describe(daily.weather_code[i])}</span>
                  <strong>{Math.round(daily.temperature_2m_max[i])}° <span>/ {Math.round(daily.temperature_2m_min[i])}°</span></strong>
                  <small>☂ {daily.precipitation_probability_max?.[i] ?? 0}%</small>
                </article>
              ))}
            </div>
          </div>}
          <p className="live-source">Forecast from <a href="https://open-meteo.com" target="_blank" rel="noreferrer">Open-Meteo</a></p>
        </>
      )}
    </section>
  )
}
