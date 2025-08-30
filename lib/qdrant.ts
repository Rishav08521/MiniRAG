import { env } from "./env"
import { QdrantClient } from "@qdrant/js-client-rest"

export const qdrant = new QdrantClient({
  url: env.QDRANT_URL,
  apiKey: env.QDRANT_API_KEY,
})

export async function ensureCollection(dim: number) {
  const coll = env.QDRANT_COLLECTION
  try {
    await qdrant.getCollection(coll)
  } catch {
    await qdrant.createCollection(coll, {
      vectors: { size: dim, distance: "Cosine" },
      optimizers_config: { default_segment_number: 2 },
    })
  }
}
