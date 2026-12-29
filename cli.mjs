#!/usr/bin/env node
import { readFileSync, statSync } from 'node:fs'
import { check } from './src/network.mjs'
import { cases, preset, readProject, writeProject, switches } from './src/project.mjs'
import { pulseRun, pulseNetwork, pulseDesign } from './src/pulse.mjs'
import { replayCurrents, waveformCsv, currentCsv, encodeRows, parseMeasurements } from './src/data.mjs'
import { identify } from './src/identify.mjs'
import { summary, railSummary, meshFor, placementStudy } from './src/report.mjs'
import { peakBounds } from './src/enclosure.mjs'
import { rankParts } from './src/parts.mjs'
import { spectrum } from './src/impedance.mjs'
import { maxGap, searchSchedule, replaySchedule } from './src/schedule.mjs'
import { harmonics } from './src/spectral.mjs'
import { analyzePads, sheetBasis, solveMesh, fourValues } from './src/mesh.mjs'
import { rankPlacements, placementLimits } from './src/placement.mjs'
import { equilibrium, feedback } from './src/coupling.mjs'
import { memoryWords, outputWords, frameCsv } from './src/hardware.mjs'
import { spiceDeck } from './src/spice.mjs'
import { thermalReplay } from './src/probes.mjs'

const usage=`DieGrid 1.0 | node cli.mjs ACTION [PROJECT] [INPUT ...]
list                         example metadata including IDs and default views
project ID                   export JSON
seed UINT32                  generate JSON from a reproducible seed
report PROJECT               electrical, AC, mesh and thermal JSON
rails PROJECT                paired voltage bounds and conservation
bound PROJECT                refine active strategy at 0.625 ps
parts PROJECT                nominal and nine-corner capacitor rankings
place PROJECT                exhaust all placements at fixed pad count
place-two PROJECT            include all pairs of open contacts (at least 3 pads)
place-limit PROJECT L0 L1 L2 screen layouts and replay the best load margin under
                             limits for up to 0, 1, 2 opens (0.001 to 800 mV)
place-pair PROJECT L0 L1 L2 I0 I1 I2 I3
                             require the same layout for both loads and all mixes
                             I0..I3 are the second load in A before activity scaling
place-shift PROJECT L0 L1 L2 maximize safe redistribution in A at fixed total load
faults PROJECT               individual contact outages
fixed PROJECT                steady electrothermal iteration
schedule PROJECT             compare launch orders
fit PROJECT IMPEDANCE.csv    estimate RLC scaling on the bank network
trace PROJECT                time, load currents and droop CSV
currents PROJECT             input current CSV
replay PROJECT CURRENT.csv   replay a uniformly sampled current trace
optimized PROJECT            best sampled timing, waveform CSV
sweep PROJECT                logarithmic impedance CSV
harmonics PROJECT            complex finite-window coefficients CSV
plate PROJECT                per-cell rail CSV
loop PROJECT                 electrothermal sequence CSV
vectors PROJECT              96-bit guard RTL inputs, readmemh format
expected PROJECT             52-bit RTL response for comparison
spice PROJECT                ngspice batch deck, PWL transient and AC
sensors PROJECT              six-sensor layout and dynamic power recovery
PROJECT accepts a listed ID or a JSON path. Output is written to stdout.`

function read(name,max) {
  check(statSync(name).size<=max,'File exceeds limit')
  return readFileSync(name,'utf8')
}
function run(args) {
  const [action,file,other]=args
  if(!action || action==='--help') return usage+'\n'
  if(action==='list') {
    check(args.length===1,'list takes no arguments')
    return cases
  }
  const count=action==='place-pair'?9:['place-limit','place-shift'].includes(action)?5:['fit','replay'].includes(action)?3:2
  check(args.length===count,'Argument count. Use --help')
  if(action==='seed') {
    check(/^(0|[1-9]\d{0,9})$/.test(file),'Expected decimal seed')
    return writeProject({...preset(),draw:pulseDesign(Number(file))})
  }
  const p=cases.some(c=>c.id===file)?preset(file):readProject(read(file,65536))
  const {draw,plant,focus}=p
  const {bank,spread}=switches(p)
  switch(action) {
    case 'project':return writeProject(p)
    case 'spice':return spiceDeck(p)
    case 'sensors':return thermalReplay({coolingScale:p.plant.cooling,seed:draw.seed})
    case 'report':return summary(p)
    case 'rails':return railSummary(draw)
    case 'bound':return peakBounds(draw,focus.strategy,{split:32})
    case 'parts':return rankParts(draw,{budget:focus.budget,spread})
    case 'place-limit':
    case 'place-shift':
    case 'place-pair': {
      const limits=placementLimits(args.slice(2,5).map(value=>{
        check(/^\d+(?:\.\d+)?$/.test(value),'Expected decimal mV')
        return Number(value)
      }))
      if(action==='place-limit') return placementStudy(p).assess(limits)
      if(action==='place-shift') return placementStudy(p).migration(limits)
      const amps=fourValues(args.slice(5).map(value=>{
        check(/^\d+(?:\.\d+)?$/.test(value),'Expected decimal A')
        return Number(value)
      }),0,80,'Regional currents (A)')
      return placementStudy(p).across(limits,amps)
    }
    case 'place':
    case 'place-two': {
      const {ranking,single,...result}=rankPlacements(meshFor(plant),plant.pads.length,action==='place'?1:2)
      return result
    }
    case 'faults':return analyzePads(sheetBasis(meshFor(plant)),plant.pads)
    case 'fixed':return equilibrium(plant)
    case 'fit':return identify(draw,parseMeasurements(read(other,2000000)))
    case 'trace':return waveformCsv(pulseRun(draw,focus.strategy,{record:true}).samples)
    case 'currents':return currentCsv(pulseRun(draw,focus.strategy,{record:true}).samples)
    case 'replay':return waveformCsv(replayCurrents(draw,bank,read(other,2000000)).samples)
    case 'optimized':
    case 'schedule': {
      const r=searchSchedule(draw,bank,Math.min(480,maxGap(draw)))
      return action==='schedule'?r:waveformCsv(replaySchedule(draw,bank,r.best.order,r.best.gap).samples)
    }
    case 'sweep': {
      const q=spectrum(pulseNetwork(draw,bank),focus.port,focus.drive)
      return encodeRows('MHz,self_mOhm,transfer_mOhm,transfer_deg,row_sum_mOhm',
        q.points.map(t=>[t.mhz,t.self,t.transfer,t.angle,t.total]))
    }
    case 'harmonics': {
      const q=harmonics(draw,focus.strategy,focus.port,512)
      return encodeRows('k,MHz,re_mV,im_mV,periodic_re_mV,periodic_im_mV,edge_re_mV,edge_im_mV',
        q.terms.map(v=>[v.k,v.mhz,v.full.re,v.full.im,v.periodic.re,v.periodic.im,v.edge.re,v.edge.im]))
    }
    case 'plate': {
      const q=meshFor(plant),r=solveMesh(q)
      return encodeRows('x,y,region,load_A,drop_mV',Array.from(r.drop,(d,i)=>[i%q.size,Math.floor(i/q.size),q.region[i],q.load[i],d]))
    }
    case 'loop':return frameCsv(feedback(plant).history)
    case 'vectors':return memoryWords(feedback(plant).history)
    case 'expected':return outputWords(feedback(plant).history)
    default:throw Error('Unknown action. Use --help')
  }
}
try {
  const output=run(process.argv.slice(2))
  process.stdout.write(typeof output==='string'?output:JSON.stringify(output,(_,v)=>ArrayBuffer.isView(v)?Array.from(v):v,2)+'\n')
} catch(error) {
  console.error('DieGrid · '+error.message)
  process.exitCode=1
}
