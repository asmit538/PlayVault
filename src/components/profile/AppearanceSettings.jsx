const THEMES = [
  { id: 'dark', label: 'Dark theme', note: 'A focused, low-glare matchday workspace' },
  { id: 'light', label: 'Light theme', note: 'Bright surfaces for a clear daytime view' },
  { id: 'system', label: 'PlayVault default', note: 'Original green, gold and warm-neutral palette' },
]

export default function AppearanceSettings({ value = 'system', onChange }) {
  return <div className="profile-theme-grid" role="radiogroup" aria-label="Application appearance">
    {THEMES.map((theme) => <button
      type="button"
      role="radio"
      aria-checked={value === theme.id}
      className={`profile-theme-option profile-theme-option--${theme.id} ${value === theme.id ? 'is-selected' : ''}`}
      key={theme.id}
      onClick={() => onChange(theme.id)}
    >
      <span className="profile-theme-preview" aria-hidden="true">
        <span className="profile-theme-preview-sidebar" />
        <span className="profile-theme-preview-main"><i /><i /><b /></span>
      </span>
      <span className="profile-theme-copy"><strong>{theme.label}</strong><small>{theme.note}</small></span>
      <span className="profile-theme-radio" aria-hidden="true">{value === theme.id ? '✓' : ''}</span>
    </button>)}
  </div>
}
