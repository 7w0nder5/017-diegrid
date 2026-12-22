import { defaultThermalConfig } from '../src/thermal.mjs'
import { thermalGain, probeLayouts, kernels, directTrace, noisyReadings, inverseTrace } from '../src/probes.mjs'
import { ev6 } from '../src/ev6.mjs'
import { refinePower } from '../src/refinement.mjs'

const rows=[]
for(let layer=0;layer<4;layer++) {
  const H=thermalGain(layer),plans=probeLayouts(H),model=kernels(layer)
  const examples=[]
  for(const [index,plan] of [plans.nominal,plans.robust].entries()) {
    const ids=plan.ids.filter(k=>!index || k!==plan.missing)
    const scale=index?.8:1
    const y=directTrace({...model,coolingScale:scale},ids,ev6.powersW)
    const obs=noisyReadings(y,.04,91000001+layer)
    const fits=[0,.0005,.005].map(lambda=>{
      const solve=inverseTrace(model,ids,lambda)
      const raw=solve(obs)
      const w=lambda?raw:refinePower(model,ids,obs,raw,solve).estimates
      return {lambda,w,raw}
    })
    examples.push({ids,scale,y,obs,fits})
  }
  rows.push({layer,H,nominal:plans.nominal.intact,robust:plans.robust.worst,examples})
}
console.log(JSON.stringify({rows,config:defaultThermalConfig,ev6,node:process.version}))
