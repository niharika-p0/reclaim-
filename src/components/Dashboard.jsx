import AssetCard from './AssetCard.jsx'

export default function Dashboard({ assets, t, onOpenClaim, onExplain }) {
  return (
    <main style={styles.main}>
      <div style={styles.headingRow}>
        <h2 style={styles.h2}>{t.dashboardTitle}</h2>
        <p style={styles.sub}>{t.dashboardSub(assets.length)}</p>
      </div>

      {assets.length === 0 ? (
        <p style={styles.empty}>{t.emptySearch}</p>
      ) : (
        <div style={styles.grid}>
          {assets.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              t={t}
              onOpenClaim={onOpenClaim}
              onExplain={onExplain}
            />
          ))}
        </div>
      )}
    </main>
  )
}

const styles = {
  main: { padding: '32px clamp(20px, 5vw, 64px) 80px' },
  headingRow: { marginBottom: 22 },
  h2: { fontSize: '1.4rem' },
  sub: { color: 'var(--ink-soft)', fontSize: '0.9rem', marginTop: 6 },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: 18,
  },
  empty: { color: 'var(--ink-soft)' },
}
