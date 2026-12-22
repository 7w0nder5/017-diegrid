// Blind predictive check. Fit a restricted six-parameter topology to AC
// data, then test the untouched load transient on the hidden network.
import { random, vector, limit, check } from '../src/network.mjs'
import { pulseDesign, pulseRun } from '../src/pulse.mjs'
import { identify, measurementDemo, scaledDesign } from '../src/identify.mjs'
import { runlog } from './runlog.mjs'

const [dir,number='16384']=process.argv.slice(2)
const draws=limit(Number(number),1,100000,'Draws',true)
const first=51000001,noise=.025,points=36
const log=runlog(dir,['src/impedance.mjs','src/pulse.mjs','src/identify.mjs','validation/metrology.mjs'],
  {first,draws,noise,points,threshold:80})
function model(name,variation) {
  return {name,variation,fullRank:0,converged:0,bounded:0,beforeFail:0,afterFail:0,beforeMiss:0,afterMiss:0,
    initial:[],test:[],before:[],after:[],better:0,worstIncrease:null,largestGain:null}
}
const results=[model('matched',0),model('mismatched',.04)]
for(let j=0;j<draws;j++) {
  const seed=first+j,draw=pulseDesign(seed),u=random(seed+1000000)
  const scale=vector(6,()=>.8+.4*u())
  for(const row of results) {
    const v=random(seed+2000000),bias=()=>1+row.variation*(2*v()-1)
    const actual=scaledDesign(draw,scale)
    actual.caps=actual.caps.map(x=>x*bias())
    actual.links=actual.links.map(e=>({...e,r:e.r*bias(),l:e.l*bias()}))
    const measurements=measurementDemo(actual,{seed:seed+3000000,noise,points,scale:[1,1,1,1,1,1]})
    const fit=identify(draw,measurements)
    check(fit.training===116 && fit.testing===28,'Frequency isolation')
    row.fullRank+=Number(fit.rank===6)
    row.converged+=Number(fit.converged)
    row.bounded+=Number(fit.bounded)
    row.initial.push(fit.initialTest)
    row.test.push(fit.testRmse)
    const score=d=>pulseRun(d,'bank',{split:2}).peak
    const expected=score(actual),before=score(draw),after=score(fit.design)
    const a=Math.abs(before-expected),b=Math.abs(after-expected)
    row.before.push(a)
    row.after.push(b)
    row.beforeFail+=Number((before>80)!==(expected>80))
    row.afterFail+=Number((after>80)!==(expected>80))
    row.beforeMiss+=Number(before<=80 && expected>80)
    row.afterMiss+=Number(after<=80 && expected>80)
    row.better+=Number(a>b)
    const record=()=>({seed,scale,estimated:fit.scales,expected,before,after,delta:b-a,rmse:fit.testRmse})
    if(b-a>(row.worstIncrease?.delta??0)) row.worstIncrease=record()
    if(b-a<(row.largestGain?.delta??0)) row.largestGain=record()
  }
  log.tick({draws:j+1,better:results.map(r=>r.better),misclassified:results.map(r=>r.afterFail)})
}
function stats(v) {
  v.sort((x,y)=>x-y)
  const at=q=>v[Math.ceil(v.length*q)-1]
  return {mean:v.reduce((x,y)=>x+y,0)/v.length,median:at(.5),p95:at(.95),p99:at(.99),max:v.at(-1)}
}
for(const r of results) for(const key of ['initial','test','before','after']) r[key]=stats(r[key])
log.finish({draws,results})
