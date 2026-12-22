// Launch order is tuned only once per nominal design. Test whether the
// same order and gap help after independent R/L/C changes.
import { limit, check } from '../src/network.mjs'
import { pulseDesign, pulseRun } from '../src/pulse.mjs'
import { searchSchedule, replaySchedule } from '../src/schedule.mjs'
import { vary } from '../src/parts.mjs'
import { runlog } from './runlog.mjs'

const [dir,n='16384',m='12']=process.argv.slice(2)
const draws=limit(Number(n),1,100000,'Draws',true),trials=limit(Number(m),1,64,'Trials',true)
const first=81000001,other=82000001
const log=runlog(dir,['src/pulse.mjs','src/schedule.mjs','src/parts.mjs','src/enclosure.mjs',
  'validation/timing-study.mjs'],{draws,trials,first,other,capPs:480,stepPs:20})
const rows=[false,true].map(bank=>({bank,orders:{},spacing:Array(25).fill(0),
  nominal:{basePass:0,bestPass:0,alwaysPass:0,gainSum:0,maxGain:null},
  holdout:{basePass:0,chosenPass:0,rescued:0,regressed:0,better:0,worse:0,same:0,gainSum:0,
    worstCost:null,largestBenefit:null,firstRegression:null}}))
let schedules=0,replays=0,worstCharge=0,worstShift=0
for(let i=0;i<draws;i++) {
  const seed=first+i,draw=pulseDesign(seed)
  for(const row of rows) {
    const study=searchSchedule(draw,row.bank,480),{normal,best,worst,delta}=study
    schedules+=study.all.length
    const key=best.order.join('')
    row.orders[key]=(row.orders[key]??0)+1
    row.spacing[best.gap/20]++
    const a=row.nominal,b=row.holdout
    a.gainSum+=delta
    a.basePass+=Number(normal.peak<=80)
    a.bestPass+=Number(best.peak<=80)
    a.alwaysPass+=Number(worst.peak<=80)
    if(delta>(a.maxGain?.delta??-1)) a.maxGain={seed,best,normal,delta}
    const chosen=replaySchedule(draw,row.bank,best.order,best.gap)
    const base=pulseRun(draw,row.bank?'bank':'sync')
    replays++
    worstShift=Math.max(worstShift,Math.abs(chosen.peak-best.peak))
    worstCharge=Math.max(worstCharge,Math.abs(chosen.charge-base.charge)/base.charge)
    for(let k=0;k<trials;k++) {
      const trial=other+i*trials+k,actual=vary(draw,trial)
      const standard=replaySchedule(actual,row.bank,normal.order,0)
      const scheduled=replaySchedule(actual,row.bank,best.order,best.gap)
      replays+=2
      const x=standard.peak,y=scheduled.peak,gain=x-y
      const witness=()=>({seed,trial,x,y,gain,order:best.order,gap:best.gap})
      b.gainSum+=gain
      b.basePass+=Number(x<=80)
      b.chosenPass+=Number(y<=80)
      b.rescued+=Number(x>80 && y<=80)
      if(x<=80 && y>80) {
        b.regressed++
        b.firstRegression??=witness()
      }
      b[gain>1e-8?'better':gain< -1e-8?'worse':'same']++
      if(gain<(b.worstCost?.gain??-1e-8)) b.worstCost=witness()
      if(gain>(b.largestBenefit?.gain??1e-8)) b.largestBenefit=witness()
      worstCharge=Math.max(worstCharge,Math.abs(standard.charge-scheduled.charge)/standard.charge)
    }
  }
  check(worstShift<1e-7 && worstCharge<1e-9,'Linearity or charge mismatch')
  log.tick({draws:i+1,schedules,replays,worstCharge,worstShift})
}
for(const {nominal:a,holdout:b} of rows) {
  check(a.bestPass>=a.basePass && a.basePass>=a.alwaysPass,'Timing optimization')
  check(b.better+b.worse+b.same===draws*trials && b.chosenPass===b.basePass+b.rescued-b.regressed,'Paired holdout')
}
log.finish({draws,trials,schedules,replays,worstCharge,worstShift,rows})
