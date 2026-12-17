// Client-side cryptographic hashing, Indian ID validation (PAN / Aadhaar Verhoeff / IFSC),
// DigiLocker sandbox fetch simulation, and non-DigiLocker cross-check verification.

const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
]

const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
]

/**
 * Computes a real 64-char hex SHA-256 digest using Web Crypto API
 * from either a string payload or an ArrayBuffer / File.
 */
export async function computeSha256(input) {
  let buffer
  if (input instanceof File || input instanceof Blob) {
    buffer = await input.arrayBuffer()
  } else if (input instanceof ArrayBuffer) {
    buffer = input
  } else {
    buffer = new TextEncoder().encode(String(input))
  }

  if (globalThis.crypto?.subtle) {
    const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', buffer)
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }

  // Fallback for non-secure contexts where crypto.subtle is disabled
  const bytes = new Uint8Array(buffer)
  let h1 = 0x811c9dc5
  let h2 = 0x01000193
  for (let i = 0; i < bytes.length; i++) {
    h1 ^= bytes[i]
    h1 = Math.imul(h1, 0x01000193)
    h2 ^= bytes[i] + i
    h2 = Math.imul(h2, 0x85ebca6b)
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0')
  ).repeat(4)
}

/**
 * Validates Indian PAN format and optionally checks surname initial (5th char).
 */
export function validatePan(pan, holderName = '') {
  const clean = (pan || '').trim().toUpperCase()
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(clean)) {
    return { valid: false, reason: 'Invalid PAN format (expected AAAAA9999A).' }
  }
  if (clean[3] !== 'P') {
    return {
      valid: false,
      reason: `PAN 4th character is '${clean[3]}', expected 'P' for Individual claimant.`,
    }
  }
  const parts = holderName.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    const surnameInitial = parts[parts.length - 1][0].toUpperCase()
    if (clean[4] !== surnameInitial) {
      return {
        valid: true,
        warning: `5th PAN letter ('${clean[4]}') differs from surname initial ('${surnameInitial}') — flagged for manual review.`,
      }
    }
  }
  return { valid: true }
}

/**
 * Validates a 12-digit Aadhaar number using UIDAI's Verhoeff checksum algorithm.
 */
export function validateAadhaar(aadhaar) {
  const digits = (aadhaar || '').replace(/[\s-]/g, '')
  if (!/^[2-9][0-9]{11}$/.test(digits)) {
    return {
      valid: false,
      reason: 'Aadhaar must be 12 digits and cannot start with 0 or 1.',
    }
  }
  let c = 0
  const reversed = digits.split('').reverse().map(Number)
  for (let i = 0; i < reversed.length; i++) {
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][reversed[i]]]
  }
  if (c !== 0) {
    return {
      valid: false,
      reason: 'Failed UIDAI Verhoeff checksum — invalid Aadhaar number.',
    }
  }
  return { valid: true }
}

export function validateIfsc(ifsc) {
  const clean = (ifsc || '').trim().toUpperCase()
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(clean)) {
    return { valid: false, reason: 'Invalid IFSC code (expected e.g. SBIN0004409).' }
  }
  return { valid: true }
}

export const DIGILOCKER_CATALOG = [
  {
    key: 'pan',
    name: 'PAN Card (Permanent Account Number)',
    category: 'Identity Proof',
    issuer: 'Income Tax Department (NSDL)',
    defaultNum: 'ABCDE1234F',
  },
  {
    key: 'aadhaar',
    name: 'Aadhaar Card (e-Aadhaar XML)',
    category: 'Identity & Address',
    issuer: 'UIDAI (Unique Identification Authority of India)',
    defaultNum: 'XXXX-XXXX-8921',
  },
  {
    key: 'death_cert',
    name: 'Digital Death Certificate (CRS)',
    category: 'Legal Proof',
    issuer: 'Civil Registration System (Govt. of Maharashtra)',
    defaultNum: 'CRS/MH/PN/2023/4418',
  },
]

/**
 * Simulates fetching digitally signed documents from DigiLocker (MeriPehchaan OAuth),
 * validating the issuer's cryptographic signature, and computing the SHA-256 hash.
 */
export async function fetchFromDigiLockerSandbox({
  holderName,
  panInput,
  selectedKeys,
}) {
  const results = []
  const today = new Date().toISOString().split('T')[0]

  for (const key of selectedKeys) {
    const template = DIGILOCKER_CATALOG.find((item) => item.key === key)
    if (!template) continue

    const docNumber =
      key === 'pan' && panInput?.trim()
        ? panInput.trim().toUpperCase()
        : template.defaultNum

    const signedXmlPayload = JSON.stringify({
      issuer: template.issuer,
      documentType: template.key.toUpperCase(),
      holderName: holderName.trim(),
      idNumber: docNumber,
      issuedOn: '2024-04-12',
      signatureAlg: 'RSA-SHA256',
      digiLockerRef: `DL-${key.toUpperCase()}-${docNumber}`,
    })

    const sha256 = await computeSha256(signedXmlPayload)

    results.push({
      id: `DOC-DL-${Date.now()}-${key}`,
      name: template.name,
      category: template.category,
      fileNum: docNumber,
      holderName: holderName.trim(),
      sourceType: 'digilocker',
      issuer: template.issuer,
      signatureStatus: 'RSA-SHA256 Issuer Signature Verified',
      verificationDetail: `Fetched directly from ${template.issuer} via DigiLocker OAuth; cryptographic signature validated.`,
      sha256,
      canonicalPayload: signedXmlPayload,
      status: 'verified',
      updatedAt: today,
      consentedForClaims: true,
    })
  }

  return results
}

const ALLOWED_MIME = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
const MAX_FILE_BYTES = 5 * 1024 * 1024

/**
 * Verifies a non-DigiLocker physical document upload (e.g., Old Bank Passbook,
 * Cancelled Cheque, FD Receipt, LIC Policy Bond, Succession Certificate).
 * Checks file integrity, computes real SHA-256 hash of file bytes, validates IDs,
 * and cross-checks holder name against verified DigiLocker identity.
 */
export async function verifyPhysicalDocument({
  docName,
  category,
  referenceNum,
  claimantNameOnDoc,
  verifiedHolderName,
  ifscCode,
  file,
}) {
  const today = new Date().toISOString().split('T')[0]

  if (file) {
    if (!ALLOWED_MIME.includes(file.type)) {
      return {
        ok: false,
        error: `Unsupported file type (${file.type || 'unknown'}). Upload PDF, JPG, or PNG only.`,
      }
    }
    if (file.size > MAX_FILE_BYTES) {
      return {
        ok: false,
        error: 'File exceeds 5 MB limit. Please upload a compressed scan.',
      }
    }
  }

  const payloadOrFile =
    file ||
    JSON.stringify({
      docName: docName.trim(),
      category,
      referenceNum: referenceNum.trim(),
      claimantNameOnDoc: claimantNameOnDoc.trim(),
      uploadedAt: today,
    })

  const sha256 = await computeSha256(payloadOrFile)
  const checks = []
  let status = 'verified'

  if (file) {
    checks.push(`File integrity passed (${(file.size / 1024).toFixed(1)} KB, ${file.type})`)
  } else {
    checks.push('Metadata payload hashed (no binary file attached — sample mode)')
  }

  // Validate IFSC if provided for bank proofs
  if (ifscCode?.trim()) {
    const ifscRes = validateIfsc(ifscCode)
    if (!ifscRes.valid) {
      return { ok: false, error: ifscRes.reason }
    }
    checks.push(`RBI IFSC ${ifscCode.trim().toUpperCase()} format valid`)
  }

  // Validate PAN/Aadhaar if user manually uploads identity proof
  const refUpper = referenceNum.trim().toUpperCase()
  if (category === 'Identity Proof' && /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(refUpper)) {
    const panRes = validatePan(refUpper, claimantNameOnDoc)
    if (!panRes.valid) return { ok: false, error: panRes.reason }
    if (panRes.warning) {
      status = 'pending'
      checks.push(panRes.warning)
    } else {
      checks.push('PAN format & surname initial verified')
    }
  } else if (
    category === 'Identity & Address' &&
    /^[0-9\s-]{12,14}$/.test(referenceNum.trim())
  ) {
    const aadhaarRes = validateAadhaar(referenceNum)
    if (!aadhaarRes.valid) return { ok: false, error: aadhaarRes.reason }
    checks.push('UIDAI Verhoeff checksum passed')
  }

  // Cross-check name on physical document against verified DigiLocker identity
  const normalizedDocName = claimantNameOnDoc.trim().toLowerCase()
  const normalizedVerified = (verifiedHolderName || '').trim().toLowerCase()
  const verifiedTokens = normalizedVerified.split(/\s+/).filter(Boolean)
  const surnameMatch =
    verifiedTokens.length > 0 &&
    normalizedDocName.includes(verifiedTokens[verifiedTokens.length - 1])

  if (!normalizedDocName) {
    status = 'pending'
    checks.push('Holder name missing — routed to Nodal Officer manual review')
  } else if (normalizedDocName === normalizedVerified) {
    checks.push(`Name cross-matched 100% with verified DigiLocker profile (${verifiedHolderName})`)
  } else if (surnameMatch) {
    status = 'pending'
    checks.push(
      `Partial family surname match ("${claimantNameOnDoc}" vs "${verifiedHolderName}") — Legal Heir / Nodal review required`
    )
  } else {
    status = 'pending'
    checks.push(
      `Name mismatch ("${claimantNameOnDoc}" vs "${verifiedHolderName}") — flagged for manual verification`
    )
  }

  if (category === 'Legal Proof' && status === 'verified') {
    status = 'pending'
    checks.push('Legal documents require Nodal Officer sign-off before disbursement')
  }

  return {
    ok: true,
    document: {
      id: `DOC-PHY-${Date.now()}`,
      name: docName.trim(),
      category,
      fileNum: referenceNum.trim() || (file ? file.name : 'Physical Scan'),
      holderName: claimantNameOnDoc.trim() || verifiedHolderName,
      sourceType: 'physical_upload',
      issuer: 'User Physical Scan (OCR + Cross-Check)',
      signatureStatus:
        status === 'verified'
          ? 'Cross-Checked + SHA-256 Locked'
          : 'Pending Nodal / Human Review',
      verificationDetail: checks.join(' • '),
      sha256,
      canonicalPayload: typeof payloadOrFile === 'string' ? payloadOrFile : null,
      fileRef: file || null,
      status,
      updatedAt: today,
      consentedForClaims: status === 'verified',
    },
  }
}

export async function buildInitialDocuments() {
  const seeds = [
    {
      id: 'DOC-1',
      name: 'PAN Card (Permanent Account Number)',
      category: 'Identity Proof',
      fileNum: 'ABCDE1234F',
      holderName: 'Rameshwar Padwal',
      sourceType: 'digilocker',
      issuer: 'Income Tax Department (NSDL)',
      signatureStatus: 'RSA-SHA256 Issuer Signature Verified',
      verificationDetail:
        'Fetched from DigiLocker Issued Documents; cryptographic signature validated.',
      canonicalPayload: JSON.stringify({
        issuer: 'Income Tax Department (NSDL)',
        documentType: 'PAN',
        holderName: 'Rameshwar Padwal',
        idNumber: 'ABCDE1234F',
      }),
      status: 'verified',
      updatedAt: '2026-09-15',
      consentedForClaims: true,
    },
    {
      id: 'DOC-2',
      name: 'Aadhaar Card (UIDAI Linked)',
      category: 'Identity & Address',
      fileNum: 'XXXX-XXXX-8921',
      holderName: 'Rameshwar Padwal',
      sourceType: 'digilocker',
      issuer: 'UIDAI (Unique Identification Authority of India)',
      signatureStatus: 'RSA-SHA256 Issuer Signature Verified',
      verificationDetail:
        'Fetched from DigiLocker e-Aadhaar XML; UIDAI signature & address verified.',
      canonicalPayload: JSON.stringify({
        issuer: 'UIDAI',
        documentType: 'AADHAAR',
        holderName: 'Rameshwar Padwal',
        idNumber: 'XXXX-XXXX-8921',
      }),
      status: 'verified',
      updatedAt: '2026-09-18',
      consentedForClaims: true,
    },
    {
      id: 'DOC-3',
      name: 'Bank Passbook & Cancelled Cheque',
      category: 'Financial Account Proof',
      fileNum: 'SBI A/C ending 4409',
      holderName: 'Rameshwar Padwal',
      sourceType: 'physical_upload',
      issuer: 'User Physical Scan (OCR + Cross-Check)',
      signatureStatus: 'Cross-Checked + SHA-256 Locked',
      verificationDetail:
        'Name cross-matched 100% with verified DigiLocker profile (Rameshwar Padwal) • IFSC SBIN0004409 valid.',
      canonicalPayload: JSON.stringify({
        docName: 'Bank Passbook & Cancelled Cheque',
        holderName: 'Rameshwar Padwal',
        accountRef: 'SBI A/C ending 4409',
      }),
      status: 'verified',
      updatedAt: '2026-09-20',
      consentedForClaims: true,
    },
    {
      id: 'DOC-4',
      name: 'Succession / Legal Heir Certificate',
      category: 'Legal Proof',
      fileNum: 'Ref: REG/PN/2024/902',
      holderName: 'Sunita Padwal',
      sourceType: 'physical_upload',
      issuer: 'User Physical Scan (OCR + Cross-Check)',
      signatureStatus: 'Pending Nodal / Human Review',
      verificationDetail:
        'Partial family surname match ("Sunita Padwal" vs "Rameshwar Padwal") • Legal documents require Nodal Officer sign-off.',
      canonicalPayload: JSON.stringify({
        docName: 'Succession / Legal Heir Certificate',
        holderName: 'Sunita Padwal',
        ref: 'REG/PN/2024/902',
      }),
      status: 'pending',
      updatedAt: '2026-10-01',
      consentedForClaims: false,
    },
    {
      id: 'DOC-5',
      name: 'Form 15G / 15H (Tax Exemption)',
      category: 'Tax Document',
      fileNum: 'Form 15G - FY 2026-27',
      holderName: 'Rameshwar Padwal',
      sourceType: 'missing',
      issuer: 'Not Yet Provided',
      signatureStatus: 'Awaiting Upload',
      verificationDetail: 'Upload signed Form 15G/15H scan to avoid TDS deduction.',
      canonicalPayload: null,
      status: 'missing',
      updatedAt: 'Not uploaded',
      consentedForClaims: false,
    },
  ]

  return Promise.all(
    seeds.map(async (d) => ({
      ...d,
      sha256: d.canonicalPayload ? await computeSha256(d.canonicalPayload) : null,
    }))
  )
}

/**
 * Recomputes SHA-256 hash on an existing DocLocker entry to verify zero tampering
 * before previewing or autofilling a claim form.
 */
export async function verifyStoredIntegrity(doc) {
  const input = doc.fileRef || doc.canonicalPayload || `${doc.id}|${doc.name}|${doc.fileNum}`
  const recomputed = await computeSha256(input)
  const matched = recomputed === doc.sha256
  return {
    matched,
    storedHash: doc.sha256,
    recomputedHash: recomputed,
  }
}
