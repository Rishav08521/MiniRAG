import { NextRequest, NextResponse } from "next/server"
import { embedOne } from "@/lib/embed"
import { qdrant, ensureCollection } from "@/lib/qdrant"   // ensureCollection optional but nice
import { env } from "@/lib/env"
import { mmr } from "@/lib/mmr"
import { maybeRerank } from "@/lib/rerank"
import { answerWithCitations } from "@/lib/llm"
import { estimateCosts } from "@/lib/cost"

export const runtime = "nodejs"

export async function POST(req: NextRequest) {
  const started = Date.now()
  try {
    const body = await req.json().catch(()=>null)
    if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
    const { query } = body
    if (!query || typeof query !== "string") return NextResponse.json({ error: "Missing 'query'" }, { status: 400 })

    // (optional) ensure collection exists
    await ensureCollection(env.EMBED_DIM)

    // 1) embed query
    const qVec = await embedOne(query)

    // 2) retrieve (ask for vectors!)
    const search = await qdrant.search(env.QDRANT_COLLECTION, {
      vector: qVec,
      limit: env.TOPK,
      with_payload: true,
      with_vector: true,         // <-- IMPORTANT: needed for MMR
    })

    // If no hits, graceful no-answer
    if (!search || search.length === 0) {
      return NextResponse.json({
        answer: "I couldn't find an answer in the current knowledge base. Try adding more relevant sources and ask again.",
        sources: [],
        timings: { totalMs: Date.now() - started }
      })
    }

    const candidates = search.map((r: any) => ({
      id: String(r.id),
      vector: r.vector as number[] | undefined,
      score: r.score as number,
      text: r.payload?.text as string,
      payload: r.payload
    })).filter(c => c.text && c.vector && Array.isArray(c.vector))

    // Guard against missing vectors
    if (candidates.length === 0) {
      return NextResponse.json({
        answer: "I found results but couldn't read their vectors for reranking. Please try re-ingesting or adding more content.",
        sources: [],
        timings: { totalMs: Date.now() - started }
      })
    }

    // 3) MMR
    const mmrSel = mmr(qVec, candidates as any, env.MMR_K, 0.5)

    // 4) Rerank (optional) => pick topN
    const reranked = await maybeRerank(
      query,
      mmrSel.map(c => ({ id: c.id, text: c.text, metadata: c.payload })),
      env.RERANK_TOPN
    )

    if (reranked.length === 0) {
      return NextResponse.json({
        answer: "I couldn't find an answer in the current knowledge base. Try adding more relevant sources and ask again.",
        sources: [],
        timings: { totalMs: Date.now() - started }
      })
    }

    // 5) Answer with citations
    const answer = await answerWithCitations(query, reranked)

    const sources = reranked.map((d, i) => ({
      label: `[${i+1}]`,
      id: d.id,
      snippet: d.text.slice(0, 500),
      meta: d.metadata
    }))

    // Rough cost estimation
    const est = estimateCosts({
      embedTexts: [query, ...reranked.map(r=>r.text)],
      prompt: query + "\n" + reranked.map(r=>r.text).join("\n"),
      outputChars: answer.content.length
    })

    const timings = { totalMs: Date.now() - started }

    return NextResponse.json({
      answer: answer.content,
      sources,
      est,
      timings
    })
  } catch (err: any) {
    // Always return JSON so the frontend doesn't crash on res.json()
    console.error("QUERY_ERROR:", err)
    return NextResponse.json(
      { error: err?.message || "Unknown error in /api/query" },
      { status: 500 }
    )
  }
}
