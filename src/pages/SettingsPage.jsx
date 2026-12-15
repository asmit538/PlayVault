import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSports } from '../context/SportsContext'
import ProfileAvatar from '../components/profile/ProfileAvatar'
import ProfileEditModal from '../components/profile/ProfileEditModal'
import SportsPreferencePicker from '../components/profile/SportsPreferencePicker'
import TeamPreferencePicker from '../components/profile/TeamPreferencePicker'
import AppearanceSettings from '../components/profile/AppearanceSettings'
import DashboardPreferences from '../components/profile/DashboardPreferences'
import './ProfilePage.css'

const SETTINGS = [
  { id: 'account', label: 'Account settings', icon: '◎' },
  { id: 'sports', label: 'Sports preferences', icon: '◉' },
  { id: 'teams', label: 'Favourite teams', icon: '♜' },
  { id: 'appearance', label: 'Appearance', icon: '◐' },
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
]

export default function SettingsPage() {
  const { profile, updateUserProfile, sports, teams, showToast } = useSports()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialSection = SETTINGS.some((item) => item.id === searchParams.get('section')) ? searchParams.get('section') : 'account'
  const [section, setSection] = useState(initialSection)
  const [editing, setEditing] = useState(false)

  const chooseSection = (next) => {
    setSection(next)
    setSearchParams({ section: next }, { replace: true })
  }
  const save = (patch, message = 'Preferences saved.') => {
    try {
      updateUserProfile(patch)
      showToast(message, 'success')
    } catch (error) {
      showToast(error.message || 'Could not save preferences.', 'error')
    }
  }

  return <div className="profile-page profile-settings-page">
    <header className="profile-page-title"><div><span className="profile-kicker">PLAYVAULT WORKSPACE</span><h1>Settings</h1><p>Make PlayVault work the way you do.</p></div></header>
    <div className="profile-settings-layout">
      <nav className="profile-settings-nav" aria-label="Settings sections">
        {SETTINGS.map((item) => <button type="button" key={item.id} className={section === item.id ? 'is-active' : ''} aria-current={section === item.id ? 'page' : undefined} onClick={() => chooseSection(item.id)}>
          <span aria-hidden="true">{item.icon}</span>{item.label}<b aria-hidden="true">→</b>
        </button>)}
      </nav>

      <section className="profile-settings-panel">
        {section === 'account' && <div className="profile-settings-section">
          <div className="profile-settings-section-head"><span className="profile-kicker">ACCOUNT SETTINGS</span><h2>Profile information</h2><p>Manage the personal details attached to this PlayVault account.</p></div>
          <div className="profile-account-summary"><ProfileAvatar profile={profile} size="md" /><div><strong>{profile.fullName || 'PlayVault member'}</strong><span>@{profile.username} · {profile.email}</span></div><button type="button" className="profile-btn profile-btn--quiet" onClick={() => setEditing(true)}>Edit details</button></div>
          <div className="profile-account-note"><span>i</span><p>This demo stores your profile preferences in this browser. Your sign-in password stays in PlayVault’s existing local account store.</p></div>
        </div>}

        {section === 'sports' && <div className="profile-settings-section">
          <div className="profile-settings-section-head"><span className="profile-kicker">SPORTS PREFERENCES</span><h2>Pick your sports</h2><p>Your selections help PlayVault surface relevant teams, matches and headlines.</p></div>
          <SportsPreferencePicker sports={sports} selected={profile.favoriteSports} onChange={(favoriteSports) => save({ favoriteSports })} />
        </div>}

        {section === 'teams' && <div className="profile-settings-section">
          <div className="profile-settings-section-head"><span className="profile-kicker">FAVOURITE TEAMS</span><h2>Choose your squads</h2><p>Search the teams already registered in PlayVault and keep your favourites close.</p></div>
          <TeamPreferencePicker teams={teams} sports={sports} selectedIds={profile.favoriteTeamIds} onChange={(favoriteTeamIds) => save({ favoriteTeamIds })} />
        </div>}

        {section === 'appearance' && <div className="profile-settings-section">
          <div className="profile-settings-section-head"><span className="profile-kicker">APPEARANCE</span><h2>Choose your workspace theme</h2><p>Your choice updates the full PlayVault interface and stays saved after refresh.</p></div>
          <AppearanceSettings value={profile.appearance} onChange={(appearance) => save({ appearance }, 'Appearance updated.')} />
        </div>}

        {section === 'dashboard' && <div className="profile-settings-section">
          <div className="profile-settings-section-head"><span className="profile-kicker">DASHBOARD PREFERENCES</span><h2>Choose what you see</h2><p>Keep the widgets that help you get ready for matchday.</p></div>
          <DashboardPreferences value={profile.widgets} onChange={(widgets) => save({ widgets }, 'Dashboard preferences saved.')} />
        </div>}
      </section>
    </div>
    <ProfileEditModal open={editing} profile={profile} onClose={() => setEditing(false)} onSave={updateUserProfile} showToast={showToast} />
  </div>
}
