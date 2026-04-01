import { Link } from 'react-router-dom'
import styles from './Auth.module.css'

export default function Unauthorized() {
  return (
    <div className={styles.page}>
      <div className={styles.bgGrid} aria-hidden />
      <div className={styles.blob1} aria-hidden />
      <div className={styles.blob2} aria-hidden />

      <div className={styles.card} style={{ textAlign: 'center' }}>
        <div className={styles.logoRow} style={{ justifyContent: 'center' }}>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg"
            alt="Emblem"
            className={styles.emblem}
          />
        </div>

        <div style={{ fontSize: '4rem', fontWeight: 800, color: '#dc2626', marginBottom: '0.75rem' }}>403</div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>Access Denied</h2>
        <p style={{ color: '#64748b', marginBottom: '2rem', lineHeight: 1.6, fontSize: '0.9rem' }}>
          You don't have permission to access this page based on your current role.
          Please contact your administrator if you believe this is an error.
        </p>

        <Link
          to="/"
          style={{
            display: 'inline-block',
            background: 'linear-gradient(135deg,#1e3a8a,#2563eb)',
            color: '#fff',
            padding: '0.75rem 1.75rem',
            borderRadius: '10px',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: '0.9rem',
            boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
            transition: 'all 0.25s',
          }}
          onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
        >
          ← Return to Home
        </Link>
      </div>
    </div>
  )
}