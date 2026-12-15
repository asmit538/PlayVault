import { initials } from '../../services/auth'

export default function ProfileAvatar({ profile, size = 'lg', className = '' }) {
  const name = profile?.fullName || 'PlayVault member'
  return <div className={`profile-avatar profile-avatar--${size} ${className}`} aria-label={`${name}'s profile picture`}>
    {profile?.avatarDataUrl
      ? <img src={profile.avatarDataUrl} alt="" />
      : <span>{initials(name) || 'PV'}</span>}
  </div>
}
