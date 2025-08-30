import { encoding_for_model } from "tiktoken"

const enc = encoding_for_model("gpt-4o-mini")

export function countTokens(text: string): number {
  try {
    const tokens = enc.encode(text)
    return tokens.length
  } catch {
    // Fallback: approximate by 4 chars/token
    return Math.ceil(text.length / 4)
  }
}
