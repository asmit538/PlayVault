import { useEffect, useMemo, useState } from 'react'
import ProfileAvatar from './ProfileAvatar'
import { validateProfileDraft } from '../../services/profileValidation'

export default function ProfileEditModal({ open, profile, onClose, onSave, showToast }) {
  const [draft, setDraft] = useState(profile)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [avatarError, setAvatarError] = useState('')

  useEffect(() => {
    if (open) {
      setDraft({ ...profile })
      setErrors({})
      setAvatarError('')
    }
  }, [open, profile])

  const isDirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(profile), [draft, profile])
  if (!open) return null

  const closeSafely = () => {
    if (isDirty && !window.confirm('Discard the profile changes you have not saved?')) return
    onClose()
  }
  const updateField = (field, value) => setDraft((current) => ({ ...current, [field]: value }))
  const handlePhoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { setAvatarError('Choose an image file.'); return }
    if (file.size > 1024 * 1024) { setAvatarError('Choose an image smaller than 1 MB.'); return }
    const reader = new FileReader()
    reader.onload = () => {
      updateField('avatarDataUrl', String(reader.result || ''))
      setAvatarError('')
    }
    reader.onerror = () => setAvatarError('That image could not be opened. Try another file.')
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateProfileDraft(draft)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setSaving(true)
    try {
      await onSave({
        ...draft,
        fullName: draft.fullName.trim(),
        username: draft.username.trim().replace(/^@/, ''),
        email: draft.email.trim().toLowerCase(),
        bio: draft.bio.trim(),
      })
      showToast('Profile changes saved.', 'success')
      onClose()
    } catch (error) {
      setErrors((current) => ({ ...current, email: error.message || 'Could not save your profile.' }))
    } finally {
      setSaving(false)
    }
  }

  return <div className="profile-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeSafely() }}>
    <section className="profile-edit-modal" role="dialog" aria-modal="true" aria-labelledby="profile-edit-title">
      <header className="profile-modal-head">
        <div><span className="profile-kicker">ACCOUNT DETAILS</span><h2 id="profile-edit-title">Edit profile</h2></div>
        <button type="button" className="profile-modal-close" onClick={closeSafely} aria-label="Close edit profile">×</button>
      </header>

      <form onSubmit={handleSubmit} noValidate>
        <div className="profile-avatar-edit-row">
          <ProfileAvatar profile={draft} size="lg" />
          <div><strong>Profile photo</strong><p>Use a square image under 1 MB.</p>
            <label className="profile-upload-btn">{draft.avatarDataUrl ? 'Change photo' : 'Upload photo'}<input type="file" accept="image/*" onChange={handlePhoto} /></label>
            {draft.avatarDataUrl && <button type="button" className="profile-text-btn" onClick={() => updateField('avatarDataUrl', '')}>Remove photo</button>}
            {avatarError && <small className="profile-field-error">{avatarError}</small>}
          </div>
        </div>

        <div className="profile-form-grid">
          <label className="profile-form-field"><span>Full name <i>*</i></span><input value={draft.fullName} maxLength={80} onChange={(event) => updateField('fullName', event.target.value)} aria-invalid={Boolean(errors.fullName)} />{errors.fullName && <small className="profile-field-error">{errors.fullName}</small>}</label>
          <label className="profile-form-field"><span>Username <i>*</i></span><div className="profile-input-prefix"><b>@</b><input value={draft.username} maxLength={24} onChange={(event) => updateField('username', event.target.value.replace(/^@/, ''))} aria-invalid={Boolean(errors.username)} /></div>{errors.username && <small className="profile-field-error">{errors.username}</small>}</label>
          <label className="profile-form-field profile-form-field--wide"><span>Email address <i>*</i></span><input type="email" autoComplete="email" value={draft.email} onChange={(event) => updateField('email', event.target.value)} aria-invalid={Boolean(errors.email)} />{errors.email && <small className="profile-field-error">{errors.email}</small>}</label>
          <label className="profile-form-field profile-form-field--wide"><span>Short bio</span><textarea rows="3" maxLength={240} value={draft.bio} onChange={(event) => updateField('bio', event.target.value)} aria-invalid={Boolean(errors.bio)} placeholder="Tell your team a little about yourself" /><small className={errors.bio ? 'profile-field-error' : ''}>{errors.bio || `${draft.bio.length}/240`}</small></label>
        </div>

        <footer className="profile-modal-actions">
          <button type="button" className="profile-btn profile-btn--quiet" onClick={closeSafely}>Cancel</button>
          <button type="submit" className="profile-btn profile-btn--primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
        </footer>
      </form>
    </section>
  </div>
}
