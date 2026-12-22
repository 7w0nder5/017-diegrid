import { forwardTrace, inverseTrace, kernels, reconstructionError, thermalReplay } from './probes.mjs'

// In unpenalized least squares the correction solves min ||H dx - (y - Hx)||.
// Use the rectangular operator for y - Hx to avoid subtracting normal equations.
// For lambda > 0, the correction would also need the penalty residual -sqrt(lambda) D x.
export function refinePower(data,ids,observed,raw,solve=inverseTrace(data,ids,0)) {
  const predicted=forwardTrace(data,ids,raw)
  const residual=observed.map((row,i)=>row.map((v,j)=>v-predicted[i][j]))
  const adjustment=solve(residual)
  const estimates=raw.map((row,i)=>row.map((v,j)=>v+adjustment[i][j]))
  const correctionW=Math.max(...adjustment.flat().map(Math.abs))
  return {estimates,correctionW}
}

export function sensorReplay(settings) {
  const raw=thermalReplay(settings)
  if(settings.lambda!==0) return raw
  const data=kernels(settings.layer,settings.coolingScale,raw.actual.length,raw.dt)
  const result=refinePower(data,raw.ids,raw.observed,raw.estimates)
  const score=reconstructionError(raw.actual,result.estimates)
  return {...raw,...result,score,energyBiasJ:score.totalBias*raw.dt}
}
