import { test } from 'node:test'
import assert from 'node:assert/strict'
import { feedback } from '../src/coupling.mjs'
import { pulseDesign, pulseRun, strategies } from '../src/pulse.mjs'
import { peakBounds } from '../src/enclosure.mjs'
import { harmonics, synthesize, pulseCoefficient } from '../src/spectral.mjs'
import { searchSchedule, replaySchedule, orders, scoreOrder, responseBasis, maxGap } from '../src/schedule.mjs'

const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,`${a} vs ${b}`)
const draw=pulseDesign(17001382)
test('guard observes rounded hottest cell and lowest rail of each lane',()=>{
  for(const r of feedback({frames:26,scale:1.25,opened:5}).history) {
    assert.ok(r.frame.temperatureC.every(Number.isInteger))
    assert.ok(r.frame.supplyMv.every(Number.isInteger))
    assert.equal(Math.max(...r.frame.temperatureC),Math.round(r.peak))
    assert.equal(Math.min(...r.frame.supplyMv),Math.round(800-r.drop))
  }
})
test('zero harmonic is charge divided by observation length',()=>{
  const q=pulseRun(draw,'both').charge
  near(q/20480,draw.base.reduce((s,_,j)=>s+pulseCoefficient(draw,true,0,j).re,0))
})
test('delaying pulses rotates each harmonic without changing magnitudes',()=>{
  for(const k of [0,1,4,9,80,900]) for(let j=0;j<4;j++)
    near(pulseCoefficient(draw,true,k,j).mag,pulseCoefficient(draw,false,k,j).mag)
})
for(const name of strategies) test(name+' finite-window reconstruction agrees with state evolution',()=>{
  const z=harmonics(draw,name,3,512),t=peakBounds(draw,name,{record:true}).traces[3]
  const errors=(correct,count)=>Math.max(...t.map((x,i)=>Math.abs(x-synthesize(z,i*20,count,correct))))
  near(z.change,t.at(-1)-t[0])
  assert.ok(errors(true,512)<.0004)
  assert.ok(errors(true,128)<.01)
  assert.ok(errors(false,512)>20)
  for(const h of z.terms) {
    near(h.full.re,h.periodic.re+h.edge.re)
    near(h.full.im,h.paths.reduce((s,r)=>s+r.im,h.edge.im))
  }
})
test('partial sum rejects out-of-window times and missing harmonics',()=>{
  const z=harmonics(draw,'sync',0,4)
  for(const args of [[-20,1],[21000,3],[800,5]]) assert.throws(()=>synthesize(z,...args))
  assert.throws(()=>harmonics({...draw,period:20000},'sync',0))
})
test('all four-lane orders are unique',()=>{
  assert.equal(new Set(orders().map(x=>x.join())).size,24)
})
for(const bank of [true,false]) test('all 577 schedules span brute-force replay endpoints, bank='+bank,()=>{
  const study=searchSchedule(draw,bank),b=responseBasis(draw,bank)
  assert.equal(study.all.length,577)
  const charge=pulseRun(draw,'sync').charge
  for(const item of [study.best,study.worst,study.normal,study.all[300]]) {
    const q=replaySchedule(draw,bank,item.order,item.gap)
    near(item.peak,q.peak)
    near(q.charge,charge)
    near(q.samples[item.when/20].drop[item.site],item.peak)
  }
  const ordered=scoreOrder(b,[0,1,2,3],draw.gap)
  near(ordered.peak,peakBounds(draw,bank?'both':'spread').lower)
  assert.ok(study.best.peak<80 && study.worst.peak>80)
})
test('invalid or clipped schedules cannot compete',()=>{
  const basis=responseBasis(draw,true)
  assert.throws(()=>scoreOrder(basis,[1,2,3,4],0))
  assert.throws(()=>scoreOrder(basis,[0,1,2,3],23))
  assert.throws(()=>scoreOrder(basis,[0,1,2,3],maxGap(draw)+20))
})
