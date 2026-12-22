import { limit, vector, check } from './network.mjs'
import { pulseStep, pulseSteps } from './pulse.mjs'
import { validateProject, switches } from './project.mjs'

function pulseSource(draw,j,spread,drive) {
  const x=draw.base[j],y=x+draw.swing[j],r=draw.rise,d=draw.hold
  const pairs=[[0,x]]
  for(let k=0;k<3;k++) {
    const p=400+(spread?j*draw.gap:0)+draw.period*k
    if(p>pairs.at(-1)[0]) pairs.push([p,x])
    pairs.push([p+r,y],[p+r+d,y],[p+2*r+d,x])
  }
  if(pairs.at(-1)[0]<pulseStep*pulseSteps) pairs.push([pulseStep*pulseSteps,x])
  const lines=[`I${j} p${j} 0 DC ${x} AC ${j===drive?1:0} PWL(`]
  for(const [ps,a] of pairs) lines.push('+ '+ps+'p '+a.toExponential(15))
  lines.push('+ )')
  return lines
}
export function spiceDeck(project,stepPs=1) {
  validateProject(project)
  limit(stepPs,.05,20,'SPICE maximum step')
  const {draw,focus}=project,{bank,spread}=switches(project)
  const lines=[
    `DieGrid ${draw.seed} ${focus.strategy} 800mV four load ports`,
    '* Absolute node voltages in V. Compute drop as 1000*(0.8-V).',
    '* AC stimulus removes one ampere. Z in milliohms equals -1000*V.',
    '* Run ngspice -n -b from an empty directory for the two wrdata outputs.',
    'VDD supply 0 DC 0.8 AC 0',
    '.options method=trap maxord=2 reltol=1e-7 vntol=1e-10 abstol=1e-11'
  ]
  for(const [k,nf] of draw.caps.slice(0,bank?7:5).entries())
    lines.push(`C${k} p${k} 0 ${nf.toFixed(14)}n`)
  for(const [i,e] of draw.links.slice(0,bank?11:9).entries()) {
    const start=e.a===-1?'supply':'p'+e.a
    lines.push(`R${i} ${start} mid${i} ${e.r.toFixed(15)}m`,`L${i} mid${i} p${e.b} ${e.l.toFixed(14)}p`)
  }
  for(let i=0;i<4;i++) lines.push(...pulseSource(draw,i,spread,focus.drive))
  lines.push('.control','set wr_singlescale','set numdgt=15',
    `tran 20p 20480p 0 ${stepPs.toFixed(6)}p`,
    'wrdata diegrid_tran.txt v(p0) v(p1) v(p2) v(p3)',
    'ac dec 24 1meg 10gig','wrdata diegrid_ac.txt v(p0) v(p1) v(p2) v(p3)',
    'quit','.endc','.end')
  return lines.join('\n')+'\n'
}
export function loadSpice(text,columns) {
  check(typeof text==='string' && text.length>0 && text.length<100000000,'Expected wrdata text')
  const lines=text.trim().split(/\r?\n/)
  let prev=-Infinity
  return lines.map(s=>{
    const row=s.trim().split(/\s+/).map(Number)
    check(row.length===columns && row.every(Number.isFinite) && row[0]>prev,'Expected ordered wrdata columns')
    prev=row[0]
    return row
  })
}
export function interpolateSpice(rows,ps) {
  const time=ps*1e-12
  check(rows[0][0]<=time+1e-20 && time<=rows.at(-1)[0]+1e-20,'Outside trace')
  let a=0,b=rows.length-1
  while(b>a+1) {
    const k=(a+b)>>1
    if(rows[k][0]<=time) a=k
    else b=k
  }
  const u=rows[a],v=rows[b],f=Math.max(0,Math.min(1,(time-u[0])/(v[0]-u[0])))
  return vector(4,i=>1000*(.8-u[i+1]-f*(v[i+1]-u[i+1])))
}
