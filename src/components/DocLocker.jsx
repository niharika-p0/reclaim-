import { useState } from 'react'
import {
  DIGILOCKER_CATALOG,
  fetchFromDigiLockerSandbox,
  verifyPhysicalDocument,
  verifyStoredIntegrity,
} from '../lib/docVerification.js'

export default function DocLocker({
  t,
  documents,
  setDocuments,
  dpdpMasterConsent,
  setDpdpMasterConsent,
}) {
  // DigiLocker Sandbox Modal State
  const [dlModalOpen, setDlModalOpen] = useState(false)
  const [dlStep, setDlStep] = useState(1)
  const [dlHolderName, setDlHolderName] = useState('Rameshwar Padwal')
  const [dlEmail, setDlEmail] = useState('')
  const [dlPanInput, setDlPanInput] = useState('ABCDE1234F')
  const [dlConsentChecked, setDlConsentChecked] = useState(false)
  const [dlOtp, setDlOtp] = useState('')
  const [dlSelectedKeys, setDlSelectedKeys] = useState(['pan', 'aadhaar'])
  const [dlLoading, setDlLoading] = useState(false)
  const [dlOtpLoading, setDlOtpLoading] = useState(false)
  const [dlError, setDlError] = useState('')

  // Physical Document Upload Modal State (Non-DigiLocker docs)
  const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [newDocName, setNewDocName] = useState('')
  const [newDocCategory, setNewDocCategory] = useState('Financial Account Proof')
  const [newDocRefNum, setNewDocRefNum] = useState('')
  const [newDocHolderName, setNewDocHolderName] = useState('Rameshwar Padwal')
  const [newDocIfsc, setNewDocIfsc] = useState('')
  const [newDocFile, setNewDocFile] = useState(null)
  const [uploadError, setUploadError] = useState('')
  const [uploading, setUploading] = useState(false)

  // Live Hash / Digital Signature Inspection Modal
  const [inspectDoc, setInspectDoc] = useState(null)
  const [hashCheckResult, setHashCheckResult] = useState(null)

  const verifiedDigiLockerHolder =
    documents.find((d) => d.sourceType === 'digilocker' && d.status === 'verified')
      ?.holderName || 'Rameshwar Padwal'

  const toggleDocConsent = (id) => {
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, consentedForClaims: !d.consentedForClaims } : d
      )
    )
  }

  const handleDeleteDoc = (id, docName) => {
    if (
      window.confirm(
        t.deleteDocConfirm(docName)
      )
    ) {
      setDocuments((prev) => prev.filter((d) => d.id !== id))
    }
  }

  // --- DigiLocker Sandbox Flow ---
  const openDigiLockerModal = () => {
    setDlStep(1)
    setDlOtp('')
    setDlError('')
    setDlConsentChecked(false)
    setDlModalOpen(true)
  }

  const handleDlSendOtp = async (e) => {
    e.preventDefault()
    setDlError('')
    if (!dlHolderName.trim()) {
      setDlError(t.enterClaimantName)
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dlEmail.trim())) {
      setDlError(t.enterEmail)
      return
    }
    if (!dlConsentChecked) {
      setDlError(t.consentRequired)
      return
    }
    setDlOtpLoading(true)
    try {
      const response = await fetch('/api/email-otp/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: dlEmail.trim() }),
      })
      const result = await response.json()
      if (!response.ok) {
        const messages = {
          EMAIL_SENDER_NOT_CONFIGURED: t.mailNotConfigured,
          EMAIL_DELIVERY_FAILED: t.mailDeliveryFailed,
          EMAIL_SEND_LIMIT: t.sendLimit,
          EMAIL_RESEND_WAIT: t.resendWait(result.retryAfterSeconds || 60),
          INVALID_EMAIL: t.enterEmail,
        }
        const error = new Error(messages[result.code] || t.mailDeliveryFailed)
        error.localized = true
        throw error
      }
      setDlStep(2)
    } catch (error) {
      setDlError(error.localized ? error.message : t.mailDeliveryFailed)
    } finally {
      setDlOtpLoading(false)
    }
  }

  const handleDlVerifyOtp = async (e) => {
    e.preventDefault()
    setDlError('')
    if (!/^[0-9]{6}$/.test(dlOtp.trim())) {
      setDlError(t.invalidDemoOtp)
      return
    }
    setDlOtpLoading(true)
    try {
      const response = await fetch('/api/email-otp/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: dlEmail.trim(), code: dlOtp.trim() }),
      })
      const result = await response.json()
      if (!response.ok || !result.verified) throw new Error(t.codeExpired)
      setDlStep(3)
    } catch (error) {
      setDlError(error.message === t.codeExpired ? error.message : t.mailDeliveryFailed)
    } finally {
      setDlOtpLoading(false)
    }
  }

  const toggleDlKey = (key) => {
    setDlSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    )
  }

  const handleDlFetchSubmit = async (e) => {
    e.preventDefault()
    if (dlSelectedKeys.length === 0) {
      setDlError(t.selectDocument)
      return
    }
    setDlLoading(true)
    setDlError('')
    try {
      const fetchedDocs = await fetchFromDigiLockerSandbox({
        holderName: dlHolderName,
        panInput: dlPanInput,
        selectedKeys: dlSelectedKeys,
      })

      setDocuments((prev) => {
        const fetchedNames = new Set(fetchedDocs.map((fd) => fd.name))
        const remaining = prev.filter((d) => !fetchedNames.has(d.name))
        return [...fetchedDocs, ...remaining]
      })
      setDlModalOpen(false)
    } catch (err) {
      setDlError(err.message || t.fetchFailed)
    } finally {
      setDlLoading(false)
    }
  }

  // --- Physical Upload Verification Flow ---
  const openUploadModal = () => {
    setUploadError('')
    setNewDocName('')
    setNewDocRefNum('')
    setNewDocIfsc('')
    setNewDocHolderName(verifiedDigiLockerHolder)
    setNewDocFile(null)
    setUploadModalOpen(true)
  }

  const handlePhysicalUpload = async (e) => {
    e.preventDefault()
    if (!newDocName.trim()) return
    setUploading(true)
    setUploadError('')

    const result = await verifyPhysicalDocument({
      docName: newDocName,
      category: newDocCategory,
      referenceNum: newDocRefNum,
      claimantNameOnDoc: newDocHolderName,
      verifiedHolderName: verifiedDigiLockerHolder,
      ifscCode: newDocIfsc,
      file: newDocFile,
    })

    setUploading(false)

    if (!result.ok) {
      setUploadError(result.error)
      return
    }

    setDocuments((prev) => [result.document, ...prev])
    setUploadModalOpen(false)
  }

  // --- Live SHA-256 Integrity Check & Tamper Simulation ---
  const handleInspectDoc = async (doc) => {
    setInspectDoc(doc)
    if (doc.sha256) {
      const res = await verifyStoredIntegrity(doc)
      setHashCheckResult({ ...res, tamperedSimulated: false })
    } else {
      setHashCheckResult(null)
    }
  }

  const handleSimulateTamper = async () => {
    if (!inspectDoc) return
    const alteredDoc = {
      ...inspectDoc,
      fileRef: null,
      canonicalPayload: `${inspectDoc.canonicalPayload || inspectDoc.fileNum}_TAMPERED_BYTE`,
    }
    const res = await verifyStoredIntegrity(alteredDoc)
    setHashCheckResult({
      matched: false,
      storedHash: inspectDoc.sha256,
      recomputedHash: res.recomputedHash,
      tamperedSimulated: true,
    })
  }

  return (
    <div style={styles.container}>
      <div style={styles.headerBox}>
        <div>
          <h2 style={styles.title}>{t.docLockerTitle}</h2>
          <p style={styles.sub}>{t.docLockerSub}</p>
        </div>
        <div style={styles.actionBtnGroup}>
          <button style={styles.digiLockerBtn} onClick={openDigiLockerModal}>
            🏛️ {t.fetchDigiLocker}
          </button>
          <button style={styles.uploadBtn} onClick={openUploadModal}>
            + {t.uploadPhysicalDocument}
          </button>
        </div>
      </div>

      <label style={styles.consentToggle}>
        <input type="checkbox" checked={dpdpMasterConsent} onChange={(e) => setDpdpMasterConsent(e.target.checked)} />
        <span>{t.autofillConsent}</span>
      </label>

      {/* Document Grid */}
      <div style={styles.grid}>
        {documents.length === 0 && <p style={styles.emptyState}>{t.noDocuments}</p>}
        {documents.map((doc) => (
          <div key={doc.id} style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.categoryBadge}>{t.categoryLabels[doc.category] || doc.category}</span>
              <span
                style={{
                  ...styles.statusBadge,
                  ...(doc.status === 'verified'
                    ? styles.statusVerified
                    : doc.status === 'pending'
                    ? styles.statusPending
                    : styles.statusMissing),
                }}
              >
                {doc.status === 'verified'
                  ? `🔒 ${t.verified}`
                  : doc.status === 'pending'
                  ? `⏳ ${t.nodalReview}`
                  : `⚠️ ${t.missing}`}
              </span>
            </div>

            <div style={styles.sourceRow}>
              <span style={styles.sourcePill}>
                {doc.sourceType === 'digilocker'
                  ? t.docVerifiedSource
                  : doc.sourceType === 'physical_upload'
                  ? t.docPhysicalSource
                  : `⬜ ${t.notProvided}`}
              </span>
            </div>

            <h3 style={styles.docName}>{t.docLabels[doc.name] || doc.name}</h3>
            <p style={styles.docNum}>
              {doc.fileNum} {doc.holderName ? `• ${doc.holderName}` : ''}
            </p>
            <p style={styles.verifyDetail}>{doc.verificationDetail}</p>

            {doc.sha256 && (
              <div style={styles.hashBox}>
                <span style={styles.hashLabel}>SHA-256:</span>
                <code style={styles.hashCode}>
                  {doc.sha256.slice(0, 12)}…{doc.sha256.slice(-8)}
                </code>
              </div>
            )}

            <p style={styles.docMeta}>
                {doc.signatureStatus} • {t.updated}: {doc.updatedAt}
            </p>

            <div style={styles.cardFooter}>
              <label style={styles.cardToggle}>
                <input
                  type="checkbox"
                  checked={doc.consentedForClaims && dpdpMasterConsent}
                  disabled={!dpdpMasterConsent || doc.status !== 'verified'}
                  onChange={() => toggleDocConsent(doc.id)}
                />
                <span>{t.documentConsent}</span>
              </label>

              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  style={styles.viewBtn}
                  onClick={() => handleInspectDoc(doc)}
                >
                  {doc.sha256 ? t.verifyHash : t.details}
                </button>
                <button
                  style={styles.deleteBtn}
                  onClick={() => handleDeleteDoc(doc.id, doc.name)}
                  title={t.deleteDocument}
                >
                  🗑️ {t.delete}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* =========================================================
          MODAL 1: DIGILOCKER SANDBOX FETCH (3-STEP OAUTH + CONSENT)
          ========================================================= */}
      {dlModalOpen && (
        <div style={styles.modalOverlay} onClick={() => setDlModalOpen(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeaderRow}>
              <h3 style={{ margin: 0 }}>🏛️ {t.connectDigiLocker}</h3>
              <span style={styles.stepPill}>{t.stepLabel(dlStep)}</span>
            </div>
            <p style={styles.sandboxNotice}>{t.sandboxNotice}</p>
            <p style={styles.modalSub}>
              {t.fetchIntro}
            </p>

            {dlError && <div style={styles.errorBox}>{dlError}</div>}

            {dlStep === 1 && (
              <form onSubmit={handleDlSendOtp}>
                <div style={{ marginBottom: 12 }}>
                  <label style={styles.label}>{t.claimantName}</label>
                  <input
                    type="text"
                    required
                    value={dlHolderName}
                    onChange={(e) => setDlHolderName(e.target.value)}
                    style={styles.input}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={styles.label}>{t.emailAddress}</label>
                  <input type="email" required autoComplete="email" placeholder="you@example.com" value={dlEmail} onChange={(e) => setDlEmail(e.target.value)} style={styles.input} />
                </div>
                <p style={styles.emailHint}>{t.demoEmailHint}</p>
                <div style={{ marginBottom: 14 }}>
                  <label style={styles.label}>{t.panOptional}</label>
                  <input
                    type="text"
                    placeholder="ABCDE1234F"
                    value={dlPanInput}
                    onChange={(e) => setDlPanInput(e.target.value)}
                    style={styles.input}
                  />
                </div>
                <label style={styles.consentBox}>
                  <input
                    type="checkbox"
                    checked={dlConsentChecked}
                    onChange={(e) => setDlConsentChecked(e.target.checked)}
                  />
                  <span style={{ fontSize: '0.82rem', lineHeight: 1.4 }}>
                    {t.explicitConsent}
                  </span>
                </label>

                <div style={styles.modalActions}>
                  <button type="button" onClick={() => setDlModalOpen(false)} style={styles.cancelBtn}>
                    {t.cancel}
                  </button>
                  <button type="submit" style={styles.digiLockerBtn} disabled={dlOtpLoading}>
                    {t.sendOtp} →
                  </button>
                </div>
              </form>
            )}

            {dlStep === 2 && (
              <form onSubmit={handleDlVerifyOtp}>
                <div style={styles.infoBox}>
                  {t.sandboxOtpHelp} <strong>{dlEmail}</strong>. {t.sandboxNotice}
                </div>
                <div style={{ marginBottom: 18 }}>
                  <label style={styles.label}>{t.sixDigitOtp}</label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    placeholder={t.enterOtp}
                    value={dlOtp}
                    onChange={(e) => setDlOtp(e.target.value)}
                    style={{ ...styles.input, letterSpacing: '4px', fontFamily: 'monospace', fontSize: '1.1rem' }}
                  />
                </div>
                <div style={styles.modalActions}>
                  <button type="button" onClick={() => setDlStep(1)} style={styles.cancelBtn}>
                    ← {t.back}
                  </button>
                  <button type="submit" style={styles.digiLockerBtn} disabled={dlOtpLoading}>
                    {dlOtpLoading ? t.verifyingEmailCode : t.verifyOtp} →
                  </button>
                </div>
              </form>
            )}

            {dlStep === 3 && (
              <form onSubmit={handleDlFetchSubmit}>
                <p style={{ fontSize: '0.85rem', margin: '0 0 12px', color: 'var(--ink-soft)' }}>
                  {t.selectIssued}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
                  {DIGILOCKER_CATALOG.map((item) => (
                    <label key={item.key} style={styles.catalogItem}>
                      <input
                        type="checkbox"
                        checked={dlSelectedKeys.includes(item.key)}
                        onChange={() => toggleDlKey(item.key)}
                      />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.name}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--ink-soft)' }}>
                          {t.issuer}: {item.issuer}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>

                <div style={styles.modalActions}>
                  <button type="button" onClick={() => setDlStep(2)} style={styles.cancelBtn}>
                    ← {t.back}
                  </button>
                  <button type="submit" style={styles.digiLockerBtn} disabled={dlLoading}>
                    {dlLoading ? t.verifyingHashing : t.fetchLock}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 2: PHYSICAL DOCUMENT UPLOAD (NON-DIGILOCKER RECORDS)
          ========================================================= */}
      {uploadModalOpen && (
        <div style={styles.modalOverlay} onClick={() => setUploadModalOpen(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 6px' }}>📄 {t.uploadOtherDocument}</h3>
            <p style={styles.modalSub}>
              {t.uploadIntro(verifiedDigiLockerHolder)}
            </p>

            {uploadError && <div style={styles.errorBox}>{uploadError}</div>}

            <form onSubmit={handlePhysicalUpload}>
              <div style={{ marginBottom: 12 }}>
                <label style={styles.label}>{t.documentNameLabel}</label>
                <input
                  type="text"
                  required
                    placeholder="Canara Bank Passbook / LIC Policy Bond"
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  style={styles.input}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
                <div>
                  <label style={styles.label}>{t.category}</label>
                  <select
                    value={newDocCategory}
                    onChange={(e) => setNewDocCategory(e.target.value)}
                    style={styles.input}
                  >
                    <option value="Financial Account Proof">{t.financialProof}</option>
                    <option value="Legal Proof">{t.legalProof}</option>
                    <option value="Tax Document">{t.taxDocument}</option>
                    <option value="Identity Proof">{t.identityProof}</option>
                    <option value="Identity & Address">{t.identityAddress}</option>
                  </select>
                </div>
                <div>
                  <label style={styles.label}>{t.idAccountPolicy}</label>
                  <input
                    type="text"
                    required
                    placeholder="A/C 4409 or Policy #901"
                    value={newDocRefNum}
                    onChange={(e) => setNewDocRefNum(e.target.value)}
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
                <div>
                  <label style={styles.label}>{t.printedName}</label>
                  <input
                    type="text"
                    required
                    placeholder={t.crossChecked}
                    value={newDocHolderName}
                    onChange={(e) => setNewDocHolderName(e.target.value)}
                    style={styles.input}
                  />
                </div>
                <div>
                  <label style={styles.label}>{t.ifscOptional}</label>
                  <input
                    type="text"
                    placeholder="SBIN0004409"
                    value={newDocIfsc}
                    onChange={(e) => setNewDocIfsc(e.target.value)}
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={styles.label}>{t.selectScan}</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setNewDocFile(e.target.files?.[0] || null)}
                  style={styles.fileInput}
                />
                <p style={{ fontSize: '0.76rem', color: 'var(--ink-soft)', marginTop: 4 }}>
                  ReClaim computes a real SHA-256 fingerprint of your file bytes before encrypted storage.
                </p>
              </div>

              <div style={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  style={styles.cancelBtn}
                >
                  {t.cancel}
                </button>
                <button type="submit" style={styles.uploadBtn} disabled={uploading}>
                  {uploading ? t.verifySaving : t.saveVerified}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 3: LIVE HASH & SIGNATURE VERIFICATION INSPECTOR
          ========================================================= */}
      {inspectDoc && (
        <div style={styles.modalOverlay} onClick={() => setInspectDoc(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 6px' }}>{t.documentAudit}</h3>
            <p style={styles.modalSub}>{t.docLabels[inspectDoc.name] || inspectDoc.name}</p>

            <div style={styles.auditDetailBox}>
              <div><strong>{t.source}:</strong> {inspectDoc.issuer}</div>
              <div><strong>{t.signatureCheck}:</strong> {inspectDoc.signatureStatus}</div>
              <div><strong>{t.verificationLog}:</strong> {inspectDoc.verificationDetail}</div>
            </div>

            {hashCheckResult ? (
              <div
                style={{
                  ...styles.hashResultBox,
                  ...(hashCheckResult.matched ? styles.hashPass : styles.hashFail),
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 6 }}>
                  {hashCheckResult.matched
                    ? t.hashVerified
                    : t.hashMismatch}
                </div>
                <div style={styles.hashMonoRow}>
                  <span>{t.storedHash}:</span>
                  <code>{hashCheckResult.storedHash}</code>
                </div>
                <div style={styles.hashMonoRow}>
                  <span>{t.recomputedHash}:</span>
                  <code>{hashCheckResult.recomputedHash}</code>
                </div>
              </div>
            ) : (
              <div style={styles.infoBox}>
                {t.noHash}
              </div>
            )}

            <div style={styles.modalActions}>
              {hashCheckResult && (
                <button
                  type="button"
                  onClick={
                    hashCheckResult.tamperedSimulated
                      ? () => handleInspectDoc(inspectDoc)
                      : handleSimulateTamper
                  }
                  style={styles.tamperBtn}
                >
                  {hashCheckResult.tamperedSimulated
                    ? t.restoreVerify
                    : t.simulateTamper}
                </button>
              )}
              <button
                type="button"
                onClick={() => setInspectDoc(null)}
                style={styles.uploadBtn}
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  container: {
    padding: '32px clamp(20px, 5vw, 64px)',
    maxWidth: 1200,
    margin: '0 auto',
  },
  headerBox: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  title: { margin: 0, fontSize: '1.6rem', color: 'var(--heading)' },
  sub: { margin: '4px 0 0', color: 'var(--ink-soft)', fontSize: '0.92rem' },
  actionBtnGroup: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  digiLockerBtn: {
    background: 'var(--teal-deep)',
    color: 'var(--on-accent)',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    padding: '10px 16px',
    fontSize: '0.88rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  uploadBtn: {
    background: 'var(--teal-mid)',
    color: 'var(--on-accent)',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    padding: '10px 16px',
    fontSize: '0.88rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  consentToggle: { display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', margin: '-12px 0 24px', fontSize: '0.86rem', color: 'var(--ink-soft)' },
  sandboxNotice: { padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--teal-pale)', color: 'var(--teal-deep)', fontSize: '0.86rem', lineHeight: 1.4 },
  emailHint: { margin: '-4px 0 12px', fontSize: '0.8rem', color: 'var(--ink-soft)', lineHeight: 1.4 },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
    gap: 20,
  },
  emptyState: { gridColumn: '1 / -1', color: 'var(--ink-soft)', textAlign: 'center', padding: '32px 12px' },
  card: {
    background: 'var(--paper-raised)',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-md)',
    padding: 20,
    display: 'flex',
    flexDirection: 'column',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    fontSize: '0.73rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    color: 'var(--ink-soft)',
    fontWeight: 600,
  },
  statusBadge: {
    fontSize: '0.76rem',
    padding: '3px 8px',
    borderRadius: 4,
    fontWeight: 600,
  },
  statusVerified: { background: 'var(--teal-pale)', color: 'var(--teal-mid)', border: '1px solid var(--teal-mid)' },
  statusPending: { background: 'var(--gold-pale)', color: 'var(--gold)', border: '1px solid var(--gold)' },
  statusMissing: { background: 'var(--brick-pale)', color: 'var(--brick)', border: '1px solid var(--brick)' },
  sourceRow: { marginBottom: 8 },
  sourcePill: {
    fontSize: '0.72rem',
    color: 'var(--ink-soft)',
    background: 'var(--paper)',
    border: '1px solid var(--line-soft)',
    padding: '2px 8px',
    borderRadius: 99,
    display: 'inline-block',
  },
  docName: { margin: '0 0 4px', fontSize: '1.05rem', color: 'var(--heading)' },
  docNum: { margin: '0 0 6px', fontFamily: 'IBM Plex Mono, monospace', fontSize: '0.84rem', color: 'var(--ink)' },
  verifyDetail: { margin: '0 0 10px', fontSize: '0.78rem', color: 'var(--ink-soft)', lineHeight: 1.45 },
  hashBox: {
    background: 'var(--paper)',
    border: '1px solid var(--line-soft)',
    borderRadius: 4,
    padding: '5px 8px',
    marginBottom: 8,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    fontSize: '0.75rem',
  },
  hashLabel: { fontWeight: 600, color: 'var(--ink-soft)' },
  hashCode: { fontFamily: 'IBM Plex Mono, monospace', color: 'var(--teal-mid)' },
  docMeta: { margin: '0 0 14px', fontSize: '0.76rem', color: 'var(--ink-soft)' },
  cardFooter: {
    marginTop: 'auto',
    paddingTop: 12,
    borderTop: '1px solid var(--line)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  cardToggle: { display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', cursor: 'pointer' },
  viewBtn: {
    background: 'transparent',
    border: '1px solid var(--line)',
    color: 'var(--ink)',
    borderRadius: 'var(--radius-sm)',
    padding: '4px 8px',
    fontSize: '0.78rem',
    cursor: 'pointer',
  },
  deleteBtn: {
    background: 'var(--brick-pale)',
    color: 'var(--brick)',
    border: '1px solid var(--brick)',
    borderRadius: 'var(--radius-sm)',
    padding: '4px 8px',
    fontSize: '0.78rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.55)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 16,
  },
  modal: {
    background: 'var(--paper-raised)',
    color: 'var(--ink)',
    border: '1px solid var(--line)',
    padding: 26,
    borderRadius: 'var(--radius-md)',
    width: '100%',
    maxWidth: 520,
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  modalHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  stepPill: {
    fontSize: '0.75rem',
    fontWeight: 600,
    padding: '3px 9px',
    borderRadius: 99,
    background: 'var(--teal-pale)',
    color: 'var(--teal-mid)',
  },
  modalSub: {
    fontSize: '0.84rem',
    color: 'var(--ink-soft)',
    margin: '0 0 16px',
    lineHeight: 1.45,
  },
  label: { display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 },
  input: {
    width: '100%',
    padding: '9px 11px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--line)',
    background: 'var(--paper)',
    color: 'var(--ink)',
    boxSizing: 'border-box',
    fontSize: '0.9rem',
  },
  fileInput: { width: '100%', padding: '6px 0', color: 'var(--ink)' },
  consentBox: {
    display: 'flex',
    gap: 10,
    alignItems: 'flex-start',
    background: 'var(--teal-pale)',
    border: '1px solid var(--teal-mid)',
    padding: 12,
    borderRadius: 'var(--radius-sm)',
    marginBottom: 18,
    cursor: 'pointer',
  },
  catalogItem: {
    display: 'flex',
    gap: 10,
    alignItems: 'flex-start',
    background: 'var(--paper)',
    border: '1px solid var(--line)',
    padding: 10,
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
  },
  errorBox: {
    background: 'var(--brick-pale)',
    color: 'var(--brick)',
    border: '1px solid var(--brick)',
    padding: '8px 12px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.82rem',
    marginBottom: 14,
  },
  infoBox: {
    background: 'var(--teal-pale)',
    border: '1px solid var(--teal-mid)',
    padding: '10px 12px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.84rem',
    marginBottom: 14,
    lineHeight: 1.4,
  },
  auditDetailBox: {
    background: 'var(--paper)',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-sm)',
    padding: 12,
    fontSize: '0.82rem',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    marginBottom: 14,
    lineHeight: 1.4,
  },
  hashResultBox: {
    padding: 12,
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.8rem',
    marginBottom: 16,
  },
  hashPass: {
    background: 'var(--teal-pale)',
    border: '1px solid var(--teal-mid)',
    color: 'var(--ink)',
  },
  hashFail: {
    background: 'var(--brick-pale)',
    border: '1px solid var(--brick)',
    color: 'var(--brick)',
  },
  hashMonoRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    marginTop: 6,
    wordBreak: 'break-all',
    fontFamily: 'IBM Plex Mono, monospace',
    fontSize: '0.72rem',
  },
  modalActions: {
    display: 'flex',
    gap: 10,
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  cancelBtn: {
    background: 'transparent',
    border: '1px solid var(--line)',
    color: 'var(--ink)',
    padding: '8px 16px',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
  },
  tamperBtn: {
    background: 'var(--gold-pale)',
    color: 'var(--gold)',
    border: '1px solid var(--gold)',
    padding: '8px 14px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.82rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
}
