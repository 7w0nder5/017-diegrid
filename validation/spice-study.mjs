// Run generated decks outside the project tree. Only parse freshly emitted
// wrdata files. No user initialization, imported deck or shell invocation.
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { pulseDesign, pulseNetwork, strategies, pulseSteps, pulseStep } from '../src/pulse.mjs'
import { preset, switches } from '../src/project.mjs'
import { peakBounds } from '../src/enclosure.mjs'
import { impedance } from '../src/impedance.mjs'
import { check, limit } from '../src/network.mjs'
import { spiceDeck, loadSpice, interpolateSpice } from '../src/spice.mjs'
import { runlog } from './runlog.mjs'

const [dir,n='64']=process.argv.slice(2)
const draws=limit(Number(n),1,4096,'Draws',true)
const bin=process.env.DIEGRID_SPICE||'ngspice'
const options={encoding:'utf8',timeout:60000,windowsHide:true,stdio:['ignore','pipe','pipe']}
const version=execFileSync(bin,['--version'],options).split(/\r?\n/).find(x=>x.includes('ngspice-'))
check(version,'ngspice not found')
const first=71000001,seeds=[17001382,17003448,17003714,17000527,17000411,17000022,17000018]
const stepPs=1
const files=['pulse','impedance','enclosure','spice','project','coupling','parts','mesh','guard','ev6','thermal']
  .map(k=>'src/'+k+'.mjs').concat(['validation/spice-study.mjs'])
const log=runlog(dir,files,{version,first,seeds,draws,stepPs,strategies})
let circuits=0,acCoefficients=0,adaptivePoints=0,sampleCount=0,worstMv=0,worstMohm=0,worstPeak=0
let timeCase,acCase,peakCase
const records=[]
for(let j=0;j<draws;j++) {
  const seed=seeds[j]??(first+j-seeds.length)
  for(const [i,strategy] of strategies.entries()) {
    const p=preset()
    p.draw=pulseDesign(seed)
    p.focus.strategy=strategy
    const drive=p.focus.drive=(j+i)%4
    const {bank}=switches(p)
    const wd=mkdtempSync(join(tmpdir(),'dg-spice-'))
    writeFileSync(join(wd,'test.cir'),spiceDeck(p,stepPs))
    const stdout=execFileSync(bin,['-n','-b','test.cir'],{...options,cwd:wd})
    check(!/error:|aborted/i.test(stdout),'SPICE simulation failed')
    const read=(file,n)=>loadSpice(readFileSync(join(wd,file),'utf8'),n)
    const tran=read('diegrid_tran.txt',5),ac=read('diegrid_ac.txt',9)
    for(const name of ['test.cir','diegrid_tran.txt','diegrid_ac.txt']) unlinkSync(join(wd,name))
    rmdirSync(wd)
    const exact=peakBounds(p.draw,strategy,{record:true})
    const net=pulseNetwork(p.draw,bank)
    check(ac.length===97 && tran.length>=20481,'SPICE output shape')
    let err=0,port=0,when=0,fError=0,spicePeak=0,ps=0
    for(const v of tran) {
      const peak=1000*(.8-Math.min(v[1],v[2],v[3],v[4]))
      if(peak>spicePeak) {spicePeak=peak;ps=v[0]*1e12}
    }
    for(let s=0;s<=pulseSteps;s++) {
      const drops=interpolateSpice(tran,s*pulseStep)
      for(let k=0;k<4;k++) {
        const diff=Math.abs(drops[k]-exact.traces[k][s])
        if(diff>err) {err=diff;port=k;when=s*pulseStep}
      }
    }
    for(const [hz,...values] of ac) {
      const z=impedance(net,hz*1e-6)
      for(let k=0;k<4;k++) {
        const diff=Math.hypot(z[k][drive].re+1000*values[k*2],z[k][drive].im+1000*values[k*2+1])
        fError=Math.max(fError,diff)
      }
    }
    const peakError=Math.max(0,spicePeak-exact.upper,exact.lower-spicePeak)
    const result={seed,strategy,drive,err,port,when,fError,spicePeak,ps,lower:exact.lower,upper:exact.upper,peakError}
    if(j<seeds.length) records.push(result)
    if(err>worstMv) {worstMv=err;timeCase=result}
    if(peakError>worstPeak) {worstPeak=peakError;peakCase=result}
    if(fError>worstMohm) {worstMohm=fError;acCase=result}
    check(err<.01 && fError<1e-6 && peakError<.01,'Crosscheck tolerance '+JSON.stringify(result))
    circuits++
    sampleCount+=4*(pulseSteps+1)
    adaptivePoints+=tran.length
    acCoefficients+=4*ac.length
  }
  log.tick({draws:j+1,circuits,adaptivePoints,sampleCount,acCoefficients,worstMv,worstMohm,worstPeak})
}
log.finish({draws,circuits,adaptivePoints,sampleCount,acCoefficients,worstMv,worstMohm,worstPeak,timeCase,acCase,peakCase,records})
