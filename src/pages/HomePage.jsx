import VenueWeather from '../components/live/VenueWeather'
import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSports } from '../context/SportsContext'
import { Icon } from '../components/common/Icons'
import TeamLogo from '../components/common/TeamLogo'
import { getNextUpcomingMatch, friendlyDay } from '../utils/dateUtils'
import WeatherPanel from '../components/live/WeatherPanel'
import NewsPanel from '../components/live/NewsPanel'
import './HomePage.css'

export default function HomePage() {
  const {
    sports,
    teams,
    matches,
    venues,
    equipment,
    summaryStats,
    profile,
    openModal,
    addNotification,
    simulatePoints,
  } = useSports()

  const [selectedSport, setSelectedSport] = useState('basketball')
  const [chartMetric, setChartMetric] = useState('winPct') // 'winPct' | 'matches'
  const [liveClockSeconds, setLiveClockSeconds] = useState(0)

  const formatPeriodClock = (totalSec) => {
    const m = Math.floor(totalSec / 60)
    const s = totalSec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  // Current formatted date
  const currentDateFormatted = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }, [])

  // Only a match whose status is genuinely 'live' belongs on the live scoreboard.
  // No fallback: when nothing is live we render an empty state instead.
  const liveMatch = useMemo(() => matches.find((m) => m.status === 'live'), [matches])
  const nextMatch = useMemo(() => getNextUpcomingMatch(matches), [matches])

  const liveTeamA = teams.find((t) => t.id === liveMatch?.teamAId)
  const liveTeamB = teams.find((t) => t.id === liveMatch?.teamBId)
  const liveVenue = venues.find((v) => v.id === liveMatch?.venueId)
  const nextTeamA = teams.find((t) => t.id === nextMatch?.teamAId)
  const nextTeamB = teams.find((t) => t.id === nextMatch?.teamBId)
  const favoriteTeams = useMemo(() => teams.filter((team) => profile.favoriteTeamIds.includes(team.id)), [teams, profile.favoriteTeamIds])
  const recommendedMatches = useMemo(() => matches
    .filter((match) => match.status === 'upcoming' && (profile.favoriteTeamIds.includes(match.teamAId) || profile.favoriteTeamIds.includes(match.teamBId)))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3), [matches, profile.favoriteTeamIds])
  const favoriteSportItems = useMemo(() => profile.favoriteSports.map((id) => {
    const sport = sports.find((item) => item.id === id)
    const aliases = { soccer: ['Football', '⚽'], cricket: ['Cricket', '🏏'], basketball: ['Basketball', '🏀'], tennis: ['Tennis', '🎾'], badminton: ['Badminton', '🏸'], volleyball: ['Volleyball', '🏐'], hockey: ['Hockey', '🏑'] }
    return { id, name: aliases[id]?.[0] || sport?.shortName || sport?.name || id, icon: aliases[id]?.[1] || sport?.icon || '🏅' }
  }), [profile.favoriteSports, sports])

  // Scores come straight from the stored match record (single source of truth)
  const currentScoreA = liveMatch?.scoreA ?? 0
  const currentScoreB = liveMatch?.scoreB ?? 0

  // Seed the period clock from the match's recorded period time
  useEffect(() => {
    if (!liveMatch?.periodTime) return
    const [mm, ss] = String(liveMatch.periodTime).split(':').map(Number)
    if (!Number.isNaN(mm) && !Number.isNaN(ss)) setLiveClockSeconds(mm * 60 + ss)
  }, [liveMatch?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Simulated clock only ticks while a simulated match is on screen
  useEffect(() => {
    if (!liveMatch?.isSimulatedLive) return undefined
    const timer = setInterval(() => {
      setLiveClockSeconds((prev) => (prev > 0 ? prev - 1 : 720))
    }, 1000)
    return () => clearInterval(timer)
  }, [liveMatch?.id, liveMatch?.isSimulatedLive])

  const handleSimulateScore = () => {
    if (!liveMatch?.isSimulatedLive) return
    // Alternate scoring side, 2 or 3 points, persisted to the match record
    const total = (Number(liveMatch.scoreA) || 0) + (Number(liveMatch.scoreB) || 0)
    const side = total % 2 === 0 ? 'A' : 'B'
    const points = total % 3 === 0 ? 3 : 2
    simulatePoints(liveMatch.id, side, points)
  }

  // Top 3 for selected sport
  const topThreeTeams = useMemo(() => {
    const sportTeams = teams.filter((t) => t.sport === selectedSport)
    return [...sportTeams]
      .sort((a, b) => {
        const pctA = parseFloat(a.pct) || 0
        const pctB = parseFloat(b.pct) || 0
        if (pctB !== pctA) return pctB - pctA
        return (b.wins || 0) - (a.wins || 0)
      })
      .slice(0, 3)
  }, [teams, selectedSport])

  // Upcoming matches (next 4)
  const upcomingMatches = useMemo(() => {
    return matches.filter((m) => m.status === 'upcoming').slice(0, 4)
  }, [matches])

  // Completed matches (latest 4)
  const recentResults = useMemo(() => {
    return matches.filter((m) => m.status === 'completed').slice(0, 4)
  }, [matches])

  // Sport distribution for donut chart
  const sportDistribution = useMemo(() => {
    return sports.map((s) => {
      const sportTeams = teams.filter((t) => t.sport === s.id).length
      return {
        name: s.shortName || s.name,
        count: sportTeams,
        color: s.color || '#1a3c2a',
        pct: teams.length ? Math.round((sportTeams / teams.length) * 100) : 0,
      }
    })
  }, [sports, teams])

  // Performance data for bar chart
  const performanceChartData = useMemo(() => {
    return teams.slice(0, 6).map((t) => ({
      name: t.name.split(' ')[0],
      fullName: t.name,
      winPct: Math.round((parseFloat(t.pct) || 0) * 100),
      wins: t.wins || 0,
      sport: t.sport,
    }))
  }, [teams])

  return (
    <div className="hp-dashboard">
      <div className="hp-container">

        <header className="hp-today">
          <span className="hp-welcome-date">{currentDateFormatted}</span>
          <h1>Welcome back, {profile.fullName?.trim().split(/\s+/)[0] || 'athlete'}</h1>
          <p>
            {nextMatch
              ? `Next match: ${nextTeamA?.name} vs ${nextTeamB?.name}, ${friendlyDay(nextMatch.date)} at ${nextMatch.time}.`
              : 'No matches are scheduled yet.'}
          </p>
          <div className="hp-today-actions">
            <button onClick={() => openModal('scheduleMatch')}>Schedule match</button>
            <button onClick={() => openModal('createTeam')}>Add team</button>
            <button onClick={() => openModal('bookVenue')}>Book venue</button>
          </div>
        </header>

        {/* ─── SECTION 2: LIVE MATCH SPOTLIGHT SCOREBOARD ─── */}
        <section className="hp-spotlight-section">
          <div className="hp-section-label-row">
            <div className="hp-section-tag">
              <span className="live-dot-pulse" />
              Live match
            </div>
            <span className="hp-section-caption">
              {liveMatch?.isSimulatedLive
                ? 'Simulated demo data, not a real broadcast feed'
                : 'Live fixtures appear here while a match is in progress'}
            </span>
          </div>

          {liveMatch ? (
            <div className="hp-scoreboard">
              {liveMatch.isSimulatedLive && (
                <div className="hp-sim-banner" role="note">
                  Demo match: scores and clock are generated for demonstration, not from a live feed.
                </div>
              )}

              {/* Scoreboard Top Meta */}
              <div className="hp-sb-top">
                <div className="hp-sb-league">
                  <span className="sport-pill-tag">
                    {liveMatch.sport?.toUpperCase()}
                  </span>
                  <span className="hp-sb-tourn">
                    {liveMatch.tag || 'Varsity Fixture'}
                  </span>
                </div>

                <div className="hp-sb-live-indicator">
                  <span className="live-badge-glow">
                    <span className="live-badge-dot" />
                    {liveMatch.isSimulatedLive ? 'SIMULATED LIVE' : 'LIVE IN PLAY'}
                  </span>
                  <span className="hp-sb-period">
                    {liveMatch.period || 'In Progress'} · {formatPeriodClock(liveClockSeconds)}
                  </span>
                </div>

                <div className="hp-sb-venue-info">
                  <Icon name="map-pin" size={14} />
                  <span>{liveVenue?.name}</span>
                </div>
              </div>

              {/* Central Match Faceoff */}
              <div className="hp-sb-faceoff">
                {/* Team A */}
                <div className="hp-sb-team hp-sb-team--home">
                  <div className="hp-sb-team-identity">
                    <TeamLogo team={liveTeamA} size="xl" />
                    <div className="hp-sb-team-meta">
                      <div className="hp-sb-team-seed">{liveTeamA?.seed} · HOME FAVORITE</div>
                      <h2 className="hp-sb-team-name">{liveTeamA?.name}</h2>
                      <div className="hp-sb-team-record">{liveTeamA?.record} · {liveTeamA?.division} · Coach {liveTeamA?.coach}</div>
                    </div>
                  </div>
                  <div className="hp-sb-score hp-sb-score--home">
                    {currentScoreA}
                  </div>
                </div>

                {/* Scoreboard Center Divider */}
                <div className="hp-sb-center">
                  <div className="hp-sb-clock-display">
                    <span className="hp-sb-clock-val">{formatPeriodClock(liveClockSeconds)}</span>
                    <span className="hp-sb-clock-lbl">{liveMatch.period || 'IN PROGRESS'}</span>
                  </div>
                  <div className="hp-sb-vs-badge">VS</div>
                  {liveMatch.isSimulatedLive && (
                    <button
                      className="hp-sb-sim-btn"
                      onClick={handleSimulateScore}
                      title="Adds simulated points to the stored match score"
                    >
                      Add demo points
                    </button>
                  )}
                </div>

                {/* Team B */}
                <div className="hp-sb-team hp-sb-team--away">
                  <div className="hp-sb-score hp-sb-score--away">
                    {currentScoreB}
                  </div>
                  <div className="hp-sb-team-identity hp-sb-team-identity--right">
                    <div className="hp-sb-team-meta hp-sb-team-meta--right">
                      <div className="hp-sb-team-seed">{liveTeamB?.seed} · CHALLENGER</div>
                      <h2 className="hp-sb-team-name">{liveTeamB?.name}</h2>
                      <div className="hp-sb-team-record">{liveTeamB?.record} · {liveTeamB?.division} · Coach {liveTeamB?.coach}</div>
                    </div>
                    <TeamLogo team={liveTeamB} size="xl" />
                  </div>
                </div>
              </div>

              {/* Scoreboard Bottom Events Ticker */}
              <div className="hp-sb-footer">
                <div className="hp-sb-ticker">
                  <span className="hp-sb-ticker-label">Play log</span>
                  <div className="hp-sb-events-list">
                    {(liveMatch.events || []).slice(0, 3).map((ev, i) => (
                      <span key={i} className="hp-sb-event-item">
                        <strong>{ev.time}</strong> {ev.description}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="hp-sb-actions">
                  <Link to={`/matches/${liveMatch.id}`} className="hp-sb-link-btn">
                    Open match
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="hp-no-live-card">
              <div className="hp-no-live-text">
                <h3>No Matches Currently In Progress</h3>
                {nextMatch ? (
                  <p>
                    Next up: {nextTeamA?.name} vs {nextTeamB?.name} ({nextMatch.sport}), {' '}
                    {friendlyDay(nextMatch.date)} at {nextMatch.time}.{' '}
                    <Link to={`/matches/${nextMatch.id}`}>View fixture →</Link>
                  </p>
                ) : (
                  <p>There are no upcoming fixtures scheduled yet.</p>
                )}
              </div>
              <button
                className="hp-cta-primary"
                onClick={() => openModal('scheduleMatch')}
              >
                + Schedule Fixture
              </button>
            </div>
          )}
        </section>

        {(profile.widgets.favoriteTeams || profile.widgets.recommendedMatches) && <section className="profile-dashboard-grid" aria-label="Your PlayVault">
          {profile.widgets.favoriteTeams && <article className="profile-dashboard-card">
            <header><div><span className="profile-kicker">YOUR GAME</span><h2>On your radar</h2></div><Link to="/settings?section=teams">Personalize <span aria-hidden="true">→</span></Link></header>
            <div className="profile-dashboard-subhead"><strong>Favourite sports</strong></div>
            {favoriteSportItems.length ? <div className="profile-dashboard-sports">{favoriteSportItems.map((sport) => <Link to={`/teams?sport=${encodeURIComponent(sport.id)}`} key={sport.id}><span>{sport.icon}</span>{sport.name}</Link>)}</div> : <p className="profile-dashboard-empty">Pick sports to create quick links here. <Link to="/settings?section=sports">Choose sports →</Link></p>}
            <div className="profile-dashboard-subhead profile-dashboard-subhead--teams"><strong>Favourite teams</strong><Link to="/settings?section=teams">Edit</Link></div>
            {favoriteTeams.length ? <div className="profile-dashboard-teams">{favoriteTeams.slice(0, 4).map((team) => <Link to={`/teams/${team.id}`} key={team.id}><TeamLogo team={team} size="sm" /><span><strong>{team.name}</strong><small>{team.record || team.division}</small></span><b aria-hidden="true">↗</b></Link>)}</div> : <p className="profile-dashboard-empty">Your favourite teams will appear here. <Link to="/settings?section=teams">Choose teams →</Link></p>}
          </article>}

          {profile.widgets.recommendedMatches && <article className="profile-dashboard-card">
            <header><div><span className="profile-kicker">MATCHDAY PICKS</span><h2>Recommended matches</h2></div><Link to="/matches">All fixtures <span aria-hidden="true">→</span></Link></header>
            {recommendedMatches.length ? <div className="profile-recommended-list">{recommendedMatches.map((match) => {
              const teamA = teams.find((team) => team.id === match.teamAId)
              const teamB = teams.find((team) => team.id === match.teamBId)
              return <Link to={`/matches/${match.id}`} key={match.id}>
                <span className="profile-recommended-date">{friendlyDay(match.date)}</span>
                <span className="profile-recommended-teams"><TeamLogo team={teamA} size="xs" /><strong>{teamA?.name || 'Team A'}</strong><i>vs</i><TeamLogo team={teamB} size="xs" /><strong>{teamB?.name || 'Team B'}</strong></span>
                <span className="profile-recommended-sport">{match.sport}</span>
              </Link>
            })}</div> : <div className="profile-dashboard-empty profile-dashboard-empty--large"><p>No upcoming fixtures involve your favourite teams yet.</p><Link to="/settings?section=teams">Update favourite teams →</Link></div>}
          </article>}
        </section>}

        {(liveMatch || nextMatch) && (
          <div className="hp-match-weather">
            <VenueWeather key={(liveMatch || nextMatch).id} match={liveMatch || nextMatch} venue={liveVenue || venues.find((v) => v.id === nextMatch?.venueId)} />
          </div>
        )}

        {(profile.widgets.news || profile.widgets.weather) && <div className="hp-live-grid">
          {profile.widgets.news && <NewsPanel favoriteSports={profile.favoriteSports} />}
          {profile.widgets.weather && <WeatherPanel />}
        </div>}

        <nav className="hp-counts" aria-label="Totals">
          <Link to="/players"><strong>{summaryStats.totalPlayers}</strong> players</Link>
          <Link to="/teams"><strong>{summaryStats.activeTeams}</strong> teams</Link>
          <Link to="/matches"><strong>{summaryStats.upcomingMatches}</strong> upcoming matches</Link>
          <Link to="/equipment"><strong>{summaryStats.availableEquipment}</strong> items in stock</Link>
          <Link to="/venues"><strong>{summaryStats.availableVenues}/{summaryStats.totalVenues}</strong> venues free</Link>
        </nav>

        {/* ─── SECTION 4: SPORT-SPECIFIC TOP-THREE RANKINGS PODIUM ─── */}
        <section className="hp-podium-section">
          <div className="hp-section-header-split">
            <div>
              <div className="hp-section-tag">Standings</div>
              <h2 className="hp-podium-title">Top three teams</h2>
              <p className="hp-podium-sub">
                Ranked by win percentage, then total wins.
              </p>
            </div>

            {/* Sport Selector Chips */}
            <div className="hp-sport-chips-row">
              {sports.map((sp) => (
                <button
                  key={sp.id}
                  className={`hp-sport-pill ${selectedSport === sp.id ? 'active' : ''}`}
                  onClick={() => setSelectedSport(sp.id)}
                >
                  <span className="hp-sport-pill-name">{sp.shortName || sp.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="hp-podium-cards-grid">
            {topThreeTeams.length === 0 ? (
              <div className="hp-empty-podium-state">
                <p>No active teams currently registered for this sport.</p>
                <button
                  className="hp-cta-primary"
                  onClick={() => openModal('createTeam', { sport: selectedSport })}
                >
                  Register First Team
                </button>
              </div>
            ) : (
              topThreeTeams.map((team, idx) => {
                const rank = idx + 1
                const rankBannerColor = rank === 1 ? '#8a671c' : '#1a3c2a'
                const rankBadgeLabel = rank === 1 ? 'Leader' : ''

                return (
                  <div
                    key={team.id}
                    className={`hp-rank-card hp-rank-card--rank-${rank}`}
                  >
                    <div className="hp-rank-banner" style={{ background: rankBannerColor }}>
                      <div className="hp-rank-banner-left">
                        <span className="hp-rank-number-tag">Rank {rank}</span>
                      </div>
                      <span className="hp-rank-label-tag">{rankBadgeLabel}</span>
                    </div>

                    <div className="hp-rank-card-body">
                      <div className="hp-rank-team-row">
                        <TeamLogo team={team} size="lg" />
                        <div className="hp-rank-team-info">
                          <h3 className="hp-rank-team-name">{team.name}</h3>
                          <span className="hp-rank-team-div">{team.division} · Coach {team.coach}</span>
                        </div>
                      </div>

                      {/* Stat Numbers */}
                      <div className="hp-rank-metrics">
                        <div className="hp-rank-metric-box">
                          <span className="hp-rank-metric-val">{team.record}</span>
                          <span className="hp-rank-metric-lbl">W - L</span>
                        </div>
                        <div className="hp-rank-metric-box">
                          <span className="hp-rank-metric-val font-gold">{team.pct}</span>
                          <span className="hp-rank-metric-lbl">Win %</span>
                        </div>
                        <div className="hp-rank-metric-box">
                          <span className="hp-rank-metric-val">{team.seed}</span>
                          <span className="hp-rank-metric-lbl">Seed</span>
                        </div>
                      </div>

                      {/* Form pills */}
                      <div className="hp-rank-form-row">
                        <span className="hp-rank-form-lbl">Recent Form:</span>
                        <div className="hp-rank-form-pills">
                          {(team.wl || [1, 1, 0, 1]).slice(-5).map((res, i) => (
                            <span
                              key={i}
                              className={`hp-form-dot ${res === 1 ? 'win' : res === 0 ? 'loss' : 'draw'}`}
                              title={res === 1 ? 'Win' : res === 0 ? 'Loss' : 'Draw'}
                            >
                              {res === 1 ? 'W' : res === 0 ? 'L' : 'D'}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="hp-rank-card-footer">
                        <Link to={`/teams/${team.id}`} className="hp-rank-explore-link">
                          View team
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </section>

        {/* ─── SECTION 5: DUAL FIXTURES & RESULTS ─── */}
        <section className="hp-fixtures-dual-grid">
          {/* Panel 1: Upcoming Fixtures */}
          <div className="hp-panel-card">
            <div className="hp-panel-header">
              <div className="hp-panel-title-area">
                <div>
                  <h3 className="hp-panel-title">Upcoming Fixtures</h3>
                  <span className="hp-panel-desc">The next four on the calendar</span>
                </div>
              </div>
              <Link to="/matches" className="hp-panel-link">
                All Matches ({matches.length}) →
              </Link>
            </div>

            <div className="hp-fixtures-stack">
              {upcomingMatches.length === 0 ? (
                <div className="hp-empty-panel-msg">
                  <p>No upcoming fixtures scheduled.</p>
                  <button
                    className="hp-cta-primary"
                    onClick={() => openModal('scheduleMatch')}
                  >
                    Schedule Match
                  </button>
                </div>
              ) : (
                upcomingMatches.map((m) => {
                  const tA = teams.find((t) => t.id === m.teamAId)
                  const tB = teams.find((t) => t.id === m.teamBId)
                  const ven = venues.find((v) => v.id === m.venueId)
                  const dateParts = m.date.split('-')
                  const day = dateParts[2] || '15'
                  const month = new Date(m.date).toLocaleString('default', { month: 'short' }).toUpperCase()

                  return (
                    <div key={m.id} className="hp-fixture-item">
                      <div className="hp-fixture-date-badge">
                        <span className="hp-fixture-day">{day}</span>
                        <span className="hp-fixture-month">{month}</span>
                      </div>

                      <div className="hp-fixture-matchup">
                        <div className="hp-fixture-team">
                          <TeamLogo team={tA} size="sm" />
                          <span className="hp-fixture-team-name">{tA?.name || 'Squad A'}</span>
                        </div>
                        <span className="hp-fixture-vs">VS</span>
                        <div className="hp-fixture-team">
                          <TeamLogo team={tB} size="sm" />
                          <span className="hp-fixture-team-name">{tB?.name || 'Squad B'}</span>
                        </div>
                      </div>

                      <div className="hp-fixture-details">
                        <span className="hp-fixture-time">{m.time}</span>
                        <span className="hp-fixture-venue">{ven?.name || 'Arena'}</span>
                        <VenueWeather match={m} venue={ven} />
                      </div>

                      <Link to={`/matches/${m.id}`} className="hp-fixture-action-btn">
                        Details →
                      </Link>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {/* Panel 2: Recent Results */}
          <div className="hp-panel-card">
            <div className="hp-panel-header">
              <div className="hp-panel-title-area">
                <div>
                  <h3 className="hp-panel-title">Recent Results</h3>
                  <span className="hp-panel-desc">The last few final scores</span>
                </div>
              </div>
              <Link to="/leaderboard" className="hp-panel-link">
                Standings Table →
              </Link>
            </div>

            <div className="hp-fixtures-stack">
              {recentResults.length === 0 ? (
                <div className="hp-empty-panel-msg">
                  <p>No completed matches recorded yet.</p>
                </div>
              ) : (
                recentResults.map((m) => {
                  const tA = teams.find((t) => t.id === m.teamAId)
                  const tB = teams.find((t) => t.id === m.teamBId)
                  const isWinnerA = (m.scoreA || 0) > (m.scoreB || 0)
                  const isWinnerB = (m.scoreB || 0) > (m.scoreA || 0)

                  return (
                    <div key={m.id} className="hp-result-item">
                      <div className="hp-result-sport-badge">
                        {m.sport?.toUpperCase()}
                      </div>

                      <div className="hp-result-teams-box">
                        <div className={`hp-result-row ${isWinnerA ? 'winner' : ''}`}>
                          <TeamLogo team={tA} size="xs" />
                          <span className="hp-result-team-name">{tA?.name}</span>
                          <span className="hp-result-score-digit">{m.scoreA}</span>
                        </div>
                        <div className={`hp-result-row ${isWinnerB ? 'winner' : ''}`}>
                          <TeamLogo team={tB} size="xs" />
                          <span className="hp-result-team-name">{tB?.name}</span>
                          <span className="hp-result-score-digit">{m.scoreB}</span>
                        </div>
                      </div>

                      <div className="hp-result-badge-col">
                        <span className="hp-final-badge">FINAL</span>
                        <Link to={`/matches/${m.id}`} className="hp-result-box-score-link">
                          Box Score →
                        </Link>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </section>

        {/* ─── SECTION 6: ANALYTICS & VISUALIZATIONS ─── */}
        <section className="hp-analytics-grid">
          {/* Win Rate Performance Bar Chart */}
          <div className="hp-analytics-card">
            <div className="hp-analytics-header">
              <div>
                <span className="hp-section-tag">Results</span>
                <h3 className="hp-analytics-title">Win rate by team</h3>
              </div>
              <div className="hp-analytics-toggles">
                <button
                  className={`hp-toggle-pill ${chartMetric === 'winPct' ? 'active' : ''}`}
                  onClick={() => setChartMetric('winPct')}
                >
                  Win %
                </button>
                <button
                  className={`hp-toggle-pill ${chartMetric === 'matches' ? 'active' : ''}`}
                  onClick={() => setChartMetric('matches')}
                >
                  Wins Count
                </button>
              </div>
            </div>

            <div className="hp-bar-chart-container">
              {performanceChartData.map((d, i) => {
                const val = chartMetric === 'winPct' ? d.winPct : d.wins
                const maxVal = chartMetric === 'winPct' ? 100 : 20
                const pct = Math.min(Math.round((val / maxVal) * 100), 100)

                return (
                  <div key={i} className="hp-bar-row">
                    <div className="hp-bar-label">
                      <span className="hp-bar-team-name">{d.fullName}</span>
                      <span className="hp-bar-sport-tag">{d.sport}</span>
                    </div>

                    <div className="hp-bar-track">
                      <div
                        className="hp-bar-fill"
                        style={{
                          width: `${pct}%`,
                          animationDelay: `${i * 0.08}s`,
                        }}
                      >
                        <span className="hp-bar-inner-text">
                          {chartMetric === 'winPct' ? `${val}%` : `${val} Wins`}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Sport Distribution Donut Chart */}
          <div className="hp-analytics-card">
            <div className="hp-analytics-header">
              <div>
                <span className="hp-section-tag">Teams</span>
                <h3 className="hp-analytics-title">Teams per sport</h3>
              </div>
              <span className="hp-donut-total-tag">{teams.length} Teams Total</span>
            </div>

            <div className="hp-donut-layout">
              {/* Pure SVG Donut Chart */}
              <div className="hp-donut-chart-wrap">
                <svg width="180" height="180" viewBox="0 0 100 100" className="hp-donut-svg">
                  {sportDistribution.map((item, idx) => {
                    const radius = 38
                    const circumference = 2 * Math.PI * radius
                    const strokeDash = (item.pct / 100) * circumference
                    let prevOffset = 0
                    for (let p = 0; p < idx; p++) {
                      prevOffset += (sportDistribution[p].pct / 100) * circumference
                    }

                    return (
                      <circle
                        key={idx}
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="transparent"
                        stroke={item.color}
                        strokeWidth="12"
                        strokeDasharray={`${strokeDash} ${circumference}`}
                        strokeDashoffset={-prevOffset}
                        strokeLinecap="round"
                        className="hp-donut-circle"
                      />
                    )
                  })}
                  <text x="50" y="47" textAnchor="middle" fill="var(--color-primary)" fontFamily="'Barlow Condensed'" fontSize="18" fontWeight="800">
                    {sports.length}
                  </text>
                  <text x="50" y="60" textAnchor="middle" fill="#6b6b6b" fontSize="7" fontWeight="600" letterSpacing="0.05em">
                    SPORTS
                  </text>
                </svg>
              </div>

              {/* Legend */}
              <div className="hp-donut-legend">
                {sportDistribution.map((item, idx) => (
                  <div key={idx} className="hp-legend-item">
                    <span className="hp-legend-dot" style={{ background: item.color }} />
                    <span className="hp-legend-name">{item.name}</span>
                    <span className="hp-legend-val">{item.count} squads ({item.pct}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  )
}
