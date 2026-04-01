import { useState } from 'react'
import styles from './PragatiMeter.module.css'

const DISTRICTS = ['Pune', 'Nashik', 'Nagpur', 'Amravati', 'Aurangabad', 'Solapur']
const DISTRICT_DATA = {
    Pune: { score: 72, label: 'Good', rank: '4th of 36', metrics: [{ n: 'Fund utilisation', s: 81, c: '#16a34a', b: '#22c55e' }, { n: 'Project delivery', s: 64, c: '#c97010', b: '#f59e0b' }, { n: 'Citizen satisfaction', s: 77, c: '#1e4a80', b: '#4f7ef8' }, { n: 'Transparency index', s: 88, c: '#15803d', b: '#22c55e' }, { n: 'Corruption risk', s: 38, c: '#dc2626', b: '#ef4444' }, { n: 'Report resolution', s: 69, c: '#c97010', b: '#f59e0b' }] },
    Nashik: { score: 58, label: 'Average', rank: '12th of 36', metrics: [{ n: 'Fund utilisation', s: 65, c: '#c97010', b: '#f59e0b' }, { n: 'Project delivery', s: 52, c: '#dc2626', b: '#ef4444' }, { n: 'Citizen satisfaction', s: 61, c: '#c97010', b: '#f59e0b' }, { n: 'Transparency index', s: 72, c: '#16a34a', b: '#22c55e' }, { n: 'Corruption risk', s: 61, c: '#dc2626', b: '#ef4444' }, { n: 'Report resolution', s: 48, c: '#dc2626', b: '#ef4444' }] },
    Nagpur: { score: 83, label: 'Excellent', rank: '2nd of 36', metrics: [{ n: 'Fund utilisation', s: 90, c: '#16a34a', b: '#22c55e' }, { n: 'Project delivery', s: 78, c: '#16a34a', b: '#22c55e' }, { n: 'Citizen satisfaction', s: 85, c: '#16a34a', b: '#22c55e' }, { n: 'Transparency index', s: 92, c: '#16a34a', b: '#22c55e' }, { n: 'Corruption risk', s: 18, c: '#16a34a', b: '#22c55e' }, { n: 'Report resolution', s: 80, c: '#16a34a', b: '#22c55e' }] },
    Amravati: { score: 47, label: 'Poor', rank: '28th of 36', metrics: [{ n: 'Fund utilisation', s: 44, c: '#dc2626', b: '#ef4444' }, { n: 'Project delivery', s: 41, c: '#dc2626', b: '#ef4444' }, { n: 'Citizen satisfaction', s: 52, c: '#c97010', b: '#f59e0b' }, { n: 'Transparency index', s: 58, c: '#c97010', b: '#f59e0b' }, { n: 'Corruption risk', s: 74, c: '#dc2626', b: '#ef4444' }, { n: 'Report resolution', s: 39, c: '#dc2626', b: '#ef4444' }] },
    Aurangabad: { score: 65, label: 'Average', rank: '9th of 36', metrics: [{ n: 'Fund utilisation', s: 70, c: '#c97010', b: '#f59e0b' }, { n: 'Project delivery', s: 62, c: '#c97010', b: '#f59e0b' }, { n: 'Citizen satisfaction', s: 68, c: '#c97010', b: '#f59e0b' }, { n: 'Transparency index', s: 74, c: '#16a34a', b: '#22c55e' }, { n: 'Corruption risk', s: 45, c: '#c97010', b: '#f59e0b' }, { n: 'Report resolution', s: 60, c: '#c97010', b: '#f59e0b' }] },
    Solapur: { score: 79, label: 'Good', rank: '5th of 36', metrics: [{ n: 'Fund utilisation', s: 84, c: '#16a34a', b: '#22c55e' }, { n: 'Project delivery', s: 72, c: '#16a34a', b: '#22c55e' }, { n: 'Citizen satisfaction', s: 80, c: '#16a34a', b: '#22c55e' }, { n: 'Transparency index', s: 85, c: '#16a34a', b: '#22c55e' }, { n: 'Corruption risk', s: 28, c: '#16a34a', b: '#22c55e' }, { n: 'Report resolution', s: 74, c: '#16a34a', b: '#22c55e' }] },
}
const SCORE_LABEL = { Excellent: { color: '#15803d', bg: '#dcfce7' }, Good: { color: '#1e4a80', bg: '#dbeafe' }, Average: { color: '#c97010', bg: '#fef3c7' }, Poor: { color: '#dc2626', bg: '#fee2e2' } }

export default function PragatiMeter() {
    const [selected, setSelected] = useState('Pune')
    const data = DISTRICT_DATA[selected]
    const lStyle = SCORE_LABEL[data.label]
    const radius = 54; const circ = 2 * Math.PI * radius; const dash = (data.score / 100) * circ

    return (
        <div className={styles.page}>
            <div className={styles.hd}>
                <div>
                    <h2 className={styles.title}>📊 PragatiMeter — District Health Score</h2>
                    <p className={styles.sub}>Composite score across fund utilisation, project delivery, citizen satisfaction &amp; transparency</p>
                </div>
                <span className={styles.updBadge}>Updated today</span>
            </div>

            <div className={styles.mainGrid}>
                {/* Donut */}
                <div className={styles.donutCol}>
                    <div className={styles.donutWrap}>
                        <svg width="160" height="160" viewBox="0 0 160 160">
                            <circle cx="80" cy="80" r={radius} fill="none" stroke="#e4eaf5" strokeWidth="14" />
                            <circle cx="80" cy="80" r={radius} fill="none" stroke="#2563eb" strokeWidth="14"
                                strokeLinecap="round"
                                strokeDasharray={`${dash} ${circ - dash}`}
                                strokeDashoffset={circ / 4}
                                style={{ transition: 'stroke-dasharray 0.8s ease' }}
                            />
                        </svg>
                        <div className={styles.donutCenter}>
                            <div className={styles.donutScore}>{data.score}</div>
                            <div className={styles.donutOf}>out of 100</div>
                            <div className={styles.donutLabel} style={{ color: lStyle.color }}>{data.label}</div>
                        </div>
                    </div>
                    <div className={styles.distInfo}>
                        <div className={styles.distName}>{selected}, Maharashtra</div>
                        <div className={styles.distRank}>Rank <strong>{data.rank}</strong></div>
                    </div>
                    <button className={styles.compareBtn}>Compare districts ↗</button>
                </div>

                {/* Metrics */}
                <div className={styles.metricsGrid}>
                    {data.metrics.map(m => (
                        <div key={m.n} className={styles.metricCard}>
                            <div className={styles.metricTop}>
                                <span className={styles.metricName}>{m.n}</span>
                                <span className={styles.metricScore} style={{ color: m.c }}>{m.s}</span>
                            </div>
                            <div className={styles.metricTrack}>
                                <div className={styles.metricFill} style={{ width: `${m.s}%`, background: m.b }} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* District tabs */}
            <div className={styles.tabs}>
                {DISTRICTS.map(d => (
                    <button key={d} className={`${styles.tab} ${selected === d ? styles.tabActive : ''}`} onClick={() => setSelected(d)}>{d}</button>
                ))}
            </div>
        </div>
    )
}