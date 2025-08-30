export function mmr(
  queryVec: number[],
  candidates: { id: string, vector: number[], score: number, text: string, payload: any }[],
  k: number,
  lambda: number = 0.5
) {
  const selected: typeof candidates = []
  const pool = [...candidates]

  const sim = (a: number[], b: number[]) => {
    let dot = 0, na = 0, nb = 0
    for (let i = 0; i < a.length; i++) {
      const x = a[i]; const y = b[i]
      dot += x * y
      na += x * x
      nb += y * y
    }
    const denom = Math.sqrt(na) * Math.sqrt(nb) || 1
    return dot / denom
  }

  while (selected.length < Math.min(k, pool.length)) {
    let best = -Infinity
    let bestItem: any = null
    for (const cand of pool) {
      const relevance = sim(queryVec, cand.vector)
      let diversity = 0
      for (const sel of selected) {
        diversity = Math.max(diversity, sim(cand.vector, sel.vector))
      }
      const mmrScore = lambda * relevance - (1 - lambda) * diversity
      if (mmrScore > best) {
        best = mmrScore
        bestItem = cand
      }
    }
    selected.push(bestItem)
    const idx = pool.findIndex(x => x.id === bestItem.id)
    pool.splice(idx, 1)
  }
  return selected
}
