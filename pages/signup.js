import { useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useAuth } from '../lib/AuthContext'
import Navbar from '../components/Navbar'
import s from '../styles/auth/auth.module.css'

export default function SignUp() {
  const { register } = useAuth()
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const strength = (p) => {
    if (!p) return 0
    let s = 0
    if (p.length >= 6) s++
    if (p.length >= 10) s++
    if (/[A-Z]/.test(p)) s++
    if (/[0-9]/.test(p)) s++
    if (/[^A-Za-z0-9]/.test(p)) s++
    return s
  }

  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong']
  const strengthColor = ['', '#ff4d00', '#ffb800', '#ffb800', '#00ff88', '#00ff88']
  const pw = strength(form.password)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) { setError('Passwords do not match'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      router.push('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head><title>Create Account — ToolForge</title></Head>
      <Navbar />
      <main className={s.page}>
        <div className={s.grid} aria-hidden="true" />

        <div className={s.card}>
          <a href="/" className={s.logo}>⚡ Tool<em>Forge</em></a>

          <div className={s.header}>
            <h1 className={s.title}>Create your account</h1>
            <p className={s.sub}>Free forever. No credit card required.</p>
          </div>

          <div className={s.socials}>
            <button className={s.socialBtn} type="button">
              <span>G</span> Continue with Google
            </button>
          </div>

          <div className={s.divider}><span>or sign up with email</span></div>

          {error && (
            <div className={s.errorBox}>
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className={s.form}>
            <div className={s.field}>
              <label className={s.label}>Full name</label>
              <input
                className={s.input}
                type="text"
                placeholder="Your name"
                value={form.name}
                onChange={set('name')}
                required
                autoComplete="name"
                minLength={2}
              />
            </div>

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
              <label className={s.label}>Password</label>
              <input
                className={s.input}
                type="password"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={set('password')}
                required
                autoComplete="new-password"
              />
              {form.password && (
                <div className={s.strengthBar}>
                  <div className={s.strengthTrack}>
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className={s.strengthSegment}
                        style={{ background: pw >= i ? strengthColor[pw] : 'var(--border)' }} />
                    ))}
                  </div>
                  <span className={s.strengthLabel} style={{ color: strengthColor[pw] }}>
                    {strengthLabel[pw]}
                  </span>
                </div>
              )}
            </div>

            <div className={s.field}>
              <label className={s.label}>Confirm password</label>
              <input
                className={s.input}
                type="password"
                placeholder="Repeat your password"
                value={form.confirm}
                onChange={set('confirm')}
                required
                autoComplete="new-password"
                style={{ borderColor: form.confirm && form.confirm !== form.password ? 'var(--accent)' : '' }}
              />
            </div>

            <p className={s.terms}>
              By creating an account you agree to our{' '}
              <a href="#" className={s.switchLink}>Terms of Service</a> and{' '}
              <a href="#" className={s.switchLink}>Privacy Policy</a>.
            </p>

            <button className={s.submitBtn} type="submit" disabled={loading}>
              {loading ? <span className={s.spinner} /> : <>Create Account <span>→</span></>}
            </button>
          </form>

          <p className={s.switchText}>
            Already have an account?{' '}
            <a href="/signin" className={s.switchLink}>Sign in →</a>
          </p>
        </div>

        {/* Right panel */}
        <div className={s.features}>
          <div className={s.featuresTitle}>Free account includes:</div>
          {[
            { icon: '✓', label: '43 working browser tools' },
            { icon: '✓', label: 'Files up to 100 MB' },
            { icon: '✓', label: 'No watermarks' },
            { icon: '✓', label: 'Processing history' },
            { icon: '✓', label: 'No install required' },
            { icon: '⚡', label: 'Upgrade to Pro anytime' },
          ].map(f => (
            <div key={f.label} className={s.featureItem}>
              <span className={s.featureIcon} style={{ color: f.icon === '⚡' ? 'var(--accent)' : 'var(--green)' }}>{f.icon}</span>
              <span className={s.featureLabel}>{f.label}</span>
            </div>
          ))}
        </div>
      </main>
    </>
  )
}
