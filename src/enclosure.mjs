import { limit, check, dcSolver, vector } from './network.mjs'
import { pulseNetwork, pulseStep, pulseSteps, pulseLoad, strategies, pulseLimit } from './pulse.mjs'

// Scaling and squaring for the small augmented system. Use dimensionless
// local time in [0,1], constant input slope, and a matrix infinity norm
// no greater than 1/2 for the Taylor polynomial.
function product(a,b,n) {
  const y=new Float64Array(n*n)
  for(let i=0;i<n;i++) for(let k=0;k<n;k++) {
    const x=a[i*n+k]
    if(!x) continue
    for(let j=0;j<n;j++) y[i*n+j]+=x*b[k*n+j]
  }
  return y
}
export function exponential(matrix,n) {
  check(matrix.length===n*n && n>0,'Matrix dimensions')
  let norm=0
  for(let i=0;i<n;i++) {
    let sum=0
    for(let j=0;j<n;j++) sum+=Math.abs(matrix[i*n+j])
    norm=Math.max(norm,sum)
  }
  const count=Math.max(0,Math.ceil(Math.log2(2*norm)))
  check(Number.isFinite(count) && count<=35,'Extreme matrix norm')
  const scaled=Float64Array.from(matrix,x=>x*2**(-count))
  let E=new Float64Array(n*n)
  for(let k=0;k<n;k++) E[k*n+k]=1
  let term=E.slice()
  for(let j=1;j<=16;j++) {
    term=product(term,scaled,n)
    for(let k=0;k<n*n;k++) E[k]+=term[k]/=j
  }
  for(let j=0;j<count;j++) E=product(E,E,n)
  return E
}

// The first four nodes carry all external loads. Appended states are
// current at the left endpoint, then current change across the interval.
export function exactStep(net,h) {
  const {n,m,a,b,r,c,l}=net,size=n+m,q=size+8
  check(n>=4 && l.every(v=>v>0),'Step response requires four ports and positive L')
  limit(h,.0001,100000,'Step ps')
  const A=new Float64Array(q*q)
  for(let j=0;j<4;j++) {
    A[j*q+size+j]=h/c[j]
    A[(size+j)*q+size+4+j]=1
  }
  for(let k=0;k<m;k++) {
    const j=n+k
    A[b[k]*q+j]=-h/c[b[k]]
    A[j*q+b[k]]=h/(1000*l[k])
    A[j*q+j]=-r[k]*A[j*q+b[k]]
    if(a[k]>=0) {
      A[a[k]*q+j]=h/c[a[k]]
      A[j*q+a[k]]=-A[j*q+b[k]]
    }
  }
  const E=exponential(A,q)
  const tmp=new Float64Array(size)
  return (x,u,v)=>{
    for(let i=0;i<size;i++) {
      const row=i*q
      let t=0
      for(let j=0;j<size;j++) t+=E[row+j]*x[j]
      for(let j=0;j<4;j++) t+=E[row+size+j]*u[j]+E[row+size+4+j]*(v[j]-u[j])
      tmp[i]=t
    }
    x.set(tmp)
    return x
  }
}

// For affine loading x'' evolves as an unforced network. The weighted
// norm of x'' cannot increase, since the only power term is -Σ R i''².
function slope(net,x,u,y) {
  const {n,m,a,b,c,r,l}=net
  for(let j=0;j<n;j++) y[j]=j<4?u[j]:0
  for(let k=0;k<m;k++) {
    const i=x[n+k]
    y[b[k]]-=i
    if(a[k]>=0) y[a[k]]+=i
    y[n+k]=(x[b[k]]-(a[k]<0?0:x[a[k]])-r[k]*i)/(1000*l[k])
  }
  for(let j=0;j<n;j++) y[j]/=c[j]
}
function curvature(net,x,load,next,h,first,second,du) {
  for(let j=0;j<4;j++) du[j]=(next[j]-load[j])/h
  slope(net,x,load,first)
  slope(net,first,du,second)
  let weight=0
  for(let j=0;j<net.n;j++) weight+=net.c[j]*second[j]**2
  for(let k=0;k<net.m;k++) weight+=1000*net.l[k]*second[net.n+k]**2
  return Math.sqrt(weight)
}

// Maximum of the line interpolating y0,y1 plus M t(h-t)/2.
export function arcBound(y0,y1,mhh) {
  const d=y1-y0
  if(2*Math.abs(d)>=mhh) return Math.max(y0,y1)
  return y0+(d+mhh/2)**2/(2*mhh)
}

export function peakBounds(draw,strategy,{split=1,record=false}={}) {
  check(strategies.includes(strategy),'Unknown strategy')
  limit(split,1,128,'Step divisor',true)
  check([draw.period,draw.gap,draw.hold,draw.rise].every(x=>Number.isInteger(x/pulseStep)),
    'All pulse knots must align to the base grid')
  const h=pulseStep/split,steps=pulseSteps*split
  const net=pulseNetwork(draw,strategy==='bank'||strategy==='both')
  const spread=strategy==='spread'||strategy==='both'
  const step=exactStep(net,h)
  let u=new Float64Array(net.n),v=u.slice()
  pulseLoad(draw,spread,0,u)
  const start=dcSolver(net)(u),x=new Float64Array([...start.d,...start.i])
  const first=x.slice(),second=x.slice(),du=new Float64Array(4)
  const scale=vector(4,j=>h*h/Math.sqrt(net.c[j]))
  const traces=record?vector(4,()=>new Float64Array(steps+1)):null
  const arcs=record?vector(4,()=>new Float64Array(steps)):null
  let upper=-Infinity,lower=-Infinity,when=0,site=0,arcSite=0,arcStart=0
  const prior=new Float64Array(4)
  for(let j=0;j<4;j++) {
    if(record) traces[j][0]=x[j]
    if(x[j]>lower) {lower=x[j];site=j}
  }
  for(let s=1;s<=steps;s++) {
    pulseLoad(draw,spread,s*h,v)
    for(let j=0;j<4;j++) prior[j]=x[j]
    const norm=curvature(net,x,u,v,h,first,second,du)
    step(x,u,v)
    for(let j=0;j<4;j++) {
      const hi=arcBound(prior[j],x[j],scale[j]*norm)
      if(hi>upper) {upper=hi;arcSite=j;arcStart=(s-1)*h}
      if(x[j]>lower) {lower=x[j];site=j;when=s*h}
      if(record) {traces[j][s]=x[j];arcs[j][s-1]=hi}
    }
    const temp=u;u=v;v=temp
  }
  check(Number.isFinite(upper) && upper>=lower,'Nonfinite enclosure')
  return {strategy,h,steps,lower,upper,gap:upper-lower,site,when,arcSite,arcStart,traces,arcs}
}
export function decide(bounds,mv=pulseLimit) {
  limit(mv,0,5000,'Limit mV')
  return bounds.lower>mv?'fail':bounds.upper<=mv?'pass':'open'
}
export function refinePeak(draw,strategy,mv=pulseLimit,maxSplit=32) {
  check([1,2,4,8,16,32,64,128].includes(maxSplit),'Expected a power-of-two divisor')
  const history=[]
  let decision='open'
  for(let split=1;split<=maxSplit && decision==='open';split*=2) {
    const q=peakBounds(draw,strategy,{split})
    history.push(q)
    decision=decide(q,mv)
  }
  return {decision,history,last:history.at(-1)}
}
