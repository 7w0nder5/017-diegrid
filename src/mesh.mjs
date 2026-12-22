import { check, limit, vector, factor } from './network.mjs'

// Row-major square copper plate with insulated edges. Positive loads draw
// current from contacts tied to a common ideal supply. No implicit ground.
export const meshDefaults=Object.freeze({
  size:16,sheet:1.65,contact:3.2,alpha:.0039,
  pads:Object.freeze([0,2,5,7,8,10,13,15]),
  currents:Object.freeze([24,21,14,9]),temperature:Object.freeze([25,25,25,25]),
  hotspots:Object.freeze([])
})
export function fourValues(v,lo,hi,name) {
  check((Array.isArray(v)||v instanceof Float64Array) && v.length===4,'Expected four '+name)
  return Array.from(v,t=>limit(t,lo,hi,name))
}
export function contacts(pads,min=1) {
  check(Array.isArray(pads) && pads.length>=min && pads.length<=16 && new Set(pads).size===pads.length,'Contact selection')
  return Array.from(pads,p=>limit(p,0,15,'Pad index',true))
}
function deposit(size,q,peaks,load) {
  const remaining=[1,1,1,1]
  check(Array.isArray(peaks) && peaks.length<=64,'Hotspots')
  for(const p of peaks) {
    check(p && Object.keys(p).length===4,'Hotspot fields')
    const k=limit(p.chiplet,0,3,'Hotspot chiplet',true)
    const f=limit(p.fraction,0,1,'Fraction')
    remaining[k]-=f
    check(remaining[k]>=-1e-12,'Excess hotspot share')
    const offset=v=>Math.min(size/2-1,Math.floor(limit(v,0,1,'Hotspot position')*size/2))
    const i=((k>=2?size/2:0)+offset(p.y))*size+(k%2)*size/2+offset(p.x)
    load[i]+=f*q[k]
  }
  for(let i=0;i<load.length;i++) {
    const k=(i%size>=size/2?1:0)+(i>=size*size/2?2:0)
    load[i]+=4*Math.max(0,remaining[k])*q[k]/(size*size)
  }
}

export function plate(options={}) {
  check(options && typeof options==='object' && Object.keys(options).every(k=>Object.hasOwn(meshDefaults,k)),'Mesh fields')
  const {size,sheet,contact,alpha,pads,currents,temperature,hotspots}={...meshDefaults,...options}
  limit(size,8,48,'Grid side',true)
  check(size%4===0,'Side must be divisible by four')
  contacts(pads)
  limit(sheet,.01,50,'Sheet mΩ/sq')
  limit(contact,.01,100,'Contact mΩ')
  limit(alpha,0,.008,'Resistance coefficient')
  const amps=fourValues(currents,0,200,'Currents')
  const scale=fourValues(temperature,-40,400,'Temperatures').map(t=>1+alpha*(t-25))
  const n=size*size,load=new Float64Array(n)
  deposit(size,amps,hotspots,load)
  const edges=[],region=Int8Array.from({length:n},(_,i)=>(i>=n/2?2:0)+(i%size>=size/2?1:0))
  for(let i=0;i<n;i++) {
    const add=j=>edges.push([j,i,sheet*(scale[region[i]]+scale[region[j]])*.5])
    if(i>=size) add(i-size)
    if(i%size) add(i-1)
  }
  const near=Math.floor((size-1)/8),far=Math.floor(3*(size-1)/8)
  const coords=[near,far,size-1-far,size-1-near]
  const at=vector(16,j=>coords[j%4]+size*coords[j>>2])
  const via=at.map(i=>contact*scale[region[i]])
  return {n,size,load,region,edges,at,via,pads:pads.slice(),amps}
}

// Compact Cholesky with lower bandwidth equal to row width. Lock vertex
// zero only to construct Green columns of a floating sheet.
export function sheetSolver(p,pads=p.pads,lock=false) {
  const {n,size,at,edges,via}=p,w=size+1
  const A=new Float64Array(n*w)
  for(const [i,j,r] of edges) {
    const g=1/r
    A[i*w]+=g
    A[j*w]+=g
    if(!lock || i!==0) A[j*w+j-i]-=g
  }
  if(lock) A[0]=1
  else for(const k of contacts(pads)) A[at[k]*w]+=1/via[k]
  for(let i=0;i<n;i++) {
    const start=Math.max(0,i-size)
    for(let j=start;j<=i;j++) {
      const ix=i*w+i-j
      let v=A[ix]
      for(let k=start;k<j;k++) v-=A[i*w+i-k]*A[j*w+j-k]
      if(i===j) {
        check(v>0 && Number.isFinite(v),'Singular sheet')
        A[ix]=Math.sqrt(v)
      } else A[ix]=v/A[j*w]
    }
  }
  return rhs=>{
    check(rhs.length===n && rhs.every(Number.isFinite),'Mesh RHS')
    const u=Float64Array.from(rhs)
    if(lock) u[0]=0
    for(let i=0;i<n;i++) {
      let v=u[i]
      for(let j=1;j<=size && j<=i;j++) v-=A[i*w+j]*u[i-j]
      u[i]=v/A[i*w]
    }
    for(let i=n-1;i>=0;i--) {
      let v=u[i]
      for(let j=1;j<=size && j+i<n;j++) v-=A[(i+j)*w+j]*u[i+j]
      u[i]=v/A[i*w]
    }
    return u
  }
}
export function meshResult(p,pads,drop) {
  const {load,region,at,via,edges,n}=p
  const viaA=new Float64Array(16),residual=load.slice(),chipLoss=[0,0,0,0]
  const maxDrop=[-Infinity,-Infinity,-Infinity,-Infinity],minDrop=maxDrop.map(()=>Infinity),delivered=[0,0,0,0]
  let supply=0,heat=0,peak=-Infinity,site=0,contactLoss=0,kcl=0
  for(const k of pads) {
    const i=at[k],u=drop[i]/via[k],mw=drop[i]*u
    viaA[k]=u
    residual[i]-=u
    contactLoss+=mw
    chipLoss[region[i]]+=mw
  }
  for(let i=0;i<n;i++) {
    const k=region[i]
    supply+=load[i]*drop[i]
    delivered[k]+=load[i]*(800-drop[i])*.001
    maxDrop[k]=Math.max(maxDrop[k],drop[i])
    minDrop[k]=Math.min(minDrop[k],drop[i])
    if(drop[i]>peak) {peak=drop[i];site=i}
  }
  const current=new Float64Array(edges.length)
  for(let k=0;k<edges.length;k++) {
    const [i,j,r]=edges[k],u=(drop[j]-drop[i])/r,mw=r*u*u
    current[k]=u
    residual[i]+=u;residual[j]-=u
    heat+=mw
    chipLoss[region[i]]+=.5*mw
    chipLoss[region[j]]+=.5*mw
  }
  for(const x of residual) kcl=Math.max(kcl,Math.abs(x))
  const powerResidual=Math.abs(supply-contactLoss-heat)/Math.max(1,supply)
  check(kcl<1e-7 && powerResidual<1e-8,'Mesh balance error')
  return {drop,viaA,current,peak,site,chipLoss,delivered,maxDrop,minDrop,kcl,powerResidual,
    sheetLoss:heat,contactLoss,loss:heat+contactLoss}
}
export function solveMesh(p,pads=p.pads) {
  return meshResult(p,pads,sheetSolver(p,pads)(p.load))
}

export function sheetBasis(p) {
  const solve=sheetSolver(p,[],true)
  const columns=p.at.map(i=>{
    const rhs=new Float64Array(p.n)
    rhs[i]=1
    return solve(rhs)
  })
  return {p,columns,base:solve(p.load),amps:p.load.reduce((a,b)=>a+b,0)}
}

// Recover the common offset from Σ i = Σ load. Projecting the inverse
// eliminates that offset and allows a single contact to be removed exactly.
export function analyzePads(basis,selection,{fields=false,outages=true}={}) {
  const pads=contacts(selection,outages?2:1),m=pads.length
  const {p,columns,base,amps}=basis,{at,via,n}=p
  const A=new Float64Array(m*m)
  for(let j=0;j<m;j++) for(let i=0;i<m;i++)
    A[j*m+i]=columns[pads[i]][at[pads[j]]]+(i===j?via[pads[i]]:0)
  const solve=factor(A,m)
  const z=solve(new Float64Array(m).fill(1)),y=solve(Float64Array.from(pads,k=>base[at[k]]))
  const total=z.reduce((a,b)=>a+b,0)
  const offset=(amps-y.reduce((a,b)=>a+b,0))/total
  const currents=y.map((v,i)=>v+z[i]*offset)
  const drop=base.map(v=>v+offset)
  for(let j=0;j<m;j++) {
    const col=columns[pads[j]],u=currents[j]
    for(let i=0;i<n;i++) drop[i]-=u*col[i]
  }
  let peak=-Infinity
  for(let i=0;i<n;i++) peak=Math.max(peak,drop[i])
  const faults=[]
  let worst=peak,missing=null
  if(outages) {
    const perturb=new Float64Array(n)
    for(let k=0;k<m;k++) {
      const column=new Float64Array(m)
      column[k]=1
      solve(column)
      for(let j=0;j<m;j++) column[j]-=z[j]*z[k]/total
      check(column[k]>0,'Last contact removal')
      const t=currents[k]/column[k]
      perturb.fill(z[k]/total*t)
      for(let j=0;j<m;j++) {
        const col=columns[pads[j]],q=column[j]*t
        for(let i=0;i<n;i++) perturb[i]+=q*col[i]
      }
      let high=-Infinity,site=0
      for(let i=0;i<n;i++) {
        const v=drop[i]+perturb[i]
        if(v>high) {high=v;site=i}
      }
      faults.push({pad:pads[k],peak:high,site,drop:fields?drop.map((v,i)=>v+perturb[i]):null})
      if(high>worst) {worst=high;missing=pads[k]}
    }
  }
  return {pads,peak,worst,missing,faults,currents,drop:fields?drop:null}
}
export function enumeratePads(p,budget,progress) {
  limit(budget,2,16,'Pad count',true)
  const basis=sheetBasis(p),selection=[],ranking=[]
  function visit(first) {
    if(selection.length===budget) {
      const {pads,peak,worst,missing}=analyzePads(basis,selection)
      ranking.push({pads,peak,worst,missing})
      if(progress && ranking.length%1000===0) progress(ranking.length)
      return
    }
    for(let i=first;i<=16-budget+selection.length;i++) {
      selection.push(i)
      visit(i+1)
      selection.pop()
    }
  }
  visit(0)
  ranking.sort((a,b)=>a.peak-b.peak||a.worst-b.worst)
  let best=Infinity
  const frontier=ranking.filter(r=>{
    if(r.worst>=best) return false
    best=r.worst
    return true
  })
  return {budget,count:ranking.length,nominal:ranking[0],robust:frontier.at(-1),frontier,ranking}
}
