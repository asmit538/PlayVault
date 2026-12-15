import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import TeamLogo from '../common/TeamLogo'

export default function TeamPreferencePicker({ teams = [], sports = [], selectedIds = [], onChange }) {
  const [query, setQuery] = useState('')
  const [sportFilter, setSportFilter] = useState('all')
  const selectedTeams = useMemo(() => teams.filter((team) => selectedIds.includes(team.id)), [teams, selectedIds])
  const filteredTeams = useMemo(() => teams.filter((team) => {
    const matchesSport = sportFilter === 'all' || team.sport === sportFilter
    const matchesSearch = !query.trim() || `${team.name} ${team.division || ''} ${team.coach || ''}`.toLowerCase().includes(query.trim().toLowerCase())
    return matchesSport && matchesSearch
  }), [teams, sportFilter, query])

  const toggleTeam = (teamId) => {
    const next = selectedIds.includes(teamId)
      ? selectedIds.filter((id) => id !== teamId)
      : [...selectedIds, teamId]
    onChange(next)
  }

  return <div className="profile-team-picker">
    <div className="profile-team-tools">
      <label className="profile-team-search">
        <span aria-hidden="true">⌕</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search teams" aria-label="Search teams" />
      </label>
      <select aria-label="Filter teams by sport" value={sportFilter} onChange={(event) => setSportFilter(event.target.value)}>
        <option value="all">All sports</option>
        {sports.map((sport) => <option key={sport.id} value={sport.id}>{sport.shortName || sport.name}</option>)}
      </select>
    </div>

    {selectedTeams.length > 0 && <div className="profile-selected-teams">
      {selectedTeams.map((team) => <button type="button" className="profile-selected-team" key={team.id} onClick={() => toggleTeam(team.id)} aria-label={`Remove ${team.name} from favourites`}>
        <TeamLogo team={team} size="xs" />
        <span>{team.name}</span>
        <span aria-hidden="true">×</span>
      </button>)}
    </div>}

    {teams.length === 0 ? <div className="profile-inline-empty">
      <p>No teams are registered yet.</p>
      <Link to="/teams">Browse teams <span aria-hidden="true">→</span></Link>
    </div> : filteredTeams.length === 0 ? <p className="profile-inline-empty">No teams match that search.</p> : <div className="profile-team-results">
      {filteredTeams.map((team) => {
        const selected = selectedIds.includes(team.id)
        const sport = sports.find((item) => item.id === team.sport)
        return <button className={`profile-team-result ${selected ? 'is-selected' : ''}`} type="button" key={team.id} aria-pressed={selected} onClick={() => toggleTeam(team.id)}>
          <TeamLogo team={team} size="sm" />
          <span className="profile-team-result-info"><strong>{team.name}</strong><small>{sport?.shortName || sport?.name || team.sport}{team.division ? ` · ${team.division}` : ''}</small></span>
          <span className="profile-team-result-action" aria-hidden="true">{selected ? '✓' : '+'}</span>
        </button>
      })}
    </div>}
  </div>
}
