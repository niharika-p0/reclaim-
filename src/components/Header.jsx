import { LANGUAGES } from '../data/i18n.js'

export default function Header({
  t,
  lang,
  setLang,
  query,
  setQuery,
  theme,
  setTheme,
  activeTab,
  setActiveTab,
}) {
  const tabs = [
    { id: 'dashboard', label: t.navDashboard, icon: '🔍' },
    { id: 'doclocker', label: t.navDocLocker, icon: '🔒' },
    { id: 'familytree', label: t.navFamilyTree, icon: '🌳' },
    { id: 'tracker', label: t.navClaimTracker, icon: '📈' },
  ]

  return (
    <header style={styles.header}>
      <div style={styles.top}>
        <div style={styles.brand}>
          <div style={styles.seal}>R</div>
          <div>
            <h1 style={{ fontSize: '1.5rem', margin: 0, color: 'var(--heading)' }}>ReClaim</h1>
            <p style={styles.tagline}>{t.tagline}</p>
          </div>
        </div>

        <div style={styles.controlsRow}>
          <div style={styles.langRow} role="group" aria-label={t.language}>
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                style={{
                  ...styles.langBtn,
                  ...(lang === l.code ? styles.langBtnActive : {}),
                }}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            style={styles.themeBtn}
            aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
            title={theme === 'dark' ? t.themeLight : t.themeDark}
          >
            <span aria-hidden="true">{theme === 'dark' ? '☾' : '☀'}</span>
            {theme === 'dark' ? t.themeDark : t.themeLight}
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav style={styles.navTabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              ...styles.tabBtn,
              ...(activeTab === tab.id ? styles.tabBtnActive : {}),
            }}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* Search Aggregator Input (Visible on Dashboard Tab) */}
      {activeTab === 'dashboard' && (
        <div style={styles.searchWrap}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            style={styles.search}
            aria-label={t.searchPlaceholder}
          />
        </div>
      )}
    </header>
  )
}

const styles = {
  header: {
    borderBottom: '1px solid var(--line)',
    background: 'var(--paper-raised)',
    padding: '24px clamp(20px, 5vw, 64px) 16px',
  },
  top: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  brand: { display: 'flex', gap: 14, alignItems: 'center' },
  seal: {
    width: 42,
    height: 42,
    borderRadius: '50%',
    border: '1.5px solid var(--gold)',
    color: 'var(--heading)',
    fontFamily: 'Fraunces, serif',
    fontSize: '1.2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  tagline: {
    margin: '2px 0 0',
    color: 'var(--ink-soft)',
    fontSize: '0.88rem',
    maxWidth: 420,
  },
  controlsRow: { display: 'flex', gap: 14, alignItems: 'center' },
  langRow: { display: 'flex', gap: 6 },
  themeBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    background: 'transparent',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-sm)',
    padding: '6px 12px',
    fontSize: '0.82rem',
    color: 'var(--ink-soft)',
    cursor: 'pointer',
  },
  langBtn: {
    background: 'transparent',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-sm)',
    padding: '6px 10px',
    fontSize: '0.82rem',
    color: 'var(--ink-soft)',
    cursor: 'pointer',
  },
  langBtnActive: {
    borderColor: 'var(--teal-mid)',
    color: 'var(--teal-deep)',
    background: 'var(--teal-pale)',
  },
  navTabs: {
    display: 'flex',
    gap: 10,
    borderBottom: '1px solid var(--line)',
    paddingBottom: 10,
    overflowX: 'auto',
  },
  tabBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: 'transparent',
    border: 'none',
    borderBottom: '2px solid transparent',
    padding: '8px 14px',
    fontSize: '0.9rem',
    fontWeight: 500,
    color: 'var(--ink-soft)',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  tabBtnActive: {
    color: 'var(--teal-deep)',
    borderColor: 'var(--teal-mid)',
    fontWeight: 700,
  },
  searchWrap: { marginTop: 16 },
  search: {
    width: '100%',
    maxWidth: 580,
    padding: '11px 14px',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--paper)',
    fontSize: '0.95rem',
    color: 'var(--ink)',
  },
}
