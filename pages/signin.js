import { useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useAuth } from '../lib/AuthContext'
import Navbar from '../components/Navbar'
import s from '../styles/auth/auth.module.css'

export default function SignIn() {
  const { login } = useAuth()
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await login(form.email, form.password)
      router.push(router.query.redirect || '/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head><title>Sign In — ToolForge</title></Head>
      <Navbar />
      <main className={s.page}>
        <div className={s.grid} aria-hidden="true" />

        <div className={s.card}>
          {/* Logo */}
          <a href="/" className={s.logo}>⚡ Tool<em>Forge</em></a>

          <div className={s.header}>
            <h1 className={s.title}>Welcome back</h1>
            <p className={s.sub}>Sign in to your ToolForge account</p>
          </div>

          {/* Social placeholder */}
          <div className={s.socials}>
            <button className={s.socialBtn} type="button">
              <span>G</span> Continue with Google
            </button>
          </div>

          <div className={s.divider}><span>or continue with email</span></div>

          {error && (
            <div className={s.errorBox}>
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className={s.form}>
            <div className={s.field}>
              <label className={s.label}>Email address</label>
              <input
                className={s.input}
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={set('email')}
                required
                autoComplete="email"
              />
            </div>

            <div className={s.field}>
              <div className={s.labelRow}>
                <label className={s.label}>Password</label>
                <a href="/forgot-password" className={s.forgotLink}>Forgot password?</a>
              </div>
              <input
                className={s.input}
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={set('password')}
                required
                autoComplete="current-password"
              />
            </div>

            <button className={s.submitBtn} type="submit" disabled={loading}>
              {loading ? (
                <span className={s.spinner} />
              ) : (
                <>Sign In <span>→</span></>
              )}
            </button>
          </form>

          <p className={s.switchText}>
            Don't have an account?{' '}
            <a href="/signup" className={s.switchLink}>Create one free →</a>
          </p>
        </div>

        {/* Feature list beside the form */}
        <div className={s.features}>
          <div className={s.featuresTitle}>Everything you need.</div>
          {[
            { icon: '🎬', label: '12 Video tools' },
            { icon: '🎵', label: '8 Audio tools' },
            { icon: '📄', label: '9 PDF tools' },
            { icon: '🔄', label: '4 Converters' },
            { icon: '🔒', label: '100% browser-based' },
            { icon: '⚡', label: 'No install required' },
          ].map(f => (
            <div key={f.label} className={s.featureItem}>
              <span className={s.featureIcon}>{f.icon}</span>
              <span className={s.featureLabel}>{f.label}</span>
            </div>
          ))}
        </div>
      </main>
    </>
  )
}
