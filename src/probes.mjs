// Four-region thermal observability from six sensors in one package layer.
// A sensor reports the mean of a 2x2 cell block. Sensor IDs are row-major.
import { check, limit, vector, factor, random } from './network.mjs'
import { thermalModel, solveSteady, thermalState, thermalStep } from './thermal.mjs'
import { ev6 } from './ev6.mjs'

export const fixedProbes=Object.freeze([0,3,5,10,12,15])
const indices=[0,1,2,3]
const unit=k=>indices.map(i=>Number(i===k))
export function probeTemperatures(field,layer) {
  limit(layer,0,3,'Layer',true)
  check(field.length===256,'Expected the standard thermal model')
  return vector(16,j=>{
    const i=64*layer+16*(j>>2)+2*(j%4)
    return (field[i]+field[i+1]+field[i+8]+field[i+9])*.25
  })
}
export function thermalGain(layer=0,coolingScale=1) {
  const model=thermalModel()
  const columns=indices.map(k=>probeTemperatures(solveSteady(model,unit(k),0,{coolingScale}).fieldC,layer))
  return vector(16,q=>indices.map(i=>columns[i][q]))
}
function inner(x,y) {
  let s=0
  for(let i=0;i<x.length;i++) s+=x[i]*y[i]
  return s
}
function gram(rows) {
  const A=new Float64Array(16)
  for(const v of rows) for(let i=0;i<4;i++) for(let j=0;j<4;j++) A[4*i+j]+=v[i]*v[j]
  return A
}
function inverse(rows) {
  const A=gram(rows)
  const solve=factor(A,4)
  const columns=indices.map(i=>solve(unit(i)))
  check(columns.every((col,i)=>col[i]>0 && col[i]<1e12),'Low-rank thermal sensors')
  return columns
}
function trace(m) {return m[0][0]+m[1][1]+m[2][2]+m[3][3]}
function sample(gain,ids) {
  check(Array.isArray(ids) && ids.length>=4 && ids.length<=16 && new Set(ids).size===ids.length,'Sensor selection')
  return ids.map(id=>gain[limit(id,0,15,'Thermometer',true)])
}
export function noiseGain(gain,ids) {
  const rows=sample(gain,ids)
  const C=inverse(rows)
  return Math.sqrt(trace(C)/4)
}

// For independent unit-variance noise, removing row u changes the trace
// of (HᵀH)⁻¹ by ||Cu||²/(1-uᵀCu). A failed rank test is not a zero score.
export function scoreProbes(gain,ids) {
  const rows=sample(gain,ids)
  let C
  try {C=inverse(rows)} catch {return null}
  const original=trace(C),intact=Math.sqrt(original/4)
  let worst=intact,missing=null
  const losses=[]
  for(let j=0;j<ids.length;j++) {
    const v=rows[j],x=C.map(col=>inner(col,v))
    const denominator=1-inner(x,v)
    if(denominator<=1e-10) return null
    const rms=Math.sqrt((original+inner(x,x)/denominator)/4)
    if(rms>worst) {worst=rms;missing=ids[j]}
    losses.push(rms)
  }
  return {ids:ids.slice(),intact,worst,missing,losses}
}
export function probeLayouts(gain) {
  const ids=[]
  let evaluated=0,discarded=0,nominal,robust
  function visit(min) {
    if(ids.length<6) {
      for(let i=min;i<=10+ids.length;i++) {
        ids.push(i)
        visit(i+1)
        ids.pop()
      }
      return
    }
    evaluated++
    const q=scoreProbes(gain,ids)
    if(!q) {discarded++;return}
    // Symmetric layouts can tie to round-off. Keep the first ID order.
    if(!nominal || q.intact<nominal.intact-1e-8) nominal=q
    if(!robust || q.worst<robust.worst-1e-8) robust=q
  }
  visit(0)
  check(nominal && robust && evaluated===8008,'Probe search failed')
  return {evaluated,discarded,nominal,robust,reference:scoreProbes(gain,fixedProbes)}
}
export function estimateSteady(gain,ids,rise) {
  const rows=sample(gain,ids)
  check(rise.length===rows.length && rise.every(Number.isFinite),'One temperature rise per sensor')
  const solve=factor(gram(rows),4)
  const b=indices.map(j=>rows.reduce((s,v,i)=>s+v[j]*rise[i],0))
  return solve(b)
}

export function kernels(layer=0,coolingScale=1,frames=100,dt=.01) {
  limit(frames,1,128,'Frames',true)
  const model=thermalModel(),zero=[0,0,0,0]
  // A one-frame, one-watt excitation followed by zero input for each port.
  const response=indices.map(i=>{
    let state=thermalState(model,0)
    return vector(frames,t=>{
      state=thermalStep(model,state,t?zero:unit(i),dt,0,{coolingScale})
      return probeTemperatures(state.fieldC,layer)
    })
  })
  return {layer,coolingScale,frames,dt,response}
}
function checkTrace(data,trace) {
  check(Array.isArray(trace) && trace.length===data.frames && trace.every(row=>row.length===4 && row.every(Number.isFinite)),'Power history')
}
export function forwardTrace(data,ids,trace) {
  checkTrace(data,trace)
  sample(data.response[0][0],ids)
  return vector(data.frames,t=>ids.map(k=>{
    let s=0
    for(let j=0;j<=t;j++) for(let q=0;q<4;q++) s+=trace[j][q]*data.response[q][t-j][k]
    return s
  }))
}
export function directTrace(data,ids,trace) {
  checkTrace(data,trace)
  const model=thermalModel()
  let x=thermalState(model,0)
  return trace.map(p=>{
    x=thermalStep(model,x,p,data.dt,0,{coolingScale:data.coolingScale})
    const obs=probeTemperatures(x.fieldC,data.layer)
    return ids.map(k=>obs[k])
  })
}

// Build the normal matrix of the causal convolution without materializing
// the rectangular Toeplitz system. Walking backwards reuses the tail sum.
export function inverseTrace(data,ids,lambda) {
  limit(lambda,0,10,'Difference penalty')
  sample(data.response[0][0],ids)
  const n=data.frames*4,A=new Float64Array(n*n),r=data.response
  for(let a=n-1;a>=0;a--) for(let b=a;b>=0;b--) {
    let s=a+4<n?A[(a+4)*n+b+4]:0
    const left=r[a%4][data.frames-1-(a>>2)]
    const right=r[b%4][data.frames-1-(b>>2)]
    for(const k of ids) s+=left[k]*right[k]
    A[a*n+b]=s
    A[b*n+a]=s
  }
  for(let i=4;i<n;i++) {
    const j=i-4
    A[i*n+i]+=lambda
    A[j*n+j]+=lambda
    A[i*n+j]-=lambda
    A[j*n+i]-=lambda
  }
  const solve=factor(A,n)
  return readings=>{
    check(readings.length===data.frames && readings.every(row=>row.length===ids.length && row.every(Number.isFinite)),'Temperature history')
    const b=new Float64Array(n)
    for(let i=0;i<n;i++) for(let t=i>>2;t<data.frames;t++) {
      const v=r[i%4][t-(i>>2)]
      for(let j=0;j<ids.length;j++) b[i]+=v[ids[j]]*readings[t][j]
    }
    const x=solve(b)
    return vector(data.frames,t=>Array.from(x.slice(4*t,4*t+4)))
  }
}
export function noisyReadings(clean,sigma,seed) {
  limit(sigma,0,10,'Sensor noise')
  const u=random(seed)
  const gaussian=()=>Math.cos(2*Math.PI*u())*Math.sqrt(-2*Math.log(u()))
  return clean.map(row=>row.map(x=>x+sigma*gaussian()))
}
export function reconstructionError(actual,estimated) {
  let square=0,max=0,negative=0,energy=0
  for(let i=0;i<actual.length;i++) for(let j=0;j<4;j++) {
    const delta=estimated[i][j]-actual[i][j]
    square+=delta*delta
    max=Math.max(max,Math.abs(delta))
    negative+=Number(estimated[i][j]<0)
    energy+=delta
  }
  return {rms:Math.sqrt(square/(4*actual.length)),max,negative,totalBias:energy}
}
export function thermalReplay({layer=0,coolingScale=1,layout='robust',failed=false,sigma=.04,lambda=.0005,seed=1701}={}) {
  check(['nominal','robust','reference'].includes(layout),'Probe layout')
  const gain=thermalGain(layer,coolingScale),plans=probeLayouts(gain)
  const plan=plans[layout]
  const ids=plan.ids.filter(k=>!failed||k!==plan.missing)
  const data=kernels(layer,coolingScale,ev6.powersW.length,ev6.dtS)
  const clean=directTrace(data,ids,ev6.powersW)
  const observed=noisyReadings(clean,sigma,seed)
  const estimates=inverseTrace(data,ids,lambda)(observed)
  const score=reconstructionError(ev6.powersW,estimates)
  return {plans,ids,observed,estimates,score,energyBiasJ:score.totalBias*ev6.dtS,
    noiseGain:noiseGain(gain,ids),actual:ev6.powersW,dt:ev6.dtS}
}
