// app/api/ingest/route.ts
import { NextRequest, NextResponse } from "next/server"
import { chunkText } from "@/lib/chunk"
import { embedMany } from "@/lib/embed"
import { qdrant } from "@/lib/qdrant"
import { env } from "@/lib/env"
import { sha1 } from "@/lib/hash"
import { v5 as uuidv5 } from "uuid"     // <-- ADD THIS

export const runtime = "nodejs"

export async function POST(req: NextRequest) {
  const body = await req.json().catch(()=>null)
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })

  const { text, source = "user", title = "Untitled", section = "Main" } = body
  if (!text || typeof text !== "string" || text.trim().length < 5) {
    return NextResponse.json({ error: "Provide 'text' (>=5 chars)" }, { status: 400 })
  }

  const docId = sha1(`${source}:${title}:${text.slice(0,64)}`)
  const chunks = chunkText(docId, text, { source, title, section })
  const vectors = await embedMany(chunks.map(c => c.text))

  // Use UUID v5 for Qdrant point IDs (deterministic: docId#position -> UUID)
  const points = chunks.map((c, i) => {
    const deterministicId = uuidv5(c.id, uuidv5.URL)   // c.id is like "docHash#position"
    return {
      id: deterministicId,                              // <-- valid UUID
      vector: vectors[i],
      payload: { 
        ...c.meta, 
        text: c.text, 
        docId,
        original_id: c.id                               // keep the original id in payload for reference
      }
    }
  })

  await qdrant.upsert(env.QDRANT_COLLECTION, { wait: true, points })

  return NextResponse.json({ ok: true, docId, chunks: chunks.length })
}
