import { check, limit, factor, random, vector } from './network.mjs'
import { pulseNetwork } from './pulse.mjs'
import { impedance } from './impedance.mjs'

export const parameters=['Cdie','Rfeed','Lfeed','Cbank','ESR','ESL']
export const demoTarget=[1.12,1.18,.91,.86,1.31,1.18]
const count=parameters.length
export function scaledDesign(draw,scale) {
  check(scale.length===count,'Parameter count')
  for(const v of scale) limit(v,.25,4,'Scale')
  const [die,r,l,bank,esr,esl]=scale
  const d=structuredClone(draw)
  for(let i=0;i<4;i++) d.caps[i]*=die
  d.links[0].r*=r
  d.links[0].l*=l
  for(let j=0;j<2;j++) {
    d.caps[5+j]*=bank
    d.links[9+j].r*=esr
    d.links[9+j].l*=esl
  }
  return d
}
export function measurementDemo(draw,{seed=117,noise=.008,scale=demoTarget,points=36}={}) {
  const n=pulseNetwork(scaledDesign(draw,scale),true)
  const rng=random(seed),rows=[]
  const gaussian=()=>Math.sqrt(-2*Math.log(rng()))*Math.cos(2*Math.PI*rng())
  limit(noise,0,2,'Noise mΩ')
  limit(points,10,256,'Sweep steps',true)
  for(let i=0;i<points;i++) {
    const mhz=Number((5*320**(i/(points-1))).toFixed(6))
    const Z=impedance(n,mhz)
    for(const [sense,drive] of [[0,0],[1,1],[2,3],[3,0]]) {
      const z=Z[sense][drive]
      rows.push({sense,drive,mhz,re:z.re+noise*gaussian(),im:z.im+noise*gaussian()})
    }
  }
  return rows
}

// dZ = -Z (dY) Z. A branch stamp is rank one. No conjugation is
// applied to the reciprocal complex-symmetric network in this derivative.
export function sensitivity(net,Z,mhz,sense,drive) {
  const re=new Float64Array(count),im=re.slice()
  const w=2*Math.PI*mhz*1e-6
  function add(k,x,y,u,v,g,h) {
    const a=x*u-y*v,b=x*v+y*u
    re[k]+=a*g-b*h
    im[k]+=a*h+b*g
  }
  for(const i of [0,1,2,3,5,6]) {
    const a=Z[sense][i],b=Z[i][drive]
    add(i<4?0:3,a.re,a.im,b.re,b.im,0,-w*net.c[i])
  }
  for(const i of [0,9,10]) {
    const a=net.a[i],b=net.b[i],r=net.r[i],l=1000*w*net.l[i]
    const x=Z[sense][b].re-(a<0?0:Z[sense][a].re),y=Z[sense][b].im-(a<0?0:Z[sense][a].im)
    const u=Z[b][drive].re-(a<0?0:Z[a][drive].re),v=Z[b][drive].im-(a<0?0:Z[a][drive].im)
    const d=(r*r+l*l)**2,g=(r*r-l*l)/d,h=-2*r*l/d
    add(i?4:1,x,y,u,v,g*r,h*r)
    add(i?5:2,x,y,u,v,-h*l,g*l)
  }
  return {re,im}
}
function assess(draw,rows,hold,scales) {
  const net=pulseNetwork(scaledDesign(draw,scales),true)
  let sse=0,other=0,n=0,m=0
  const h=new Float64Array(count*count),g=new Float64Array(count),cache=new Map()
  const predicted=[]
  for(const {mhz,sense,drive,re,im} of rows) {
    if(!cache.has(mhz)) cache.set(mhz,impedance(net,mhz,net.n))
    const Z=cache.get(mhz),q=Z[sense][drive],x=q.re-re,y=q.im-im
    const error=x*x+y*y
    const test=hold.has(mhz)
    predicted.push({mhz,sense,drive,measured:Math.hypot(re,im),expected:q.mag,error:Math.sqrt(error),test})
    if(test) {other+=error;m++;continue}
    sse+=error;n++
    const j=sensitivity(net,Z,mhz,sense,drive)
    for(let a=0;a<count;a++) {
      g[a]+=j.re[a]*x+j.im[a]*y
      for(let b=0;b<count;b++) h[a*count+b]+=j.re[a]*j.re[b]+j.im[a]*j.im[b]
    }
  }
  return {sse,n,m,h,g,rmse:Math.sqrt(sse/n),testRmse:Math.sqrt(other/m),predicted}
}

// Jacobi rotations for eigenvalues of the small real Gram matrix.
function singularValues(gram) {
  const a=gram.slice()
  for(let iter=0;iter<256;iter++) {
    let p=0,q=0,largest=0
    for(let i=0;i<count;i++) for(let j=i+1;j<count;j++) {
      const v=Math.abs(a[count*i+j])
      if(v>largest) {p=i;q=j;largest=v}
    }
    if(largest<1e-20) break
    const pp=p*(count+1),qq=q*(count+1),pq=p*count+q
    const angle=Math.atan2(2*a[pq],a[qq]-a[pp])/2,s=Math.sin(angle),c=Math.cos(angle)
    const left=c*c*a[pp]-2*s*c*a[pq]+s*s*a[qq]
    const right=s*s*a[pp]+2*s*c*a[pq]+c*c*a[qq]
    for(let j=0;j<count;j++) if(j!==p && j!==q) {
      const u=a[p*count+j],v=a[q*count+j]
      a[p*count+j]=a[j*count+p]=c*u-s*v
      a[q*count+j]=a[j*count+q]=s*u+c*v
    }
    a[pp]=left;a[qq]=right
    a[pq]=a[q*count+p]=0
  }
  return vector(count,i=>Math.sqrt(Math.max(0,a[i*(count+1)]))).sort((x,y)=>y-x)
}
export function identify(draw,rows,{iterations=36}={}) {
  limit(iterations,1,120,'LM iterations',true)
  check(Array.isArray(rows) && rows.length>=10 && rows.length<=2048,'Expected 10 to 2048 impedance rows')
  const frequencies=Array.from(new Set(rows.map(r=>r.mhz))).sort((a,b)=>a-b)
  check(frequencies.length>=5,'Need five or more different frequencies')
  const hold=new Set(frequencies.filter((_,i)=>i%5===4))
  let lambda=.001,scales=Array(count).fill(1),v=assess(draw,rows,hold,scales)
  const initial=v.rmse,initialTest=v.testRmse,history=[v.rmse]
  let converged=false,rejected=0
  for(let iter=0;iter<iterations;iter++) {
    const a=v.h.slice()
    for(let j=0;j<count;j++) a[j*(count+1)]+=lambda*Math.max(a[j*(count+1)],1e-8)
    const step=factor(a,count)(v.g.map(x=>-x))
    const next=scales.map((x,i)=>Math.min(4,Math.max(.25,x*Math.exp(step[i]))))
    if(Math.max(...step.map(Math.abs))<1e-9) {converged=true;break}
    const proposal=assess(draw,rows,hold,next)
    if(proposal.sse<v.sse) {
      const diff=v.sse-proposal.sse
      scales=next
      v=proposal
      history.push(v.rmse)
      lambda=Math.max(1e-12,lambda*.25)
      if(diff<1e-13*Math.max(1,v.sse)) {converged=true;break}
    } else {
      lambda*=8;rejected++
      if(lambda>1e12) break
    }
  }
  const singular=singularValues(v.h),rank=singular.filter(s=>s>1e-7*singular[0]).length
  const bounded=scales.some(x=>x===.25||x===4)
  check([...singular,v.rmse,v.testRmse].every(Number.isFinite),'Nonfinite fit')
  return {scales,initial,initialTest,history,rank,bounded,singular,converged,rejected,training:v.n,testing:v.m,
    rmse:v.rmse,testRmse:v.testRmse,predicted:v.predicted,design:scaledDesign(draw,scales)}
}
