import { check, limit } from './network.mjs'
import { sheetBasis, analyzePads, solveMesh, sheetSolver } from './mesh.mjs'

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
    opened:openings[i].slice(),binding:utilization>0 && peakMv/limitsMv[i]===utilization,
    ...(best.endpoints?{endpoint:best.endpoints[i]}:{})
  }))
  const factor=1/utilization
  return {limitsMv,remaining,feasible:remaining[2]>0,pads:best.pads.slice(),stages,
    utilization,loadFactor:Number.isFinite(factor)?factor:null}
}

// Ranking order changes with the load. Match by the connected contacts,
// keeping the endpoint responsible for each maximum and its actual outage.
export function pairedRanking(a,b) {
  check(a.budget===b.budget && a.opens===2 && b.opens===2,'Incompatible placement searches')
  const mask=r=>r.pads.reduce((m,k)=>m|(1<<k),0)
  const byPads=new Map(b.ranking.map(row=>[mask(row),row]))
  const ranking=a.ranking.map(x=>{
    const y=byPads.get(mask(x))
    const one=x.singleWorst>=y.singleWorst?x:y,two=x.worst>=y.worst?x:y
    return {pads:x.pads,peak:Math.max(x.peak,y.peak),singleWorst:one.singleWorst,
      singleMissing:one.singleMissing,worst:two.worst,opened:two.opened,
      endpoints:[x.peak>=y.peak?'A':'B',one===x?'A':'B',two===x?'A':'B']}
  })
  // Deterministic tie break even if the two loads are swapped.
  ranking.sort((x,y)=>x.peak-y.peak||x.worst-y.worst||mask(x)-mask(y))
  return {opens:2,ranking}
}

function eachOutage(pads,run) {
  run([])
  for(const pad of pads) run([pad])
  for(let i=0;i<pads.length;i++) for(let j=i+1;j<pads.length;j++) run([pads[i],pads[j]])
}
function record(r) {
  return {peakMv:r.peak,site:r.site,kclA:r.kcl,powerResidual:r.powerResidual}
}

// Fixed total current and 0..80 A per region before scaling. Every amp
// leaves one region and enters another. A cut bounds both sides of the flow.
function maxMove(amps) {
  let largest=0
  for(let mask=1;mask<15;mask++) {
    let give=0,take=0
    for(let i=0;i<4;i++) {
      if(mask&(1<<i)) give+=amps[i]
      else take+=80-amps[i]
    }
    largest=Math.max(largest,Math.min(give,take))
  }
  return largest
}

// At a fixed node the drop is a linear functional of the load vector.
// Exchange from the least sensitive available donor into the most
// sensitive receiver. A saturated region leaves the active list forever.
function firstViolation(response,amps,cap) {
  let best=null
  const order=[0,1,2,3]
  for(let site=0;site<response[0].length;site++) {
    const gain=response.map(v=>v[site])
    let room=cap-amps.reduce((s,x,i)=>s+x*gain[i],0)
    check(room>=-1e-7,'Nominal replay exceeds budget')
    room=Math.max(0,room)
    if(best && room>=best.radiusA*(Math.max(...gain)-Math.min(...gain))) continue
    order.sort((i,j)=>gain[i]-gain[j]||i-j)
    const currents=amps.slice()
    let lo=0,hi=3,moved=0
    while(lo<hi) {
      const from=order[lo],to=order[hi],slope=gain[to]-gain[from]
      if(slope<=0) break
      const roomA=80-currents[to],amount=Math.min(currents[from],roomA)
      if(amount*slope>room) {
        const last=room/slope
        currents[from]-=last
        currents[to]+=last
        if(!best || moved+last<best.radiusA)
          best={radiusA:moved+last,currents,site,limitMv:cap,from,to,slopeMvPerA:slope}
        break
      }
      room-=amount*slope
      moved+=amount
      if(best && moved>=best.radiusA) break
      if(amount===currents[from]) lo++
      if(amount===roomA) hi--
      currents[from]-=amount
      currents[to]+=amount
    }
  }
  return best
}

// Only layouts that pass at zero displacement can have a nonempty safe
// region. One factorization per surviving set serves four unit-current
// fields, including all hotspot fractions and the activity multiplier.
export function migrationStudy(study,limits,amps,mesh) {
  const nominal=screenPlacements(study,limits)
  const limitsMv=nominal.limitsMv,maximumA=maxMove(amps)
  const sheet=mesh(amps),units=amps.map((_,i)=>mesh(amps.map((_,k)=>Number(i===k))).load)
  const cache=new Map()
  let best=null,original=null,layouts=0
  for(const row of study.ranking) {
    if(row.peak>limitsMv[0] || row.singleWorst>limitsMv[1] || row.worst>limitsMv[2]) continue
    layouts++
    const {pads}=row
    let witness=null
    eachOutage(pads,opened=>{
      const active=pads.filter(k=>!opened.includes(k))
      const mask=active.reduce((m,k)=>m|(1<<k),0)
      // At fixed pad count the mask determines how many pads opened.
      if(!cache.has(mask)) {
        const solve=sheetSolver(sheet,active)
        const cap=Math.min(...limitsMv.slice(opened.length))
        cache.set(mask,firstViolation(units.map(solve),amps,cap))
      }
      const hit=cache.get(mask)
      if(hit && (!witness || hit.radiusA<witness.radiusA)) witness={...hit,opened}
    })
    const radiusA=witness?.radiusA??maximumA
    const result={pads:pads.slice(),radiusA,allLoads:witness===null,witness}
    if(pads.every((k,i)=>k===nominal.pads[i])) original=result
    if(!best || radiusA>best.radiusA) best=result
  }
  check(layouts===nominal.remaining[2],'Migration enumeration mismatch')
  for(const layout of new Set([best,original])) {
    const w=layout?.witness
    if(!w) continue
    const direct=solveMesh(mesh(w.currents),layout.pads.filter(k=>!w.opened.includes(k)))
    const errorMv=Math.max(Math.abs(direct.drop[w.site]-w.limitMv),Math.abs(direct.peak-w.limitMv))
    check(errorMv<1e-7,'Migration boundary replay mismatch')
    w.replay={...record(direct),errorMv}
  }
  return {limitsMv,layouts,maximumA,solves:cache.size,original,best}
}
// Rebuild the full conductance matrix for each outage of the chosen layout.
// This path does not use the floating-sheet basis or the surviving-set cache.
export function replayPlacement(sheet,decision) {
  const {pads,stages}=decision,rows=[]
  eachOutage(pads,opened=>{
    const r=solveMesh(sheet,pads.filter(k=>!opened.includes(k)))
    rows.push({opened,...record(r)})
  })
  let maxErrorMv=0
  for(const {upTo,peakMv,opened} of stages) {
    const peak=Math.max(...rows.filter(r=>r.opened.length<=upTo).map(r=>r.peakMv))
    const witness=rows.find(r=>r.opened.join(',')===opened.join(','))
    maxErrorMv=Math.max(maxErrorMv,Math.abs(peak-peakMv),Math.abs(witness.peakMv-peakMv))
  }
  check(maxErrorMv<1e-7,'Placement replay disagrees with search')
  return {maxErrorMv,rows}
}

// If retaining the design optimized under A, how far can we move toward B?
// The peak node can change. Clip the interval separately at every node.
export function transferLimit(a,b,decision,joint) {
  if(!decision.feasible) return null
  const {pads,limitsMv}=decision
  // Preserve inclusive endpoint decisions even at floating-point ties.
  const row=joint.ranking.find(r=>r.pads.every((k,i)=>pads[i]===k))
  if(row.peak<=limitsMv[0] && row.singleWorst<=limitsMv[1] && row.worst<=limitsMv[2])
    return {pads:pads.slice(),fractionB:1,witness:null}
  let fractionB=1,witness=null
  eachOutage(pads,opened=>{
    const active=pads.filter(k=>!opened.includes(k))
    const x=solveMesh(a,active),y=solveMesh(b,active)
    // "Up to two" applies to the intact and one-open states too.
    const limitMv=Math.min(...limitsMv.slice(opened.length))
    for(let site=0;site<a.n;site++) {
      const fromMv=x.drop[site],toMv=y.drop[site]
      if(toMv<=limitMv) continue
      const t=fromMv>=limitMv?0:(limitMv-fromMv)/(toMv-fromMv)
      if(t<fractionB) {
        fractionB=t
        witness={opened,site,limitMv,fromMv,toMv}
      }
    }
  })
  return {pads:pads.slice(),fractionB,witness}
}

// With a fixed sheet and outage, each node's drop is affine in the B
// fraction. The maximum across these nodes is convex, not generally affine.
export function replayPair(a,b,midpoint,decision) {
  const {pads,stages}=decision,rows=[]
  let maxErrorMv=0,midpointErrorMv=0
  eachOutage(pads,opened=>{
    const active=pads.filter(k=>!opened.includes(k))
    const [x,y,m]=[a,b,midpoint].map(sheet=>solveMesh(sheet,active))
    for(let i=0;i<a.n;i++) {
      const u=x.drop[i],v=y.drop[i]
      midpointErrorMv=Math.max(midpointErrorMv,Math.abs(m.drop[i]-(u+v)/2))
    }
    rows.push({opened,A:record(x),B:record(y),midpoint:record(m)})
  })
  for(const stage of stages) {
    const {upTo,opened,peakMv,endpoint}=stage
    const worst=Math.max(...rows.filter(r=>r.opened.length<=upTo).map(r=>Math.max(r.A.peakMv,r.B.peakMv)))
    const witness=rows.find(r=>r.opened.join(',')===opened.join(','))[endpoint]
    stage.site=witness.site
    maxErrorMv=Math.max(maxErrorMv,Math.abs(worst-peakMv),Math.abs(witness.peakMv-peakMv))
  }
  check(maxErrorMv<1e-7 && midpointErrorMv<1e-7,'Paired replay disagrees with search or interpolation')
  return {maxErrorMv,midpointErrorMv,rows}
}
