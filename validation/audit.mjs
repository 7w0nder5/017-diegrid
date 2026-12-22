// Offline release gate. Checks quantitative invariants, original result
// files and deterministic solver witnesses. Never rewrites the evidence.
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { evidence } from '../src/evidence.mjs'
import { fingerprint } from './runlog.mjs'
import { verifyRun } from './endurance-check.mjs'
import { verifyScreens } from './screens.mjs'
import { cases, preset, writeProject } from '../src/project.mjs'
import { pulseDesign, pulseRun, pulseSteps, strategies } from '../src/pulse.mjs'
import { peakBounds, decide } from '../src/enclosure.mjs'
import { probeLayouts, thermalGain } from '../src/probes.mjs'
import { meshDefaults, solveMesh, plate } from '../src/mesh.mjs'
import { parseCurrents, parseMeasurements } from '../src/data.mjs'
import { identify } from '../src/identify.mjs'
import { rankParts, evaluateParts, vary } from '../src/parts.mjs'
import { replaySchedule, searchSchedule } from '../src/schedule.mjs'
import { feedback } from '../src/coupling.mjs'
import { validateDraw } from '../src/project.mjs'

const progress=process.argv[2]==='--progress'
assert.ok(process.argv.length===(progress?3:2),'Unexpected arguments')
const read=path=>readFileSync(path,'utf8').replaceAll('\r\n','\n')
const json=path=>JSON.parse(read('validation/'+path+'.json'))
const sum=rows=>rows.reduce((a,b)=>a+b,0)
const close=(v,w,e=1e-7)=>assert.ok(Number.isFinite(v) && Math.abs(v-w)<=e,`${v} != ${w}`)
const finished=[]
const sha=(data,algorithm='hex')=>createHash('sha256').update(data).digest(algorithm)
function sources(files) {
  assert.ok(files && Object.keys(files).length)
  for(const name of Object.keys(files)) {
    assert.ok(/^[\w./-]+$/.test(name) && !name.includes('..') && !name.startsWith('/'))
  }
  assert.deepEqual(fingerprint(Object.keys(files)),files)
}
function clock(start,end,seconds) {
  assert.ok(seconds>0 && Math.abs((Date.parse(end)-Date.parse(start))/1000-seconds)<5,'Clock drift or missing timestamps')
}
function boundReport(name) {
  const r=json(name)
  sources(r.inputs??r.sources)
  clock(r.startUtc,r.utc,r.seconds)
  if(name!=='browser') assert.deepEqual(r,evidence[name])
  finished.push(name)
  return r
}
for(const c of cases) assert.equal(read('examples/'+c.id+'.json'),writeProject(preset(c.id)))
assert.equal(parseCurrents(read('examples/currents.csv')).rows.length,1025)
assert.ok(identify(preset('extract').draw,parseMeasurements(read('examples/impedance.csv'))).testRmse<.02)
assert.equal(evidence.notice,read('NOTICE-HotSpot.txt'))
const hardware=boundReport('guard')
assert.equal(hardware.vectors,4096)
assert.equal(hardware.cyclesCompared,4096)
assert.equal(hardware.pythonMismatch,0)
assert.equal(hardware.rtlMismatch,0)
assert.ok(hardware.proof.passed && hardware.proof.bound===12 && hardware.synthesis.passed)
assert.ok(hardware.proof.temporalInduction && hardware.proof.warnings===0 && hardware.proof.states===8)
assert.deepEqual(hardware.proof.mutationsDetected,['droop threshold','persistence','recovery'])
const device=boundReport('device')
assert.equal(device.mismatches,0)
assert.equal(device.cycles,sum(device.rows.map(r=>r.cycles)))
assert.deepEqual(device.rows.flatMap(row=>row.examples).sort(),cases.map(c=>c.id).sort())
const thermal=boundReport('thermal')
assert.ok(thermal.maximumSteadyFieldErrorC<1e-7 && thermal.transient.maxFieldErrorC<1e-7 && thermal.maximumEnergyResidualW<1e-7)
const ref=boundReport('reference')
assert.equal(ref.transients,24)
assert.equal(ref.matrices,132)
assert.equal(ref.meshes,60)
for(const r of ref.rows) for(const k of ['exactMv','boundExcessMv','midpointMvOrA','acMohm','plateMv']) close(r[k],0)
const probe=boundReport('probe')
assert.equal(probe.rows.length,24)
for(const layer of [0,1,2,3]) for(const sensors of [5,6]) {
  const set=probe.rows.filter(q=>q.layer===layer && q.sensors===sensors)
  assert.deepEqual(set.map(q=>q.penalty),[0,.0005,.005])
  for(const q of set) {
    assert.equal(q.rank,400)
    close(q.gainError,0,1e-9)
    close(q.scoreError,0)
    close(q.forwardErrorK,0,1e-8)
    close(q.fitErrorW,0,1e-6)
    if(q.penalty) assert.equal(q.fitErrorW,q.rawErrorW)
  }
}
const decimal=boundReport('decimal')
for(const v of decimal.rows) {
  const q=peakBounds(pulseDesign(v.seed),v.strategy,{split:128})
  assert.equal(decide(q),v.decision)
  assert.ok(q.lower<=Number(v.lower)+1e-7 && q.upper>=Number(v.upper)-1e-7 && Number(v.change)<2e-14)
}
const checks={
  resolution(r,c) {
    assert.equal(r.draws,1048576)
    assert.equal(r.steps,r.draws*4*pulseSteps)
    assert.ok(r.intervals>=r.steps)
    assert.deepEqual(r.rows.map(v=>v.strategy),strategies)
    for(const row of r.rows) {
      assert.equal(row.pass+row.fail+row.open,r.draws)
      assert.equal(row.pass,row.coarsePass-row.falsePass+row.falseReject-row.openCoarsePass)
      for(const key of ['firstFalsePass','firstFalseReject','largestMiss','largestExcess']) {
        const v=row[key]
        if(v===null) continue
        const d=pulseDesign(v.seed),q=peakBounds(d,row.strategy,{split:c.stepPs/v.step})
        close(q.upper,v.upper)
        close(q.lower,v.lower)
        close(pulseRun(d,row.strategy).peak,v.approx)
      }
    }
  },
  threshold(r) {
    const old=evidence.resolution
    assert.equal(r.result.length,sum(old.rows.map(v=>v.open)))
    assert.equal(r.replays,sum(r.blocks.map(q=>q.count))*r.config.strategies.length)
    for(const v of r.result) {
      const ref=decimal.rows.find(row=>row.seed===v.seed && row.strategy===v.strategy)
      assert.equal(v.decision,ref.decision)
      assert.equal(decide(v.history.at(-3)),'open')
      assert.equal(decide(v.history.at(-1)),v.decision)
      assert.equal(v.history.at(-1).h,.15625)
    }
  },
  spice(r,c) {
    assert.equal(c.draws,512)
    assert.equal(r.circuits,4*c.draws)
    assert.equal(r.sampleCount,r.circuits*4*(pulseSteps+1))
    assert.equal(r.acCoefficients,r.circuits*97*4)
    assert.ok(r.worstMv<.01 && r.worstMohm<1e-6 && r.worstPeak<.01)
    for(const rec of r.records) {
      const q=peakBounds(pulseDesign(rec.seed),rec.strategy)
      close(q.lower,rec.lower)
      close(q.upper,rec.upper)
      assert.ok(rec.spicePeak<=q.upper+.01 && rec.spicePeak>=q.lower-.01)
    }
  },
  metrology(r,c) {
    assert.equal(c.draws,65536)
    assert.equal(r.results.length,2)
    for(const row of r.results) {
      assert.ok(row.beforeFail<=r.draws && row.beforeMiss<=row.beforeFail && row.afterMiss<=row.afterFail)
      assert.ok(row.converged<=r.draws && row.bounded<=r.draws && row.fullRank<=r.draws)
      for(const stat of [row.initial,row.test,row.before,row.after])
        assert.ok(stat.median<=stat.p95 && stat.p95<=stat.p99 && stat.p99<=stat.max)
    }
  },
  layouts(r,c) {
    assert.equal(r.training,16384)
    assert.equal(r.holdout,65536)
    assert.equal(r.combinations,12870)
    assert.equal(r.evals,r.training*r.combinations+r.holdout*r.rows.length)
    assert.equal(r.states,r.evals*(1+c.budget))
    close(r.error,0)
    assert.deepEqual(r.locked.reference.pads,meshDefaults.pads)
    for(const row of r.rows) {
      assert.equal(row.pads.length,c.budget)
      assert.ok(row.faultOver>=row.over && row.faultOver<=r.holdout)
      close(row.fault.max,row.max)
      assert.ok(solveMesh(plate({pads:row.pads})).peak>0)
    }
  },
  parts(r,c) {
    assert.equal(r.draws,8192)
    assert.equal(r.trials,256)
    assert.equal(r.runs,r.draws*(c.designs*c.corners.length+r.trials*r.totals.length))
    const p=r.comparison
    assert.equal(p.lessFail+p.moreFail+p.tied,r.draws)
    for(const row of r.totals) {
      assert.equal(sum(Object.values(row.frequency)),r.draws)
      assert.ok(row.fail<=r.trials*r.draws && row.cornerMiss<=row.cornerPass)
    }
    for(const v of [p.maxGain,p.maxPenalty,p.maxAvoided,p.maxAdded].filter(Boolean)) {
      const draw=pulseDesign(v.seed),q=rankParts(draw,{budget:c.budget})
      assert.equal(q.robust.id,v.robust)
      assert.equal(q.nominal.id,v.nominal)
      const result=evaluateParts(draw,[q.nominal,q.robust],c.trials,v.start)
      close(result[0].p95-result[1].p95,v.gain)
      assert.equal(result[0].fail-result[1].fail,v.avoided)
    }
  },
  control(r,c) {
    assert.equal(c.draws,65536)
    assert.ok(r.frames<=c.frames*2*r.draws && r.frames>=c.frames*2*r.paired)
    assert.ok(r.paired<=r.draws && r.paired>=r.draws-r.on.cutoff-r.off.cutoff)
    assert.ok(r.fewerViolations+r.moreViolations<=r.paired && r.anyThrottle<=r.paired)
    close(r.maxBalance,0,1e-5)
    close(r.off.serviceSum,r.paired)
    assert.ok(r.on.serviceSum<=r.paired)
    for(const v of [r.saved,r.dropCost,r.temperatureCost,r.lowestService].filter(Boolean)) {
      for(const guard of [false,true]) {
        const sample=feedback({...v.settings,guard}),expected=guard?v.on:v.off
        assert.equal(sample.status,'complete')
        close(sample.served,expected.service)
        close(sample.peakC,expected.peakC)
        close(sample.peakMv,expected.peakMv)
        assert.equal(sample.history.filter(t=>t.peak>=95 || t.drop>80).length,expected.violating)
      }
    }
  },
  inverse(r,c) {
    assert.equal(r.trials,8192)
    assert.equal(r.results.length,c.cooling.length*c.penalties.length*c.layers.length*4)
    assert.equal(r.fits,r.results.length*c.trials)
    close(r.convolutionError,0)
    for(const layer of c.layers) {
      const plans=probeLayouts(thermalGain(layer))
      for(const row of r.results.filter(q=>q.layer===layer)) {
        const plan=plans[row.name]
        const expected=plan.ids.filter(v=>!row.failed || v!==plan.missing)
        // If a geometric symmetry ties two loss scores, either maximizer
        // may win in a different engine. Validate the score, not tie order.
        if(row.failed) {
          const absent=plan.ids.filter(v=>!row.ids.includes(v))
          assert.equal(absent.length,1)
          close(plan.losses[plan.ids.indexOf(absent[0])],plan.worst,1e-6)
        } else assert.deepEqual(row.ids,expected)
        assert.ok(row.negativeTraces<=c.trials && row.p95<=row.max && row.mean>=0)
      }
    }
  },
  timing(r,c) {
    assert.equal(r.draws,65536)
    assert.equal(r.trials,12)
    assert.equal(r.schedules,c.draws*577*2)
    assert.equal(r.replays,c.draws*2*(1+c.trials*2))
    close(r.worstCharge,0,1e-9)
    close(r.worstShift,0)
    for(const row of r.rows) {
      const q=row.holdout,w=row.nominal.maxGain
      assert.equal(sum(row.spacing),c.draws)
      assert.equal(sum(Object.values(row.orders)),c.draws)
      assert.equal(q.better+q.worse+q.same,c.draws*c.trials)
      assert.equal(q.chosenPass,q.basePass+q.rescued-q.regressed)
      close(replaySchedule(pulseDesign(w.seed),row.bank,w.best.order,w.best.gap).peak,w.best.peak)
      for(const v of [q.firstRegression,q.worstCost,q.largestBenefit].filter(Boolean)) {
        const original=pulseDesign(v.seed)
        const study=searchSchedule(original,row.bank)
        close(replaySchedule(original,row.bank,v.order,v.gap).peak,study.best.peak)
        const actual=validateDraw(vary(original,v.trial))
        close(replaySchedule(actual,row.bank,[0,1,2,3],0).peak,v.x)
        close(replaySchedule(actual,row.bank,v.order,v.gap).peak,v.y)
        close(v.x-v.y,v.gain)
      }
    }
  }
}
for(const [name,verify] of Object.entries(checks)) {
  const dir='validation/'+name
  if(progress && !existsSync(dir+'/summary.json')) continue
  assert.ok(!existsSync(dir+'/failure.json'))
  const c=json(name+'/config'),r=json(name+'/summary')
  assert.deepEqual(evidence[name],{config:c,...r})
  sources(c.source)
  clock(c.startUtc,r.utc,r.seconds)
  assert.ok(r.cpuSeconds>0)
  const lines=read(dir+'/minutes.jsonl').trim().split('\n').map(s=>JSON.parse(s))
  assert.equal(lines.length,Math.floor(r.seconds/60))
  for(const [i,v] of lines.entries()) {
    clock(c.startUtc,v.utc,v.seconds)
    assert.ok(v.seconds>=(i+1)*60 && v.seconds<(i+1)*60+15)
    assert.ok(v.cpuSeconds>(i?lines[i-1].cpuSeconds:0))
  }
  verify(evidence[name],c)
  finished.push(name)
}
const site=read('docs/index.html')
const script=site.match(/<script>([\s\S]+)<\/script>/)
assert.ok(script && site.includes('sha256-'+sha(script[1],'base64')))
assert.ok(!site.includes('<script src=') && !site.includes('__SCRIPT_HASH__'))
if(!progress) {
  const screen=boundReport('browser')
  verifyScreens(screen,evidence.timing)
  for(const [key,value] of Object.entries(screen.shots)) assert.equal(sha(readFileSync('docs/'+key+'.png')),value)
  const r=verifyRun('validation/seven-hours')
  assert.deepEqual(evidence['seven-hours'],{config:json('seven-hours/config'),...json('seven-hours/summary')})
  const samples=read('validation/seven-hours/minutes.jsonl').trim().split('\n').map(line=>{
    const {draws,seconds,cpuSeconds,rssMiB,pass}=JSON.parse(line)
    return [draws,seconds,cpuSeconds,rssMiB,...pass]
  })
  assert.equal(samples.length,r.minutes)
  assert.deepEqual(evidence.minutes,samples)
  console.log('Continuous run',r)
}
console.log(progress?'Intermediate checks':'Release gate passed',finished.join(', '))
