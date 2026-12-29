import { pulseRun, pulseNetwork, strategies } from './pulse.mjs'
import { refinePeak } from './enclosure.mjs'
import { spectrum, impedance, phasors } from './impedance.mjs'
import { searchSchedule, maxGap } from './schedule.mjs'
import { plate, solveMesh, sheetBasis, analyzePads, fourValues } from './mesh.mjs'
import { rankPlacements, screenPlacements, replayPlacement, pairedRanking, replayPair, transferLimit, migrationStudy } from './placement.mjs'
import { feedback, equilibrium } from './coupling.mjs'
import { switches, validateProject } from './project.mjs'

export function meshFor(p) {
  const {pads,currents,sheet,contact,hotspots,alpha,ambient,scale}=p
  return plate({pads,currents:currents.map(i=>i*scale),sheet,contact,hotspots,alpha,temperature:Array(4).fill(ambient)})
}
// meshFor gives every edge *and* contact the same temperature multiplier.
// Consequently the optimal layout and binding stage do not change as a
// uniform temperature varies. This identity does not hold with self-heating.
function ambientRange({ambient,alpha},utilization) {
  const at=t=>utilization*(1+alpha*(t-ambient)/(1+alpha*(ambient-25)))
  const minC=0,maxC=80
  if(at(minC)>1) return {minC,maxC,range:'none',limitC:null}
  if(at(maxC)<=1) return {minC,maxC,range:'all',limitC:null}
  const limitC=ambient+(1-utilization)*(1+alpha*(ambient-25))/(alpha*utilization)
  return {minC,maxC,range:'partial',limitC}
}
// Reuse the same physical search as limits change. A project edit gets a
// fresh study. The JSON keeps both the original project and the chosen pads.
export function placementStudy(project) {
  const source=structuredClone(validateProject(project))
  const sheet=meshFor(source.plant)
  const search=rankPlacements(sheet,sheet.pads.length,2)
  function assess(limits) {
    const decision=screenPlacements(search,limits)
    const replay=replayPlacement(sheet,decision)
    const {count,cases,solves}=search
    const uniformAmbient=ambientRange(source.plant,decision.utilization)
    return {schema:'diegrid-placement/1',source:structuredClone(source),count,cases,solves,decision,uniformAmbient,replay}
  }
  // Retain just the last load pair so budget edits need no new enumeration.
  let pair
  function across(limits,alternate) {
    const currents=fourValues(alternate,0,80,'Regional currents (A)')
    const A=screenPlacements(search,limits)
    const same=other=>currents.every((v,i)=>v===other[i])
    if(!pair || !same(pair.currents)) {
      const second=meshFor({...source.plant,currents})
      const b=same(source.plant.currents)?search:rankPlacements(second,sheet.pads.length,2)
      const midpoint=meshFor({...source.plant,currents:currents.map((v,i)=>(v+source.plant.currents[i])/2)})
      pair={currents,second,midpoint,b,joint:pairedRanking(search,b)}
    }
    const B=screenPlacements(pair.b,limits)
    const decision=screenPlacements(pair.joint,limits)
    const replay=replayPair(sheet,pair.second,pair.midpoint,decision)
    const retainA=transferLimit(sheet,pair.second,A,pair.joint)
    return {schema:'diegrid-placement-pair/1',source:structuredClone(source),alternateCurrents:currents.slice(),
      count:search.count,cases:2*search.cases,solves:search.solves+(pair.b===search?0:pair.b.solves),
      endpoints:{A,B},decision,replay,retainA}
  }
  let saved
  function migration(limits) {
    if(!saved || !Array.isArray(limits) || limits.length!==3 || !saved.limitsMv.every((v,i)=>v===limits[i]))
      saved=migrationStudy(search,limits,Array.from(source.plant.currents),currents=>meshFor({...source.plant,currents}))
    return structuredClone({schema:'diegrid-migration/1',source,...saved})
  }
  return {search,assess,across,migration}
}
export function railSummary(draw) {
  return strategies.map(strategy=>{
    const run=pulseRun(draw,strategy)
    const q=refinePeak(draw,strategy,80,128)
    const {lower,upper,h,site,when}=q.last
    return {strategy,dc:run.dc,midpoint:run.peak,abovePs:run.above,chargePc:run.charge,
      lower,upper,h,site,when,decision:q.decision,kcl:run.kcl,kvl:run.kvl,energy:run.energy}
  })
}
export function summary(project) {
  const {draw,plant,focus}=validateProject(project)
  const {bank}=switches(project),net=pulseNetwork(draw,bank)
  const s=spectrum(net,focus.port,focus.drive),z=impedance(net,focus.mhz)
  const ac=phasors(z,draw.swing,focus.angles)
  const response=searchSchedule(draw,bank,Math.min(maxGap(draw),480))
  const mesh=meshFor(plant)
  const m=solveMesh(mesh),o=analyzePads(sheetBasis(mesh),mesh.pads)
  const fixed=equilibrium(plant),loop=feedback(plant)
  return {
    schema:'diegrid-report/1',source:project,rails:railSummary(draw),
    frequency:{selfPeak:s.peak,phasor:ac.outputs[focus.port],lossMw:ac.lossMw},
    timing:{total:response.all.length,baseline:response.normal,best:response.best,worst:response.worst},
    mesh:{peakMv:m.peak,site:m.site,lossMw:m.loss,contactA:Array.from(m.viaA),worstMv:o.worst,pad:o.missing,kcl:m.kcl},
    fixed:{status:fixed.status,residualK:fixed.residualK,peakC:fixed.thermal.peakC,peakMv:fixed.result.peak,
      iterations:fixed.history.length},
    loop:{status:loop.status,frames:loop.history.length,peakMv:loop.peakMv,peakC:loop.peakC,service:loop.served,
      inputJ:loop.inputJ,boundaryJ:loop.boundaryJ,storedJ:loop.storedJ,lossJ:loop.lossJ,residualJ:loop.balance}
  }
}
