// Study misclassification near the droop limit, on exactly the same cases
// as the beginning of the elapsed-time run. No adaptive selection by outcome.
import { limit, check } from '../src/network.mjs'
import { pulseDesign, pulseLimit, strategies, pulseStep, pulseRun } from '../src/pulse.mjs'
import { refinePeak } from '../src/enclosure.mjs'
import { runlog } from './runlog.mjs'

const [dir,count='262144',start='17000001']=process.argv.slice(2)
const draws=limit(Number(count),1,1e7,'Draws',true)
const first=limit(Number(start),0,4294967296-draws,'First seed',true)
const maxSplit=32
const log=runlog(dir,['src/pulse.mjs','src/enclosure.mjs','validation/resolution.mjs'],
  {first,draws,maxSplit,limitMv:pulseLimit,stepPs:pulseStep,strategies})
const rows=strategies.map(strategy=>({
  strategy,pass:0,fail:0,open:0,refined:0,coarsePass:0,falsePass:0,falseReject:0,openCoarsePass:0,
  firstFalsePass:null,firstFalseReject:null,largestMiss:null,largestExcess:null,largestArc:null
}))
let steps=0,intervals=0
for(let seed=first;seed<first+draws;seed++) {
  const draw=pulseDesign(seed)
  for(const row of rows) {
    const coarse=pulseRun(draw,row.strategy)
    const {history,last,decision}=refinePeak(draw,row.strategy,pulseLimit,maxSplit)
    steps+=coarse.steps
    for(const v of history) intervals+=v.steps
    row[decision]++
    const ok=coarse.peak<=pulseLimit
    row.refined+=Number(history.length>1)
    row.coarsePass+=Number(ok)
    const record=()=>({seed,approx:coarse.peak,lower:last.lower,upper:last.upper,step:last.h,site:last.site})
    if(ok && decision==='fail') {
      row.falsePass++
      row.firstFalsePass??=record()
    }
    if(!ok && decision==='pass') {
      row.falseReject++
      row.firstFalseReject??=record()
    }
    if(ok && decision==='open') row.openCoarsePass++
    if(last.lower-coarse.peak>(row.largestMiss?.delta??0))
      row.largestMiss={...record(),delta:last.lower-coarse.peak}
    if(coarse.peak-last.upper>(row.largestExcess?.delta??0))
      row.largestExcess={...record(),delta:coarse.peak-last.upper}
    if(history[0].gap>(row.largestArc?.delta??0))
      row.largestArc={seed,delta:history[0].gap}
  }
  log.tick({draws:seed-first+1,steps,intervals})
}
for(const row of rows) {
  check(row.pass+row.fail+row.open===draws,'Decision total')
  check(row.pass===row.coarsePass-row.falsePass+row.falseReject-row.openCoarsePass,'Pass accounting')
}
log.finish({draws,steps,intervals,rows})
