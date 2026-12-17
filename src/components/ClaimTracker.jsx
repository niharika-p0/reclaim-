import { useState } from 'react'

export default function ClaimTracker({ t }) {
  const [claims] = useState([
    {
      id: 'CLM-9012',
      assetId: 'AST-1042',
      institution: 'Canara Bank (Pune Camp Branch)',
      assetType: 'Bank Deposit',
      amount: '₹18,450',
      currentStep: 3,
      totalSteps: 5,
      statusLabel: 'Under Branch Nodal Verification',
      updatedAt: '2026-10-02',
      steps: [
        { title: 'Claim Drafted', date: '2026-09-22', done: true },
        { title: 'DocLocker Auto-fill Completed', date: '2026-09-24', done: true },
        { title: 'Branch Nodal Officer Review', date: '2026-09-28', done: true },
        { title: 'In-person / Digital KYC Validation', date: 'In Progress', done: false },
        { title: 'Direct Credit to Savings A/C', date: 'Pending', done: false },
      ],
      isFlagged: false,
    },
    {
      id: 'CLM-8834',
      assetId: 'AST-2078',
      institution: 'EPFO — UAN linked (Reliance Retail)',
      assetType: 'EPF Account',
      amount: '₹96,200',
      currentStep: 2,
      totalSteps: 5,
      statusLabel: 'Employer Seeding Verification',
      updatedAt: '2026-10-01',
      steps: [
        { title: 'Online Form 13 Generated', date: '2026-09-25', done: true },
        { title: 'Employer Digital Signature Verification', date: 'In Progress', done: false },
        { title: 'Field Office Settlement', date: 'Pending', done: false },
        { title: 'Bank Account Transfer', date: 'Pending', done: false },
        { title: 'Claim Closure', date: 'Pending', done: false },
      ],
      isFlagged: false,
    },
    {
      id: 'CLM-7710',
      assetId: 'AST-5501',
      institution: 'Bank of Baroda — Matured FD',
      assetType: 'Fixed Deposit',
      amount: '₹54,000',
      currentStep: 1,
      totalSteps: 5,
      statusLabel: 'Flagged for Fraud Risk',
      updatedAt: '2026-10-03',
      steps: [
        { title: 'Claim Initiated', date: '2026-09-30', done: true },
        { title: 'Suspicious Recovery Agent Flagged', date: 'ALERT', done: false, alert: true },
        { title: 'Identity Re-verification Required', date: 'Pending', done: false },
        { title: 'Official Nodal Submission', date: 'Pending', done: false },
        { title: 'Payout', date: 'Pending', done: false },
      ],
      isFlagged: true,
      flagReason: 'Claimant contacted by unverified WhatsApp agent requesting 10% commission. Blocked by ReClaim AI.',
    },
  ])

  return (
    <div style={styles.container}>
      <div style={styles.headerBox}>
        <div>
          <h2 style={styles.title}>{t.trackerTitle}</h2>
          <p style={styles.sub}>{t.trackerSub}</p>
        </div>
      </div>

      {/* Fraud Alert Banner */}
      <div style={styles.fraudBanner}>
        <div style={styles.fraudIcon}>⚠️</div>
        <div>
          <h4 style={{ margin: '0 0 4px', color: '#900' }}>
            {t.securityAdvisory}
          </h4>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--ink)' }}>
            {t.securityAdvisoryText}
          </p>
        </div>
      </div>

      {/* Claims List */}
      <div style={styles.claimsList}>
        {claims.map((c) => (
          <div
            key={c.id}
            style={{
              ...styles.claimCard,
              ...(c.isFlagged ? styles.flaggedBorder : {}),
            }}
          >
            <div style={styles.cardTop}>
              <div>
                <span style={styles.claimId}>{c.id}</span>
                <h3 style={styles.instTitle}>{c.institution}</h3>
                <p style={styles.assetMeta}>
                  {t.assetTypes[c.assetType] || c.assetType} • <strong>{c.amount}</strong>
                </p>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    ...styles.statusBadge,
                    ...(c.isFlagged ? styles.statusFlagged : styles.statusActive),
                  }}
                >
                  {t.claimStatuses[c.id]}
                </span>
                <p style={{ margin: '6px 0 0', fontSize: '0.78rem', color: 'var(--ink-soft)' }}>
                  {t.updated}: {c.updatedAt}
                </p>
              </div>
            </div>

            {/* Flag Warning Box if suspicious activity */}
            {c.isFlagged && (
              <div style={styles.flagWarningBox}>
                <strong>🚨 {t.securityAlert}:</strong> {t.claimFlagReason}
              </div>
            )}

            {/* Progress Pipeline */}
            <div style={styles.pipeline}>
              {c.steps.map((step, idx) => (
                <div key={idx} style={styles.stepItem}>
                  <div
                    style={{
                      ...styles.stepCircle,
                      ...(step.done
                        ? styles.stepDone
                        : step.alert
                        ? styles.stepAlert
                        : styles.stepPending),
                    }}
                  >
                    {step.done ? '✓' : step.alert ? '!' : idx + 1}
                  </div>
                  <div style={styles.stepText}>
                    <p style={styles.stepTitle}>{t.claimSteps[c.id][idx]}</p>
                    <p style={styles.stepDate}>{step.date === 'In Progress' ? t.progress : step.date === 'Pending' ? t.stepPending : step.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const styles = {
  container: {
    padding: '32px clamp(20px, 5vw, 64px)',
    maxWidth: 1200,
    margin: '0 auto',
  },
  headerBox: { marginBottom: 24 },
  title: { margin: 0, fontSize: '1.6rem', color: 'var(--heading)' },
  sub: { margin: '4px 0 0', color: 'var(--ink-soft)', fontSize: '0.92rem' },
  fraudBanner: {
    background: '#fff5f5',
    border: '1px solid #feb2b2',
    borderRadius: 'var(--radius-md)',
    padding: '16px 20px',
    display: 'flex',
    gap: 16,
    alignItems: 'center',
    marginBottom: 28,
  },
  fraudIcon: { fontSize: '1.8rem' },
  claimsList: { display: 'flex', flexDirection: 'column', gap: 24 },
  claimCard: {
    background: 'var(--paper-raised)',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-md)',
    padding: 24,
  },
  flaggedBorder: {
    borderColor: '#e53e3e',
    boxShadow: '0 0 0 1px #e53e3e',
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 18,
    flexWrap: 'wrap',
  },
  claimId: {
    fontSize: '0.75rem',
    fontFamily: 'monospace',
    color: 'var(--ink-soft)',
    textTransform: 'uppercase',
  },
  instTitle: { margin: '4px 0 2px', fontSize: '1.2rem', color: 'var(--heading)' },
  assetMeta: { margin: 0, fontSize: '0.9rem', color: 'var(--teal-deep)' },
  statusBadge: {
    fontSize: '0.8rem',
    fontWeight: 700,
    padding: '6px 12px',
    borderRadius: 'var(--radius-sm)',
    display: 'inline-block',
  },
  statusActive: { background: 'var(--teal-pale)', color: 'var(--teal-deep)' },
  statusFlagged: { background: '#fed7d7', color: '#9b2c2c' },
  flagWarningBox: {
    background: '#fff5f5',
    borderLeft: '4px solid #e53e3e',
    padding: '10px 14px',
    borderRadius: '0 4px 4px 0',
    fontSize: '0.85rem',
    color: '#9b2c2c',
    marginBottom: 20,
  },
  pipeline: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: 14,
    paddingTop: 16,
    borderTop: '1px solid var(--line)',
  },
  stepItem: { display: 'flex', gap: 10, alignItems: 'flex-start' },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.75rem',
    fontWeight: 700,
    flexShrink: 0,
    marginTop: 2,
  },
  stepDone: { background: 'var(--teal-mid)', color: '#fff' },
  stepAlert: { background: '#e53e3e', color: '#fff' },
  stepPending: { background: 'var(--line)', color: 'var(--ink-soft)' },
  stepText: { display: 'flex', flexDirection: 'column' },
  stepTitle: { margin: 0, fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink)' },
  stepDate: { margin: '2px 0 0', fontSize: '0.75rem', color: 'var(--ink-soft)' },
}
