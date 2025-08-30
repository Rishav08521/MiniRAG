import { countTokens } from "./tokens"

const PRICES = {
  embedding_per_mtok: 0.02,
  llm_in_per_mtok: 0.15,
  llm_out_per_mtok: 0.60,
}

export function estimateCosts({ embedTexts, prompt, outputChars }:{ embedTexts:string[], prompt:string, outputChars:number }){
  const embedTokens = embedTexts.reduce((acc, t)=>acc+countTokens(t), 0)
  const promptTokens = countTokens(prompt)
  const outTokens = Math.ceil(outputChars / 4)

  const embedCost = (embedTokens/1_000_000) * PRICES.embedding_per_mtok
  const inCost = (promptTokens/1_000_000) * PRICES.llm_in_per_mtok
  const outCost = (outTokens/1_000_000) * PRICES.llm_out_per_mtok

  return {
    tokens: { embedTokens, promptTokens, outTokens },
    usd: { embedCost, inCost, outCost, total: embedCost + inCost + outCost }
  }
}
