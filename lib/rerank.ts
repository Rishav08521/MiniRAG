import { env } from "./env"
import { CohereClient } from "cohere-ai"

const hasCohere = !!env.COHERE_API_KEY
const cohere = hasCohere ? new CohereClient({ token: env.COHERE_API_KEY }) : null

export type DocForRerank = { id: string, text: string, metadata?: any }

export async function maybeRerank(query: string, docs: DocForRerank[], topN: number): Promise<DocForRerank[]> {
  if (!hasCohere || !cohere) {
    return docs.slice(0, topN)
  }
  const res = await cohere.rerank({
    model: "rerank-english-v3.0",
    topN,
    query,
    documents: docs.map(d => ({ text: d.text })),
  })
  const ranked: DocForRerank[] = []
  for (const r of res.results) {
    const idx = r.index
    ranked.push(docs[idx])
  }
  return ranked
}
