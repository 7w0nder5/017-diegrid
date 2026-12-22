import { check, vector, limit, dcSolver } from './network.mjs'
import { pulseStep, pulseSteps, pulseNetwork, pulseLoad, strategies } from './pulse.mjs'
import { impedance } from './impedance.mjs'
import { exactStep } from './enclosure.mjs'

const T=pulseStep*pulseSteps
const tau=2*Math.PI
function sinc(x) {return x===0?1:Math.sin(x)/x}
const pair=(re,im)=>({re,im,mag:Math.hypot(re,im),deg:Math.atan2(im,re)*180/Math.PI})
function multiply(z,re,im) {return pair(z.re*re-z.im*im,z.im*re+z.re*im)}

// Fourier coefficient on the entire observed window. A trapezoid is a
// convolution of two rectangles with widths rise and rise+hold.
export function pulseCoefficient(draw,spread,k,port) {
  limit(port,0,3,'Drive',true)
  limit(k,0,8192,'Harmonic',true)
  const width=draw.hold+draw.rise
  const center=400+(spread?port*draw.gap:0)+.5*(width+draw.rise)
  const w=tau*k/T
  const a=draw.swing[port]*width/T*sinc(w*draw.rise/2)*sinc(w*width/2)
  let x=k===0?draw.base[port]:0,y=0
  for(let j=0;j<3;j++) {
    const phase=w*(center+j*draw.period)
    x+=a*Math.cos(phase)
    y-=a*Math.sin(phase)
  }
  return pair(x,y)
}
function terminalChange(draw,net,spread) {
  const x0=dcSolver(net)(pulseLoad(draw,spread,0,new Float64Array(net.n)))
  const start=new Float64Array([...x0.d,...x0.i])
  const x=start.slice(),step=exactStep(net,pulseStep)
  let u=new Float64Array(net.n),v=u.slice()
  pulseLoad(draw,spread,0,u)
  for(let s=1;s<=pulseSteps;s++) {
    step(x,u,pulseLoad(draw,spread,s*pulseStep,v))
    const tmp=u;u=v;v=tmp
  }
  return x.map((value,j)=>value-start[j])
}

// Integration by parts leaves a nonzero endpoint term whenever the plate
// is still ringing at the end of the window. Include both d and i jumps.
function correction(net,row,w,jump) {
  const {n,m,c,a,b,r,l}=net
  const x=c.map((v,j)=>-v*jump[j]/T),y=new Float64Array(n)
  for(let k=0;k<m;k++) {
    const L=1000*l[k],xl=w*L
    const t=L*jump[n+k]/T/(r[k]**2+xl**2),u=t*r[k],v=-t*xl
    x[b[k]]+=u;y[b[k]]+=v
    if(a[k]>=0) {x[a[k]]-=u;y[a[k]]-=v}
  }
  let re=0,im=0
  for(let i=0;i<n;i++) {
    const term=multiply(row[i],x[i],y[i])
    re+=term.re;im+=term.im
  }
  return pair(re,im)
}
export function harmonics(draw,strategy,port,count=128) {
  check(strategies.includes(strategy),'Unknown spectrum strategy')
  limit(port,0,3,'Receiver',true)
  limit(count,1,4096,'Harmonics',true)
  const spread=strategy==='both'||strategy==='spread'
  const net=pulseNetwork(draw,strategy==='bank'||strategy==='both')
  check([draw.period,draw.gap,draw.hold,draw.rise].every(x=>Number.isInteger(x/pulseStep)),'Misaligned load')
  check(400+3*draw.gap+2*draw.period+draw.hold+2*draw.rise<=T,'Pulse outside window')
  const jump=terminalChange(draw,net,spread)
  const terms=vector(count+1,k=>{
    const mhz=k*1e6/T
    const row=impedance(net,mhz,net.n)[port]
    const inputs=vector(4,j=>pulseCoefficient(draw,spread,k,j))
    const paths=inputs.map((u,j)=>multiply(row[j],u.re,u.im))
    const periodic=pair(paths.reduce((s,v)=>s+v.re,0),paths.reduce((s,v)=>s+v.im,0))
    const edge=correction(net,row,tau*k/T,jump)
    const full=pair(periodic.re+edge.re,periodic.im+edge.im)
    return {k,mhz,inputs,paths,periodic,edge,full}
  })
  const strongest=terms.slice(1).reduce((a,b)=>a.full.mag>=b.full.mag?a:b)
  // At both endpoints the load equals the same base current.
  let slopeJump=0
  for(let i=0;i<net.m;i++) {
    if(net.a[i]===port) slopeJump+=jump[net.n+i]/net.c[port]
    if(net.b[i]===port) slopeJump-=jump[net.n+i]/net.c[port]
  }
  return {terms,port,stepMHz:1e6/T,change:jump[port],slopeJump,strongest}
}

// Remove both endpoint jumps with zero-mean Bernoulli polynomials before
// truncation. Restore the linear and quadratic terms in the time domain.
export function synthesize(data,ps,count=data.terms.length-1,correct=true) {
  limit(ps,0,T,'Time')
  limit(count,0,data.terms.length-1,'Harmonic cut',true)
  const key=correct?'full':'periodic',u=ps/T
  let v=data.terms[0][key].re+(correct?data.change*(u-.5):0)
  if(correct) v+=.5*T*data.slopeJump*(u*u-u+1/6)
  for(let k=1;k<=count;k++) {
    const z=data.terms[k][key],p=tau*k*u
    const im=z.im-(correct?data.change/(tau*k):0)
    const re=z.re-(correct?T*data.slopeJump/(tau*k)**2:0)
    v+=2*(re*Math.cos(p)-im*Math.sin(p))
  }
  return v
}
