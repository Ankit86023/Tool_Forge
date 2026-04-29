import { useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useAuth } from '../../lib/AuthContext'
import s from '../../styles/auth/auth.module.css'

export default function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { signIn } = useAuth()
  const router = useRouter()
  const redirect = router.query.redirect || '/'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await signIn(email, password)
      router.push(redirect)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head>
        <title>Sign In — ToolForge</title>
      </Head>

      <div className={s.page}>
        <div className={s.card}>
          {/* Logo */}
          <a href="/" className={s.logo}>
            <span style={{ fontSize: 22 }}>⚡</span>
            <span className={s.logoText}>Tool<em>Forge</em></span>
          </a>

          <h1 className={s.title}>Welcome back</h1>
          <p className={s.subtitle}>Sign in to your ToolForge account</p>

          <form className={s.form} onSubmit={handleSubmit} noValidate>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className={s.label}>Password</label>
                <a href="#" style={{ fontSize: 12, color: 'var(--accent)', textDecoration: 'none' }}>Forgot password?</a>
              </div>
              <div className={s.inputWrap}>
                <span className={s.inputIcon}>🔒</span>
                <input
                  className={s.input}
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, opacity: 0.5, padding: 0 }}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className={s.errorMsg}>
                <span>⚠</span> {error}
              </div>
            )}

            {/* Submit */}
            <button type="submit" className={s.submitBtn} disabled={loading || !email || !password}>
              {loading ? <><span className={s.spinner} /> Signing in…</> : 'Sign In →'}
            </button>
          </form>

          <p className={s.switchText}>
            Don't have an account?{' '}
            <a href="/auth/signup" className={s.switchLink}>Create one free</a>
          </p>
        </div>

        <a href="/" className={s.back}>← Back to ToolForge</a>
      </div>
    </>
  )
}
