import { check, limit, vector } from './network.mjs'
import { plate, solveMesh, meshDefaults, contacts, fourValues } from './mesh.mjs'
import { thermalModel, thermalState, solveSteady, thermalStep } from './thermal.mjs'
import { createGuard, stepGuard } from './guard.mjs'
import { ev6 } from './ev6.mjs'

export const plantDefaults=Object.freeze({
  ambient:35,cooling:1,leakage:.08,slope:.014,dt:.025,frames:160,
  scale:1,guard:true,opened:-1,inject:-1,workload:'burst',
  pads:meshDefaults.pads,currents:meshDefaults.currents,hotspots:meshDefaults.hotspots,
  sheet:meshDefaults.sheet,contact:meshDefaults.contact,alpha:meshDefaults.alpha
})
export function plantOptions(options={}) {
  check(options && typeof options==='object' && Object.keys(options).every(k=>Object.hasOwn(plantDefaults,k)),'Plant fields')
  const p={...plantDefaults,...options}
  limit(p.ambient,0,80,'Ambient °C')
  limit(p.cooling,.05,5,'Cooling')
  limit(p.leakage,0,.3,'Leakage share')
  limit(p.slope,0,.03,'Leakage slope')
  limit(p.dt,.001,.5,'Step s')
  limit(p.frames,10,2000,'Frame count',true)
  limit(p.scale,.1,2.5,'Activity scale')
  check(typeof p.guard==='boolean','Guard enable')
  check(['burst','constant','ev6'].includes(p.workload),'Workload')
  contacts(p.pads,2)
  if(p.opened!==-1) check(p.pads.includes(p.opened),'Inactive pad')
  limit(p.inject,-1,3,'Injection site',true)
  fourValues(p.currents,0,80,'Requested current')
  if(p.workload==='ev6') {p.frames=ev6.powersW.length;p.dt=ev6.dtS}
  return p
}

function supplyPoint(p,temperature,currents,pads) {
  const mesh=plate({currents,temperature,pads,hotspots:p.hotspots,sheet:p.sheet,contact:p.contact,alpha:p.alpha})
  const result=solveMesh(mesh)
  check(result.peak<800,'Voltage collapse in constant-current model')
  // Split lateral I²R equally into the incident regions. Contact loss is
  // deposited at its pad. All electrical input eventually becomes heat.
  const watts=result.delivered.map((v,i)=>v+result.chipLoss[i]*.001)
  const input=currents.reduce((s,i)=>s+.8*i,0)
  const residual=input-watts.reduce((s,x)=>s+x,0)
  check(Math.abs(residual)<1e-7,'Electrothermal power balance')
  return {result,watts,input,residual}
}
function demand(p,dieC,request,code) {
  return request.map((value,i)=>{
    const staticPart=p.leakage*Math.exp(p.slope*(dieC[i]-25))
    const drawn=value*(staticPart+(1-p.leakage)*code[i]/255)
    return limit(drawn,0,200,'Demand A')
  })
}

// Damped fixed point. Always retain residuals and report non-convergence.
// Leakage is intentionally a compact empirical model valid only up to 150°C.
export function equilibrium(options={}) {
  const p=plantOptions(options),model=thermalModel(),ambient=p.ambient
  const request=p.currents.map(i=>i*p.scale)
  const pads=p.pads.filter(k=>k!==p.opened)
  const history=[]
  let temps=[ambient,ambient,ambient,ambient],last
  for(let i=1;i<=80;i++) {
    const currents=demand(p,temps,request,[255,255,255,255])
    const point=supplyPoint(p,temps,currents,pads)
    const thermal=solveSteady(model,point.watts,ambient,{hotspots:p.hotspots,coolingScale:p.cooling})
    const residual=Math.max(...thermal.chipletC.map((t,j)=>Math.abs(t-temps[j])))
    const peak=thermal.peakC
    history.push({iteration:i,peak,drop:point.result.peak,loss:point.result.loss,residual})
    last={history,thermal,...point,temps,currents,residualK:residual}
    if(peak>150) return {...last,status:'range'}
    if(residual<1e-6) return {...last,status:'converged'}
    temps=temps.map((t,j)=>t+.72*(thermal.chipletC[j]-t))
  }
  return {...last,status:'iteration'}
}
export function activity(p,k) {
  if(p.workload==='ev6') return ev6.powersW[k].map(w=>w*p.scale/.8)
  let level=1
  if(p.workload==='burst') level=k<.15*p.frames ? .35 : k<.60*p.frames ? 1.3 : k<.85*p.frames ? .48 : 1
  return p.currents.map(a=>a*level*p.scale)
}

export function sensorCodes(peakDrop,peakC) {
  return {supplyMv:fourValues(peakDrop,0,800,'Voltage drop').map(x=>Math.round(800-x)),
    temperatureC:fourValues(peakC,0,1023,'Peak °C').map(Math.round)}
}

// Sampled electrothermal controller. Each frame applies the prior guard
// command, solves the mesh at prior die temperatures, then advances heat.
export function feedback(options={}) {
  const p=plantOptions(options),model=thermalModel()
  let state=thermalState(model,p.ambient),control=createGuard()
  let temps=Array(4).fill(p.ambient)
  let peakC=p.ambient,peakMv=0,inputJ=0,lossJ=0,boundaryJ=0,storedJ=0,worstBalance=0
  let requested=0,served=0,limited=0,faults=0
  const history=[]
  for(let k=0;k<p.frames;k++) {
    const request=activity(p,k)
    const applied=p.guard?control.limitQ8:[255,255,255,255]
    const currents=demand(p,temps,request,applied)
    const open=k>=Math.floor(.3*p.frames) && k<Math.floor(.7*p.frames)
    const pads=open?p.pads.filter(j=>j!==p.opened):p.pads
    const {result,watts,input,residual}=supplyPoint(p,temps,currents,pads)
    state=thermalStep(model,state,watts,p.dt,p.ambient,{hotspots:p.hotspots,coolingScale:p.cooling})
    temps=state.chipletC
    const frame={
      ...sensorCodes(result.maxDrop,state.chipletPeakC),
      injectFault:vector(4,j=>p.inject===j && k===Math.floor(.28*p.frames)),
      clearFault:vector(4,()=>k>=Math.floor(.7*p.frames))
    }
    control=stepGuard(control,frame)
    for(let i=0;i<4;i++) {
      requested+=request[i]*p.dt
      served+=request[i]*p.dt*(applied[i]/255)
      limited+=Number(applied[i]!==255)
      faults+=Number(control.faultLatched[i])
    }
    peakC=Math.max(peakC,state.peakC)
    peakMv=Math.max(peakMv,result.peak)
    inputJ+=p.dt*input
    lossJ+=p.dt*result.loss*.001
    boundaryJ+=p.dt*state.boundaryW
    storedJ+=p.dt*state.accumulationW
    worstBalance=Math.max(worstBalance,Math.abs(residual),Math.abs(state.energyResidualW))
    history.push({time:state.timeS,input,loss:result.loss*.001,drop:result.peak,peak:state.peakC,
      temps,watts,request,currents,applied,control,frame,removed:open?p.opened:-1})
    if(state.peakC>150) break
  }
  const balance=inputJ-storedJ-boundaryJ
  check(Math.abs(balance)<1e-5 && worstBalance<1e-6,'Transient energy balance')
  return {settings:p,history,final:state,peakC,peakMv,inputJ,lossJ,boundaryJ,storedJ,balance,worstBalance,
    limited,faults,served:requested?served/requested:1,status:peakC>150?'range':'complete'}
}
