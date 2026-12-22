import { check, limit, vector, dcSolver } from './network.mjs'
import { pulseNetwork } from './pulse.mjs'
import { exactStep } from './enclosure.mjs'

export const currentHeader='ps,A0,A1,A2,A3'
export const impedanceHeader='MHz,sense,drive,re_mOhm,im_mOhm'

export function csvNumbers(text,header,min,max) {
  check(typeof text==='string' && text.length<=2000000,'Expected numeric CSV up to 2 MB')
  const lines=text.replace(/^\uFEFF/,'').replaceAll('\r\n','\n').replace(/\n$/,'').split('\n')
  check(lines.shift()===header,'Expected exact header '+header)
  limit(lines.length,min,max,'Rows',true)
  const width=header.split(',').length
  return lines.map((line,i)=>{
    const values=line.split(',')
    check(values.length===width,'Column count on line '+(i+2))
    return values.map(x=>{
      check(x.length<=32 && /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(x) && Number.isFinite(+x),
        'Expected decimal on line '+(i+2))
      return Number(x)
    })
  })
}
export function encodeRows(header,rows) {
  const width=header.split(',').length
  return header+'\n'+rows.map(row=>{
    check(row.length===width && row.every(Number.isFinite),'CSV requires finite numeric rows')
    return row.join(',')
  }).join('\n')+'\n'
}
export function parseCurrents(text) {
  const rows=csvNumbers(text,currentHeader,2,16385)
  const dt=limit(rows[1][0],1,200,'Step in ps',true)
  rows.forEach(([time,...loads],i)=>{
    check(time===dt*i,'Uniform time grid from 0 ps required')
    for(const v of loads) limit(v,0,25,'Load A')
  })
  return {dt,rows}
}
export function replayCurrents(draw,bank,text) {
  const {dt,rows}=parseCurrents(text)
  const net=pulseNetwork(draw,bank),step=exactStep(net,dt)
  const u=new Float64Array(net.n)
  u.set(rows[0].slice(1))
  const start=dcSolver(net)(u)
  const x=new Float64Array([...start.d,...start.i])
  let peak=-Infinity,when=0,site=0,charge=0,prev
  const samples=rows.map(([ps,...load],i)=>{
    if(i) {
      step(x,prev,load)
      for(let j=0;j<4;j++) charge+=dt*(prev[j]+load[j])*.5
    }
    for(let j=0;j<4;j++) if(x[j]>peak) {peak=x[j];site=j;when=ps}
    prev=load
    return {ps,load,drop:Array.from(x.slice(0,4)),branch:Array.from(x.slice(net.n))}
  })
  return {dt,peak,site,when,charge,samples}
}
export function currentCsv(samples) {
  return encodeRows(currentHeader,samples.map(q=>[q.ps,...q.load.slice(0,4)]))
}
export function waveformCsv(samples) {
  return encodeRows(currentHeader+',drop0_mV,drop1_mV,drop2_mV,drop3_mV',
    samples.map(q=>[q.ps,...q.load.slice(0,4),...q.drop.slice(0,4)]))
}
export function parseMeasurements(text) {
  const rows=csvNumbers(text,impedanceHeader,10,2048)
  const seen=new Set()
  const data=rows.map(([mhz,sense,drive,re,im])=>{
    limit(mhz,0,5000,'MHz')
    limit(sense,0,3,'Sense',true);limit(drive,0,3,'Drive',true)
    limit(re,-1e5,1e5,'Real mΩ');limit(im,-1e5,1e5,'Imaginary mΩ')
    const id=[mhz,sense,drive].join(',')
    check(!seen.has(id),'Duplicate impedance entry')
    seen.add(id)
    return {mhz,sense,drive,re,im}
  })
  return data
}
export function measurementCsv(entries) {
  return encodeRows(impedanceHeader,entries.map(q=>[q.mhz,q.sense,q.drive,q.re,q.im]))
}
export function pulseColumns(samples) {
  return vector(4,j=>samples.map(q=>q.drop[j]))
}
