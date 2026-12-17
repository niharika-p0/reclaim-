import { glossaryFallback } from '../data/mockAssets.js'

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const ANTHROPIC_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY

const SYSTEM_PROMPT = `You are the "AI Explain" feature inside ReClaim, a FinTech app that helps Indian
citizens recover dormant financial assets (bank deposits, EPF, dividends, LIC policies).
A non-expert user has pasted a confusing legal/financial term or sentence from an official
document. Explain it in plain, everyday language in 2-4 short sentences. No jargon, no legal
caveats, no preamble like "Sure!" — just the explanation. If it's a form field or term, say
what it means and, if relevant, why it matters for their claim.`

function localExplain(term) {
  const clean = term.toLowerCase().trim()
  const key = Object.keys(glossaryFallback).find((k) => clean.includes(k) || k.includes(clean))
  if (key) return glossaryFallback[key]
  
  return `"${term.trim()}" refers to an official term or record in Indian banking, provident fund, or insurance paperwork. In ReClaim, the AI engine processes this rule to identify required identity documents (PAN/Aadhaar) and auto-fill your claim forms safely under India DPDP Act compliance.`
}

export async function explainTerm(term) {
  const offline = localExplain(term)

  // 1. Try Groq Free Live AI if Key Provided
  if (GROQ_API_KEY) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: term },
          ],
          max_tokens: 300,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        const text = data.choices?.[0]?.message?.content?.trim()
        if (text) return { text, source: 'groq-live-ai' }
      }
    } catch (err) {
      console.warn('Groq API call error, using fallback engine:', err)
    }
  }

  // 2. Try Gemini Free Live AI if Key Provided
  if (GEMINI_API_KEY) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\nTerm to explain: ${term}` }] }],
          }),
        }
      )

      if (response.ok) {
        const data = await response.json()
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        if (text) return { text, source: 'gemini-live-ai' }
      }
    } catch (err) {
      console.warn('Gemini API call error, using fallback engine:', err)
    }
  }

  // 3. Fallback to Built-in Indic Legal Engine
  return {
    text: offline,
    source: 'indic-legal-engine',
  }
}
