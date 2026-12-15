const WIDGETS = [
  { id: 'favoriteTeams', label: 'Favourite teams', description: 'Keep your selected squads within reach.' },
  { id: 'recommendedMatches', label: 'Recommended matches', description: 'Surface fixtures involving your favourite teams.' },
  { id: 'news', label: 'Sports news', description: 'Show the latest headlines on your dashboard.' },
  { id: 'weather', label: 'Weather overview', description: 'Show current conditions and the forecast.' },
]

export default function DashboardPreferences({ value = {}, onChange }) {
  return <div className="profile-widget-list">
    {WIDGETS.map((widget) => <label className="profile-widget-row" key={widget.id}>
      <span><strong>{widget.label}</strong><small>{widget.description}</small></span>
      <input type="checkbox" checked={value[widget.id] !== false} onChange={(event) => onChange({ [widget.id]: event.target.checked })} />
    </label>)}
  </div>
}
