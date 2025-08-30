export const env = {
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
  COHERE_API_KEY: process.env.COHERE_API_KEY || "",
  QDRANT_URL: process.env.QDRANT_URL || "",
  QDRANT_API_KEY: process.env.QDRANT_API_KEY || "",
  QDRANT_COLLECTION: process.env.QDRANT_COLLECTION || "mini_rag_v1",

  EMBED_MODEL: process.env.EMBED_MODEL || "openai-text-embedding-3-small",
  EMBED_DIM: parseInt(process.env.EMBED_DIM || "1536", 10),

  

  LLM_MODEL: process.env.LLM_MODEL || "openai-gpt-4o-mini",

  TOPK: parseInt(process.env.TOPK || "20", 10),
  MMR_K: parseInt(process.env.MMR_K || "8", 10),
  RERANK_TOPN: parseInt(process.env.RERANK_TOPN || "5", 10),

  CHUNK_TOKENS: parseInt(process.env.CHUNK_TOKENS || "1000", 10),
  CHUNK_OVERLAP: parseInt(process.env.CHUNK_OVERLAP || "150", 10),
}
