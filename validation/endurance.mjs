import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, appendFileSync, mkdirSync } from 'node:fs'
import { check, limit } from '../src/network.mjs'
import { pulseRun, pulseDesign, strategies, pulseStep, pulseSteps, pulseLimit } from '../src/pulse.mjs'

const [mode,value,dir,start='17000001']=process.argv.slice(2)
check(['--seconds','--draws'].includes(mode) && dir,'Use --seconds N NEW_DIR [firstSeed] or --draws N NEW_DIR [firstSeed]')
const timed=mode==='--seconds'
const target=limit(Number(value),1,timed?604800:1e8,'Run length',true)
const first=limit(Number(start),0,4294967295,'First seed',true)
const digest=()=>Object.fromEntries(['src/network.mjs','src/pulse.mjs','validation/endurance.mjs'].map(file=>[
  file,createHash('sha256').update(readFileSync(new URL('../'+file,import.meta.url),'utf8').replaceAll('\r\n','\n')).digest('hex')
]))
const config={mode,target,first,strategies,limitMv:pulseLimit,stepPs:pulseStep,steps:pulseSteps,refineEvery:16,
  node:process.version,source:digest(),startUtc:new Date().toISOString()}
mkdirSync(dir)
const time=performance.now(),initialCpu=process.cpuUsage()
const save=(file,data)=>writeFileSync(dir+'/'+file,JSON.stringify(data,null,2)+'\n',{flag:'wx'})
save('config.json',config)
const rows=strategies.map(strategy=>({strategy,pass:0,dcPass:0,peakSum:0,worst:0,worstSeed:null,
  min:Infinity,site:Array(4).fill(0),hist:Array(61).fill(0),finePass:0,changed:0,maxDifference:0,maxDifferenceSeed:null}))
const pairs=[[0,1],[0,2],[0,3],[1,3],[2,3]].map(([x,y])=>({x,y,neither:0,both:0,onlyX:0,onlyY:0,
  worse:0,better:0,equal:0,maxIncrease:-Infinity,maxIncreaseSeed:null,maxDecrease:-Infinity,maxDecreaseSeed:null,
  firstRescue:null,firstRegression:null}))
const peaks={kcl:0,kvl:0,energy:0,chargeRelative:0,dcDifference:0}
let draws=0,steps=0,fine=0,runs=0,rssMiB=0,next=60
const seconds=()=>(performance.now()-time)/1000
function snapshot() {
  const cpu=process.cpuUsage(initialCpu)
  rssMiB=Math.max(rssMiB,Math.ceil(process.memoryUsage.rss()/1048576))
  return {draws,runs,steps,fine,seconds:seconds(),utc:new Date().toISOString(),cpuSeconds:(cpu.user+cpu.system)/1e6,
    rssMiB,peaks:{...peaks},pass:rows.map(r=>r.pass)}
}
function record(v,other) {
  steps+=v.steps
  runs++
  for(const key of ['kcl','kvl','energy']) peaks[key]=Math.max(peaks[key],v[key])
  peaks.chargeRelative=Math.max(peaks.chargeRelative,Math.abs(v.charge-other.charge)/other.charge)
  peaks.dcDifference=Math.max(peaks.dcDifference,Math.abs(v.dc-other.dc))
  check(peaks.chargeRelative<1e-9 && peaks.dcDifference<1e-8,'Paired input or DC changed')
}
function draw() {
  const seed=first+draws,scenario=pulseDesign(seed)
  const group=strategies.map(name=>pulseRun(scenario,name))
  const verify=seed%config.refineEvery===0
  if(verify) fine++
  for(const [i,v] of group.entries()) {
    const row=rows[i]
    record(v,group[0])
    row.pass+=Number(v.peak<=pulseLimit)
    row.dcPass+=Number(v.dc<=pulseLimit)
    row.peakSum+=v.peak
    row.site[v.site]++
    row.hist[Math.min(60,Math.floor(v.peak/5))]++
    row.min=Math.min(row.min,v.peak)
    if(v.peak>row.worst) {row.worst=v.peak;row.worstSeed=seed}
    if(verify) {
      const finer=pulseRun(scenario,v.strategy,{split:2})
      record(finer,group[0])
      row.finePass+=Number(finer.peak<=pulseLimit)
      row.changed+=Number((finer.peak<=pulseLimit)!==(v.peak<=pulseLimit))
      const difference=Math.abs(finer.peak-v.peak)
      if(difference>row.maxDifference) {row.maxDifference=difference;row.maxDifferenceSeed=seed}
    }
  }
  for(const p of pairs) {
    const x=group[p.x].peak,y=group[p.y].peak
    const a=x<=pulseLimit,b=y<=pulseLimit
    p[a?(b?'both':'onlyX'):(b?'onlyY':'neither')]++
    p[y>x?'worse':y<x?'better':'equal']++
    if(y-x>p.maxIncrease) {p.maxIncrease=y-x;p.maxIncreaseSeed=seed}
    if(x-y>p.maxDecrease) {p.maxDecrease=x-y;p.maxDecreaseSeed=seed}
    if(a&&!b) p.firstRegression??=seed
    if(!a&&b) p.firstRescue??=seed
  }
  draws++
}
try {
  do {
    draw()
    if(seconds()>=next) {
      appendFileSync(dir+'/minutes.jsonl',JSON.stringify(snapshot())+'\n')
      next+=60
    }
  } while(timed?seconds()<target:draws<target)
  check(JSON.stringify(digest())===JSON.stringify(config.source),'Source changed during run')
  const result={...snapshot(),rows,pairs}
  save('summary.json',result)
  console.log(snapshot())
} catch(e) {
  save('failure.json',{...snapshot(),seed:first+draws,message:e.message})
  throw e
}
