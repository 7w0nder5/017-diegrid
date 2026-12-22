import { readFileSync } from 'node:fs'
import { check } from '../src/network.mjs'
import { pulseDesign, pulseRun, pulseSteps } from '../src/pulse.mjs'
import { refinePeak, peakBounds, decide } from '../src/enclosure.mjs'
import { runlog } from './runlog.mjs'

const read=path=>readFileSync('validation/resolution/'+path,'utf8')
const config=JSON.parse(read('config.json')),original=JSON.parse(read('summary.json'))
const ticks=read('minutes.jsonl').trim().split('\n').map(s=>JSON.parse(s)).concat(original)
const strategies=original.rows.filter(r=>r.open).map(r=>r.strategy)
const log=runlog(process.argv[2],['src/pulse.mjs','src/enclosure.mjs','validation/threshold.mjs',
  'validation/resolution/config.json','validation/resolution/minutes.jsonl','validation/resolution/summary.json'],
  {strategies,original:config.maxSplit,maxSplit:128})
// The base grid always traverses 1024 intervals. A sample open after
// 32× consumes at least (2+4+8+16+32)*1024 additional intervals in a tick.
// Exclude only blocks provably too small to contain one such observation.
const blocks=[],result=[]
let start={draws:0,intervals:0,steps:0},replays=0
for(const end of ticks) {
  const extra=(end.intervals-start.intervals-end.steps+start.steps)/pulseSteps
  if(extra>=2*config.maxSplit-2) {
    blocks.push({first:config.first+start.draws,count:end.draws-start.draws,extra})
    for(let j=start.draws;j<end.draws;j++) {
      const seed=config.first+j,draw=pulseDesign(seed)
      for(const strategy of strategies) {
        replays++
        const r=refinePeak(draw,strategy,config.limitMv,config.maxSplit)
        if(r.decision!=='open') continue
        const approx=pulseRun(draw,strategy).peak
        const history=[...r.history,peakBounds(draw,strategy,{split:64}),peakBounds(draw,strategy,{split:128})]
          .map(({h,lower,upper,site,when,gap})=>({h,lower,upper,site,when,gap}))
        result.push({seed,strategy,approx,history,decision:decide(history.at(-1))})
      }
      log.tick({replays,found:result.length})
    }
  }
  start=end
}
for(const r of original.rows) check(result.filter(v=>v.strategy===r.strategy).length===r.open,'Unmatched open count')
log.finish({blocks,replays,result})
