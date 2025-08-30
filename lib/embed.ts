import { env } from "./env"
import OpenAI from "openai"

const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY })

export async function embedMany(texts: string[]): Promise<number[][]> {
  const res = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: texts,
  })
  return res.data.map(d => d.embedding as number[])
}

export async function embedOne(text: string): Promise<number[]> {
  const res = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  })
  return res.data[0].embedding as number[]
}
