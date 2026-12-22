import { check, limit, network, vector, random, dcSolver, integrator, stored } from './network.mjs'

export const strategies=['sync','spread','bank','both']
export const pulseLimit=80
export const pulseStep=20
export const pulseSteps=1024
export const variantNames=['Compute A','Compute B','Memory','I/O','Bridge','Decap A','Decap B']

// One shared random draw for the 2×2 package, its two extra banks, and
// the switching trace. Delays never change delivered load charge.
export function pulseDesign(seed) {
  const u=random(seed),pick=(a,b)=>a+(b-a)*u()
  const base=[1.8,1.65,1.1,.95].map(x=>x*pick(.75,1.25))
  const swing=[2.55,2.15,1.45,1.35].map(x=>x*pick(.58,1.48))
  const caps=vector(4,()=>pick(14,32))
  caps.push(pick(28,85),pick(25,90),pick(25,90))
  const links=[{a:-1,b:4,r:pick(1.1,2.7),l:pick(3,17)}]
  for(let j=0;j<4;j++) links.push({a:4,b:j,r:pick(2.3,7),l:pick(6,32)})
  for(const [a,b] of [[0,1],[2,3],[0,2],[1,3]]) links.push({a,b,r:pick(2.6,9),l:pick(2,16)})
  for(const [a,b] of [[0,5],[1,6]]) links.push({a,b,r:pick(.8,12),l:pick(2,27)})
  const rise=20*(10+Math.floor(40*u())),hold=20*(30+Math.floor(115*u()))
  const period=20*(265+Math.floor(66*u()))
  const gap=20*(4+Math.floor(20*u()))
  return {seed,base,swing,caps,links,rise,hold,period,gap}
}

export function pulseNetwork(draw,bank) {
  return network(draw.caps.slice(0,bank?7:5),draw.links.slice(0,bank?11:9))
}

export function pulseLoad(draw,spread,t,out) {
  const {base,swing,rise,hold,period,gap}=draw
  for(let j=0;j<4;j++) {
    const local=t-400-(spread?j*gap:0)
    let f=0
    for(let k=0;k<3;k++) {
      const x=local-k*period
      if(x>0 && x<2*rise+hold) f+=Math.min(1,x/rise,(2*rise+hold-x)/rise)
    }
    out[j]=base[j]+swing[j]*f
  }
  return out
}

export function pulseRun(draw,strategy,options={}) {
  check(strategies.includes(strategy),'Unknown pulse strategy')
  const split=limit(options.split??1,1,32,'Step divisor',true)
  const h=pulseStep/split,steps=pulseSteps*split
  const spread=strategy==='spread'||strategy==='both'
  const net=pulseNetwork(draw,strategy==='bank'||strategy==='both')
  const {n,m,a,b,r,l,c}=net
  const load=new Float64Array(n),x=dcSolver(net)(pulseLoad(draw,spread,0,load))
  const advance=integrator(net,h)
  const samples=options.record?[{ps:0,drop:Array.from(x.d),branch:Array.from(x.i),load:Array.from(load)}]:null
  const priorD=x.d.slice(),priorI=x.i.slice(),residual=new Float64Array(n)
  let dc=Math.max(...x.d.slice(0,4)),peak=dc,site=x.d.indexOf(dc),when=0
  let min=Math.min(...x.d.slice(0,4)),above=0,kcl=0,kvl=0,energy=0,charge=0,loss=0,work=0
  const startEnergy=stored(net,x)
  for(let s=1;s<=steps;s++) {
    pulseLoad(draw,spread,(s-.5)*h,load)
    priorD.set(x.d);priorI.set(x.i)
    advance(x,load)
    let worst=-Infinity
    for(let j=0;j<n;j++) {
      const v=x.d[j]
      if(j<4) {
        if(v>peak) {peak=v;site=j;when=s*h}
        worst=Math.max(v,worst)
        min=Math.min(v,min)
      }
      charge+=h*load[j]
      work+=h*load[j]*(priorD[j]+v)/2
      residual[j]=c[j]*(v-priorD[j])/h-load[j]
    }
    if(worst>pulseLimit) above+=h
    for(let k=0;k<m;k++) {
      const mid=(x.i[k]+priorI[k])/2
      loss+=h*r[k]*mid**2
      residual[b[k]]+=mid
      if(a[k]>=0) residual[a[k]]-=mid
      const v=(x.d[b[k]]+priorD[b[k]]-(a[k]<0?0:x.d[a[k]]+priorD[a[k]]))/2
      kvl=Math.max(kvl,Math.abs(1000*l[k]*(x.i[k]-priorI[k])/h+r[k]*mid-v))
    }
    for(let j=0;j<n;j++) kcl=Math.max(kcl,Math.abs(residual[j]))
    if(samples) samples.push({ps:s*h,drop:Array.from(x.d),branch:Array.from(x.i),load:Array.from(pulseLoad(draw,spread,s*h,load))})
  }
  energy=Math.abs(stored(net,x)-startEnergy-work+loss)/Math.max(1,Math.abs(work)+loss)
  check(kcl<1e-8 && kvl<1e-7 && energy<1e-9 && Number.isFinite(peak),'Conservation failed at '+draw.seed+' '+strategy)
  return {strategy,dc,peak,site,when,min,above,kcl,kvl,energy,loss,work,charge,steps,samples}
}
