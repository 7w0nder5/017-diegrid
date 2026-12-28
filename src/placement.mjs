import { limit } from './network.mjs'
import { sheetBasis, analyzePads } from './mesh.mjs'

// Fixed loads and temperature: opening contacts changes only the set left
// connected. Canonical masks share those solves across different layouts.
// The table belongs to this invocation, never to a previous sheet.
export function rankPlacements(p,budget,opens=1) {
  limit(opens,1,2,'Open contacts',true)
  limit(budget,opens+1,16,'Pad count',true)
  const basis=sheetBasis(p)
  const peaks=new Float64Array(1<<16).fill(NaN)
  const ranking=[],single=[],pads=[]
  let solves=0
  function peak(mask) {
    if(Number.isNaN(peaks[mask])) {
      const active=[]
      for(let bits=mask;bits;bits&=bits-1) active.push(31-Math.clz32(bits&-bits))
      peaks[mask]=analyzePads(basis,active,{outages:false}).peak
      solves++
    }
    return peaks[mask]
  }
  function score(mask) {
    const intact=peak(mask)
    let worst=intact,missing=null,pair=null
    for(const pad of pads) {
      const high=peak(mask^(1<<pad))
      if(high>worst) {worst=high;missing=pad}
    }
    const layout=pads.slice()
    if(opens===2) single.push({pads:layout,peak:intact,worst,missing})
    if(opens===2) for(let i=0;i<budget;i++) for(let j=i+1;j<budget;j++) {
      const high=peak(mask^(1<<pads[i])^(1<<pads[j]))
      if(high>worst) {worst=high;pair=[pads[i],pads[j]]}
    }
    const row={pads:layout,peak:intact,worst}
    if(opens===1) row.missing=missing
    else row.opened=pair??(missing===null?[]:[missing])
    ranking.push(row)
  }
  function visit(first,mask) {
    if(pads.length===budget) return score(mask)
    for(let i=first;i<=16-budget+pads.length;i++) {
      pads.push(i)
      visit(i+1,mask|(1<<i))
      pads.pop()
    }
  }
  visit(0,0)
  const result=summarize(ranking,budget,opens,solves)
  if(opens===2) {
    // Keep the single-open reference for UI comparisons without a second
    // enumeration. Each (budget-1) subset belongs to 17-budget layouts.
    const intact=ranking.length
    result.single=summarize(single,budget,1,intact+intact*budget/(17-budget))
  }
  return result
}

function summarize(ranking,budget,opens,solves) {
  ranking.sort((a,b)=>a.peak-b.peak||a.worst-b.worst)
  let best=Infinity
  const frontier=ranking.filter(r=>{
    if(r.worst>=best) return false
    best=r.worst
    return true
  })
  const cases=ranking.length*(1+budget+(opens===2?budget*(budget-1)/2:0))
  return {budget,opens,count:ranking.length,cases,solves,nominal:ranking[0],robust:frontier.at(-1),frontier,ranking}
}
