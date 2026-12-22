// Reproducible run metadata. Each directory is created once and never reused.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, appendFileSync, mkdirSync } from 'node:fs'
import { check } from '../src/network.mjs'

export function fingerprint(files) {
  return Object.fromEntries(files.map(file=>[
    file,createHash('sha256').update(readFileSync(new URL('../'+file,import.meta.url),'utf8').replaceAll('\r\n','\n')).digest('hex')
  ]))
}
export function runlog(dir,sources,config) {
  check(dir,'Please provide a fresh results directory')
  mkdirSync(dir)
  const start=performance.now(),initial=process.cpuUsage()
  const files=Array.from(new Set(['src/network.mjs','validation/runlog.mjs',...sources]))
  const source=fingerprint(files)
  const save=(name,obj)=>writeFileSync(dir+'/'+name,JSON.stringify(obj,null,2)+'\n',{flag:'wx'})
  const startUtc=new Date().toISOString()
  save('config.json',{...config,node:process.version,startUtc,source})
  let due=60,done=false
  function snapshot() {
    const cpu=process.cpuUsage(initial)
    return {seconds:(performance.now()-start)/1000,utc:new Date().toISOString(),cpuSeconds:(cpu.user+cpu.system)/1e6}
  }
  process.on('uncaughtExceptionMonitor',e=>{
    if(!done) save('failure.json',{...snapshot(),message:e.message})
  })
  return {
    tick(data) {
      if(performance.now()-start<1000*due) return
      appendFileSync(dir+'/minutes.jsonl',JSON.stringify({...snapshot(),...data})+'\n')
      due+=60
    },
    finish(data) {
      check(JSON.stringify(fingerprint(files))===JSON.stringify(source),'Source changed during run')
      const result={...snapshot(),...data}
      save('summary.json',result)
      done=true
      console.log(dir,result.utc,result.seconds.toFixed(2)+' s')
    }
  }
}
