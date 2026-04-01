import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { NavLink, useNavigate } from 'react-router-dom'
import PragatiMeter from "../pages/citizen/PragatiMeter";
import CivicHero from "../pages/citizen/CivicHero";
import styles from './Layout.module.css'
// import CivicHero from "../pages/CivicHero";


export default function Layout({ children, links }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [overlay, setOverlay] = useState(null) // 'pragati' | 'civic' | null
  const profileRef = useRef(null)

  useEffect(() => {
    const fn = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target))
        setProfileOpen(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  if (overlay === 'pragati') return (
    <div className={styles.overlayPage}>
      <div className={styles.overlayHeader}>
        <button className={styles.overlayBack} onClick={() => setOverlay(null)}>← Back to Dashboard</button>
      </div>
      <PragatiMeter />
    </div>
  )
  if (overlay === 'civic') return (
    <div className={styles.overlayPage}>
      <div className={styles.overlayHeader}>
        <button className={styles.overlayBack} onClick={() => setOverlay(null)}>← Back to Dashboard</button>
      </div>
      <CivicHero user={user} />
    </div>
  )

  return (
    <div className={styles.layout}>

      {/* ── Sidebar ── */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : styles.sidebarClosed}`}>
        {/* Logo */}
        <div className={styles.sidebarHd}>
          <div className={styles.sidebarLogo}>
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg"
              alt="Emblem" className={styles.sidebarEmblem}
            />
            {sidebarOpen && (
              <div>
                <div className={styles.sidebarLogoTitle}>PragatiDrishti</div>
                <div className={styles.sidebarLogoSub}>Dashboard</div>
              </div>
            )}
          </div>
          <button className={styles.sidebarToggle} onClick={() => setSidebarOpen(v => !v)}>
            {sidebarOpen ? '◂' : '▸'}
          </button>
        </div>

        {/* Nav */}
        <nav className={styles.nav}>
          {links.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.exact}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navActive : ''}`}
              title={!sidebarOpen ? link.label : undefined}
            >
              <span className={styles.navIcon}>{link.icon}</span>
              {sidebarOpen && <span className={styles.navLabel}>{link.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* PragatiMeter + CivicHero quick links */}
        {sidebarOpen && (
          <div className={styles.quickLinks}>
            <div className={styles.quickLinksTitle}>Tools</div>
            <button className={styles.quickLink} onClick={() => setOverlay('pragati')}>
              📊 PragatiMeter
              <span className={styles.quickBadge}>New</span>
            </button>
            <button className={styles.quickLink} onClick={() => setOverlay('civic')}>
              🏆 Civic Hero
              <span className={styles.quickBadge}>New</span>
            </button>
          </div>
        )}

        {/* User info footer */}
        <div className={styles.sidebarFt}>
          {sidebarOpen && (
            <div className={styles.sidebarUser}>
              <div className={styles.sidebarUserAvatar}>{initials}</div>
              <div>
                <div className={styles.sidebarUserName}>{user?.name}</div>
                <div className={styles.sidebarUserRole}>{user?.role?.replace('_', ' ')}</div>
                {user?.city_name && <div className={styles.sidebarUserCity}>📍 {user.city_name}</div>}
              </div>
            </div>
          )}
          <button onClick={logout} className={styles.logoutBtn} title="Logout">
            {sidebarOpen ? '🚪 Logout' : '🚪'}
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className={styles.main}>
        {/* Topbar */}
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            {/* <button className={styles.topbarMenu} onClick={() => setSidebarOpen(v => !v)}>
              ☰
            </button> */}
            <h2 className={styles.topbarTitle}>Dashboard Overview</h2>
          </div>

          <div className={styles.topbarRight}>
            {/* Live badge */}
            <div className={styles.livePill}>
              <span className={styles.liveDot} /> LIVE
            </div>

            {/* Quick tool buttons */}
            <button className={styles.toolBtn} onClick={() => setOverlay('pragati')} title="PragatiMeter">📊</button>
            <button className={styles.toolBtn} onClick={() => setOverlay('civic')} title="Civic Hero">🏆</button>

            {/* Profile dropdown */}
            <div className={styles.profileWrap} ref={profileRef}>
              <button className={styles.profileBtn} onClick={() => setProfileOpen(v => !v)}>
                <div className={styles.profileAvatar}>{initials}</div>
                <div className={styles.profileInfo}>
                  <div className={styles.profileName}>{user?.name?.split(' ')[0] || 'User'}</div>
                  <div className={styles.profileRole}>{user?.role?.replace('_', ' ')}</div>
                </div>
                <span className={`${styles.chevron} ${profileOpen ? styles.chevronUp : ''}`}>▾</span>
              </button>

              {profileOpen && (
                <div className={styles.dropdown}>
                  {/* Header */}
                  <div className={styles.dropHd}>
                    <div className={styles.dropAvatar}>{initials}</div>
                    <div>
                      <div className={styles.dropName}>{user?.name || 'User'}</div>
                      <div className={styles.dropEmail}>{user?.email || ''}</div>
                      <div className={styles.dropRoleBadge}>{user?.role?.replace('_', ' ')}</div>
                    </div>
                  </div>
                  <div className={styles.dropDivider} />

                  <button className={styles.dropItem} onClick={() => { setProfileOpen(false); setOverlay('pragati') }}>
                    📊 PragatiMeter
                  </button>
                  <button className={styles.dropItem} onClick={() => { setProfileOpen(false); setOverlay('civic') }}>
                    🏆 Civic Hero
                  </button>
                  <div className={styles.dropDivider} />
                  <button className={styles.dropItem}>⚙️ Account Settings</button>
                  <button className={styles.dropItem}>📲 Notification Prefs</button>
                  <button className={styles.dropItem}>🌐 Language · हिन्दी</button>
                  <div className={styles.dropDivider} />
                  <button
                    className={`${styles.dropItem} ${styles.dropLogout}`}
                    onClick={() => { setProfileOpen(false); logout() }}
                  >
                    🚪 Log Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className={styles.content}>
          {children}
        </div>
      </div>
    </div>
  )
}