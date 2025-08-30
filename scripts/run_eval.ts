import fs from 'fs'
import path from 'path'

async function main() {
  const gold = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/goldset.json'), 'utf-8'))
  const pairs: {q:string, a_keywords:string[]}[] = gold.pairs

  let ok = 0
  for (const p of pairs) {
    const res = await fetch('http://localhost:3000/api/query', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: p.q })
    })
    const j = await res.json() as any
    const ans = (j.answer || '').toLowerCase()
    const hit = p.a_keywords.some(kw => ans.includes(kw.toLowerCase()))
    if (hit) ok += 1
    console.log(`Q: ${p.q}\n -> hit=${hit}, answer="${ans.slice(0,120)}..."`)
  }
  console.log(`\nSuccess: ${ok}/${pairs.length} (${(ok/pairs.length*100).toFixed(1)}%)`)
  console.log("Note: This is a naive keyword-based check for the demo sample only.")
}

main().catch(e=>{
  console.error(e)
  process.exit(1)
})
