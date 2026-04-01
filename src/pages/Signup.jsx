import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
import styles from './Auth.module.css'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value })

  const getRoleNote = (email) => {
    if (email.endsWith('@pragati.gov.in')) return { label: '🛡️ Admin / Main Govt Account', color: '#f87171' }
    if (email.endsWith('@gov.pragati.in')) return { label: '🏛️ Govt Employee Account', color: '#60a5fa' }
    if (email.endsWith('@congov.mail.in')) return { label: '🏗️ Contractor Account (Pending Approval)', color: '#fbbf24' }
    if (email.includes('@')) return { label: '👤 Citizen Account', color: '#4ade80' }
    return null
  }

  const roleNote = getRoleNote(formData.email)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setSuccess('')
    setLoading(true)
    try {
      const res = await signup(formData)
      setSuccess(`${res.message} Role: ${res.role}`)
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      setError(err.message || 'Failed to signup')
    }
    setLoading(false)
  }

  return (
    <div className={styles.page}>
      {/* Animated background layers */}
      <div className={styles.bgGrid} aria-hidden />
      <div className={styles.blob1} aria-hidden />
      <div className={styles.blob2} aria-hidden />
      <div className={styles.blob3} aria-hidden />
      <div className={styles.scanLine} aria-hidden />

      <div className={`${styles.card} ${styles.cardWide}`}>
        {/* Logo */}
        <div className={styles.logoRow}>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg"
            alt="Emblem of India"
            className={styles.emblem}
          />
          <div>
            <div className={styles.logoTitle}>PRAGATI 2.0</div>
            <div className={styles.logoSub}>Citizen &amp; Official Registration</div>
          </div>
        </div>

        <div className={styles.cardHd}>
          <h2 className={styles.cardTitle}>Create Account</h2>
          <p className={styles.cardSub}>Register to access your portal</p>
        </div>

        {error && (
          <div className={styles.alertError}>
            <span>⚠️</span> {error}
          </div>
        )}
        {success && (
          <div className={styles.alertSuccess}>
            <span>✅</span> {success} Redirecting...
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label className={styles.label}>Full Name</label>
              <div className={styles.inputWrap}>
                <span className={styles.inputIcon}>👤</span>
                <input
                  name="name" type="text" value={formData.name}
                  onChange={handleChange} required className={styles.input}
                  placeholder="Your full name"
                />
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Phone Number</label>
              <div className={styles.inputWrap}>
                <span className={styles.inputIcon}>📱</span>
                <input
                  name="phone" type="text" value={formData.phone}
                  onChange={handleChange} className={styles.input}
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Email Address</label>
            <div className={styles.inputWrap}>
              <span className={styles.inputIcon}>📧</span>
              <input
                name="email" type="email" value={formData.email}
                onChange={handleChange} required className={styles.input}
                placeholder="Use role-specific domain for official accounts"
              />
            </div>
            {roleNote && (
              <div
                className={styles.roleNote}
                style={{ color: roleNote.color, borderColor: `${roleNote.color}40`, background: `${roleNote.color}10` }}
              >
                {roleNote.label}
              </div>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <div className={styles.inputWrap}>
              <span className={styles.inputIcon}>🔒</span>
              <input
                name="password" type="password" value={formData.password}
                onChange={handleChange} required className={styles.input}
                placeholder="Min. 8 characters"
              />
            </div>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading
              ? <><span className={styles.spinner} /> Creating Account...</>
              : 'Create Account →'
            }
          </button>
        </form>

        {/* Role guide */}
        <div className={styles.roleGuide}>
          <div className={styles.roleGuideTitle}>Role-based email domains</div>
          <div className={styles.roleGuideGrid}>
            <div className={styles.roleGuideItem}><span style={{ color: '#f87171' }}>🛡️</span> @pragati.gov.in → Admin</div>
            <div className={styles.roleGuideItem}><span style={{ color: '#60a5fa' }}>🏛️</span> @gov.pragati.in → Officer</div>
            <div className={styles.roleGuideItem}><span style={{ color: '#fbbf24' }}>🏗️</span> @congov.mail.in → Contractor</div>
            <div className={styles.roleGuideItem}><span style={{ color: '#4ade80' }}>👤</span> Any email → Citizen</div>
          </div>
        </div>

        <div className={styles.footer}>
          Already have an account?{' '}
          <Link to="/login" className={styles.footerLink}>Sign In</Link>
        </div>
      </div>
    </div>
  )
}