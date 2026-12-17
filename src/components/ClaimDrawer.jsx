import { useEffect, useState } from 'react'
import { ASSET_TYPES } from '../data/mockAssets.js'
import { verifyStoredIntegrity } from '../lib/docVerification.js'

function matchesDocRequirement(reqLabel, lockerDoc) {
  const req = reqLabel.toLowerCase()
  const name = lockerDoc.name.toLowerCase()
  const cat = lockerDoc.category.toLowerCase()
  if (req.includes('pan') && name.includes('pan')) return true
  if (req.includes('aadhaar') && name.includes('aadhaar')) return true
  if ((req.includes('passbook') || req.includes('cheque')) && (name.includes('passbook') || name.includes('cheque'))) return true
  if ((req.includes('death') || req.includes('succession') || req.includes('heir')) && cat.includes('legal')) return true
  if (req.includes('15g') && name.includes('15g')) return true
  if (req.includes('policy') && name.includes('policy')) return true
  if (req.includes('fd') && name.includes('fd')) return true
  return name.includes(req) || req.includes(name)
}

export default function ClaimDrawer({
  t,
  asset,
  documents = [],
  dpdpMasterConsent = false,
  onClose,
}) {
  const [checkedSteps, setCheckedSteps] = useState({})
  const [checkedDocs, setCheckedDocs] = useState({})
  const [hashAuditMsg, setHashAuditMsg] = useState(null)
  const [verifying, setVerifying] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    setCheckedSteps({})
    setCheckedDocs({})
    setHashAuditMsg(null)
    setSubmitted(false)
  }, [asset?.id])

  if (!asset) return null
  const type = ASSET_TYPES[asset.type]

  const doneSteps = Object.values(checkedSteps).filter(Boolean).length
  const progressPct = Math.round((doneSteps / asset.claimSteps.length) * 100)

  const toggle = (setter) => (key) =>
    setter((prev) => ({ ...prev, [key]: !prev[key] }))

  const findLockerMatch = (reqDoc) =>
    documents.find((d) => matchesDocRequirement(reqDoc, d))

  const handleVerifyAndAutofill = async () => {
    if (!dpdpMasterConsent) {
      setHashAuditMsg({
        ok: false,
        text: t.consentDisabled,
      })
      return
    }

    setVerifying(true)
    const nextDocs = { ...checkedDocs }
    let verifiedCount = 0
    let tamperedCount = 0

    for (let i = 0; i < asset.requiredDocuments.length; i++) {
      const match = findLockerMatch(asset.requiredDocuments[i])
      if (match && match.status === 'verified' && match.consentedForClaims && match.sha256) {
        const res = await verifyStoredIntegrity(match)
        if (res.matched) {
          nextDocs[i] = true
          verifiedCount++
        } else {
          tamperedCount++
        }
      }
    }

    setCheckedDocs(nextDocs)
    setVerifying(false)

    if (tamperedCount > 0) {
      setHashAuditMsg({
        ok: false,
        text: t.tamperingDetected(tamperedCount),
      })
    } else if (verifiedCount > 0) {
      setHashAuditMsg({
        ok: true,
        text: t.verifiedAutofill(verifiedCount),
      })
    } else {
      setHashAuditMsg({
        ok: false,
        text: t.noVerifiedDocuments,
      })
    }
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <aside style={styles.drawer} onClick={(e) => e.stopPropagation()}>
        <button style={styles.close} onClick={onClose} aria-label={t.close}>
          ✕
        </button>

        <span style={{ ...styles.typeLabel, color: type.color }}>{t.assetTypes[type.label] || type.label}</span>
        <h2 style={styles.title}>{asset.institution}</h2>
        <p style={styles.amount} className="amount">
          ₹{asset.amountINR.toLocaleString('en-IN')}
        </p>

        <section style={styles.section}>
          <div style={styles.progressHeader}>
            <h3 style={styles.h3}>{t.claimProgress}</h3>
            <span style={styles.pct}>{progressPct}%</span>
          </div>
          <div style={styles.progressTrack}>
            <div style={{ ...styles.progressFill, width: `${progressPct}%` }} />
          </div>

          <ol style={styles.stepList}>
            {asset.claimSteps.map((step, i) => (
              <li key={i} style={styles.stepItem}>
                <label style={styles.stepLabel}>
                  <input
                    type="checkbox"
                    checked={!!checkedSteps[i]}
                    onChange={() => toggle(setCheckedSteps)(i)}
                  />
                  <span
                    style={
                      checkedSteps[i]
                        ? { textDecoration: 'line-through', color: 'var(--ink-soft)' }
                        : undefined
                    }
                  >
                    {t.claimStepLabels[step] || step}
                  </span>
                </label>
              </li>
            ))}
          </ol>
        </section>

        <section style={styles.section}>
          <div style={styles.docHeaderRow}>
            <h3 style={styles.h3}>{t.requiredDocs}</h3>
            <button
              type="button"
              style={styles.autofillBtn}
              onClick={handleVerifyAndAutofill}
              disabled={verifying}
            >
              {verifying ? t.hashing : t.verifyAutofill}
            </button>
          </div>

          {hashAuditMsg && (
            <div
              style={{
                ...styles.auditMsg,
                ...(hashAuditMsg.ok ? styles.auditOk : styles.auditErr),
              }}
            >
              {hashAuditMsg.text}
            </div>
          )}

          <ul style={styles.docList}>
            {asset.requiredDocuments.map((doc, i) => {
              const lockerMatch = findLockerMatch(doc)
              return (
                <li key={i} style={styles.docItem}>
                  <label style={styles.stepLabel}>
                    <input
                      type="checkbox"
                      checked={!!checkedDocs[i]}
                      onChange={() => toggle(setCheckedDocs)(i)}
                    />
                    <span
                      style={
                        checkedDocs[i]
                          ? { textDecoration: 'line-through', color: 'var(--ink-soft)' }
                          : undefined
                      }
                    >
                      {t.docLabels[doc] || doc}
                    </span>
                  </label>
                  {lockerMatch && (
                    <span style={styles.lockerHint}>
                      {lockerMatch.status === 'verified'
                        ? `🔒 ${t.documentName} (${lockerMatch.sourceType === 'digilocker' ? 'DigiLocker' : t.verified})`
                        : lockerMatch.status === 'pending'
                        ? `⏳ ${t.pending} ${t.nodalReview} in DocLocker`
                        : `⚠️ ${t.missing} in DocLocker`}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
          <p style={styles.hint}>
            {t.autofillHint}
          </p>
        </section>

        {submitted ? (
          <div style={styles.submittedBanner}>
            {t.claimSubmitted}
          </div>
        ) : (
          <button
            style={{
              ...styles.submitBtn,
              ...(progressPct < 100 ? { opacity: 0.55, cursor: 'not-allowed' } : {}),
            }}
            disabled={progressPct < 100}
            onClick={() => setSubmitted(true)}
          >
            {progressPct < 100 ? t.completeSteps : t.submitClaim}
          </button>
        )}
      </aside>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(18, 56, 50, 0.35)',
    display: 'flex',
    justifyContent: 'flex-end',
    zIndex: 50,
  },
  drawer: {
    width: 'min(460px, 100%)',
    background: 'var(--paper-raised)',
    height: '100%',
    overflowY: 'auto',
    padding: '32px 28px',
    position: 'relative',
    borderLeft: '1px solid var(--line)',
  },
  close: {
    position: 'absolute',
    top: 20,
    right: 20,
    background: 'transparent',
    border: 'none',
    fontSize: '1.1rem',
    cursor: 'pointer',
    color: 'var(--ink-soft)',
  },
  typeLabel: { fontSize: '0.78rem', fontWeight: 600 },
  title: { fontSize: '1.4rem', marginTop: 6, lineHeight: 1.3 },
  amount: { fontSize: '1.3rem', color: 'var(--heading)', marginTop: 6 },
  section: { marginTop: 28 },
  h3: { fontSize: '0.95rem' },
  docHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  autofillBtn: {
    background: 'var(--teal-pale)',
    color: 'var(--teal-mid)',
    border: '1px solid var(--teal-mid)',
    borderRadius: 'var(--radius-sm)',
    padding: '5px 10px',
    fontSize: '0.76rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  auditMsg: {
    marginTop: 10,
    padding: '8px 10px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.78rem',
    lineHeight: 1.4,
  },
  auditOk: {
    background: 'var(--teal-pale)',
    border: '1px solid var(--teal-mid)',
    color: 'var(--ink)',
  },
  auditErr: {
    background: 'var(--brick-pale)',
    border: '1px solid var(--brick)',
    color: 'var(--brick)',
  },
  progressHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' },
  pct: { fontFamily: 'IBM Plex Mono, monospace', fontSize: '0.85rem', color: 'var(--teal-mid)' },
  progressTrack: {
    height: 5,
    background: 'var(--line-soft)',
    borderRadius: 3,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', background: 'var(--teal-mid)', transition: 'width 0.25s ease' },
  stepList: { listStyle: 'none', padding: 0, marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 },
  stepItem: {},
  stepLabel: { display: 'flex', gap: 10, fontSize: '0.9rem', alignItems: 'flex-start', cursor: 'pointer' },
  docList: { listStyle: 'none', padding: 0, marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 },
  docItem: { display: 'flex', flexDirection: 'column', gap: 2 },
  lockerHint: { fontSize: '0.72rem', color: 'var(--ink-soft)', marginLeft: 24 },
  hint: { fontSize: '0.78rem', color: 'var(--ink-soft)', marginTop: 12, lineHeight: 1.5 },
  submitBtn: {
    marginTop: 30,
    width: '100%',
    padding: '12px',
    background: 'var(--teal-deep)',
    color: 'var(--on-accent)',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.9rem',
    cursor: 'pointer',
  },
  submittedBanner: {
    marginTop: 24,
    padding: '12px 14px',
    background: 'var(--teal-pale)',
    border: '1px solid var(--teal-mid)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.86rem',
    fontWeight: 600,
    color: 'var(--ink)',
  },
}
