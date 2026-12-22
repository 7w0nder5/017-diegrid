import { readFileSync, existsSync } from 'node:fs'
import { check, limit } from '../src/network.mjs'
import { pulseDesign, pulseRun, strategies, pulseStep, pulseSteps, pulseLimit } from '../src/pulse.mjs'
import { fingerprint } from './runlog.mjs'

const same=(a,b,label)=>check(JSON.stringify(a)===JSON.stringify(b),label)
const close=(x,y,label)=>check(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<1e-7,label)
const sum=v=>v.reduce((a,b)=>a+b,0)
const peakLimits={kcl:1e-8,kvl:1e-7,energy:1e-9,chargeRelative:1e-9,dcDifference:1e-8}
const files=['src/network.mjs','src/pulse.mjs','validation/endurance.mjs']

export function verifyRun(dir,kind='release') {
  check(['release','progress','smoke'].includes(kind),'Run type')
  const progress=kind==='progress',full=kind!=='smoke'
  const read=file=>readFileSync(dir+'/'+file,'utf8')
  check(!existsSync(dir+'/failure.json'),'Run reported failure')
  const c=JSON.parse(read('config.json')),start=Date.parse(c.startUtc)
  check(Number.isFinite(start),'Invalid start')
  same(c.source,fingerprint(files),'Source mismatch')
  same(c.strategies,strategies,'Strategy order')
  check(c.limitMv===pulseLimit && c.stepPs===pulseStep && c.steps===pulseSteps && c.refineEvery===16,'Run parameters')
  if(full) check(c.mode==='--seconds' && c.target===25260 && c.first===17000001,'Release duration and seed')
  else check(c.mode==='--draws','Expected a fixed-count run')
  const minutes=existsSync(dir+'/minutes.jsonl')?read('minutes.jsonl').trim().split('\n').map(s=>JSON.parse(s)):[]
  let last
  function verifyPoint(r) {
    limit(r.draws,1,4294967296-c.first,'Draws',true)
    const fine=Math.floor((c.first+r.draws-1)/16)-Math.floor((c.first-1)/16)
    check(r.fine===fine && r.runs===4*(r.draws+fine) && r.steps===4*(r.draws+2*fine)*pulseSteps,'Sample accounting')
    limit(r.rssMiB,1,Number.MAX_SAFE_INTEGER,'Peak memory',true)
    check(Math.abs(Date.parse(r.utc)-start-r.seconds*1e3)<5000,'Clock disagreement > 5 s')
    limit(r.cpuSeconds,0,r.seconds*2+5,'CPU time')
    check(r.pass.length===4,'Pass vector')
    for(const [k,v] of Object.entries(peakLimits)) {
      limit(r.peaks[k],0,v,k)
      if(last) check(r.peaks[k]>=last.peaks[k],'Regressing residual maxima')
    }
    for(let i=0;i<4;i++) {
      limit(r.pass[i],0,r.draws,'Pass count',true)
      if(last) limit(r.pass[i]-last.pass[i],0,r.draws-last.draws,'Increment',true)
    }
    if(last) check(r.cpuSeconds>=last.cpuSeconds && r.seconds>=last.seconds && r.draws>=last.draws && r.rssMiB>=last.rssMiB,'Regressing run')
    last=r
  }
  for(const [i,r] of minutes.entries()) {
    limit(r.seconds,60*(i+1),60*(i+1)+5,'Late tick')
    check(r.draws>(last?.draws??0),'No work this minute')
    check(r.cpuSeconds-(last?.cpuSeconds??0)>=30,'CPU time per minute')
    verifyPoint(r)
  }
  if(progress) {
    check(full && minutes.length>0,'No progress log')
    return {minutes:minutes.length,last}
  }
  const r=JSON.parse(read('summary.json'))
  verifyPoint(r)
  if(full) {
    check(minutes.length===421 && r.seconds>=c.target && r.cpuSeconds>=.85*r.seconds,'Duration, coverage or CPU')
    check(Date.parse(r.utc)-start>=25200000,'Less than seven hours elapsed')
  } else check(r.draws===c.target,'Smoke run length')
  const cache=new Map()
  function sample(seed,idx,split=1) {
    limit(seed,c.first,c.first+r.draws-1,'Witness seed',true)
    const key=[seed,idx,split].join('-')
    if(!cache.has(key)) cache.set(key,pulseRun(pulseDesign(seed),strategies[idx],{split}).peak)
    return cache.get(key)
  }
  check(r.rows.length===4,'Row count')
  for(const [i,row] of r.rows.entries()) {
    check(row.strategy===strategies[i] && row.pass===r.pass[i] && row.dcPass===r.draws,'Strategy results')
    for(const count of [...row.site,...row.hist]) limit(count,0,r.draws,'Histogram count',true)
    check(row.site.length===4 && row.hist.length===61 && sum(row.site)===r.draws && sum(row.hist)===r.draws,'Distribution')
    limit(row.finePass,0,r.fine,'Fine passes',true)
    limit(row.changed,0,r.fine,'Changed decisions',true)
    limit(row.peakSum,row.min*r.draws-1e-6,row.worst*r.draws+1e-6,'Sum bounds')
    close(row.worst,sample(row.worstSeed,i),'Worst seed')
    if(r.fine>0 && row.maxDifference>0) {
      const seed=row.maxDifferenceSeed
      check(seed%16===0,'Off-stride witness')
      close(row.maxDifference,Math.abs(sample(seed,i)-sample(seed,i,2)),'Step discrepancy')
    }
  }
  same(r.pairs.map(({x,y})=>[x,y]),[[0,1],[0,2],[0,3],[1,3],[2,3]],'Pair IDs')
  for(const p of r.pairs) {
    const {x,y,both,onlyX,onlyY,neither}=p
    for(const count of [both,onlyX,onlyY,neither,p.worse,p.equal,p.better]) limit(count,0,r.draws,'Paired count',true)
    check(onlyX<=p.worse && onlyY<=p.better,'Threshold crossings must change the peak in the recorded direction')
    check(both+onlyX===r.pass[x] && both+onlyY===r.pass[y],'Contingency table')
    check(both+onlyX+onlyY+neither===r.draws && p.worse+p.equal+p.better===r.draws,'Pair counts')
    const diff=seed=>sample(seed,y)-sample(seed,x)
    close(diff(p.maxIncreaseSeed),p.maxIncrease,'Increase seed')
    close(-diff(p.maxDecreaseSeed),p.maxDecrease,'Decrease seed')
    for(const [count,seed,a,b] of [[onlyX,p.firstRegression,x,y],[onlyY,p.firstRescue,y,x]]) {
      if(!count) check(seed===null,'Unexpected witness')
      else check(sample(seed,a)<=pulseLimit && sample(seed,b)>pulseLimit,'Pair witness')
    }
  }
  return {minutes:minutes.length,draws:r.draws,runs:r.runs,seconds:r.seconds,cpuSeconds:r.cpuSeconds,replays:cache.size}
}
