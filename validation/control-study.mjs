import { check, limit, random, vector } from '../src/network.mjs'
import { meshDefaults } from '../src/mesh.mjs'
import { feedback } from '../src/coupling.mjs'
import { runlog } from './runlog.mjs'

// Stress panel. All environmental inputs, faults and requests are paired.
// Retain incomplete (temperature range cutoff) runs outside paired averages.
const [dir,amount='32768']=process.argv.slice(2)
const draws=limit(Number(amount),1,100000,'Scenarios',true)
const first=61000001
const log=runlog(dir,['src/mesh.mjs','src/guard.mjs','src/thermal.mjs','src/ev6.mjs','src/coupling.mjs',
  'validation/control-study.mjs'],{draws,first,frames:160,dt:.025})
function settings(seed) {
  const u=random(seed),pick=(a,b)=>a+(b-a)*u()
  return {
    ambient:pick(30,52),cooling:pick(.18,.8),scale:pick(1,1.5),
    leakage:pick(.05,.12),slope:pick(.01,.017),
    sheet:pick(1.35,1.95),contact:pick(2.8,3.6),
    currents:meshDefaults.currents.map(x=>x*pick(.9,1.1)),
    opened:meshDefaults.pads[Math.floor(u()*8)],
    hotspots:vector(4,chiplet=>({chiplet,x:u(),y:u(),fraction:pick(.03,.18)}))
  }
}
const arm=guard=>({guard,cutoff:0,overC:0,overMv:0,overCFrames:0,overMvFrames:0,peakCSum:0,
  peakMvSum:0,serviceSum:0,energySum:0,lossSum:0,latchObserved:0})
const off=arm(false),on=arm(true)
let paired=0,frames=0,maxBalance=0,saved=null,dropCost=null,temperatureCost=null,lowestService=null
let anyThrottle=0,hotter=0,higherDrop=0,fewerViolations=0,moreViolations=0
function state(r) {
  return {peakC:r.peakC,peakMv:r.peakMv,service:r.served,latched:r.faults,lossJ:r.lossJ,
    overC:r.history.filter(t=>t.peak>=95).length,overMv:r.history.filter(t=>t.drop>80).length,
    violating:r.history.filter(t=>t.peak>=95 || t.drop>80).length}
}
function accumulate(row,x,r) {
  row.overC+=Number(x.peakC>=95)
  row.overMv+=Number(x.peakMv>80)
  row.overCFrames+=x.overC
  row.overMvFrames+=x.overMv
  row.peakCSum+=x.peakC
  row.peakMvSum+=x.peakMv
  row.serviceSum+=x.service
  row.latchObserved+=Number(x.latched>0)
  row.energySum+=r.inputJ
  row.lossSum+=x.lossJ
}
for(let j=0;j<draws;j++) {
  const seed=first+j,p=settings(seed)
  const a=feedback({...p,guard:false}),b=feedback({...p,guard:true})
  frames+=a.history.length+b.history.length
  maxBalance=Math.max(maxBalance,Math.abs(a.balance),Math.abs(b.balance))
  off.cutoff+=Number(a.status!=='complete')
  on.cutoff+=Number(b.status!=='complete')
  if(a.status==='complete' && b.status==='complete') {
    check(a.served===1 && b.served<=1,'Service at '+seed+': '+a.served+', '+b.served)
    const x=state(a),y=state(b)
    accumulate(off,x,a);accumulate(on,y,b)
    paired++
    const dV=y.peakMv-x.peakMv,dT=y.peakC-x.peakC,dF=y.violating-x.violating
    anyThrottle+=Number(b.limited>0)
    higherDrop+=Number(dV>1e-7)
    hotter+=Number(dT>1e-7)
    fewerViolations+=Number(dF<0)
    moreViolations+=Number(dF>0)
    const record=()=>({seed,settings:p,off:x,on:y,dV,dT,dF})
    if(dF<(saved?.dF??0)) saved=record()
    if(dV>(dropCost?.dV??1e-7)) dropCost=record()
    if(dT>(temperatureCost?.dT??1e-7)) temperatureCost=record()
    if(y.service<(lowestService?.on.service??1)) lowestService=record()
  }
  log.tick({draws:j+1,frames,paired,maxBalance})
}
log.finish({draws,frames,paired,maxBalance,off,on,anyThrottle,higherDrop,hotter,
  fewerViolations,moreViolations,saved,dropCost,temperatureCost,lowestService})
