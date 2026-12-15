import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSports } from '../context/SportsContext'
import ProfileAvatar from '../components/profile/ProfileAvatar'
import ProfileEditModal from '../components/profile/ProfileEditModal'
import TeamLogo from '../components/common/TeamLogo'
import { Icon } from '../components/common/Icons'
import './ProfilePage.css'

function memberDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

function sportName(id, sports) {
  if (id === 'soccer') return 'Football'
  return sports.find((sport) => sport.id === id)?.shortName || sports.find((sport) => sport.id === id)?.name || id
}

export default function ProfilePage() {
  const { profile, updateUserProfile, sports, teams, showToast } = useSports()
  const [editing, setEditing] = useState(false)
  const favoriteTeams = useMemo(() => teams.filter((team) => profile.favoriteTeamIds.includes(team.id)), [teams, profile.favoriteTeamIds])

  return <div className="profile-page">
    <section className="profile-hero">
      <div className="profile-hero-copy">
        <span className="profile-kicker">PLAYVAULT MEMBER</span>
        <h1>Your profile</h1>
        <p>One place for your identity, teams and matchday preferences.</p>
      </div>
      <div className="profile-hero-badge"><span>PV</span><small>ATHLETE<br />FIRST</small></div>
    </section>

    <section className="profile-identity-card">
      <div className="profile-identity-main">
        <ProfileAvatar profile={profile} size="xl" />
        <div className="profile-identity-copy">
          <span className="profile-identity-member">MEMBER SINCE {memberDate(profile.memberSince).toUpperCase()}</span>
          <h2>{profile.fullName || 'PlayVault member'}</h2>
          <p className="profile-username">@{profile.username}</p>
          <p className="profile-bio">{profile.bio || 'Add a short bio to tell your teammates more about you.'}</p>
        </div>
      </div>
      <button type="button" className="profile-btn profile-btn--primary" onClick={() => setEditing(true)}><Icon name="edit" size={16} /> Edit profile</button>
    </section>

    <div className="profile-content-grid">
      <section className="profile-card profile-info-card">
        <header className="profile-section-head"><div><span className="profile-kicker">PERSONAL</span><h2>Profile information</h2></div><button type="button" className="profile-icon-action" onClick={() => setEditing(true)} aria-label="Edit profile information"><Icon name="edit" size={16} /></button></header>
        <div className="profile-info-list">
          <div><span>Full name</span><strong>{profile.fullName || '—'}</strong></div>
          <div><span>Username</span><strong>@{profile.username}</strong></div>
          <div><span>Email address</span><strong>{profile.email || '—'}</strong></div>
          <div><span>Member since</span><strong>{memberDate(profile.memberSince)}</strong></div>
        </div>
      </section>

      <section className="profile-card profile-preferences-card">
        <header className="profile-section-head"><div><span className="profile-kicker">YOUR GAME</span><h2>Favourite sports</h2></div><Link className="profile-section-link" to="/settings?section=sports">Manage <span aria-hidden="true">→</span></Link></header>
        {profile.favoriteSports.length ? <div className="profile-preference-chips">{profile.favoriteSports.map((id) => <span className="profile-preference-chip" key={id}>{sportName(id, sports)}</span>)}</div> : <div className="profile-empty-state"><p>Choose the sports you follow to shape your dashboard.</p><Link to="/settings?section=sports">Add favourite sports <span aria-hidden="true">→</span></Link></div>}
      </section>

      <section className="profile-card profile-favorites-card">
        <header className="profile-section-head"><div><span className="profile-kicker">ON YOUR RADAR</span><h2>Favourite teams</h2></div><Link className="profile-section-link" to="/settings?section=teams">Manage <span aria-hidden="true">→</span></Link></header>
        {favoriteTeams.length ? <div className="profile-favorite-team-grid">{favoriteTeams.map((team) => <Link className="profile-favorite-team" to={`/teams/${team.id}`} key={team.id}><TeamLogo team={team} size="md" /><span><strong>{team.name}</strong><small>{sportName(team.sport, sports)} · {team.division}</small></span><span className="profile-team-arrow" aria-hidden="true">↗</span></Link>)}</div> : <div className="profile-empty-state"><p>Your teams appear here, along with fixtures involving them.</p><Link to="/settings?section=teams">Choose favourite teams <span aria-hidden="true">→</span></Link></div>}
      </section>

      <section className="profile-card profile-appearance-summary">
        <header className="profile-section-head"><div><span className="profile-kicker">WORKSPACE</span><h2>Appearance</h2></div><Link className="profile-section-link" to="/settings?section=appearance">Change <span aria-hidden="true">→</span></Link></header>
        <div className="profile-appearance-current"><span className={`profile-theme-dot profile-theme-dot--${profile.appearance}`} /><strong>{profile.appearance === 'system' ? 'PlayVault default' : `${profile.appearance[0].toUpperCase()}${profile.appearance.slice(1)} theme`}</strong><small>Applied across PlayVault</small></div>
      </section>
    </div>

    <ProfileEditModal open={editing} profile={profile} onClose={() => setEditing(false)} onSave={updateUserProfile} showToast={showToast} />
  </div>
}
