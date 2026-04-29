import { useEffect, useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useAuth } from '../lib/AuthContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import s from '../styles/auth/account.module.css'

const TOOLS_USED = [
  { name: 'Merge PDF', category: 'PDF', href: '/pdf/merge', color: '#00d4ff' },
  { name: 'Trim Audio', category: 'Audio', href: '/audio/trim', color: '#ffb800' },
  { name: 'Image Converter', category: 'Convert', href: '/convert/image-converter', color: '#00ff88' },
]

export default function Account() {
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) return
    if (!confirm('Warning: All your data will be permanently deleted. Continue?')) return
    
    setDeleting(true)
    try {
      const res = await fetch('/api/auth/delete', { method: 'DELETE' })
      const data = await res.json()
      if (res.ok) {
        logout()
        router.push('/')
      } else {
        alert(data.error || 'Failed to delete account')
      }
    } catch (err) {
      alert('Error deleting account')
    } finally {
      setDeleting(false)
    }
  }

  useEffect(() => {
    if (!loading && !user) router.push('/signin?redirect=/account')
  }, [user, loading])

  if (loading || !user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ width: 32, height: 32, border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      </div>
    )
  }

  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  const joined = new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <>
      <Head><title>My Account — ToolForge</title></Head>
      <Navbar />
      <main className={s.page}>
        <div className="container">

          {/* Profile header */}
          <div className={s.profileCard}>
            <div className={s.avatar}>{initials}</div>
            <div className={s.profileInfo}>
              <h1 className={s.profileName}>{user.name}</h1>
              <p className={s.profileEmail}>{user.email}</p>
              <div className={s.badges}>
                <span className={s.badge} style={{ borderColor: user.plan === 'pro' ? 'var(--accent2)' : 'var(--border)', color: user.plan === 'pro' ? 'var(--accent2)' : 'var(--text-muted)' }}>
                  {user.plan === 'pro' ? '⚡ PRO' : '◦ FREE'}
                </span>
                <span className={s.badge}>Joined {joined}</span>
              </div>
            </div>
            {user.plan === 'free' && (
              <a href="#" className={s.upgradeBtn}>Upgrade to Pro ↗</a>
            )}
          </div>

          <div className={s.grid}>
            {/* Stats */}
            <div className={s.section}>
              <h2 className={s.sectionTitle}>Overview</h2>
              <div className={s.statsGrid}>
                {[
                  { label: 'Files processed', value: '0', icon: '📁' },
                  { label: 'Tools used', value: '0', icon: '🔧' },
                  { label: 'Storage used', value: '0 MB', icon: '💾' },
                  { label: 'Plan', value: user.plan === 'pro' ? 'Pro' : 'Free', icon: '⚡' },
                ].map(stat => (
                  <div key={stat.label} className={s.statCard}>
                    <div className={s.statIcon}>{stat.icon}</div>
                    <div className={s.statValue}>{stat.value}</div>
                    <div className={s.statLabel}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick access */}
            <div className={s.section}>
              <h2 className={s.sectionTitle}>Quick Access</h2>
              <div className={s.quickGrid}>
                {TOOLS_USED.map(tool => (
                  <a key={tool.name} href={tool.href} className={s.quickCard}>
                    <div className={s.quickAccent} style={{ background: tool.color }} />
                    <div className={s.quickCategory} style={{ color: tool.color }}>{tool.category}</div>
                    <div className={s.quickName}>{tool.name}</div>
                    <div className={s.quickArrow} style={{ color: tool.color }}>→</div>
                  </a>
                ))}
                <a href="/" className={s.quickCard} style={{ borderStyle: 'dashed' }}>
                  <div className={s.quickName} style={{ color: 'var(--text-muted)' }}>Browse all tools →</div>
                </a>
              </div>
            </div>

            {/* Account settings */}
            <div className={s.section}>
              <h2 className={s.sectionTitle}>Account Settings</h2>
              <div className={s.settingsCard}>
                <div className={s.settingRow}>
                  <div>
                    <div className={s.settingLabel}>Full name</div>
                    <div className={s.settingValue}>{user.name}</div>
                  </div>
                  <button className={s.editBtn}>Edit</button>
                </div>
                <div className={s.settingRow}>
                  <div>
                    <div className={s.settingLabel}>Email</div>
                    <div className={s.settingValue}>{user.email}</div>
                  </div>
                  <button className={s.editBtn}>Edit</button>
                </div>
                <div className={s.settingRow}>
                  <div>
                    <div className={s.settingLabel}>Password</div>
                    <div className={s.settingValue}>••••••••</div>
                  </div>
                  <button className={s.editBtn}>Change</button>
                </div>
              </div>
            </div>

            {/* Plan info */}
            <div className={s.section}>
              <h2 className={s.sectionTitle}>Your Plan</h2>
              {user.plan === 'free' ? (
                <div className={s.planCard}>
                  <div className={s.planHeader}>
                    <span className={s.planName}>Free Plan</span>
                    <span className={s.planPrice}>$0/mo</span>
                  </div>
                  <div className={s.planFeatures}>
                    {['43 browser tools', '100 MB file limit', 'No watermarks', 'Standard processing'].map(f => (
                      <div key={f} className={s.planFeature}><span style={{ color: 'var(--green)' }}>✓</span> {f}</div>
                    ))}
                  </div>
                  <a href="#" className={s.planUpgrade}>Upgrade to Pro — $6/mo →</a>
                </div>
              ) : (
                <div className={s.planCard} style={{ borderColor: 'var(--accent2)' }}>
                  <div className={s.planHeader}>
                    <span className={s.planName} style={{ color: 'var(--accent2)' }}>⚡ Pro Plan</span>
                    <span className={s.planPrice}>$6/mo</span>
                  </div>
                  <div className={s.planFeatures}>
                    {['All 43 tools', '10 GB file limit', 'Priority processing', 'No ads ever'].map(f => (
                      <div key={f} className={s.planFeature}><span style={{ color: 'var(--green)' }}>✓</span> {f}</div>
                    ))}
                  </div>
                  <button className={s.editBtn} style={{ marginTop: 16 }}>Manage subscription</button>
                </div>
              )}
            </div>
          </div>

          {/* Danger zone */}
          <div className={s.danger}>
            <button className={s.logoutBtn} onClick={logout}>Sign Out</button>
            <button className={s.deleteBtn} onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete Account'}
            </button>
          </div>

        </div>
      </main>
      <Footer />
    </>
  )
}
