import { pulseDesign, pulseNetwork, pulseRun, strategies } from '../src/pulse.mjs'
import { peakBounds } from '../src/enclosure.mjs'
import { impedance } from '../src/impedance.mjs'
import { plate, sheetBasis, analyzePads } from '../src/mesh.mjs'

const frequencies=[0,.1,10,100,143,180,300,570,1000,3333,10000]
const draw=pulseDesign(Number(process.argv[2]))
const ac=[false,true].map(bank=>frequencies.map(f=>impedance(pulseNetwork(draw,bank),f)))
const transients=strategies.map(name=>{
  const {traces,arcs}=peakBounds(draw,name,{record:true})
  const {samples}=pulseRun(draw,name,{record:true})
  return {name,traces,arcs,samples:samples.map(s=>[...s.drop,...s.branch])}
})
const options={
  size:16,sheet:1.61,contact:2.9,
  pads:[0,2,3,5,7,8,10,14,15],
  currents:draw.swing.map(v=>v*12),temperature:draw.base.map(v=>35*v),
  alpha:.0039,hotspots:[{chiplet:1,x:.8,y:.6,fraction:.23}]
}
const p=plate(options)
const mesh=analyzePads(sheetBasis(p),p.pads,{fields:true})
console.log(JSON.stringify({draw,frequencies,ac,transients,options,mesh},(_,v)=>ArrayBuffer.isView(v)?Array.from(v):v))
