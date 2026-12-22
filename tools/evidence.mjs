import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { verifyRun } from '../validation/endurance-check.mjs'
import { fingerprint } from '../validation/runlog.mjs'
const read=path=>readFileSync(path,'utf8').replaceAll('\r\n','\n')
const report=path=>JSON.parse(read('validation/'+path+'.json'))
const evidence={notice:read('NOTICE-HotSpot.txt')}
for(const folder of ['reference','thermal','guard','device','decimal','probe']) {
  const r=report(folder),inputs=r.inputs??r.sources
  if(JSON.stringify(inputs)!==JSON.stringify(fingerprint(Object.keys(inputs)))) throw Error('Stale '+folder)
  evidence[folder]=r
}
for(const folder of ['metrology','spice','resolution','threshold','layouts','parts','timing','control','inverse','seven-hours']) {
  const path='validation/'+folder
  if(!existsSync(path+'/summary.json')) continue
  if(folder==='seven-hours') {
    verifyRun(path)
    evidence.minutes=read(path+'/minutes.jsonl').trim().split('\n').map(s=>{
      const {draws,seconds,cpuSeconds,rssMiB,pass}=JSON.parse(s)
      return [draws,seconds,cpuSeconds,rssMiB,...pass]
    })
  }
  const c=report(folder+'/config')
  if(JSON.stringify(c.source)!==JSON.stringify(fingerprint(Object.keys(c.source)))) throw Error('Stale '+folder)
  evidence[folder]={config:c,...report(folder+'/summary')}
}
writeFileSync('src/evidence.mjs','// Generated from validation records by tools/evidence.mjs\nexport const evidence='+JSON.stringify(evidence,null,1)+'\n')
console.log('Bound records:',Object.keys(evidence).join(', '))
