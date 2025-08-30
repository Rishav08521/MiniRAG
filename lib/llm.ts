import { env } from "./env"
import OpenAI from "openai"

const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY })

export async function answerWithCitations(query: string, contextDocs: { id: string, text: string }[]) {
  const sys = `You are a helpful, precise assistant. Use ONLY the provided context to answer.
If the context is insufficient, say you cannot answer and suggest adding relevant sources.
Cite inline like [1], [2] matching the sources list.`

  const user = `Question: ${query}

Context:
${contextDocs.map((d, i) => `[${i+1}] ${d.text}`).join("\n\n")}

Answer with inline citations. If unsure, say you cannot answer.`

  const res = await openai.chat.completions.create({
    model: env.LLM_MODEL.replace("openai-", ""),
    temperature: 0.2,
    messages: [
      { role: "system", content: sys },
      { role: "user", content: user },
    ]
  })

  const content = res.choices[0].message?.content || ""
  return { content }
}
