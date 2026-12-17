import { ASSET_TYPES } from '../data/mockAssets.js'

const STATUS_META = {
  ready: { dot: 'var(--teal-mid)', labelKey: 'statusReady' },
  review: { dot: 'var(--gold)', labelKey: 'statusReview' },
  flagged: { dot: 'var(--brick)', labelKey: 'statusFlagged' },
}

export default function AssetCard({ asset, t, onOpenClaim, onExplain }) {
  const type = ASSET_TYPES[asset.type]
  const status = STATUS_META[asset.status]

  return (
    <article style={{ ...styles.card, borderLeftColor: type.color }}>
      <div style={styles.rowTop}>
        <div>
          <span style={{ ...styles.typeLabel, color: type.color }}>{t.assetTypes[type.label] || type.label}</span>
          <h3 style={styles.institution}>{asset.institution}</h3>
        </div>
        <div style={styles.amountBlock}>
          <span className="amount" style={styles.amount}>
            ₹{asset.amountINR.toLocaleString('en-IN')}
          </span>
          <span style={styles.idTag}>{asset.id}</span>
        </div>
      </div>

      <div style={styles.metaRow}>
        <div>
          <div style={styles.metaLabel}>{t.lastActivity}</div>
          <div style={styles.metaValue}>{asset.lastActivityYear}</div>
        </div>
        <div>
          <div style={styles.metaLabel}>{t.confidence}</div>
          <div style={styles.metaValue}>{asset.confidence}%</div>
        </div>
        <div style={styles.statusCell}>
          <span style={{ ...styles.statusDot, background: status.dot }} />
          <span style={styles.metaValue}>{t[status.labelKey]}</span>
        </div>
      </div>

      <p style={styles.matchedOn}>{t.matchedOn}: {t.matchDetails[asset.matchedOn] || asset.matchedOn}</p>

      <div style={styles.actions}>
        <button style={styles.explainBtn} onClick={() => onExplain(asset)}>
          {t.explainCta}
        </button>
        <button style={styles.claimBtn} onClick={() => onOpenClaim(asset)}>
          {asset.status === 'review' ? t.reviewClaim : t.startClaim}
        </button>
      </div>
    </article>
  )
}

const styles = {
  card: {
    background: 'var(--paper-raised)',
    border: '1px solid var(--line)',
    borderLeft: '4px solid',
    borderRadius: 'var(--radius-md)',
    padding: '18px 20px',
    boxShadow: 'var(--shadow-card)',
  },
  rowTop: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 12,
    alignItems: 'flex-start',
  },
  typeLabel: { fontSize: '0.78rem', fontWeight: 600 },
  institution: { fontSize: '1.05rem', marginTop: 4, lineHeight: 1.3 },
  amountBlock: { textAlign: 'right', flexShrink: 0 },
  amount: { display: 'block', fontSize: '1.15rem', color: 'var(--heading)' },
  idTag: { fontSize: '0.72rem', color: 'var(--ink-soft)' },
  metaRow: {
    display: 'flex',
    gap: 24,
    marginTop: 14,
    paddingTop: 12,
    borderTop: '1px solid var(--line-soft)',
    flexWrap: 'wrap',
  },
  metaLabel: { fontSize: '0.72rem', color: 'var(--ink-soft)' },
  metaValue: { fontSize: '0.88rem', marginTop: 2 },
  statusCell: { display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 },
  statusDot: { width: 8, height: 8, borderRadius: '50%', display: 'inline-block' },
  matchedOn: { fontSize: '0.8rem', color: 'var(--ink-soft)', marginTop: 10 },
  actions: { display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' },
  explainBtn: {
    background: 'transparent',
    border: '1px solid var(--teal-mid)',
    color: 'var(--teal-deep)',
    borderRadius: 'var(--radius-sm)',
    padding: '8px 14px',
    fontSize: '0.85rem',
    cursor: 'pointer',
  },
  claimBtn: {
    background: 'var(--teal-deep)',
    border: '1px solid var(--teal-deep)',
    color: 'var(--on-accent)',
    borderRadius: 'var(--radius-sm)',
    padding: '8px 14px',
    fontSize: '0.85rem',
    cursor: 'pointer',
  },
}
