// Apply the actual electrothermal sensor histories from the examples to RTL.
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { delimiter, dirname, isAbsolute } from 'node:path'
import { cases, preset } from '../src/project.mjs'
import { feedback } from '../src/coupling.mjs'
import { memoryWords, outputWords } from '../src/hardware.mjs'
import { check } from '../src/network.mjs'
import { fingerprint } from './runlog.mjs'
const source=['network','pulse','project','thermal','coupling','hardware','data','enclosure','mesh','ev6','guard','parts']
  .map(v=>'src/'+v+'.mjs').concat(['validation/device.mjs','rtl/diegrid_guard.v','rtl/guard_tb.sv'])
const inputs=fingerprint(source)
const iv=process.env.DIEGRID_IVERILOG||'iverilog',vvp=process.env.DIEGRID_VVP||'vvp'
// The compiler launches ivl from a separate lib directory. Preserve access
// to the selected compiler's own runtimes even when another MinGW is on PATH.
const dirs=[...new Set([iv,vvp].filter(isAbsolute).map(p=>dirname(p)))]
const env={...process.env,PATH:[...dirs,process.env.PATH??''].join(delimiter)}
const run=(file,args)=>execFileSync(file,args,{env,windowsHide:true,timeout:60000,encoding:'utf8',stdio:['ignore','pipe','pipe']})
const path='out/device'
mkdirSync(path,{recursive:true})
const groups=new Map()
for(const c of cases) {
  const plant=preset(c.id).plant,key=JSON.stringify(plant)
  if(!groups.has(key)) groups.set(key,{plant,examples:[]})
  groups.get(key).examples.push(c.id)
}
const time=performance.now(),startUtc=new Date().toISOString()
const rows=[],compiled=new Map()
for(const {plant,examples} of groups.values()) {
  const q=feedback(plant),n=q.history.length
  if(!compiled.has(n)) {
    const file=path+'/'+n+'.vvp'
    run(iv,['-g2012','-s','guard_tb','-Pguard_tb.COUNT='+n,'-o',file,'rtl/diegrid_guard.v','rtl/guard_tb.sv'])
    compiled.set(n,file)
  }
  const memory=path+'/'+examples[0]+'.mem'
  writeFileSync(memory,memoryWords(q.history),'ascii')
  const text=run(vvp,[compiled.get(n),'+VECTORS='+memory])
  const rtl=text.split(/\r?\n/).filter(s=>/^[0-9a-f]{13}$/.test(s))
  const expected=outputWords(q.history).trim().split('\n')
  check(rtl.length===n && rtl.every((s,i)=>s===expected[i]),'Device mismatch at '+memory)
  rows.push({examples,cycles:n,limitedLaneFrames:q.limited,latchedLaneFrames:q.faults,peakC:q.peakC,peakMv:q.peakMv})
}
const cycles=rows.reduce((s,q)=>s+q.cycles,0)
const report={inputs,startUtc,utc:new Date().toISOString(),seconds:(performance.now()-time)/1000,
  node:process.version,iverilog:run(iv,['-V']).split(/\r?\n/)[0],rows,cycles,mismatches:0}
check(JSON.stringify(inputs)===JSON.stringify(fingerprint(source)),'Source changed')
writeFileSync(process.argv[2]??'out/device.json',JSON.stringify(report,null,2)+'\n')
console.log(rows.length,'unique plants,',cycles,'cycles, 0 RTL differences')
