import { pulseRun, pulseNetwork, strategies } from './pulse.mjs'
import { refinePeak } from './enclosure.mjs'
import { spectrum, impedance, phasors } from './impedance.mjs'
import { searchSchedule, maxGap } from './schedule.mjs'
import { plate, solveMesh, sheetBasis, analyzePads } from './mesh.mjs'
import { feedback, equilibrium } from './coupling.mjs'
import { switches, validateProject } from './project.mjs'

export function meshFor(p) {
  const {pads,currents,sheet,contact,hotspots,alpha,ambient,scale}=p
  return plate({pads,currents:currents.map(i=>i*scale),sheet,contact,hotspots,alpha,temperature:Array(4).fill(ambient)})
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
