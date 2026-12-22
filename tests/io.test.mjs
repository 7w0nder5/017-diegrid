import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { cases, preset, validateProject, writeProject, readProject, switches } from '../src/project.mjs'
import { pulseNetwork, pulseRun } from '../src/pulse.mjs'
import { peakBounds } from '../src/enclosure.mjs'
import { impedance } from '../src/impedance.mjs'
import { sensorCodes } from '../src/coupling.mjs'
import { demoTarget, scaledDesign, measurementDemo, sensitivity, identify } from '../src/identify.mjs'
import { parseCurrents, parseMeasurements, currentCsv, measurementCsv, replayCurrents, currentHeader, encodeRows } from '../src/data.mjs'
import { railSummary } from '../src/report.mjs'
import { createGuard, stepGuard } from '../src/guard.mjs'
import { memoryWords, outputWords } from '../src/hardware.mjs'

const near=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<tol,`${x} differs from ${y}`)
const {draw}=preset()
const file=path=>readFileSync('examples/'+path,'utf8')
test('all examples round trip through the strict project schema',()=>{
  assert.equal(new Set(cases.map(q=>q.id)).size,23)
  for(const c of cases) {
    const p=preset(c.id)
    assert.deepEqual(readProject(writeProject(p)),p)
    assert.deepEqual(readProject(file(c.id+'.json')),p)
  }
})
test('example presets do not share mutable components',()=>{
  const a=preset(),b=preset()
  a.draw.caps[0]=111;a.plant.pads.pop()
  assert.deepEqual(preset(),b)
  assert.notDeepEqual(a,b)
})
test('invalid links, unaligned clocks, accidental extra fields never reach simulation',()=>{
  for(const fn of [
    p=>p.draw.links[2].b=3,p=>p.draw.links[10].a=0,p=>p.draw.links[3].l=0,p=>p.draw.base[2]=null,
    p=>p.draw.caps.push(8),p=>p.draw.hold=21,p=>p.draw.period=9800,p=>p.draw.rise=5000,
    p=>p.plant.workload='ev6',p=>p.plant.frames=0,p=>p.focus.port=4,p=>p.focus.strategy='bAnk',
    p=>p.Focus={},p=>p.plant.pads=[0,1,1],p=>p.draw.seed=-1,p=>p.focus.mhz=NaN
  ]) {
    const p=preset()
    fn(p)
    assert.throws(()=>validateProject(p))
  }
  assert.throws(()=>readProject(' '.repeat(65536)))
  assert.throws(()=>preset(''))
})
test('finite input CSV allows CRLF, BOM and scientific notation',()=>{
  const q=parseCurrents('\uFEFF'+currentHeader+'\r\n0,1,1.25,.1,1e-3\r\n20,0,1,2,3\r\n')
  assert.equal(q.dt,20)
  near(q.rows[0][4],.001)
})
test('CSV rejects unsupported units, duplicates, truncated and executable fields',()=>{
  const base=currentHeader+'\n0,0,0,0,0\n'
  for(const tail of ['20,0,0,0','0,1,1,1,1','20,,1,1,1','20,1,1,=3+4,1','20,0,0,0,0\n41,1,1,1,1',
    '20,Infinity,0,0,0','20,26,0,0,0','20,1,1,1,1\n\n'])
    assert.throws(()=>parseCurrents(base+tail))
  assert.throws(()=>parseCurrents(base.replace('ps','ns')+'20,0,0,0,0'))
  assert.throws(()=>encodeRows('n',[[Infinity]]))
})
test('replay respects time knots and initial operating point exactly',()=>{
  const p=preset('capture'),f=peakBounds(p.draw,p.focus.strategy,{record:true})
  const v=replayCurrents(p.draw,switches(p).bank,file('currents.csv'))
  const ordinary=pulseRun(p.draw,p.focus.strategy,{record:true})
  assert.equal(currentCsv(ordinary.samples),file('currents.csv').replaceAll('\r\n','\n'))
  near(v.charge,ordinary.charge)
  near(v.peak,f.lower)
  v.samples.forEach((s,i)=>s.drop.forEach((x,k)=>near(x,f.traces[k][i])))
})
test('analytic complex log-sensitivities match symmetric perturbations',()=>{
  const n=pulseNetwork(draw,true),e=1e-5
  for(const mhz of [0,5,202,1310]) for(const [a,b] of [[0,0],[1,3],[3,2]]) {
    const Z=impedance(n,mhz,n.n)
    const J=sensitivity(n,Z,mhz,a,b)
    for(let k=0;k<6;k++) {
      const evalAt=d=>{
        const scale=Array(6).fill(1)
        scale[k]=Math.exp(d)
        return impedance(pulseNetwork(scaledDesign(draw,scale),true),mhz)[a][b]
      }
      const x=evalAt(e),y=evalAt(-e)
      for(const key of ['re','im']) near(J[key][k],(x[key]-y[key])/(2*e),1e-5)
    }
  }
})
test('six hidden scales recover from noiseless data',()=>{
  const q=identify(draw,measurementDemo(draw,{noise:0}))
  assert.equal(q.rank,6)
  assert.ok(q.converged && !q.bounded)
  q.scales.forEach((v,i)=>near(v,demoTarget[i]))
  assert.ok(q.testRmse<1e-8)
})
test('held-out frequencies are never included in training',()=>{
  const data=measurementDemo(draw)
  const q=identify(draw,data)
  const changed=identify(draw,data.map((v,j)=>q.predicted[j].test?{...v,im:v.im+20}:v))
  assert.deepEqual(q.scales,changed.scales)
  assert.ok(changed.testRmse>19)
  assert.equal(q.testing,28)
  assert.equal(q.training,116)
})
test('noisy data reduce blind residual and keep a descending loss history',()=>{
  const rows=parseMeasurements(file('impedance.csv'))
  assert.deepEqual(parseMeasurements(measurementCsv(rows)),rows)
  const q=identify(draw,rows)
  assert.ok(q.testRmse<.02 && q.testRmse<q.initialTest*.01)
  assert.ok(q.history.every((x,i,a)=>!i||x<a[i-1]))
  assert.ok(q.singular.every((x,i,a)=>!i||x<=a[i-1]))
})
test('insufficient independent frequency groups abort identification',()=>{
  const rows=measurementDemo(draw).slice(0,12)
  assert.throws(()=>identify(draw,rows))
  assert.throws(()=>parseMeasurements(measurementCsv([...rows,...rows])))
})
test('sub-hertz sweep exposes rank loss rather than asserting identification',()=>{
  const rows=measurementDemo(draw).map(r=>({...r,mhz:r.mhz*1e-14}))
  assert.ok(identify(draw,rows).rank<6)
})
test('the near-limit examples capture opposite classification errors',()=>{
  for(const [id,decision] of [['miss','fail'],['reject','pass']]) {
    const q=railSummary(preset(id).draw)[2]
    assert.equal(q.decision,decision)
    assert.equal(q.midpoint>80,decision==='pass')
  }
})
test('physical sensor half-codes use round-to-positive-infinity binary ties',()=>{
  const q=sensorCodes([79.5,79.50001,40.5,40.50001],[94.5,94.4999,85.5,85.4999])
  assert.deepEqual(q.supplyMv,[721,720,760,759])
  assert.deepEqual(q.temperatureC,[95,94,86,85])
})
test('packed input words follow the Synthesizable Verilog bus order',()=>{
  const frame={supplyMv:[1,2,3,4],temperatureC:[1,0,0,0],injectFault:[1,0,0,0],clearFault:[0,1,0,0]}
  const rows=[{frame,control:stepGuard(createGuard(),frame)}]
  assert.equal(memoryWords(rows),'210000000001004003002001\n')
  assert.match(outputWords(rows),/^[a-f0-9]{13}\n$/)
})
const cli=(...args)=>execFileSync(process.execPath,['cli.mjs',...args],{encoding:'utf8'})
test('CLI list includes the exact bilingual example metadata and rejects extra operands',()=>{
  const entries=JSON.parse(cli('list'))
  assert.deepEqual(entries,cases)
  assert.deepEqual(Object.keys(entries[0]),['id','page','seed','strategy','zh','en'])
  assert.notEqual(spawnSync(process.execPath,['cli.mjs','list','unused']).status,0)
})
test('CLI deterministic generation, report, fit and replay',()=>{
  assert.deepEqual(JSON.parse(cli('seed','17001382')),preset())
  const r=JSON.parse(cli('report','examples/protect.json'))
  assert.ok(r.loop.service<1 && Math.abs(r.loop.residualJ)<1e-7)
  assert.equal(JSON.parse(cli('fit','extract','examples/impedance.csv')).rank,6)
  assert.equal(cli('replay','capture','examples/currents.csv').trim().split('\n').length,1026)
})
test('CLI invalid or missing arguments return nonzero status',()=>{
  for(const args of [['seed','1.2'],['replay','extract'],['fit','ring','examples/currents.csv']]) {
    const p=spawnSync(process.execPath,['cli.mjs',...args],{encoding:'utf8'})
    assert.equal(p.status,1)
    assert.ok(p.stderr.includes('DieGrid'))
  }
})
