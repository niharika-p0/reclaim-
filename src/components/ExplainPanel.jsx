import { useState, useEffect } from 'react'
import { explainTerm } from '../lib/explainService.js'

export default function ExplainPanel({ asset, onClose, t }) {
  const [term, setTerm] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (asset) {
      setTerm('')
      setResult(null)
    }
  }, [asset])

  if (!asset) return null

  async function handleAsk(e) {
    e.preventDefault()
    if (!term.trim()) return
    setLoading(true)
    const res = await explainTerm(term)
    setResult(res)
    setLoading(false)
  }

  const renderSourceLabel = (source) => {
    if (source === 'groq-live-ai') return '⚡ Groq Live AI (Llama 3.3 70B)'
    if (source === 'gemini-live-ai') return '✨ Google Gemini Live AI'
    if (source === 'ai') return 'Live AI response'
    return '🔒 ReClaim Indic Legal AI Engine'
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button style={styles.close} onClick={onClose} aria-label={t.close}>
          ✕
        </button>
        <h2 style={styles.title}>{t.explainTitle}</h2>
        <p style={styles.sub}>
          {t.explainSub(asset.institution)}
        </p>

        <form onSubmit={handleAsk} style={styles.form}>
          <textarea
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={t.explainPlaceholder}
            style={styles.textarea}
            rows={3}
          />
          <button type="submit" style={styles.askBtn} disabled={loading}>
            {loading ? t.thinking : t.explainAction}
          </button>
        </form>

        {result && (
          <div style={styles.answerBox}>
            <p style={styles.answerText}>{result.text}</p>
            <span style={styles.sourceTag}>
              {renderSourceLabel(result.source)}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(18, 56, 50, 0.35)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 60,
    padding: 20,
  },
  modal: {
    background: 'var(--paper-raised)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--line)',
    padding: '30px 28px',
    width: 'min(480px, 100%)',
    position: 'relative',
  },
  close: {
    position: 'absolute',
    top: 16,
    right: 18,
    background: 'transparent',
    border: 'none',
    fontSize: '1.1rem',
    cursor: 'pointer',
    color: 'var(--ink-soft)',
  },
  title: { fontSize: '1.25rem' },
  sub: { fontSize: '0.85rem', color: 'var(--ink-soft)', marginTop: 6 },
  form: { marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 },
  textarea: {
    resize: 'vertical',
    padding: '10px 12px',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-sm)',
    fontFamily: 'inherit',
    fontSize: '0.9rem',
    background: 'var(--paper)',
  },
  askBtn: {
    alignSelf: 'flex-start',
    background: 'var(--teal-deep)',
    color: 'var(--on-accent)',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    padding: '9px 18px',
    fontSize: '0.85rem',
    cursor: 'pointer',
  },
  answerBox: {
    marginTop: 20,
    padding: '14px 16px',
    background: 'var(--teal-pale)',
    borderRadius: 'var(--radius-sm)',
    borderLeft: '3px solid var(--teal-mid)',
  },
  answerText: { fontSize: '0.9rem', lineHeight: 1.6, margin: 0 },
  sourceTag: {
    display: 'inline-block',
    marginTop: 10,
    fontSize: '0.72rem',
    color: 'var(--ink-soft)',
    fontFamily: 'IBM Plex Mono, monospace',
    fontWeight: 600,
  },
}
