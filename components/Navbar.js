import { useState } from 'react'
import { useAuth } from '../lib/AuthContext'
import styles from './Navbar.module.css'

const nav = [
  {
    label: 'Video', color: '#ff4d00', items: [
      { name: 'Video Editor', href: '/video/editor' },
      { name: 'Screen Recorder', href: '/video/screen-recorder' },
      { name: 'Trim Video', href: '/video/trim' },
      { name: 'Merge Videos', href: '/video/merge' },
      { name: 'Crop Video', href: '/video/crop' },
      { name: 'Rotate Video', href: '/video/rotate' },
      { name: 'Resize Video', href: '/video/resize' },
      { name: 'Add Audio to Video', href: '/video/add-audio' },
      { name: 'Add Text to Video', href: '/video/add-text' },
      { name: 'Change Video Speed', href: '/video/speed' },
      { name: 'Loop Video', href: '/video/loop' },
      { name: 'Flip Video', href: '/video/flip' },
    ]
  },
  {
    label: 'Audio', color: '#ffb800', items: [
      { name: 'Voice Recorder', href: '/audio/recorder' },
      { name: 'Trim Audio', href: '/audio/trim' },
      { name: 'Change Volume', href: '/audio/change-volume' },
      { name: 'Change Speed', href: '/audio/change-speed' },
      { name: 'Change Pitch', href: '/audio/change-pitch' },
      { name: 'Equalizer', href: '/audio/equalizer' },
      { name: 'Reverse Audio', href: '/audio/reverse' },
      { name: 'Audio Joiner', href: '/audio/joiner' },
    ]
  },
  {
    label: 'PDF', color: '#00d4ff', items: [
      { name: 'Merge PDF', href: '/pdf/merge' },
      { name: 'Split PDF', href: '/pdf/split' },
      { name: 'Compress PDF', href: '/pdf/compress' },
      { name: 'Rotate PDF', href: '/pdf/rotate' },
      { name: 'PDF to JPG', href: '/pdf/pdf-to-jpg' },
      { name: 'PDF to PNG', href: '/pdf/pdf-to-png' },
      { name: 'Image to PDF', href: '/pdf/img-to-pdf' },
      { name: 'Protect PDF', href: '/pdf/protect' },
      { name: 'Unlock PDF', href: '/pdf/unlock' },
    ]
  },
  {
    label: 'Convert', color: '#00ff88', items: [
      { name: 'Image Converter', href: '/convert/image-converter' },
      { name: 'Archive Extractor', href: '/convert/archive-extractor' },
      { name: 'Audio Converter', href: '/convert/audio-converter' },
      { name: 'Video Converter', href: '/convert/video-converter' },
    ]
  },
]

export default function Navbar() {
  const { user, logout, loading } = useAuth()
  const [open, setOpen] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'

  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        {/* Logo */}
        <a href="/" className={styles.logo}>
          <span className={styles.logoIcon}>⚡</span>
          <span className={styles.logoText}>Tool<em>Forge</em></span>
        </a>

        {/* Desktop Menu */}
        <ul className={styles.menu}>
          {nav.map((n) => (
            <li key={n.label} className={styles.item}
              onMouseEnter={() => setOpen(n.label)}
              onMouseLeave={() => setOpen(null)}>
              <button className={styles.trigger}>
                {n.label} <span className={styles.arrow}>▾</span>
              </button>
              {open === n.label && (
                <div className={styles.dropdown} style={{ borderTopColor: n.color }}>
                  <div className={styles.dropLabel} style={{ color: n.color }}>{n.label} Tools</div>
                  <ul className={styles.dropList}>
                    {n.items.map(i => (
                      <li key={i.name}><a href={i.href} className={styles.dropItem}>{i.name}</a></li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ul>

        {/* Auth Actions */}
        <div className={styles.actions}>
          {!loading && (
            user ? (
              <div className={styles.userMenu} onMouseEnter={() => setUserMenuOpen(true)} onMouseLeave={() => setUserMenuOpen(false)}>
                <button className={styles.avatarBtn}>
                  <span className={styles.avatarCircle}>{initials}</span>
                  <span className={styles.userName}>{user.name.split(' ')[0]}</span>
                  <span className={styles.arrow}>▾</span>
                </button>
                {userMenuOpen && (
                  <div className={styles.userDropdown}>
                    <div className={styles.userDropEmail}>{user.email}</div>
                    <div className={styles.userDropPlan}>{user.plan === 'pro' ? '⚡ Pro Plan' : '◦ Free Plan'}</div>
                    <a href="/account" className={styles.userDropItem}>My Account</a>
                    {user.plan === 'free' && <a href="#pro" className={styles.userDropItem} style={{ color: 'var(--accent)' }}>Upgrade to Pro ↗</a>}
                    <button onClick={logout} className={styles.userDropItem} style={{ width: '100%', textAlign: 'left', borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 12 }}>
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <a href="/signin" className={styles.signIn}>Sign In</a>
                <a href="/signup" className={styles.cta}>Sign Up Free</a>
              </>
            )
          )}
        </div>

        {/* Hamburger */}
        <button className={styles.burger} onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
          <span /><span /><span />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className={styles.drawer}>
          {nav.map(n => (
            <div key={n.label} className={styles.drawerSection}>
              <div className={styles.drawerLabel} style={{ color: n.color }}>{n.label}</div>
              {n.items.map(i => (
                <a key={i.name} href={i.href} className={styles.drawerItem}>{i.name}</a>
              ))}
            </div>
          ))}
          <div className={styles.drawerSection}>
            {user ? (
              <>
                <a href="/account" className={styles.drawerItem}>My Account</a>
                <button onClick={logout} className={styles.drawerItem} style={{ background: 'none', border: 'none', textAlign: 'left', width: '100%', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}>Sign Out</button>
              </>
            ) : (
              <>
                <a href="/signin" className={styles.drawerItem}>Sign In</a>
                <a href="/signup" className={styles.drawerItem} style={{ color: 'var(--accent)' }}>Create Free Account →</a>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
