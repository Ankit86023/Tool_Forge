import { useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useAuth } from '../../lib/AuthContext'
import s from '../../styles/auth/auth.module.css'

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: '', color: '' }
  let score = 0
  if (pw.length >= 8) score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  const levels = [
    { label: 'Too short', color: 'var(--accent)' },
    { label: 'Weak', color: '#ff6b35' },
    { label: 'Fair', color: '#ffb800' },
    { label: 'Good', color: '#7dde92' },
    { label: 'Strong', color: 'var(--green)' },
    { label: 'Very strong', color: 'var(--green)' },
  ]
  return { score, ...levels[Math.min(score, 5)] }
}

export default function SignUp() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { signUp } = useAuth()
  const router = useRouter()

  const strength = getPasswordStrength(password)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!agreed) { setError('Please agree to the Terms of Service to continue.'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    setLoading(true)
    try {
      await signUp(name, email, password)
      setSuccess('Account created! Redirecting…')
      setTimeout(() => router.push('/'), 1200)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head>
        <title>Create Account — ToolForge</title>
      </Head>

      <div className={s.page}>
        <div className={s.card}>
          {/* Logo */}
          <a href="/" className={s.logo}>
            <span style={{ fontSize: 22 }}>⚡</span>
            <span className={s.logoText}>Tool<em>Forge</em></span>
          </a>

          <h1 className={s.title}>Create your account</h1>
          <p className={s.subtitle}>Free forever. No credit card required.</p>

          <form className={s.form} onSubmit={handleSubmit} noValidate>
            {/* Name */}
            <div className={s.field}>
              <label className={s.label}>Full name</label>
              <div className={s.inputWrap}>
                <span className={s.inputIcon}>👤</span>
                <input
                  className={s.input}
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className={s.field}>
              <label className={s.label}>Email address</label>
              <div className={s.inputWrap}>
                <span className={s.inputIcon}>✉️</span>
                <input
                  className={s.input}
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className={s.field}>
              <label className={s.label}>Password</label>
              <div className={s.inputWrap}>
                <span className={s.inputIcon}>🔒</span>
                <input
                  className={s.input}
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  autoComplete="new-password"
                  required
                />
                <button type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, opacity: 0.5, padding: 0 }}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
              {password && (
                <>
                  <div className={s.strengthBar}>
                    <div className={s.strengthFill} style={{ width: `${(strength.score / 5) * 100}%`, background: strength.color }} />
                  </div>
                  <div className={s.strengthText} style={{ color: strength.color }}>{strength.label}</div>
                </>
              )}
            </div>

            {/* Terms */}
            <label className={s.checkRow}>
              <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
              <span className={s.checkLabel}>
                I agree to the <a href="#" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Terms of Service</a> and <a href="#" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Privacy Policy</a>
              </span>
            </label>

            {/* Error / Success */}
            {error && <div className={s.errorMsg}><span>⚠</span> {error}</div>}
            {success && <div className={s.successMsg}>✓ {success}</div>}

            {/* Submit */}
            <button type="submit" className={s.submitBtn} disabled={loading || !name || !email || !password || !agreed}>
              {loading ? <><span className={s.spinner} /> Creating account…</> : 'Create Free Account →'}
            </button>
          </form>

          {/* What you get */}
          <div style={{ marginTop: 24, padding: '16px', background: 'var(--bg3)', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 10 }}>
              Free plan includes
            </div>
            {['43+ browser-based tools','No file size limit (in-browser)','Processing history','Secure account'].map(f => (
              <div key={f} style={{ fontSize: 12, color: 'var(--text-dim)', display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <span style={{ color: 'var(--green)', fontWeight: 700 }}>✓</span> {f}
              </div>
            ))}
          </div>

          <p className={s.switchText}>
            Already have an account?{' '}
            <a href="/auth/signin" className={s.switchLink}>Sign in</a>
          </p>
        </div>

        <a href="/" className={s.back}>← Back to ToolForge</a>
      </div>
    </>
  )
}
