import { test } from 'node:test'
import assert from 'node:assert/strict'
import { meshDefaults, plate, solveMesh, sheetBasis, analyzePads, enumeratePads } from '../src/mesh.mjs'
import { pulseDesign, pulseRun } from '../src/pulse.mjs'
import { catalog, install, rankParts, processCorner, vary, evaluateParts } from '../src/parts.mjs'
import { equilibrium, feedback, plantOptions } from '../src/coupling.mjs'
import { ev6 } from '../src/ev6.mjs'
import { rankPlacements } from '../src/placement.mjs'

const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,`${a} vs ${b}`)
const sum=x=>x.reduce((a,b)=>a+b,0)
const max=x=>Math.max(...x)
test('each quadrant owns a quarter of the grid',()=>{
  for(const size of [8,12,16,32,48]) {
    const p=plate({size})
    assert.equal(p.edges.length,2*size*(size-1))
    for(let k=0;k<4;k++) {
      assert.equal(p.region.filter(q=>q===k).length,size*size/4)
      near(sum(p.load.filter((_,i)=>p.region[i]===k)),p.amps[k])
    }
  }
})
test('sheet geometry rejects ambiguous input, floats and duplicate pads',()=>{
  for(const x of [{size:9},{sheet:NaN},{pads:[1,1]},{contact:0},{pads:[16]},{pads:[]},{CURRENT:5}])
    assert.throws(()=>plate(x))
  const h={chiplet:1,x:0,y:0,fraction:.6}
  assert.throws(()=>plate({hotspots:[h,h]}))
})
test('hotspot exactly on the far corner stays inside its own chiplet',()=>{
  const p=plate({hotspots:[{chiplet:0,x:1,y:1,fraction:1}]})
  near(p.load[7*16+7],p.amps[0])
  near(sum(p.load),sum(p.amps))
})
test('mesh currents, heat partition and rail energy balance',()=>{
  const p=plate(),r=solveMesh(p)
  near(sum(r.viaA),sum(p.amps))
  near(sum(r.chipLoss),r.loss)
  near(sum(r.delivered)+r.loss*.001,.8*sum(p.amps))
  assert.ok(r.powerResidual<1e-11 && r.kcl<1e-10)
})
test('uniform temperature scales resistance and loss at prescribed current',()=>{
  const p=solveMesh(plate()),q=solveMesh(plate({temperature:[85,85,85,85]}))
  const k=1+meshDefaults.alpha*60
  near(q.loss,k*p.loss)
  near(q.peak,k*p.peak)
  q.viaA.forEach((v,i)=>near(p.viaA[i],v))
})
test('single contact carries the entire load',()=>{
  const p=plate({pads:[11]}),q=solveMesh(p)
  near(q.viaA[11],sum(p.amps))
  near(q.drop[p.at[11]],sum(p.amps)*p.via[11])
  assert.throws(()=>analyzePads(sheetBasis(p),p.pads))
})
test('no switching demand gives zero rail drop',()=>{
  const p=plate({currents:[0,0,0,0]})
  near(solveMesh(p).peak,0)
  near(analyzePads(sheetBasis(p),p.pads).worst,0)
})
for(const size of [8,16,24]) test('rank-one outage agrees at every node, '+size+' per side',()=>{
  const p=plate({size,pads:[0,2,4,5,7,10,11,14,15],temperature:[25,85,43,56]})
  const r=analyzePads(sheetBasis(p),p.pads,{fields:true})
  const direct=solveMesh(p)
  near(r.peak,direct.peak)
  r.drop.forEach((v,i)=>near(v,direct.drop[i]))
  for(const f of r.faults) {
    const check=solveMesh(p,p.pads.filter(k=>k!==f.pad))
    f.drop.forEach((v,i)=>near(v,check.drop[i]))
    near(f.peak,check.peak)
    assert.ok(f.peak>r.peak)
  }
  near(r.worst,max(r.faults.map(f=>f.peak)))
})
test('exhaustive placement keeps only nondominated tradeoffs',()=>{
  const r=enumeratePads(plate(),8)
  assert.equal(r.count,12870)
  assert.equal(new Set(r.ranking.map(t=>t.pads.join(','))).size,r.count)
  assert.ok(r.ranking.every(t=>t.peak>=r.nominal.peak && t.worst>=r.robust.worst))
  for(let i=1;i<r.frontier.length;i++) {
    assert.ok(r.frontier[i].peak>r.frontier[i-1].peak)
    assert.ok(r.frontier[i].worst<r.frontier[i-1].worst)
  }
  near(r.nominal.peak,34.660279)
  near(r.robust.worst,44.87375289)
})
test('all 16 contacts leaves one placement',()=>{
  const r=enumeratePads(plate({size:8}),16)
  assert.equal(r.count,1)
  assert.deepEqual(r.nominal,r.robust)
})

test('shared surviving sets agree with rank-one updates for every four-pad layout',()=>{
  const p=plate({size:8,temperature:[25,45,60,92],hotspots:[{chiplet:2,x:.25,y:.8,fraction:.3}]})
  const basis=sheetBasis(p),result=rankPlacements(p,4)
  assert.equal(result.solves,1820+560)
  for(const row of result.ranking){
    const r=analyzePads(basis,row.pads)
    near(row.worst,r.worst)
    near(row.peak,r.peak)
  }
})
test('double opens agree with full nodal solves down to a lone supply',()=>{
  const p=plate({size:8,temperature:[25,45,60,92]})
  const result=rankPlacements(p,3,2)
  assert.deepEqual(result.single,rankPlacements(p,3,1))
  assert.equal(result.solves,560+120+16)
  assert.equal(result.cases,560*7)
  for(const row of result.ranking){
    const actual=solveMesh(p,row.pads.filter(k=>!row.opened.includes(k)))
    near(row.worst,actual.peak)
    near(row.worst,Math.max(...row.pads.map(k=>solveMesh(p,[k]).peak)))
  }
  assert.throws(()=>rankPlacements(p,2,2))
  assert.throws(()=>rankPlacements(p,4,3))
  const cold=rankPlacements(plate({size:8,currents:[0,0,0,0]}),16,2)
  assert.equal(cold.solves,137)
  assert.deepEqual(cold.robust.opened,[])
  assert.equal(cold.robust.worst,0)
})
test('decap catalogue is unique and obeys area budget',()=>{
  assert.equal(catalog(0).length,1)
  assert.equal(new Set(catalog().map(x=>x.id)).size,151)
  assert.ok(catalog(7).every(x=>x.area<=7))
  assert.throws(()=>catalog(-1))
})
test('installing parts preserves the original circuit, load and work period',()=>{
  const draw=pulseDesign(17000001),before=structuredClone(draw)
  const d=install(draw,catalog()[33])
  assert.deepEqual(draw,before)
  assert.deepEqual(d.links.slice(0,9),draw.links.slice(0,9))
  near(pulseRun(draw,'sync').charge,pulseRun(d,'bank').charge)
})
test('capacitance, resistance and inductance vary independently in holdout',()=>{
  const draw=pulseDesign(123),a=vary(draw,112),b=vary(draw,113)
  assert.deepEqual(a,vary(draw,112))
  assert.notDeepEqual(a,b)
  assert.deepEqual(draw,processCorner(draw,0))
  assert.ok(a.caps.every((x,i)=>x>=draw.caps[i]*.85 && x<=draw.caps[i]*1.15))
  assert.ok(a.links.every((x,i)=>x.r>=draw.links[i].r*.9 && x.r<=draw.links[i].r*1.25))
})
test('robust decap objective aggregates all nine corners and replays paired draws',()=>{
  const draw=pulseDesign(17001382),r=rankParts(draw)
  assert.equal(r.robust.id,'1C48-2C48')
  near(r.robust.worst,64.5415400215)
  assert.ok(r.rows.every(q=>q.values.length===9 && q.worst===max(q.values) && q.worst>=r.robust.worst))
  const samples=evaluateParts(draw,[r.nominal,r.robust],6,945)
  assert.deepEqual(samples[0],samples[1])
})
test('100 HotSpot frames retain the integrated energy of 30 source regions',()=>{
  near(ev6.dtS*ev6.powersW.length,1)
  near(ev6.powersW.reduce((t,row)=>t+sum(row)*ev6.dtS,0),40.207316)
  assert.ok(ev6.powersW.every(row=>row.length===4 && Math.min(...row)>0))
})
test('equilibrium closes voltage, leakage, and heat balance',()=>{
  const r=equilibrium()
  assert.equal(r.status,'converged')
  assert.ok(r.residualK<1e-6)
  near(r.thermal.boundaryW,r.input)
  near(sum(r.watts),r.input)
  assert.ok(r.result.peak>solveMesh(plate()).peak)
})
test('exceeding leakage validity is reported without extrapolating to a final steady result',()=>{
  assert.equal(equilibrium({ambient:48,scale:1.4,cooling:.2}).status,'range')
})
test('EV6 feedback uses unaltered sample timing and energy with leakage disabled',()=>{
  const f=feedback({workload:'ev6',guard:false,leakage:0})
  near(f.final.timeS,1)
  near(f.inputJ,40.207316)
  near(f.storedJ+f.boundaryJ,f.inputJ)
})
test('limits are applied one frame after a fault, held until the clear window',()=>{
  const f=feedback({frames:100,inject:2})
  const k=f.history.findIndex(t=>t.frame.injectFault[2])
  assert.ok(k>=0)
  assert.equal(f.history[k].applied[2],255)
  assert.equal(f.history[k+1].applied[2],0)
  assert.equal(f.history[69].applied[2],0)
  assert.ok(f.history[71].applied[2]>0)
})
test('pad outage and overload trigger protective throttling with an explicit service cost',()=>{
  const opt={scale:1.4,cooling:.2,ambient:48,opened:5}
  const f=feedback(opt),g=feedback({...opt,guard:false})
  assert.ok(f.peakMv<g.peakMv && f.peakC<g.peakC && f.served<g.served)
  near(g.served,1)
  assert.ok(f.history.some(h=>h.removed===5))
  near(f.balance,0)
})
test('feedback rejects unsupported configuration and inactive faults',()=>{
  for(const o of [{dt:0},{guard:0},{frames:1},{opened:1},{foo:1},{pads:[0]},{workload:'raw'}])
    assert.throws(()=>plantOptions(o))
})
