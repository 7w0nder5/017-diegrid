import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { preset } from '../src/project.mjs'
import { plate, solveMesh } from '../src/mesh.mjs'
import { rankPlacements, placementLimits, screenPlacements, replayPlacement } from '../src/placement.mjs'
import { meshFor, placementStudy } from '../src/report.mjs'
import { assemblyView } from '../web/assembly.mjs'
import { language } from '../web/ui.mjs'

const near=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,`${a} vs ${b}`)
const limits=[40,50,61]
const solution=[1,2,4,5,6,9,11,14]
const project=preset('pads')
const study=placementStudy(project)
const shifted=[22,23,14,9],movedToIO=[22,21,14,11]

// Independent boundary check. With no saturated regions every transfer
// of at most d amps is a mixture of the nominal load and 12 single moves.
test('redistribution beats nominal minimax across all 11 surviving layouts',t=>{
  const caps=[40,50,62]
  const {original,best,solves,layouts}=study.migration(caps)
  assert.equal(layouts,11)
  assert.equal(solves,296)
  near(original.radiusA,.29022311263485734)
  assert.deepEqual(original.witness.opened,[])
  assert.equal(original.witness.site,240)
  assert.deepEqual(best.pads,[1,2,4,5,6,11,13,14])
  near(best.radiusA,.34009078389092134)
  assert.deepEqual(best.witness.opened,[1,4])
  assert.ok(best.witness.replay.errorMv<1e-9)
  const valid=study.search.ranking.filter(r=>r.peak<=40 && r.singleWorst<=50 && r.worst<=62)
  assert.equal(valid.length,11)
  let trials=0
  function worst(pads,d) {
    let high=0
    const outage=[[]]
    for(const k of pads) {
      outage.push([k])
      for(const j of pads) if(j<k) outage.push([j,k])
    }
    for(let i=0;i<4;i++) for(let j=0;j<4;j++) if(i!==j) {
      const currents=project.plant.currents.slice()
      currents[i]-=d
      currents[j]+=d
      const sheet=meshFor({...project.plant,currents})
      for(const opened of outage) {
        const active=pads.filter(k=>!opened.includes(k))
        const peak=solveMesh(sheet,active).peak
        high=Math.max(high,peak/caps[opened.length])
        trials++
      }
    }
    return high
  }
  near(worst(best.pads,best.radiusA),1)
  assert.ok(worst(best.pads,best.radiusA-1e-5)<1)
  for(const row of valid) assert.ok(worst(row.pads,best.radiusA+1e-5)>1)
  t.diagnostic(trials+' direct nodal replays across all directed shifts')
})

test('regional current limits force multiple donors and receivers before violation',()=>{
  const p=preset('pads')
  p.plant.pads=Array.from({length:16},(_,i)=>i)
  p.plant.currents=[74,51,40,6]
  p.plant.scale=.5
  const fixed=placementStudy(p)
  const {best,maximumA}=fixed.migration([80,80,47.5])
  assert.equal(maximumA,114)
  near(best.radiusA,25.120545985511274)
  const {currents,opened}=best.witness
  assert.equal(currents[0],80)
  assert.equal(currents[3],0)
  near(currents.reduce((s,x)=>s+x),171)
  near(currents.reduce((s,x,i)=>s+Math.abs(x-p.plant.currents[i]),0)/2,best.radiusA)
  for(const eps of [-1e-5,1e-5]) {
    const shifted=currents.slice()
    shifted[1]+=eps
    shifted[2]-=eps
    const sheet=meshFor({...p.plant,currents:shifted})
    const peak=solveMesh(sheet,best.pads.filter(k=>!opened.includes(k))).peak
    assert.equal(peak>47.5,eps>0)
  }
  const loose=fixed.migration([80,80,80])
  assert.equal(loose.best.allLoads,true)
  assert.equal(loose.best.witness,null)
  assert.equal(loose.best.radiusA,114)
  p.plant.currents.fill(0)
  const empty=placementStudy(p).migration([1,1,1])
  assert.equal(empty.best.radiusA,0)
  assert.equal(empty.best.allLoads,true)
})

test('migration reports are isolated, preserve infeasibility and match CLI',()=>{
  assert.equal(study.migration([40,49,61]).best,null)
  const q=study.migration(limits)
  assert.deepEqual(q.best.pads,solution)
  assert.equal(q.best.witness.from,1)
  assert.equal(q.best.witness.to,2)
  q.best.witness.currents.fill(0)
  const cmd=['cli.mjs','place-shift','pads','40','50','61']
  const result=JSON.parse(execFileSync(process.execPath,cmd,{encoding:'utf8'}))
  assert.deepEqual(result,study.migration(limits))
  assert.throws(()=>study.migration([40,,61]))
  assert.equal(spawnSync(process.execPath,[...cmd,'0']).status,1)
})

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
test('direct nodal enumeration checks both sets of 476190 cases and the joint minimax',t=>{
  const sheet=meshFor(project.plant)
  const second=meshFor({...project.plant,currents:shifted})
  const cache=new Map()
  function peak(active,index=0) {
    const key=active.join(',')
    if(!cache.has(key)) cache.set(key,[solveMesh(sheet,active).peak,solveMesh(second,active).peak])
    return cache.get(key)[index]
  }
  const results=new Map(study.search.ranking.map(r=>[r.pads.join(','),r]))
  const counts=[0,0,0],both=[0,0,0],other=[0,0,0]
  let cases=0,error=0,highest=0,selected,best=Infinity,shared
  function visit(pads,next) {
    if(pads.length<8) {
      for(let k=next;k<16;k++) visit([...pads,k],k+1)
      return
    }
    const row=results.get(pads.join(','))
    assert.ok(row)
    const intact=peak(pads)
    const singles=pads.map(k=>pads.filter(t=>t!==k))
    const single=Math.max(intact,...singles.map(p=>peak(p)))
    const pairs=singles.flatMap((active,i)=>pads.slice(i+1).map(k=>active.filter(t=>t!==k)))
    const two=Math.max(single,...pairs.map(p=>peak(p)))
    const y0=peak(pads,1),y1=Math.max(y0,...singles.map(p=>peak(p,1)))
    const y2=Math.max(y1,...pairs.map(p=>peak(p,1)))
    const x=[intact,single,two],y=[y0,y1,y2]
    let cost=0,costB=0
    for(let i=0;i<3;i++) {
      costB=Math.max(costB,y[i]/limits[i])
      cost=Math.max(cost,costB,x[i]/limits[i])
      if(cost<=1) both[i]++
      if(costB<=1) other[i]++
    }
    if(cost<best) {best=cost;shared=pads}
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
  const joint=study.across(limits,shifted)
  assert.deepEqual(joint.endpoints.B.remaining,other)
  assert.deepEqual(joint.decision.remaining,both)
  assert.deepEqual(joint.decision.pads,shared)
  near(joint.decision.utilization,best)
  assert.equal(joint.solves,2*cache.size)
  assert.equal(joint.cases,2*cases)
  t.diagnostic(`${2*cases} cases, ${2*cache.size} distinct solves, maximum A peak difference ${error} mV`)
})

test('a 2 A transfer breaks the only A layout before one fifth of the shift',()=>{
  const {decision:d,endpoints,retainA:r,replay}=study.across(limits,shifted)
  assert.deepEqual(endpoints.A.remaining,[1471,282,1])
  assert.deepEqual(endpoints.B.remaining,[1460,297,5])
  assert.deepEqual(d.remaining,[1170,175,0])
  assert.equal(d.feasible,false)
  assert.deepEqual(d.stages.map(s=>s.endpoint),['B','A','B'])
  assert.deepEqual(d.stages.find(s=>s.binding).opened,[13])
  near(d.utilization,1.006503416605576)
  assert.deepEqual(r.pads,solution)
  assert.deepEqual(r.witness.opened,[2,6])
  near(r.fractionB,.16457347643873113)
  const outages=study.assess(limits).replay.rows
  for(const dt of [-1e-4,0,1e-4]) {
    const currents=shifted.map((x,i)=>x*(r.fractionB+dt)+project.plant.currents[i]*(1-r.fractionB-dt))
    const sheet=meshFor({...project.plant,currents})
    const utilization=Math.max(...outages.map(({opened})=>
      solveMesh(sheet,solution.filter(k=>!opened.includes(k))).peak/limits[opened.length]))
    if(dt===0) near(utilization,1)
    else assert.equal(utilization>1,dt>0)
  }
  assert.ok(replay.rows.some(r=>(r.A.peakMv+r.B.peakMv)/2-r.midpoint.peakMv>.5))
  assert.ok(replay.maxErrorMv<1e-9 && replay.midpointErrorMv<1e-9)
  const reverse=preset('pads')
  reverse.plant.currents=shifted
  const back=placementStudy(reverse).across(limits,project.plant.currents).decision
  assert.deepEqual(back.pads,d.pads)
  assert.deepEqual(back.remaining,d.remaining)
  assert.deepEqual(back.stages.map(s=>s.endpoint),['A','B','A'])
})

test('shifting demand to I/O leaves one layout, checked at two interior loads for every outage',()=>{
  const {decision:d,retainA,replay}=study.across(limits,movedToIO)
  assert.deepEqual(d.remaining,[1236,163,1])
  assert.deepEqual(d.pads,solution)
  assert.equal(retainA.fractionB,1)
  assert.equal(d.stages[2].endpoint,'B')
  near(d.stages[2].peakMv,60.84692456839803)
  assert.equal(replay.rows.length,37)
  for(const t of [.17,.82]) {
    const currents=movedToIO.map((x,i)=>x*t+project.plant.currents[i]*(1-t))
    const sheet=meshFor({...project.plant,currents})
    for(const r of replay.rows) {
      const peak=solveMesh(sheet,d.pads.filter(k=>!r.opened.includes(k))).peak
      assert.ok(peak<=r.A.peakMv*(1-t)+r.B.peakMv*t+1e-9)
      assert.ok(peak<=limits[r.opened.length])
      assert.ok([r.A,r.B,r.midpoint].every(x=>x.kclA<1e-9 && x.powerResidual<1e-9))
    }
  }
  assert.equal(study.across([1,1,1],movedToIO).retainA,null)
})

test('the placement panel edits and exports a second load without altering the project',()=>{
  const ui={intactLimit:40,singleLimit:50,doubleLimit:61,alt0:22,alt1:21,alt2:14,alt3:11}
  const c={ui,page:'placement',p:project,memo:(key,fn)=>key==='placement-two'?study:fn()}
  assert.match(assemblyView(c),/应用联合布局/)
  language(true)
  try {
    ui.alt1=23
    ui.alt3=9
    const html=assemblyView(c)
    assert.match(html,/No shared layout/)
    assert.match(html,/16.4573%/)
    assert.match(html,/data-action="save-pair"/)
    assert.doesNotMatch(html,/Apply joint layout/)
    assert.deepEqual(project,preset('pads'))
  } finally {language(false)}
})

test('equal endpoints reuse one search and CLI validates regional currents',()=>{
  const r=study.across(limits,project.plant.currents)
  assert.equal(r.solves,study.search.solves)
  assert.deepEqual(r.decision.remaining,study.assess(limits).decision.remaining)
  assert.equal(r.replay.midpointErrorMv,0)
  const exact=r.decision.stages.map(x=>x.peakMv)
  assert.equal(study.across(exact,project.plant.currents).retainA.fractionB,1)
  for(const bad of [[1,,2,3],[1,2,3,81],[1,2,3,NaN],null]) assert.throws(()=>study.across(limits,bad))
  const command=['cli.mjs','place-pair','pads','40','50','61']
  for(const bad of [['22','23','14'],['22','23','14','0x9'],['22','23','14','81']])
    assert.equal(spawnSync(process.execPath,[...command,...bad]).status,1)
  const out=execFileSync(process.execPath,[...command,...shifted.map(String)],{encoding:'utf8'})
  assert.deepEqual(JSON.parse(out),study.across(limits,shifted))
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
