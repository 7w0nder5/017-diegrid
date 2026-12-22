// Cross validation: choose by nominal load or by nine correlated process
// corners. Freeze the decisions. Replay independent tolerances identically.
import { check, limit } from '../src/network.mjs'
import { pulseDesign } from '../src/pulse.mjs'
import { rankParts, evaluateParts, corners, catalog } from '../src/parts.mjs'
import { runlog } from './runlog.mjs'

const [dir,n='4096',m='128']=process.argv.slice(2)
const draws=limit(Number(n),1,65536,'Draws',true)
const trials=limit(Number(m),16,1024,'Trials',true)
const first=17000001,other=39000001,budget=12,designs=catalog(budget).length
const log=runlog(dir,['src/pulse.mjs','src/parts.mjs','validation/parts-study.mjs'],
  {draws,trials,first,other,budget,designs,corners})
const methods=['baseline','nominal','robust']
const totals=methods.map(method=>({method,fail:0,max:0,sum:0,area:0,frequency:{},cornerPass:0,cornerMiss:0}))
const comparison={same:0,lessFail:0,moreFail:0,tied:0,betterP95:0,worseP95:0,maxAvoided:null,maxAdded:null,maxGain:null,maxPenalty:null}
let runs=0
for(let j=0;j<draws;j++) {
  const seed=first+j,draw=pulseDesign(seed)
  const r=rankParts(draw,{budget})
  const rows=methods.map(name=>r[name])
  const start=other+j*trials
  const v=evaluateParts(draw,rows,trials,start)
  runs+=designs*corners.length+trials*methods.length
  rows.forEach((row,k)=>{
    const t=totals[k],p=v[k]
    t.fail+=p.fail
    t.sum+=p.mean
    t.area+=row.area
    t.max=Math.max(t.max,p.max)
    t.frequency[row.id]=(t.frequency[row.id]??0)+1
    if(row.worst<=80) {
      t.cornerPass++
      t.cornerMiss+=Number(p.fail>0)
    }
  })
  check(r.nominal.nominal<=r.robust.nominal && r.robust.worst<=r.nominal.worst,'Suboptimal choice')
  const avoided=v[1].fail-v[2].fail,gain=v[1].p95-v[2].p95
  const data=()=>({seed,start,nominal:r.nominal.id,robust:r.robust.id,avoided,gain,values:v})
  if(r.nominal.id===r.robust.id) {
    comparison.same++
    check(gain===0 && avoided===0,'Unpaired draws')
  }
  comparison[avoided>0?'lessFail':avoided<0?'moreFail':'tied']++
  comparison.betterP95+=Number(gain>1e-9)
  comparison.worseP95+=Number(gain< -1e-9)
  if(avoided>(comparison.maxAvoided?.avoided??0)) comparison.maxAvoided=data()
  if(avoided<(comparison.maxAdded?.avoided??0)) comparison.maxAdded=data()
  if(gain>(comparison.maxGain?.gain??0)) comparison.maxGain=data()
  if(gain<(comparison.maxPenalty?.gain??0)) comparison.maxPenalty=data()
  log.tick({draws:j+1,runs,fail:totals.map(t=>t.fail)})
}
log.finish({draws,trials,runs,totals,comparison})
