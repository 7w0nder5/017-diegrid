import { defaultThermalConfig, packageTemperatures, simulateTransient, solveSteady, thermalModel } from '../src/thermal.mjs'

const reference=process.argv.includes('--reference')
const model=thermalModel(reference?{nx:4,ny:4}: {})
const cases=[
  {name:'uniform',powersW:[4,4,4,4],ambientC:25,run:{}},
  {name:'asymmetric',powersW:[8,2,1,3],ambientC:30,run:{}},
  {name:'hotspot',powersW:[8,2,1,3],ambientC:25,run:{hotspots:[{chiplet:0,x:.2,y:.2,fraction:.5}]}},
  {name:'cooled',powersW:[8,2,1,3],ambientC:25,run:{coolingScale:[2,1,.7,1.4]}}
]
const steady=cases.map(c=>{
  const r=solveSteady(model,c.powersW,c.ambientC,c.run)
  return {...c,chipletC:r.chipletC,peakC:r.peakC,boundaryW:r.boundaryW,
    energyResidualW:r.energyResidualW,fieldC:Array.from(r.fieldC)}
})
const transientRun={durationS:.2,steps:40,recordEvery:10,hotspots:[{chiplet:3,x:.75,y:.25,fraction:.35}]}
const transient=simulateTransient(model,[2,4,6,8],25,transientRun)
const report={schema:1,model:{nx:model.nx,ny:model.ny,widthM:model.widthM,heightM:model.heightM,
  topH:model.topH,bottomH:model.bottomH,layers:model.layers},steady,
  transient:{powersW:[2,4,6,8],ambientC:25,run:transientRun,chipletC:transient.chipletC,
    peakC:transient.peakC,energyResidualW:transient.energyResidualW,fieldC:Array.from(transient.fieldC),history:transient.history}}
if(reference) console.log(JSON.stringify(report))
else console.log(JSON.stringify({defaultConfig:defaultThermalConfig,
  packageTemperatures:packageTemperatures([4,4,4,4],25),report},null,2))

