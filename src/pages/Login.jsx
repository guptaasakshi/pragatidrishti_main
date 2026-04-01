import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
import styles from './Auth.module.css'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(email, password)
      if (user.role === 'ADMIN') navigate('/admin')
      else if (user.role === 'MAIN_GOVT') navigate('/government')
      else if (user.role === 'GOVT_EMPLOYEE') navigate('/employee')
      else if (user.role === 'CONTRACTOR') navigate('/contractor')
      else if (user.role === 'CITIZEN') navigate('/citizen')
      else navigate('/')
    } catch (err) {
      setError(err.message || 'Failed to login')
    }
    setLoading(false)
  }

  const DEMOS = [
    { label: 'Citizen', email: 'citizen@demo.com' },
    { label: 'Authority', email: 'authority@demo.com' },
    { label: 'Admin', email: 'admin@demo.com' },
  ]

  return (
    <div className={styles.page}>
      {/* Animated background layers */}
      <div className={styles.bgGrid} aria-hidden />
      <div className={styles.blob1} aria-hidden />
      <div className={styles.blob2} aria-hidden />
      <div className={styles.blob3} aria-hidden />
      <div className={styles.scanLine} aria-hidden />

      <div className={styles.card}>
        {/* Logo */}
        <div className={styles.logoRow}>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg"
            alt="Emblem of India"
            className={styles.emblem}
          />
          <div>
            <div className={styles.logoTitle}>PragatiDrishti</div>
            <div className={styles.logoSub}>Secure Portal Access</div>
          </div>
        </div>

        <div className={styles.cardHd}>
          <h2 className={styles.cardTitle}>Welcome Back</h2>
          <p className={styles.cardSub}>Sign in to your dashboard</p>
        </div>

        {error && (
          <div className={styles.alertError}>
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Email Address</label>
            <div className={styles.inputWrap}>
              <span className={styles.inputIcon}>📧</span>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <div className={styles.inputWrap}>
              <span className={styles.inputIcon}>🔒</span>
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className={styles.input}
              />
              <button type="button" className={styles.eyeBtn} onClick={() => setShowPass(v => !v)}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading
              ? <><span className={styles.spinner} /> Signing in...</>
              : 'Sign In →'
            }
          </button>
        </form>

        {/* Demo quick-fill */}
        <div className={styles.demoRow}>
          <span className={styles.demoLabel}>Quick demo:</span>
          {DEMOS.map(d => (
            <button
              key={d.email}
              className={styles.demoChip}
              onClick={() => { setEmail(d.email); setPassword('demo123') }}
            >
              {d.label}
            </button>
          ))}
        </div>

        <div className={styles.footer}>
          Don't have an account?{' '}
          <Link to="/signup" className={styles.footerLink}>Register Now</Link>
        </div>
      </div>
    </div>
  )
}