import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header.jsx'
import Dashboard from './components/Dashboard.jsx'
import DocLocker from './components/DocLocker.jsx'
import FamilyTree from './components/FamilyTree.jsx'
import ClaimTracker from './components/ClaimTracker.jsx'
import ClaimDrawer from './components/ClaimDrawer.jsx'
import ExplainPanel from './components/ExplainPanel.jsx'
import { mockAssets, ASSET_TYPES } from './data/mockAssets.js'
import { strings } from './data/i18n.js'
import { buildInitialDocuments } from './lib/docVerification.js'

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [lang, setLang] = useState(() => localStorage.getItem('reclaim-language') || 'en')
  const [theme, setTheme] = useState(() =>
    window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  )
  const [query, setQuery] = useState('')
  const [claimAsset, setClaimAsset] = useState(null)
  const [explainAsset, setExplainAsset] = useState(null)
  const [documents, setDocuments] = useState([])
  const [dpdpMasterConsent, setDpdpMasterConsent] = useState(false)

  const t = strings[lang] || strings['en']

  const changeLanguage = (code) => {
    localStorage.setItem('reclaim-language', code)
    setLang(code)
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    let active = true
    buildInitialDocuments().then((docs) => {
      if (active) setDocuments(docs)
    })
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    if (!query.trim()) return mockAssets
    const q = query.toLowerCase().trim()
    return mockAssets.filter(
      (a) =>
        a.institution.toLowerCase().includes(q) ||
        ASSET_TYPES[a.type].label.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        (a.holderName && a.holderName.toLowerCase().includes(q)) ||
        (a.pan && a.pan.toLowerCase().includes(q))
    )
  }, [query])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--paper)', color: 'var(--ink)' }}>
      <Header
        t={t}
        lang={lang}
        setLang={changeLanguage}
        query={query}
        setQuery={setQuery}
        theme={theme}
        setTheme={setTheme}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main>
        {activeTab === 'dashboard' && (
          <Dashboard
            assets={filtered}
            t={t}
            onOpenClaim={setClaimAsset}
            onExplain={setExplainAsset}
          />
        )}
        {activeTab === 'doclocker' && (
          <DocLocker
            t={t}
            documents={documents}
            setDocuments={setDocuments}
            dpdpMasterConsent={dpdpMasterConsent}
            setDpdpMasterConsent={setDpdpMasterConsent}
          />
        )}
        {activeTab === 'familytree' && <FamilyTree t={t} />}
        {activeTab === 'tracker' && <ClaimTracker t={t} />}
      </main>

      <ClaimDrawer
        t={t}
        asset={claimAsset}
        documents={documents}
        dpdpMasterConsent={dpdpMasterConsent}
        onClose={() => setClaimAsset(null)}
      />
      <ExplainPanel asset={explainAsset} onClose={() => setExplainAsset(null)} t={t} />
    </div>
  )
}
