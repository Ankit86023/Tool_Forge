import { useEffect } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useAuth } from '../../lib/AuthContext'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import s from '../../styles/auth/dashboard.module.css'

const TOOLS = [
  { name: 'Merge PDF', href: '/pdf/merge', icon: '📄', cat: 'PDF' },
  { name: 'Trim Video', href: '/video/trim', icon: '🎬', cat: 'Video' },
  { name: 'Trim Audio', href: '/audio/trim', icon: '🎵', cat: 'Audio' },
  { name: 'Image Converter', href: '/convert/image-converter', icon: '🖼️', cat: 'Convert' },
  { name: 'Screen Recorder', href: '/video/screen-recorder', icon: '🖥️', cat: 'Video' },
  { name: 'Voice Recorder', href: '/audio/recorder', icon: '🎤', cat: 'Audio' },
]

export default function Dashboard() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/signin?redirect=/dashboard')
    }
  }, [user, loading])

  if (loading || !user) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--text-dim)' }}>Loading…</div>
      </div>
    )
  }

  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  const joined = new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <>
      <Head><title>Dashboard — ToolForge</title></Head>
      <Navbar />
      <main className={s.page}>
        <div className={s.container}>
          {/* Header */}
          <div className={s.header}>
            <div className={s.avatar}>{initials}</div>
            <div>
              <h1 className={s.name}>Hey, {user.name.split(' ')[0]} 👋</h1>
              <p className={s.email}>{user.email}</p>
            </div>
            <div className={s.headerRight}>
              <span className={s.planBadge} style={{ borderColor: user.plan === 'pro' ? 'var(--accent2)' : 'var(--border)', color: user.plan === 'pro' ? 'var(--accent2)' : 'var(--text-muted)' }}>
                {user.plan === 'pro' ? '⭐ PRO' : 'FREE PLAN'}
              </span>
              <button className={s.signOutBtn} onClick={signOut}>Sign Out</button>
            </div>
          </div>

          {/* Stats */}
          <div className={s.statsGrid}>
            {[
              { label: 'Member Since', value: joined },
              { label: 'Plan', value: user.plan === 'pro' ? 'Pro ⭐' : 'Free' },
              { label: 'Files Processed', value: user.filesProcessed?.toLocaleString() || '0' },
              { label: 'Tools Available', value: '43+' },
            ].map(stat => (
              <div key={stat.label} className={s.statCard}>
                <div className={s.statValue}>{stat.value}</div>
                <div className={s.statLabel}>{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Quick Access Tools */}
          <div className={s.section}>
            <div className={s.sectionHeader}>
              <h2 className={s.sectionTitle}>Quick Access</h2>
              <a href="/" className={s.sectionLink}>All tools →</a>
            </div>
            <div className={s.toolsGrid}>
              {TOOLS.map(tool => (
                <a key={tool.name} href={tool.href} className={s.toolCard}>
                  <span className={s.toolIcon}>{tool.icon}</span>
                  <div>
                    <div className={s.toolName}>{tool.name}</div>
                    <div className={s.toolCat}>{tool.cat}</div>
                  </div>
                  <span className={s.toolArrow}>→</span>
                </a>
              ))}
            </div>
          </div>

          {/* Upgrade CTA (only for free users) */}
          {user.plan === 'free' && (
            <div className={s.upgradeBanner}>
              <div className={s.upgradeLeft}>
                <div className={s.upgradeBadge}>PRO</div>
                <h3 className={s.upgradeTitle}>Unlock the full ToolForge</h3>
                <p className={s.upgradeSub}>10 GB files · No ads · Priority processing · All tools</p>
              </div>
              <a href="#" className={s.upgradeBtn}>Upgrade to Pro — $6/mo →</a>
            </div>
          )}

          {/* Account Settings */}
          <div className={s.section}>
            <div className={s.sectionHeader}>
              <h2 className={s.sectionTitle}>Account</h2>
            </div>
            <div className={s.settingsCard}>
              <div className={s.settingRow}>
                <div>
                  <div className={s.settingLabel}>Full name</div>
                  <div className={s.settingValue}>{user.name}</div>
                </div>
                <button className={s.editBtn} disabled>Edit</button>
              </div>
              <div className={s.settingRow}>
                <div>
                  <div className={s.settingLabel}>Email address</div>
                  <div className={s.settingValue}>{user.email}</div>
                </div>
                <button className={s.editBtn} disabled>Edit</button>
              </div>
              <div className={s.settingRow}>
                <div>
                  <div className={s.settingLabel}>Password</div>
                  <div className={s.settingValue}>••••••••</div>
                </div>
                <button className={s.editBtn} disabled>Change</button>
              </div>
            </div>
          </div>

        </div>
      </main>
      <Footer />
    </>
  )
}
