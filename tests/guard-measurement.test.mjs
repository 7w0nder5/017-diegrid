import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createGuard, stepGuard } from '../src/guard.mjs'
import { compareGuardCapture, GUARD_CAPTURE_INTERFACE, validateGuardCapture } from '../src/guard-measurement.mjs'

const safe=()=>({supplyMv:[800,800,800,800],temperatureC:[40,40,40,40],injectFault:[0,0,0,0],clearFault:[0,0,0,0]})
const settings={tripMv:720,releaseMv:760,tripC:95,releaseC:85,persistentCycles:3,recoveryCycles:4}

function capture() {
  const inputs=[safe(),{...safe(),supplyMv:[700,800,800,800]}]
  let state=createGuard(settings)
  const frames=inputs.map((input,index)=>{
    state=stepGuard(state,input)
    const observed={}
    for(const field of ['mode','limitQ8','droopAlarm','thermalAlarm','faultLatched']) observed[field]=[...state[field]]
    return {cycle:index+1,valid:true,input,observed}
  })
  return {
    schemaVersion:1,
    kind:'diegrid-guard-capture',
    evidence:{classification:'synthetic-test',origin:'tests/guard-measurement.test.mjs',authorization:'repository test fixture',
      capturedAtUtc:'2026-12-25T00:00:00.000Z',board:'simulated',instrument:'JavaScript reference'},
    conditions:{clockHz:12_000_000,sampleEdge:'rising',cycleSemantics:GUARD_CAPTURE_INTERFACE.timing.transaction,
      validSemantics:GUARD_CAPTURE_INTERFACE.timing.valid,units:{clock:'Hz',supply:'mV',temperature:'degC',limit:'q8-code'},
      laneOrder:[0,1,2,3],resetCycles:2,guard:settings},
    frames
  }
}

test('exact synthetic capture stays explicitly labeled and compares cycle by cycle',()=>{
  const report=compareGuardCapture(capture())
  assert.equal(report.classification,'synthetic-test')
  assert.equal(report.allExact,true)
  assert.equal(report.cycles,2)
  assert.equal(report.laneSamples,8)
  assert.deepEqual(report.mismatches,{mode:0,limitQ8:0,droopAlarm:0,thermalAlarm:0,faultLatched:0})
  assert.equal(report.limitError.meanAbsoluteCodes,0)
  assert.equal(report.limitError.relativeSamples,8)
  assert.equal(report.firstMismatch,null)
})

test('digital disagreement reports exact location and absolute, full-scale and relative Q8 errors',()=>{
  const value=capture()
  value.frames[1].observed.limitQ8[0]=127
  const report=compareGuardCapture(value)
  assert.equal(report.allExact,false)
  assert.equal(report.mismatchFrames,1)
  assert.deepEqual(report.firstMismatch,{cycle:2,lane:0,field:'limitQ8',expected:128,observed:127})
  assert.equal(report.mismatches.limitQ8,1)
  assert.equal(report.limitError.meanAbsoluteCodes,1/8)
  assert.equal(report.limitError.maxAbsoluteCodes,1)
  assert.equal(report.limitError.meanFullScalePercent,1/8/255*100)
  assert.equal(report.limitError.maxRelativePercent,1/128*100)
})

test('capture validation rejects missing provenance, units, ordering and sample agreement',()=>{
  const missing=structuredClone(capture()); delete missing.evidence.authorization
  assert.throws(()=>validateGuardCapture(missing),/evidence fields/)
  const unknown=structuredClone(capture()); unknown.evidence.classification='measured'
  assert.throws(()=>validateGuardCapture(unknown),/classification/)
  const units=structuredClone(capture()); units.conditions.units.temperature='C'
  assert.throws(()=>validateGuardCapture(units),/units/)
  const lanes=structuredClone(capture()); lanes.conditions.laneOrder=[3,2,1,0]
  assert.throws(()=>validateGuardCapture(lanes),/laneOrder/)
  const cycles=structuredClone(capture()); cycles.frames[1].cycle=3
  assert.throws(()=>validateGuardCapture(cycles),/cycle must equal 2/)
  const samples=structuredClone(capture()); samples.frames[0].observed.mode=[0]
  assert.throws(()=>validateGuardCapture(samples),/four values/)
  const invalid=structuredClone(capture()); invalid.frames[0].valid=false
  assert.throws(()=>validateGuardCapture(invalid),/valid must equal true/)
})

test('interface mapping agrees with the 96-bit input and 52-bit output wire formats',()=>{
  assert.equal(GUARD_CAPTURE_INTERFACE.inputWord.supplyMv,'bits 0..47; four unsigned 12-bit lanes')
  assert.equal(GUARD_CAPTURE_INTERFACE.inputWord.clearFault,'bits 92..95; one bit per lane')
  assert.equal(GUARD_CAPTURE_INTERFACE.outputWord.limitQ8,'bits 0..31; four unsigned 8-bit lanes')
  assert.equal(GUARD_CAPTURE_INTERFACE.outputWord.faultLatched,'bits 48..51; one bit per lane')
  assert.equal(GUARD_CAPTURE_INTERFACE.inputWord.laneBitOrder,'lane-0-is-least-significant')
})

test('measured inputs require a raw source digest and public data require authorization',()=>{
  const value=capture()
  const e=value.evidence
  e.classification='hardware-measurement'
  assert.throws(()=>validateGuardCapture(value),/sha256/)
  e.sha256='0'.repeat(64)
  assert.equal(compareGuardCapture(value).evidence.sha256,e.sha256)
  e.classification='public-measurement'
  assert.throws(()=>validateGuardCapture(value),/license/)
  Object.assign(e,{license:'CC-BY-4.0',authorizationUrl:'http://example.org',retrieved:'2026-02-30'})
  assert.throws(()=>validateGuardCapture(value),/HTTPS/)
  e.authorizationUrl='https://example.org'
  assert.throws(()=>validateGuardCapture(value),/retrieval/)
  e.retrieved='2026-02-28'
  assert.deepEqual(validateGuardCapture(value).evidence,e)
  value.frames=Array(32769)
  assert.throws(()=>validateGuardCapture(value),/32768/)
})

test('zero expected output excludes undefined relative error but retains absolute error',()=>{
  const value=capture()
  value.frames=value.frames.slice(0,1)
  value.frames[0].input.injectFault=[1,0,0,0]
  value.frames[0].observed.mode[0]=3
  value.frames[0].observed.limitQ8[0]=1
  value.frames[0].observed.faultLatched[0]=true
  const report=compareGuardCapture(value)
  assert.equal(report.limitError.zeroExpectedSamples,1)
  assert.equal(report.limitError.relativeSamples,3)
  assert.equal(report.limitError.maxAbsoluteCodes,1)
})

test('CLI reads one JSON capture and fails closed on incomplete conditions',()=>{
  const dir=mkdtempSync(join(tmpdir(),'diegrid-guard-capture-'))
  try {
    const good=join(dir,'good.json'),bad=join(dir,'bad.json')
    writeFileSync(good,JSON.stringify(capture()))
    const invalid=capture(); delete invalid.conditions.clockHz
    writeFileSync(bad,JSON.stringify(invalid))
    const ok=spawnSync(process.execPath,['tools/guard-capture.mjs',good],{encoding:'utf8'})
    assert.equal(ok.status,0,ok.stderr)
    assert.equal(JSON.parse(ok.stdout).allExact,true)
    const wrong=capture()
    wrong.frames[1].observed.limitQ8[0]=127
    writeFileSync(good,JSON.stringify(wrong))
    const mismatch=spawnSync(process.execPath,['tools/guard-capture.mjs',good],{encoding:'utf8'})
    assert.equal(mismatch.status,1)
    assert.equal(JSON.parse(mismatch.stdout).firstMismatch.cycle,2)
    const fail=spawnSync(process.execPath,['tools/guard-capture.mjs',bad],{encoding:'utf8'})
    assert.equal(fail.status,2)
    assert.equal(fail.stdout,'')
    assert.match(fail.stderr,/conditions fields/)
  } finally { rmSync(dir,{recursive:true,force:true}) }
})
