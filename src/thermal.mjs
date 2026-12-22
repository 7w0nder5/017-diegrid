// Reduced-order package thermal model. SI units throughout: m, s, W, J, K.
// Temperatures are exposed in degrees Celsius; temperature differences are K.

const finite=(x,name)=>{
  if(!Number.isFinite(x)) throw new RangeError(name+' must be finite')
  return x
}
const between=(x,lo,hi,name,integer=false)=>{
  finite(x,name)
  if(x<lo || x>hi || (integer && !Number.isSafeInteger(x))) throw new RangeError(name+' outside '+lo+' to '+hi)
  return x
}
const exact=(value,keys,name)=>{
  if(!value || typeof value!=='object' || Array.isArray(value) || Object.keys(value).some(k=>!keys.includes(k)))
    throw new TypeError('Invalid '+name+' fields')
}
const layer=(name,thicknessM,kWmK,densityKgM3,heatCapacityJkgK)=>Object.freeze({name,thicknessM,kWmK,densityKgM3,heatCapacityJkgK})

export const defaultThermalConfig=Object.freeze({
  nx:8, ny:8, widthM:.024, heightM:.024,
  topH:6000, bottomH:25,
  layers:Object.freeze([
    layer('silicon',.00015,120,2330,700),
    layer('tim',.00005,4,2500,1000),
    layer('spreader',.001,390,8960,385),
    layer('cooling',.002,200,2700,900)
  ])
})

function checkedLayer(x,i) {
  exact(x,['name','thicknessM','kWmK','densityKgM3','heatCapacityJkgK'],'layer '+i)
  if(typeof x.name!=='string' || !x.name) throw new TypeError('Layer name')
  return Object.freeze({
    name:x.name,
    thicknessM:between(x.thicknessM,1e-6,.1,'thicknessM'),
    kWmK:between(x.kWmK,.01,10000,'kWmK'),
    densityKgM3:between(x.densityKgM3,1,30000,'densityKgM3'),
    heatCapacityJkgK:between(x.heatCapacityJkgK,1,10000,'heatCapacityJkgK')
  })
}

export function thermalModel(options={}) {
  exact(options,['nx','ny','widthM','heightM','topH','bottomH','layers'],'thermal options')
  const c={...defaultThermalConfig,...options}
  const nx=between(c.nx,2,24,'nx',true),ny=between(c.ny,2,24,'ny',true)
  if(nx%2 || ny%2) throw new RangeError('nx and ny must be even')
  const widthM=between(c.widthM,1e-4,1,'widthM'),heightM=between(c.heightM,1e-4,1,'heightM')
  const topH=between(c.topH,.01,1e7,'topH'),bottomH=between(c.bottomH,0,1e7,'bottomH')
  if(!Array.isArray(c.layers) || c.layers.length<2 || c.layers.length>12) throw new RangeError('Expected 2 to 12 layers')
  const layers=Object.freeze(c.layers.map(checkedLayer)),nz=layers.length,n=nx*ny*nz
  const dx=widthM/nx,dy=heightM/ny,cellAreaM2=dx*dy
  const capacityJk=new Float64Array(n),edges=[]
  const index=(x,y,z)=>(z*ny+y)*nx+x
  for(let z=0;z<nz;z++) {
    const q=layers[z]
    for(let y=0;y<ny;y++) for(let x=0;x<nx;x++) {
      const i=index(x,y,z)
      capacityJk[i]=q.densityKgM3*q.heatCapacityJkgK*q.thicknessM*cellAreaM2
      if(x) edges.push([i-1,i,q.kWmK*q.thicknessM*dy/dx])
      if(y) edges.push([i-nx,i,q.kWmK*q.thicknessM*dx/dy])
      if(z) {
        const p=layers[z-1]
        const g=cellAreaM2/(p.thicknessM/(2*p.kWmK)+q.thicknessM/(2*q.kWmK))
        edges.push([index(x,y,z-1),i,g])
      }
    }
  }
  const chipletOf=new Int8Array(nx*ny),chipletCells=Array.from({length:4},()=>[])
  for(let y=0;y<ny;y++) for(let x=0;x<nx;x++) {
    const q=(y>=ny/2?2:0)+(x>=nx/2?1:0),i=y*nx+x
    chipletOf[i]=q
    chipletCells[q].push(i)
  }
  return Object.freeze({nx,ny,nz,n,widthM,heightM,dx,dy,cellAreaM2,topH,bottomH,layers,
    capacityJk,edges:Object.freeze(edges),chipletOf,chipletCells:Object.freeze(chipletCells.map(Object.freeze)),index})
}

function powers(value) {
  if(!Array.isArray(value) && !(value instanceof Float64Array)) throw new TypeError('powersW must be an array')
  if(value.length!==4) throw new RangeError('Expected four chiplet powers')
  return Array.from(value,(x,i)=>between(x,0,1e5,'power '+i))
}
function cooling(value=1) {
  const a=typeof value==='number'?[value,value,value,value]:Array.from(value??[])
  if(a.length!==4) throw new RangeError('coolingScale must be one number or four values')
  return a.map((x,i)=>between(x,.001,1000,'coolingScale '+i))
}
function checkedHotspots(value=[]) {
  if(!Array.isArray(value)) throw new TypeError('hotspots must be an array')
  const sum=[0,0,0,0]
  const out=value.map((h,i)=>{
    exact(h,['chiplet','x','y','fraction'],'hotspot '+i)
    const q=between(h.chiplet,0,3,'hotspot chiplet',true)
    const v={chiplet:q,x:between(h.x,0,1,'hotspot x'),y:between(h.y,0,1,'hotspot y'),fraction:between(h.fraction,0,1,'hotspot fraction')}
    sum[q]+=v.fraction
    return v
  })
  if(sum.some(x=>x>1+1e-12)) throw new RangeError('Hotspot fractions exceed chiplet power')
  return {out,sum}
}
function runOptions(run,transient=false) {
  const keys=['hotspots','coolingScale']
  if(transient) keys.push('durationS','steps','initialC','recordEvery')
  exact(run,keys,'run options')
  return {hotspots:checkedHotspots(run.hotspots),coolingScale:cooling(run.coolingScale),
    ...(transient?{
      durationS:between(run.durationS??.1,1e-9,1e6,'durationS'),
      steps:between(run.steps??100,1,100000,'steps',true),
      initialC:run.initialC??null,
      recordEvery:between(run.recordEvery??0,0,100000,'recordEvery',true)
    }:{})}
}
function add(A,n,i,j,g) {
  A[i*n+i]+=g; A[j*n+j]+=g; A[i*n+j]-=g; A[j*n+i]-=g
}
function cholesky(A,n) {
  const f=A.slice()
  for(let i=0;i<n;i++) for(let j=0;j<=i;j++) {
    let x=f[i*n+j]
    for(let k=0;k<j;k++) x-=f[i*n+k]*f[j*n+k]
    if(i===j) {
      if(!(x>0) || !Number.isFinite(x)) throw new RangeError('Non-positive thermal pivot '+i)
      f[i*n+i]=Math.sqrt(x)
    } else f[i*n+j]=x/f[j*n+j]
  }
  return rhs=>{
    const x=Float64Array.from(rhs)
    for(let i=0;i<n;i++) {
      let s=x[i]
      for(let k=0;k<i;k++) s-=f[i*n+k]*x[k]
      x[i]=s/f[i*n+i]
    }
    for(let i=n-1;i>=0;i--) {
      let s=x[i]
      for(let k=i+1;k<n;k++) s-=f[k*n+i]*x[k]
      x[i]=s/f[i*n+i]
    }
    return x
  }
}
function matrix(model,scale,dtS=Infinity) {
  const {n,nx,ny,nz,edges,capacityJk,cellAreaM2,topH,bottomH,chipletOf}=model
  const A=new Float64Array(n*n),boundaryWk=new Float64Array(n)
  for(const [i,j,g] of edges) add(A,n,i,j,g)
  for(let y=0;y<ny;y++) for(let x=0;x<nx;x++) {
    const q=chipletOf[y*nx+x],top=((nz-1)*ny+y)*nx+x,bottom=y*nx+x
    const gt=topH*cellAreaM2*scale[q],gb=bottomH*cellAreaM2
    A[top*n+top]+=gt; boundaryWk[top]+=gt
    A[bottom*n+bottom]+=gb; boundaryWk[bottom]+=gb
  }
  if(Number.isFinite(dtS)) for(let i=0;i<n;i++) A[i*n+i]+=capacityJk[i]/dtS
  return {solve:cholesky(A,n),boundaryWk,dtS}
}
function source(model,powersW,hotspotInfo) {
  const p=powers(powersW),s=new Float64Array(model.n),{out,sum}=hotspotInfo
  for(let q=0;q<4;q++) {
    const cells=model.chipletCells[q],share=p[q]*(1-sum[q])/cells.length
    for(const i of cells) s[i]+=share
  }
  for(const h of out) {
    const ox=(h.chiplet%2)*model.nx/2,oy=(h.chiplet>=2?1:0)*model.ny/2
    const x=ox+Math.min(model.nx/2-1,Math.floor(h.x*model.nx/2))
    const y=oy+Math.min(model.ny/2-1,Math.floor(h.y*model.ny/2))
    s[y*model.nx+x]+=p[h.chiplet]*h.fraction
  }
  return {p,s,totalW:p.reduce((a,b)=>a+b,0)}
}
function summarize(model,fieldC,p,boundaryWk,ambientC,storedDeltaJ=0,dtS=Infinity) {
  const chipletC=[],chipletPeakC=[]
  for(const cells of model.chipletCells) {
    let sum=0,peak=-Infinity
    for(const i of cells) { sum+=fieldC[i]; peak=Math.max(peak,fieldC[i]) }
    chipletC.push(sum/cells.length); chipletPeakC.push(peak)
  }
  let boundaryW=0,peakC=-Infinity
  for(let i=0;i<fieldC.length;i++) { boundaryW+=boundaryWk[i]*(fieldC[i]-ambientC); peakC=Math.max(peakC,fieldC[i]) }
  const accumulationW=Number.isFinite(dtS)?storedDeltaJ/dtS:0
  return {chipletC,chipletPeakC,peakC,boundaryW,accumulationW,energyResidualW:p.reduce((a,b)=>a+b,0)-boundaryW-accumulationW}
}

export function thermalState(model,ambientC=25) {
  finite(ambientC,'ambientC')
  return {fieldC:new Float64Array(model.n).fill(ambientC),timeS:0}
}

export function solveSteady(model,powersW,ambientC=25,run={}) {
  finite(ambientC,'ambientC')
  const opt=runOptions(run),q=source(model,powersW,opt.hotspots),sys=matrix(model,opt.coolingScale)
  const rhs=Float64Array.from(q.s,(x,i)=>x+sys.boundaryWk[i]*ambientC)
  const fieldC=sys.solve(rhs),summary=summarize(model,fieldC,q.p,sys.boundaryWk,ambientC)
  return {...summary,fieldC,iterations:1,coolingScale:opt.coolingScale}
}

const systems=new WeakMap()
function transientSystem(model,dtS,scale) {
  let cache=systems.get(model)
  if(!cache) systems.set(model,cache=new Map())
  const key=dtS+'|'+scale.join(',')
  if(!cache.has(key)) cache.set(key,matrix(model,scale,dtS))
  return cache.get(key)
}

export function thermalStep(model,state,powersW,dtS,ambientC=25,run={}) {
  finite(ambientC,'ambientC'); between(dtS,1e-9,1e6,'dtS')
  exact(run,['hotspots','coolingScale'],'step options')
  if(!state || !(state.fieldC instanceof Float64Array) || state.fieldC.length!==model.n || !Number.isFinite(state.timeS))
    throw new TypeError('Invalid thermal state')
  const opt=runOptions(run),q=source(model,powersW,opt.hotspots),sys=transientSystem(model,dtS,opt.coolingScale)
  const rhs=Float64Array.from(q.s,(x,i)=>x+sys.boundaryWk[i]*ambientC+model.capacityJk[i]*state.fieldC[i]/dtS)
  const next=sys.solve(rhs)
  let storedDeltaJ=0
  for(let i=0;i<model.n;i++) storedDeltaJ+=model.capacityJk[i]*(next[i]-state.fieldC[i])
  const summary=summarize(model,next,q.p,sys.boundaryWk,ambientC,storedDeltaJ,dtS)
  return {fieldC:next,timeS:state.timeS+dtS,...summary,steps:1}
}

export function simulateTransient(model,powersW,ambientC=25,run={}) {
  const opt=runOptions(run,true),dtS=opt.durationS/opt.steps
  let state
  if(opt.initialC===null) state=thermalState(model,ambientC)
  else if(Number.isFinite(opt.initialC)) state=thermalState(model,opt.initialC)
  else if(opt.initialC && opt.initialC.fieldC instanceof Float64Array && opt.initialC.fieldC.length===model.n)
    state={fieldC:Float64Array.from(opt.initialC.fieldC),timeS:finite(opt.initialC.timeS,'initial time')}
  else throw new TypeError('Invalid initialC')
  const history=[]
  for(let k=0;k<opt.steps;k++) {
    state=thermalStep(model,state,powersW,dtS,ambientC,{hotspots:opt.hotspots.out,coolingScale:opt.coolingScale})
    if(opt.recordEvery && ((k+1)%opt.recordEvery===0 || k+1===opt.steps)) history.push({timeS:state.timeS,chipletC:[...state.chipletC],peakC:state.peakC})
  }
  return {...state,steps:opt.steps,dtS,history}
}

export function packageTemperatures(powersW,ambientC=25,options={}) {
  exact(options,['model','hotspots','coolingScale'],'package options')
  const model=options.model??thermalModel()
  return solveSteady(model,powersW,ambientC,{hotspots:options.hotspots,coolingScale:options.coolingScale}).chipletC
}

