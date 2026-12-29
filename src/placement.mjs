import { check, limit } from './network.mjs'
import { sheetBasis, analyzePads, solveMesh } from './mesh.mjs'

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
    const layout=pads.slice(),singleWorst=worst
    if(opens===2) single.push({pads:layout,peak:intact,worst,missing})
    if(opens===2) for(let i=0;i<budget;i++) for(let j=i+1;j<budget;j++) {
      const high=peak(mask^(1<<pads[i])^(1<<pads[j]))
      if(high>worst) {worst=high;pair=[pads[i],pads[j]]}
    }
    const row={pads:layout,peak:intact,worst}
    if(opens===1) row.missing=missing
    else {
      row.singleWorst=singleWorst
      row.singleMissing=missing
      row.opened=pair??(missing===null?[]:[missing])
    }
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

// Look at all three coordinates together. A point dominated in *each*
// two-dimensional projection can still be the only feasible layout.
export function placementLimits(values) {
  check(Array.isArray(values) && values.length===3,'Expected three drop budgets')
  return Array.from(values,x=>limit(x,.001,800,'Drop budget (mV)'))
}

export function screenPlacements(study,values) {
  const limitsMv=placementLimits(values)
  check(study.opens===2,'Double-open search required')
  const remaining=[0,0,0]
  let best=null,utilization=Infinity
  for(const row of study.ranking) {
    const {peak,singleWorst,worst}=row
    if(peak<=limitsMv[0]) {
      remaining[0]++
      if(singleWorst<=limitsMv[1]) {
        remaining[1]++
        if(worst<=limitsMv[2]) remaining[2]++
      }
    }
    const ratio=Math.max(peak/limitsMv[0],singleWorst/limitsMv[1],worst/limitsMv[2])
    if(ratio<utilization) {
      best=row
      utilization=ratio
    }
  }
  // Fixed loads, constant resistances. Every nodal voltage drop scales
  // with a common multiplier on the whole current vector.
  const peaks=[best.peak,best.singleWorst,best.worst]
  const openings=[[],best.singleMissing===null?[]:[best.singleMissing],best.opened]
  const stages=peaks.map((peakMv,i)=>({
    upTo:i,limitMv:limitsMv[i],remaining:remaining[i],peakMv,marginMv:limitsMv[i]-peakMv,
    opened:openings[i],binding:utilization>0 && peakMv/limitsMv[i]===utilization
  }))
  const factor=1/utilization
  return {limitsMv,remaining,feasible:remaining[2]>0,pads:best.pads,stages,
    utilization,loadFactor:Number.isFinite(factor)?factor:null}
}

// Rebuild the full conductance matrix for each outage of the chosen layout.
// This path does not use the floating-sheet basis or the surviving-set cache.
export function replayPlacement(sheet,decision) {
  const {pads,stages}=decision,rows=[]
  function run(opened) {
    const r=solveMesh(sheet,pads.filter(k=>!opened.includes(k)))
    rows.push({opened,peakMv:r.peak,site:r.site,kclA:r.kcl,powerResidual:r.powerResidual})
  }
  run([])
  for(const pad of pads) run([pad])
  for(let i=0;i<pads.length;i++) for(let j=i+1;j<pads.length;j++) run([pads[i],pads[j]])
  let maxErrorMv=0
  for(const {upTo,peakMv,opened} of stages) {
    const peak=Math.max(...rows.filter(r=>r.opened.length<=upTo).map(r=>r.peakMv))
    const witness=rows.find(r=>r.opened.join(',')===opened.join(','))
    maxErrorMv=Math.max(maxErrorMv,Math.abs(peak-peakMv),Math.abs(witness.peakMv-peakMv))
  }
  check(maxErrorMv<1e-7,'Placement replay disagrees with search')
  return {maxErrorMv,rows}
}
