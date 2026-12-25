import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { GUARD, createGuard, stepGuard, guardTrace, packGuardVector, packGuardOutput } from '../src/guard.mjs'

const safe=()=>({supplyMv:[800,800,800,800],temperatureC:[40,40,40,40],injectFault:[0,0,0,0],clearFault:[0,0,0,0]})
const withFrame=(changes={})=>({...safe(),...changes})

test('defaults encode the 800 mV rail and 80 mV droop limit',()=>{
  assert.equal(GUARD.nominalMv-GUARD.tripMv,80)
  assert.deepEqual(createGuard().limitQ8,[255,255,255,255])
})
test('exact 720 mV threshold limits on the next registered cycle',()=>{
  const s=stepGuard(createGuard(),withFrame({supplyMv:[720,800,800,800]}))
  assert.equal(s.mode[0],GUARD.mode.limited); assert.equal(s.limitQ8[0],128); assert.equal(s.droopAlarm[0],true)
})
test('721 mV does not trip the droop detector',()=>{
  const s=stepGuard(createGuard(),withFrame({supplyMv:[721,800,800,800]}))
  assert.equal(s.mode[0],GUARD.mode.normal); assert.equal(s.droopAlarm[0],false)
})
test('exact 95 C threshold trips only the affected chiplet',()=>{
  const s=stepGuard(createGuard(),withFrame({temperatureC:[40,95,40,40]}))
  assert.deepEqual(s.mode,[0,1,0,0]); assert.deepEqual(s.thermalAlarm,[false,true,false,false])
})
test('four chiplets retain independent modes and limits',()=>{
  const s=stepGuard(createGuard(),withFrame({supplyMv:[700,800,700,800],temperatureC:[40,96,40,40]}))
  assert.deepEqual(s.mode,[1,1,1,0]); assert.deepEqual(s.limitQ8,[128,128,128,255])
})
test('three persistent unsafe cycles latch a zero-current fault',()=>{
  const f=withFrame({supplyMv:[700,800,800,800]})
  const s=guardTrace([f,f,f]).at(-1)
  assert.equal(s.mode[0],3); assert.equal(s.limitQ8[0],0); assert.equal(s.faultLatched[0],true)
})
test('hysteresis prevents recovery inside the dead band',()=>{
  const bad=withFrame({supplyMv:[700,800,800,800]})
  const band=withFrame({supplyMv:[740,800,800,800]})
  const s=guardTrace([bad,band,band]).at(-1)
  assert.equal(s.mode[0],1); assert.equal(s.limitQ8[0],128)
})
test('dangerous-band-dangerous samples retain and extend the persistence count',()=>{
  const bad=withFrame({supplyMv:[700,800,800,800]}),band=withFrame({supplyMv:[740,800,800,800]})
  const rows=guardTrace([bad,band,bad,bad])
  assert.deepEqual(rows.map(x=>x.badCycles[0]),[1,1,2,3])
  assert.deepEqual(rows.map(x=>x.mode[0]),[1,1,1,3])
})
test('four released cycles restore full current in controlled steps',()=>{
  const bad=withFrame({supplyMv:[700,800,800,800]}),ok=safe()
  const rows=guardTrace([bad,ok,ok,ok,ok])
  assert.deepEqual(rows.slice(1).map(x=>x.limitQ8[0]),[64,128,192,255])
  assert.equal(rows.at(-1).mode[0],0)
})
test('long recovery settings saturate at 224 instead of wrapping the 8-bit command',()=>{
  const bad=withFrame({supplyMv:[700,800,800,800]}),ok=safe()
  let state=createGuard({recoveryCycles:6})
  const rows=[]
  for(const frame of [bad,ok,ok,ok,ok,ok,ok]) {state=stepGuard(state,frame); rows.push(state)}
  assert.deepEqual(rows.map(x=>x.limitQ8[0]),[128,64,128,192,224,224,255])
  assert.deepEqual(rows.map(x=>x.mode[0]),[1,2,2,2,2,2,0])
})
test('fault clear is ignored until voltage and temperature release',()=>{
  const inject=withFrame({injectFault:[1,0,0,0]}),clearBand=withFrame({supplyMv:[750,800,800,800],clearFault:[1,0,0,0]})
  const s=guardTrace([inject,clearBand]).at(-1)
  assert.equal(s.mode[0],3)
})
test('explicit injection has priority over simultaneous clear',()=>{
  const f=withFrame({injectFault:[0,1,0,0],clearFault:[0,1,0,0]})
  const s=stepGuard(createGuard(),f)
  assert.equal(s.mode[1],3); assert.equal(s.limitQ8[1],0)
})
test('a released explicit clear begins limited recovery',()=>{
  const inject=withFrame({injectFault:[0,0,1,0]}),clear=withFrame({clearFault:[0,0,1,0]})
  const s=guardTrace([inject,clear]).at(-1)
  assert.equal(s.mode[2],2); assert.equal(s.limitQ8[2],64)
})
test('a new trip during recovery immediately returns to limiting',()=>{
  const bad=withFrame({supplyMv:[700,800,800,800]}),trip=withFrame({temperatureC:[96,40,40,40]})
  const s=guardTrace([bad,safe(),trip]).at(-1)
  assert.equal(s.mode[0],1); assert.equal(s.limitQ8[0],64); assert.equal(s.badCycles[0],1)
})
test('packed vectors preserve little chiplet slices',()=>{
  const p=packGuardVector({supplyMv:[1,2,3,4],temperatureC:[5,6,7,8],injectFault:[1,0,1,0],clearFault:[0,1,0,1]})
  assert.equal(Number(p.supply&0xfffn),1); assert.equal(Number((p.supply>>36n)&0xfffn),4)
  assert.equal(Number(p.inject),5); assert.equal(Number(p.clear),10)
  assert.equal(packGuardOutput(createGuard()).toString(16),'ffffffff')
})
test('invalid dimensions, fields and electrical inputs fail closed',()=>{
  assert.throws(()=>stepGuard(createGuard(),{...safe(),supplyMv:[800]}))
  assert.throws(()=>stepGuard(createGuard(),{...safe(),extra:1}))
  assert.throws(()=>stepGuard(createGuard(),{...safe(),temperatureC:[40,40,NaN,40]}))
  assert.throws(()=>createGuard({tripMv:800,releaseMv:700}))
  assert.throws(()=>stepGuard({...createGuard(),mode:[0]},safe()))
  assert.throws(()=>stepGuard({...createGuard(),faultLatched:[true,false,false,false]},safe()))
})
test('deterministic long trace stays within the finite state contract',()=>{
  let x=17017,st=createGuard()
  for(let k=0;k<2000;k++) {
    const supplyMv=[],temperatureC=[]
    for(let i=0;i<4;i++) {x=(Math.imul(x,1664525)+1013904223)>>>0; supplyMv.push(680+x%141); x=(Math.imul(x,1664525)+1013904223)>>>0; temperatureC.push(65+x%46)}
    st=stepGuard(st,{supplyMv,temperatureC,injectFault:[0,0,0,0],clearFault:[1,1,1,1]})
    assert.ok(st.mode.every(v=>v>=0&&v<=3)); assert.ok(st.limitQ8.every(v=>v>=0&&v<=255))
  }
})
test('guard CLI emits an executable deterministic demo',()=>{
  const r=spawnSync(process.execPath,['tools/guard.mjs','demo'],{encoding:'utf8'})
  assert.equal(r.status,0); assert.equal(JSON.parse(r.stdout).length,4)
})
