import { NextResponse } from "next/server"
import { ensureCollection } from "@/lib/qdrant"
import { env } from "@/lib/env"

export async function POST() {
  await ensureCollection(env.EMBED_DIM)
  return NextResponse.json({ ok: true, collection: env.QDRANT_COLLECTION, dim: env.EMBED_DIM })
}
