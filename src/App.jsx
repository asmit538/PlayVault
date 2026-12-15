import { useState } from 'react'
import LoginPage from './pages/LoginPage'
import { getUser } from './services/auth'
import { Routes, Route, useLocation } from 'react-router-dom'
import { SportsProvider } from './context/SportsContext'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import ToastContainer from './components/common/ToastContainer'
import GlobalSearchModal from './components/common/GlobalSearchModal'
import NotificationDrawer from './components/notifications/NotificationDrawer'
import GlobalModals from './components/modals/GlobalModals'

// Page Components
import WeatherPage from './pages/WeatherPage'
import NewsPage from './pages/NewsPage'
import HomePage from './pages/HomePage'
import TeamsPage from './pages/TeamsPage'
import TeamDetailPage from './pages/TeamDetailPage'
import PlayersPage from './pages/PlayersPage'
import PlayerDetailPage from './pages/PlayerDetailPage'
import MatchesPage from './pages/MatchesPage'
import MatchDetailPage from './pages/MatchDetailPage'
import VenuesPage from './pages/VenuesPage'
import LeaderboardPage from './pages/LeaderboardPage'
import RulebookPage from './pages/RulebookPage'
import SportDetailPage from './pages/SportDetailPage'
import EquipmentPage from './pages/EquipmentPage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'
import NotFoundPage from './pages/NotFoundPage'

const routeVisuals = [
  { test: /^\/$/, label: 'Matchday command', image: 'photo-1508098682722-e99c643e7f0b' },
  { test: /^\/teams/, label: 'Teams & rosters', image: 'photo-1526676037777-05a232554f77' },
  { test: /^\/players/, label: 'Athlete development', image: 'photo-1531415074968-036ba1b575da' },
  { test: /^\/matches/, label: 'Match center', image: 'photo-1522778119026-d647f0596c20' },
  { test: /^\/venues/, label: 'Campus facilities', image: 'photo-1461896836934-ffe607ba8211' },
  { test: /^\/leaderboard/, label: 'Standings & results', image: 'photo-1546519638-68e109498ffc' },
  { test: /^\/weather/, label: 'Matchday conditions', image: 'photo-1517649763962-0c623066013b' },
  { test: /^\/news/, label: 'Sports newsroom', image: 'photo-1522778119026-d647f0596c20' },
  { test: /^\/equipment/, label: 'Equipment vault', image: 'photo-1517649763962-0c623066013b' },
  { test: /^\/rulebook/, label: 'Rules of play', image: 'photo-1546519638-68e109498ffc' },
  { test: /^\/profile/, label: 'Your profile', image: 'photo-1521412644187-c49fa049e84d' },
  { test: /^\/settings/, label: 'Preferences', image: 'photo-1517649763962-0c623066013b' },
]

function RoutePhotoBand() {
  const { pathname } = useLocation()
  const visual = routeVisuals.find(({ test }) => test.test(pathname)) || routeVisuals[0]
  return <div className="pv-route-photo-band" style={{ '--route-photo': `url(https://images.unsplash.com/${visual.image}?auto=format&fit=crop&w=1800&q=80)` }} aria-hidden="true">
    <span className="pv-route-photo-label">PLAYVAULT <i /> {visual.label}</span>
  </div>
}

function App() {
  const [user, setUser] = useState(getUser)
  if (!user) return <LoginPage onDone={() => setUser(getUser())} />

  return (
    <SportsProvider>
      <div className="app-layout">
        <Sidebar />

        <div className="app-main">
          <TopBar />

          <main className="app-content">
            <RoutePhotoBand />
            <Routes>
              {/* Module 1: Dashboard */}
              <Route path="/" element={<HomePage />} />

              {/* Module 2: Teams */}
              <Route path="/teams" element={<TeamsPage />} />
              <Route path="/teams/:teamId" element={<TeamDetailPage />} />

              {/* Module 3: Players & Attendance */}
              <Route path="/players" element={<PlayersPage />} />
              <Route path="/players/:playerId" element={<PlayerDetailPage />} />

              {/* Module 4: Matches */}
              <Route path="/matches" element={<MatchesPage />} />
              <Route path="/matches/:matchId" element={<MatchDetailPage />} />

              {/* Module 7: Venues */}
              <Route path="/venues" element={<VenuesPage />} />

              {/* Module 8: Leaderboard */}
              <Route path="/leaderboard" element={<LeaderboardPage />} />

              {/* Module 5: Rulebook */}
              <Route path="/rulebook" element={<RulebookPage />} />
              <Route path="/rulebook/:sportId" element={<SportDetailPage />} />

              {/* Module 6: Equipment */}
              <Route path="/equipment" element={<EquipmentPage />} />

              <Route path="/weather" element={<WeatherPage />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />

              {/* Custom 404 Out-of-Bounds */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
        </div>

        {/* Global Overlays & Modals */}
        <GlobalSearchModal />
        <NotificationDrawer />
        <GlobalModals />
        <ToastContainer />
      </div>
    </SportsProvider>
  )
}

export default App
