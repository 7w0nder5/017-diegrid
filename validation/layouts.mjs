// Fixed-placement design across load, conductivity and attachment variation.
// All training designs see identical draws. Freeze pad sets before holdout.
import { check, limit, random, vector } from '../src/network.mjs'
import { meshDefaults, plate, sheetBasis, solveMesh, analyzePads } from '../src/mesh.mjs'
import { runlog } from './runlog.mjs'

const [dir,train='4096',test='16384']=process.argv.slice(2)
const training=limit(Number(train),1,65536,'Training count',true)
const holdout=limit(Number(test),1,1000000,'Test count',true)
const budget=8,first=19000001,other=20000001
const log=runlog(dir,['src/mesh.mjs','validation/layouts.mjs'],{first,other,budget,training,holdout,limitMv:80})
function scenario(seed) {
  const rng=random(seed),range=(lo,hi)=>lo+(hi-lo)*rng()
  return plate({
    sheet:range(1.25,2.15),contact:range(2.6,3.9),
    currents:meshDefaults.currents.map(i=>i*range(.65,1.42)),
    temperature:vector(4,()=>range(25,100)),
    hotspots:vector(4,chiplet=>({chiplet,x:rng(),y:rng(),fraction:range(.03,.25)}))
  })
}
const all=[]
function add(pads,first) {
  if(pads.length===budget) {
    all.push({pads,peakMax:0,worstMax:0,peakSum:0,worstSum:0})
    return
  }
  for(let q=first;q<=16-(budget-pads.length);q++) add([...pads,q],q+1)
}
add([],0)
check(all.length===12870,'Enumeration')
let directSolves=0,error=0,evals=0
function verify(p,r) {
  for(const f of [{pad:null,peak:r.peak},...r.faults]) {
    const q=solveMesh(p,r.pads.filter(k=>k!==f.pad))
    directSolves++
    error=Math.max(error,Math.abs(q.peak-f.peak))
    check(error<1e-7,'Mismatch against direct solve')
  }
}
for(let i=0;i<training;i++) {
  const p=scenario(first+i),basis=sheetBasis(p)
  for(let j=0;j<all.length;j++) {
    const t=all[j],r=analyzePads(basis,t.pads)
    t.peakSum+=r.peak
    t.worstSum+=r.worst
    t.peakMax=Math.max(t.peakMax,r.peak)
    t.worstMax=Math.max(t.worstMax,r.worst)
    evals++
    if(j===(i*61)%all.length) verify(p,r)
  }
  log.tick({phase:'train',completed:i+1,evals,directSolves,error})
}
const best=key=>all.reduce((a,b)=>a[key]<=b[key]?a:b)
const locked={
  reference:all.find(r=>r.pads.join(',')===meshDefaults.pads.join(',')),
  mean:best('peakSum'),minimax:best('peakMax'),
  faultMean:best('worstSum'),faultMinimax:best('worstMax')
}
const tests=Object.entries(locked).map(([name,t])=>({
  name,pads:t.pads,peaks:[],worst:[],over:0,faultOver:0,max:0,worstSeed:null,missing:null,improved:0
}))
for(let i=0;i<holdout;i++) {
  const seed=other+i,p=scenario(seed),basis=sheetBasis(p)
  let baseline
  for(const row of tests) {
    const r=analyzePads(basis,row.pads)
    evals++
    baseline??=r.worst
    row.peaks.push(r.peak)
    row.worst.push(r.worst)
    row.over+=Number(r.peak>80)
    row.faultOver+=Number(r.worst>80)
    row.improved+=Number(r.worst<baseline-1e-8)
    if(r.worst>row.max) {row.max=r.worst;row.worstSeed=seed;row.missing=r.missing}
    if(i%16===0) verify(p,r)
  }
  log.tick({phase:'test',completed:i+1,evals,directSolves,error})
}
function stats(values) {
  values.sort((a,b)=>a-b)
  const pick=p=>values[Math.ceil(p*values.length)-1]
  return {mean:values.reduce((a,b)=>a+b,0)/values.length,median:pick(.5),p95:pick(.95),p99:pick(.99),max:values.at(-1)}
}
const rows=tests.map(({peaks,worst,...r})=>({...r,peak:stats(peaks),fault:stats(worst)}))
log.finish({training,holdout,combinations:all.length,evals,states:evals*(1+budget),directSolves,error,locked,rows})
