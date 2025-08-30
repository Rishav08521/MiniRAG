# Mini RAG (Track B: AI Engineer Assessment)

A tiny Retrieval-Augmented Generation app with:
- **Hosted Vector DB** (Qdrant Cloud)
- **Embeddings** (OpenAI `text-embedding-3-small`), **chunking** (1000 tokens, 150 overlap)
- **Retriever** (top-k from Qdrant) + **MMR**
- **Reranker** (Cohere Rerank v3, optional fallback to similarity order)
- **LLM Answering** (OpenAI `gpt-4o-mini`) with **inline citations** like `[1]`, `[2]`
- **Frontend** to paste/upload (paste supported), ask questions, see citations, **timing & rough cost**

Deployed easily on **Vercel** (free).

> **Note:** File upload is optional per the spec; this app focuses on **pasted text**. You can extend to file uploads or PDF parsing next.

---

## 🏗 Architecture

```mermaid
flowchart LR
  A[User: Paste Text / Ask Q] -->|/api/ingest| B[Chunker (1000 tok, 150 overlap)]
  B --> C[Embeddings (OpenAI)] --> D[Qdrant: Upsert {vector, metadata}]
  A -->|/api/query| E[Embed Query]
  E --> F[Qdrant: Top-K Search]
  F --> G[MMR (k=8)]
  G --> H{Cohere Rerank?}
  H -->|Yes| I[Rerank TopN=5]
  H -->|No| I2[Use MMR order]
  I --> J[LLM (OpenAI) Answer]
  J --> K[Frontend: Answer + [n] Citations + Sources List + Timing + Cost]
```

- **Collection**: `mini_rag_v1` (default, configurable via `.env`)
- **Dimensionality**: `1536` (OpenAI `text-embedding-3-small`)
- **Upsert strategy**: Deterministic `id = docId#position` using SHA-1 `docId` from `source:title:textHash`. Re-ingesting same content updates/duplicates are avoided at Qdrant level by `upsert` with same IDs.
- **Metadata stored**: `{ source, title, section, position, startToken, endToken, text }`

---

## ⚙️ Setup

1) **Create Qdrant Cloud** free cluster → copy `QDRANT_URL` and `QDRANT_API_KEY`  
2) **Get API Keys**  
   - OpenAI → `OPENAI_API_KEY`
   - (Optional) Cohere → `COHERE_API_KEY` for reranker
3) **Clone & Install**

```bash
npm install
cp .env.example .env
# fill keys and URLs
```

4) **Init collection** (optional; first query auto-creates if missing)
```bash
curl -X POST http://localhost:3000/api/init
```

5) **Run Dev**
```bash
npm run dev
```

Open http://localhost:3000

---

## 🚀 Deploy (Vercel)

- Import repo in Vercel → Add Environment Variables from `.env.example`  
- Build command: `npm run build` (default)  
- Output: Next.js  
- Ensure **Serverless Functions** have access to env vars.

---

## 🧩 Endpoints

### `POST /api/ingest`
Body (JSON):
```json
{
  "text": "your pasted content...",
  "source": "user",
  "title": "Pasted Document",
  "section": "Main"
}
```
- Chunks by **1000 tokens** with **150 overlap**
- Embeds and upserts to Qdrant
- Returns `{ ok, docId, chunks }`

### `POST /api/query`
Body (JSON):
```json
{ "query": "What does a RAG system do during query time?" }
```
- Embeds query → Qdrant **top-k** (default 20) → **MMR** (k=8) → **Cohere Rerank** topN=5 (if key available) → LLM answer with **inline citations**
- Returns `{ answer, sources, est, timings }`

---

## 🔎 Chunking Params

- **Chunk size**: 1000 tokens
- **Overlap**: 150 tokens (~15%)
- Tokenization for sizing uses `tiktoken` (`gpt-4o-mini` encoding).

---

## 🔁 Retriever + Reranker

- **Retriever**: Qdrant cosine similarity, **top-k** (`TOPK`, default 20)
- **MMR**: balances relevance & diversity (`MMR_K=8`, `lambda=0.5`)
- **Reranker**: Cohere Rerank v3 (`RERANK_TOPN=5`) – optional; fallback keeps MMR order

---

## 🧠 LLM & Answering

- **Provider**: OpenAI `gpt-4o-mini` (configurable)
- **Grounded**: LLM is instructed to use only provided context and emit inline citations like `[1]`.
- **No-Answer**: If insufficient context after retrieval/rerank, the API responds with a graceful message prompting to add sources.

---

## 📊 Timing & Cost

We show:
- **Total time** (end-to-end, ms)
- **Rough token counts** (embedding + prompt + output)
- **Rough cost estimate** using default per-1M token assumptions in `lib/cost.ts`

Adjust the prices if your provider changes.

---

## 🧪 Minimal Eval

- A tiny **gold set** is at `data/goldset.json` (5 Q/A pairs) matching the included sample `public/samples/mini_set.txt`.
- Start dev server, then run:

```bash
npm run dev
# in another terminal:
npm run eval
```

This hits `/api/query` and checks naive keyword overlap. It prints success rate.

> **Note:** This is intentionally simple—just to satisfy the “minimal eval” criterion.

---

## 🔐 Env Vars

See `.env.example`:
```
OPENAI_API_KEY=...
COHERE_API_KEY=...
QDRANT_URL=...
QDRANT_API_KEY=...
QDRANT_COLLECTION=mini_rag_v1
EMBED_MODEL=openai-text-embedding-3-small
EMBED_DIM=1536
LLM_MODEL=openai-gpt-4o-mini
TOPK=20
MMR_K=8
RERANK_TOPN=5
CHUNK_TOKENS=1000
CHUNK_OVERLAP=150
```

---

## 📝 Remarks (limits & trade-offs)

- **File uploads/PDFs**: not implemented to keep the demo lean (paste area provided). Add a PDF parser (e.g., `pdf-parse`, `unpdf`) and extend `/api/ingest` to handle multipart forms.
- **Auth**: none—add rate limiting & auth for production.
- **Reranker**: Cohere used for simplicity; can swap to Jina Reranker or a local BGE service.
- **Costs**: estimates are rough and may drift; update `lib/cost.ts` if needed.
- **Scaling**: Qdrant free tier is fine for demos; tune payload filters, sharding, and HNSW params for larger corpora.
- **Multilingual**: defaults are English-centric; change embedding/LLM models to support other languages.
- **Citations**: inline `[...]` markers map to the **Sources** list displayed under the answer.

---

## 📚 Resume Link

> Add your resume link here as requested by the submission checklist.

---

## 🧾 License

MIT
