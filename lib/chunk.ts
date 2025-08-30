import { env } from "./env"
import { countTokens } from "./tokens"

export type Chunk = {
  id: string
  text: string
  meta: {
    source: string
    title?: string
    section?: string
    position: number
    startToken: number
    endToken: number
  }
}

export function chunkText(docId: string, fullText: string, metaBase: Omit<Chunk['meta'], 'position' | 'startToken' | 'endToken'>): Chunk[] {
  const maxTokens = env.CHUNK_TOKENS
  const overlap = env.CHUNK_OVERLAP

  const paras = fullText.split(/\n{2,}/g).map(p => p.trim()).filter(Boolean)
  const chunks: Chunk[] = []

  let buffer: string[] = []
  let curTokens = 0
  let position = 0
  let cursorToken = 0

  const flush = (payload: string) => {
    const startToken = cursorToken
    const endToken = cursorToken + countTokens(payload)
    const id = `${docId}#${position}`
    chunks.push({
      id,
      text: payload,
      meta: {
        ...metaBase,
        position,
        startToken,
        endToken,
      }
    })
    position += 1
    cursorToken = endToken - overlap
    if (cursorToken < 0) cursorToken = 0
  }

  for (const p of paras) {
    const pTokens = countTokens(p)
    if (curTokens + pTokens <= maxTokens) {
      buffer.push(p)
      curTokens += pTokens
    } else {
      if (buffer.length) {
        flush(buffer.join("\n\n"))
      }
      buffer = [p]
      curTokens = pTokens
      while (curTokens > maxTokens) {
        const slice = hardSlice(buffer.join("\n\n"), maxTokens)
        flush(slice)
        const remaining = buffer.join("\n\n").slice(slice.length)
        buffer = [remaining]
        curTokens = countTokens(remaining)
      }
    }
  }
  if (buffer.length) {
    flush(buffer.join("\n\n"))
  }
  return chunks
}

function hardSlice(text: string, approxTokens: number): string {
  const chars = approxTokens * 4
  return text.slice(0, chars)
}
