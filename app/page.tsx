'use client'

import React from 'react'

export default function HomePage() {
  const [text, setText] = React.useState<string>('')
  const [ingesting, setIngesting] = React.useState(false)
  const [ingestMsg, setIngestMsg] = React.useState<string>('')

  const [query, setQuery] = React.useState('What does a RAG system do during query time?')
  const [answer, setAnswer] = React.useState<string>('')
  const [sources, setSources] = React.useState<any[]>([])
  const [timings, setTimings] = React.useState<any>(null)
  const [est, setEst] = React.useState<any>(null)
  const [loading, setLoading] = React.useState(false)

  const ingest = async () => {
    setIngesting(true)
    setIngestMsg('')
    try {
      const res = await fetch('/api/ingest', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text, source: 'user', title: 'Pasted Document', section: 'Main' }),
      })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error || 'Ingest failed')
      setIngestMsg(`Ingested ${j.chunks} chunks (docId: ${j.docId.slice(0,8)}...)`)
    } catch (e:any) {
      setIngestMsg('Error: ' + e.message)
    } finally {
      setIngesting(false)
    }
  }

  const ask = async () => {
    setLoading(true)
    setAnswer('')
    setSources([])
    setTimings(null)
    setEst(null)
    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query }),
      })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error || 'Query failed')
      setAnswer(j.answer)
      setSources(j.sources || [])
      setTimings(j.timings)
      setEst(j.est)
    } catch (e:any) {
      setAnswer('Error: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  const loadSample = async () => {
    const res = await fetch('/samples/mini_set.txt')
    const t = await res.text()
    setText(t)
  }

  return (
    <main className="space-y-8">
      <section className="space-y-2">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold">1) Paste Text (or load sample)</h2>
          <button onClick={loadSample} className="text-xs px-2 py-1 rounded bg-neutral-200 hover:bg-neutral-300">Load Sample</button>
        </div>
        <textarea
          className="w-full h-48 p-3 rounded border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-400"
          placeholder="Paste any text here..."
          value={text}
          onChange={(e)=>setText(e.target.value)}
        />
        <div className="flex items-center gap-3">
          <button
            onClick={ingest}
            disabled={!text || ingesting}
            className="px-3 py-2 rounded bg-black text-white text-sm disabled:opacity-50"
          >
            {ingesting ? 'Ingesting...' : 'Ingest to Vector DB'}
          </button>
          {ingestMsg && <span className="text-sm text-neutral-700">{ingestMsg}</span>}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">2) Ask a Question</h2>
        <input
          className="w-full p-3 rounded border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-400"
          value={query}
          onChange={(e)=>setQuery(e.target.value)}
          placeholder="Your question..."
        />
        <button
          onClick={ask}
          disabled={!query || loading}
          className="px-3 py-2 rounded bg-black text-white text-sm disabled:opacity-50"
        >
          {loading ? 'Thinking...' : 'Ask'}
        </button>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Answer</h2>
        <div className="p-4 rounded border border-neutral-200 bg-white whitespace-pre-wrap">
          {answer || '—'}
        </div>
        {sources.length > 0 && (
          <div>
            <h3 className="font-semibold mb-2">Sources</h3>
            <ul className="space-y-2">
              {sources.map((s, i)=>(
                <li key={s.id} className="p-3 rounded border bg-neutral-50">
                  <div className="text-sm font-mono">{s.label} <span className="text-neutral-700">{s.meta?.title || s.meta?.source}</span></div>
                  <div className="text-xs text-neutral-700">{s.snippet}</div>
                  <div className="text-[10px] text-neutral-500 mt-1">
                    position: {s.meta?.position} · tokens: {s.meta?.startToken}-{s.meta?.endToken}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
        {(timings || est) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
            {timings && (
              <div className="p-3 rounded border bg-white text-sm">
                <div className="font-semibold mb-1">Timing</div>
                <div>Total: {timings.totalMs} ms</div>
              </div>
            )}
            {est && (
              <div className="p-3 rounded border bg-white text-sm">
                <div className="font-semibold mb-1">Token & Cost (rough)</div>
                <div>Embed tokens: {est.tokens.embedTokens}</div>
                <div>Prompt tokens: {est.tokens.promptTokens}</div>
                <div>Output tokens: {est.tokens.outTokens}</div>
                <div className="mt-1">Embed $: {est.usd.embedCost.toFixed(6)}</div>
                <div>LLM in $: {est.usd.inCost.toFixed(6)}</div>
                <div>LLM out $: {est.usd.outCost.toFixed(6)}</div>
                <div className="font-semibold">Total $: {est.usd.total.toFixed(6)}</div>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  )
}
