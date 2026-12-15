const CORE_SPORTS = [
  { id: 'soccer', label: 'Football', icon: '⚽' },
  { id: 'cricket', label: 'Cricket', icon: '🏏' },
  { id: 'basketball', label: 'Basketball', icon: '🏀' },
  { id: 'tennis', label: 'Tennis', icon: '🎾' },
  { id: 'badminton', label: 'Badminton', icon: '🏸' },
  { id: 'volleyball', label: 'Volleyball', icon: '🏐' },
  { id: 'hockey', label: 'Hockey', icon: '🏑' },
]

function getSportChoices(sports) {
  const known = new Set(CORE_SPORTS.map((sport) => sport.id))
  const extra = sports.filter((sport) => !known.has(sport.id)).map((sport) => ({
    id: sport.id,
    label: sport.shortName || sport.name,
    icon: sport.icon || '🏅',
  }))
  return [...CORE_SPORTS, ...extra]
}

export default function SportsPreferencePicker({ sports = [], selected = [], onChange }) {
  const choices = getSportChoices(sports)
  const toggle = (id) => {
    const next = selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id]
    onChange(next)
  }

  return <div className="profile-sport-grid">
    {choices.map((sport) => {
      const active = selected.includes(sport.id)
      return <button
        className={`profile-sport-option ${active ? 'is-selected' : ''}`}
        type="button"
        key={sport.id}
        aria-pressed={active}
        onClick={() => toggle(sport.id)}
      >
        <span className="profile-sport-icon" aria-hidden="true">{sport.icon}</span>
        <span>{sport.label}</span>
        <span className="profile-sport-check" aria-hidden="true">{active ? '✓' : '+'}</span>
      </button>
    })}
  </div>
}
