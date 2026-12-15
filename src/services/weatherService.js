// Weather from Open-Meteo (free, no API key): https://open-meteo.com
const DEFAULT_PLACE = { name: 'New Delhi', latitude: 28.61, longitude: 77.21 }

export function loadPlace() {
  try {
    return JSON.parse(localStorage.getItem('playvault_place')) || DEFAULT_PLACE
  } catch {
    return DEFAULT_PLACE
  }
}

export function savePlace(place) {
  try {
    localStorage.setItem('playvault_place', JSON.stringify(place))
  } catch { /* storage blocked: keep it for this visit only */ }
}

export const forecastUrl = ({ latitude, longitude }) =>
  `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
  '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,precipitation,visibility' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
  '&timezone=auto&forecast_days=5'

export async function findPlace(query) {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(query)}`
  )
  if (!res.ok) throw new Error(res.status)
  const hit = (await res.json()).results?.[0]
  return hit ? { name: `${hit.name}, ${hit.country}`, latitude: hit.latitude, longitude: hit.longitude } : null
}

export function describe(code) {
  if (code === 0) return 'Clear'
  if (code <= 3) return 'Cloudy'
  if (code <= 48) return 'Fog'
  if (code <= 57) return 'Drizzle'
  if (code <= 67) return 'Rain'
  if (code <= 77) return 'Snow'
  if (code <= 82) return 'Showers'
  if (code <= 86) return 'Snow showers'
  return 'Thunderstorm'
}

// Simple guide for outdoor sports. Change the limits to suit your college.
export function playAdvice(now) {
  if (now.weather_code >= 95) return { level: 'stop', text: 'Thunderstorm. Keep teams indoors.' }
  if (now.precipitation > 0.5) return { level: 'warn', text: 'It is raining. Check the ground before play.' }
  if (now.apparent_temperature >= 40) return { level: 'stop', text: 'Dangerous heat. Postpone outdoor play.' }
  if (now.apparent_temperature >= 33) return { level: 'warn', text: 'Hot. Plan water breaks.' }
  if (now.apparent_temperature <= 5) return { level: 'warn', text: 'Cold. Warm up for longer.' }
  if (now.wind_speed_10m >= 30) return { level: 'warn', text: 'Windy. Badminton and tennis will suffer.' }
  return { level: 'good', text: 'Good conditions for outdoor play.' }
}
