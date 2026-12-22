import { limit, vector, check, dcSolver } from './network.mjs'
import { pulseNetwork, pulseLoad, pulseSteps, pulseStep } from './pulse.mjs'
import { exactStep } from './enclosure.mjs'

export function orders(list=[0,1,2,3]) {
  if(!list.length) return [[]]
  return list.flatMap((v,i)=>orders(list.filter((_,k)=>i!==k)).map(rest=>[v,...rest]))
}
export function maxGap(draw) {
  const room=pulseSteps*pulseStep-400-2*draw.period-2*draw.rise-draw.hold
  return Math.floor(room/(3*pulseStep))*pulseStep
}
function offsets(draw,order,gap) {
  check(order.length===4 && [0,1,2,3].every(x=>order.includes(x)),'Port order')
  limit(gap,0,maxGap(draw),'Gap ps',true)
  check(gap%pulseStep===0,'Misaligned gap')
  return vector(4,i=>order.indexOf(i)*gap/pulseStep)
}
function initial(draw,bank) {
  const net=pulseNetwork(draw,bank)
  const dc=dcSolver(net)(pulseLoad(draw,false,0,new Float64Array(net.n)))
  return {net,dc,step:exactStep(net,pulseStep)}
}
export function replaySchedule(draw,bank,order,gap) {
  const delay=offsets(draw,order,gap)
  const {dc,step}=initial(draw,bank)
  const x=new Float64Array([...dc.d,...dc.i])
  const inputs=vector(pulseSteps+1,s=>pulseLoad(draw,false,s*pulseStep,Array(4)))
  let charge=0,prev=inputs[0]
  const samples=vector(pulseSteps+1,s=>{
    const load=delay.map((d,k)=>inputs[Math.max(0,s-d)][k])
    if(s) {
      step(x,prev,load)
      for(let k=0;k<4;k++) charge+=.5*pulseStep*(prev[k]+load[k])
    }
    prev=load
    return {ps:s*pulseStep,load,drop:Array.from(x.slice(0,4))}
  })
  const peak=samples.reduce((a,b)=>Math.max(a,...b.drop),-Infinity)
  return {peak,charge,samples}
}

// For a fixed network precompute each port's zero-state response. A legal
// shift is an integer translation, leaving both DC and total charge fixed.
export function responseBasis(draw,bank) {
  const {net,dc,step}=initial(draw,bank)
  const normal=vector(pulseSteps+1,i=>pulseLoad(draw,false,i*pulseStep,Array(4)))
  const response=vector(4,j=>{
    const traces=vector(4,()=>new Float64Array(pulseSteps+1))
    const x=new Float64Array(net.n+net.m)
    const u=new Float64Array(4),v=u.slice()
    for(let s=1;s<=pulseSteps;s++) {
      v[j]=normal[s][j]-draw.base[j]
      step(x,u,v)
      for(let k=0;k<4;k++) traces[k][s]=x[k]
      u[j]=v[j]
    }
    return traces
  })
  return {draw,bank,dc:dc.d,response}
}
export function scoreOrder(basis,order,gap) {
  const {draw,dc,response}=basis
  const [i,j,k,l]=offsets(draw,order,gap)
  let peak=-Infinity,site=0,when=0
  for(let q=0;q<4;q++) {
    const a=response[0][q],b=response[1][q],c=response[2][q],d=response[3][q]
    for(let s=0;s<=pulseSteps;s++) {
      const v=dc[q]+a[Math.max(0,s-i)]+b[Math.max(0,s-j)]+c[Math.max(0,s-k)]+d[Math.max(0,s-l)]
      if(v>peak) {peak=v;site=q;when=s*pulseStep}
    }
  }
  return {order,gap,peak,site,when}
}
export function searchSchedule(draw,bank=false,cap=480) {
  limit(cap,0,maxGap(draw),'Search range',true)
  const basis=responseBasis(draw,bank)
  const sorted=orders(),normal=scoreOrder(basis,sorted[0],0),all=[normal]
  for(let gap=pulseStep;gap<=cap;gap+=pulseStep) {
    for(const order of sorted) all.push(scoreOrder(basis,order,gap))
  }
  all.sort((a,b)=>a.peak-b.peak || a.gap-b.gap)
  const best=all[0],worst=all.at(-1)
  return {best,worst,normal,all,delta:normal.peak-best.peak}
}
