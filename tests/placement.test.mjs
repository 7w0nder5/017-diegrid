import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { preset } from '../src/project.mjs'
import { plate, solveMesh } from '../src/mesh.mjs'
import { rankPlacements, placementLimits, screenPlacements, replayPlacement } from '../src/placement.mjs'
import { meshFor, placementStudy } from '../src/report.mjs'

const near=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,`${a} vs ${b}`)
const limits=[40,50,61]
const solution=[1,2,4,5,6,9,11,14]
const project=preset('pads')
const study=placementStudy(project)

test('the only survivor of three limits is absent from both 2D frontiers',()=>{
  const {decision:d,replay}=study.assess(limits)
  assert.equal(d.feasible,true)
  assert.deepEqual(d.remaining,[1471,282,1])
  assert.deepEqual(d.pads,solution)
  assert.deepEqual(d.stages.map(s=>s.opened),[[],[9],[2,6]])
  assert.deepEqual(d.stages.map(s=>s.binding),[false,false,true])
  for(const r of [study.search,study.search.single])
    assert.ok(!r.frontier.some(v=>v.pads.join(',')===solution.join(',')))
  near(d.loadFactor,1.00450986615148)
  assert.equal(replay.rows.length,37)
  assert.equal(new Set(replay.rows.map(r=>r.opened.join(','))).size,37)
  assert.ok(replay.maxErrorMv<1e-9)
  assert.ok(replay.rows.every(r=>r.kclA<1e-9 && r.powerResidual<1e-9))
  const tight=study.assess([40,49,61]).decision
  assert.deepEqual(tight.remaining,[1471,84,0])
  assert.equal(tight.feasible,false)
  assert.deepEqual(tight.stages.map(s=>s.binding),[false,true,false])
  near(tight.loadFactor,.99770295119976)
  const relaxed=study.assess([40,50,62]).decision
  assert.deepEqual(relaxed.remaining,[1471,282,11])
  assert.deepEqual(relaxed.stages.map(s=>s.binding),[true,false,false])
})

// Independent reference: recursively choose the connected contacts, then
// solve each distinct grounded sheet. No bit masks, Green columns or
// rank-one updates from the placement search enter this calculation.
test('direct nodal enumeration checks all 476190 cases of the eight-pad example',t=>{
  const sheet=meshFor(project.plant)
  const cache=new Map()
  function peak(active) {
    const key=active.join(',')
    if(!cache.has(key)) cache.set(key,solveMesh(sheet,active).peak)
    return cache.get(key)
  }
  const results=new Map(study.search.ranking.map(r=>[r.pads.join(','),r]))
  const counts=[0,0,0]
  let cases=0,error=0,highest=0,selected
  function visit(pads,next) {
    if(pads.length<8) {
      for(let k=next;k<16;k++) visit([...pads,k],k+1)
      return
    }
    const row=results.get(pads.join(','))
    assert.ok(row)
    const intact=peak(pads)
    const singles=pads.map(k=>pads.filter(t=>t!==k))
    const single=Math.max(intact,...singles.map(peak))
    const pairs=singles.flatMap((active,i)=>pads.slice(i+1).map(k=>active.filter(t=>t!==k)))
    const two=Math.max(single,...pairs.map(peak))
    cases+=1+singles.length+pairs.length
    const witness=peak(pads.filter(t=>!row.opened.includes(t)))
    const isolated=peak(pads.filter(t=>t!==row.singleMissing))
    error=Math.max(error,Math.abs(row.peak-intact),Math.abs(row.singleWorst-single),
      Math.abs(row.worst-two),Math.abs(witness-two),Math.abs(isolated-single))
    if(intact<=40) counts[0]++
    if(intact<=40 && single<=50) counts[1]++
    if(intact<=40 && single<=50 && two<=61) counts[2]++
    const factor=Math.min(40/intact,50/single,61/two)
    if(factor>highest) {highest=factor;selected=pads}
  }
  visit([],0)
  const {decision}=study.assess(limits)
  assert.equal(cache.size,32318)
  assert.equal(cases,476190)
  assert.equal(results.size,12870)
  assert.deepEqual(counts,decision.remaining)
  assert.deepEqual(selected,decision.pads)
  near(highest,decision.loadFactor)
  assert.ok(error<1e-8)
  t.diagnostic(`${cases} cases, ${cache.size} distinct solves, maximum peak difference ${error} mV`)
})

test('re-solving at the predicted uniform load limit saturates the binding budget',()=>{
  for(const caps of [limits,[40,49,61],[40,50,62]]) {
    const {decision,replay}=study.assess(caps)
    const sheet=meshFor({...project.plant,scale:decision.loadFactor})
    for(const stage of decision.stages) {
      const peak=Math.max(...replay.rows.filter(r=>r.opened.length<=stage.upTo)
        .map(r=>solveMesh(sheet,decision.pads.filter(k=>!r.opened.includes(k))).peak))
      assert.ok(peak<=stage.limitMv+1e-8)
      if(stage.binding) near(peak,stage.limitMv)
    }
  }
})

test('a uniform 2 °C rise removes the last layout, confirmed by a fresh full search',()=>{
  const {uniformAmbient:{limitC,range},decision}=study.assess(limits)
  assert.equal(range,'partial')
  near(limitC,36.201474597792)
  const hot=preset('pads')
  hot.plant.ambient=37
  const q=placementStudy(hot).assess(limits)
  assert.deepEqual(q.decision.remaining,[1203,194,0])
  assert.deepEqual(q.decision.pads,solution)
  near(q.decision.stages[2].peakMv,61.18201761690783)
  near(q.uniformAmbient.limitC,limitC)
  // Rebuild the limiting fault on either side, without using the scaling rule.
  const active=solution.filter(p=>!decision.stages[2].opened.includes(p))
  for(const delta of [-.001,0,.001]) {
    const sheet=meshFor({...project.plant,ambient:limitC+delta})
    const drop=solveMesh(sheet,active).peak
    if(delta===0) near(drop,61)
    else assert.equal(drop>61,delta>0)
  }
})

test('flat temperature coefficient and zero demand require no threshold division',()=>{
  const p=preset('pads')
  p.plant.alpha=0
  p.plant.pads=Array.from({length:16},(_,i)=>i)
  const flat=placementStudy(p)
  const loose=flat.assess([800,800,800])
  assert.equal(loose.uniformAmbient.range,'all')
  assert.equal(loose.uniformAmbient.limitC,null)
  assert.equal(loose.replay.rows.length,137)
  const tight=flat.assess([1,1,1])
  assert.equal(tight.uniformAmbient.range,'none')
  assert.equal(tight.uniformAmbient.limitC,null)
  p.plant.currents.fill(0)
  const zero=placementStudy(p).assess([1,1,1])
  assert.equal(zero.uniformAmbient.range,'all')
  assert.equal(zero.decision.loadFactor,null)
  assert.equal(flat.assess([1,1,1]).uniformAmbient.range,'none')
})

test('limits are inclusive at full precision, never at the rounded display value',()=>{
  const d=screenPlacements(study.search,limits)
  const precise=d.stages.map(s=>s.peakMv)
  assert.equal(screenPlacements(study.search,precise).feasible,true)
  const below=[40,50,60.7261]
  assert.equal(screenPlacements(study.search,below).feasible,false)
  assert.equal(screenPlacements(study.search,[40,50,60.7262]).feasible,true)
  assert.throws(()=>replayPlacement(plate(),d),/disagrees/)
})

test('zero load has no finite scaling limit, all three-pad layouts remain feasible',()=>{
  const q=plate({size:8,currents:[0,0,0,0]})
  const d=screenPlacements(rankPlacements(q,3,2),limits)
  assert.equal(d.loadFactor,null)
  assert.deepEqual(d.remaining,[560,560,560])
  assert.ok(d.stages.every(s=>!s.binding))
  assert.equal(replayPlacement(q,d).rows.length,7)
})

test('reject bad limits and searches without double-open evidence',()=>{
  for(const bad of [null,[],[40,,61],[40,50],[0,50,61],[40,-1,61],[40,50,801],[1,2,3,4],
    [NaN,50,61],['40',50,61],[40,50,Infinity]]) assert.throws(()=>placementLimits(bad))
  assert.throws(()=>screenPlacements(study.search.single,limits))
  assert.throws(()=>placementStudy({...project,plant:{...project.plant,pads:[1,2]}}))
})

test('CLI and report share limits, selected layout, original design and all direct replays',()=>{
  const command=['cli.mjs','place-limit','pads']
  const data=JSON.parse(execFileSync(process.execPath,[...command,'40','50','61'],{encoding:'utf8'}))
  assert.deepEqual(data,study.assess(limits))
  assert.deepEqual(data.source,project)
  for(const bad of [['40','50'],['40','0x32','61'],['40','50','61mV'],['40','50','900']])
    assert.equal(spawnSync(process.execPath,[...command,...bad]).status,1)
})
