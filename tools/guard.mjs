import { createGuard, stepGuard, guardTrace, packGuardVector, packGuardOutput } from '../src/guard.mjs'

function random(seed) {
  let s=seed>>>0
  return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0; return s}
}
export function guardVectors(count=512,seed=17017) {
  if(!Number.isSafeInteger(count) || count<16 || count>100000) throw new RangeError('count outside 16 to 100000')
  if(!Number.isSafeInteger(seed) || seed<0 || seed>0xffffffff) throw new RangeError('seed outside uint32')
  const next=random(seed),frames=[]
  const special=[
    [[800,800,800,800],[40,40,40,40],[0,0,0,0],[0,0,0,0]],
    [[720,721,800,800],[40,40,95,94],[0,0,0,0],[0,0,0,0]],
    [[719,800,800,800],[40,96,40,40],[0,0,0,0],[0,0,0,0]],
    [[718,800,800,800],[40,97,40,40],[0,0,0,0],[0,0,0,0]],
    [[800,800,800,800],[40,40,40,40],[0,0,1,0],[0,0,0,0]],
    [[800,800,800,800],[40,40,40,40],[0,0,0,0],[0,0,1,0]]
  ]
  for(const [s,t,i,c] of special) frames.push({supplyMv:s,temperatureC:t,injectFault:i,clearFault:c})
  while(frames.length<count) {
    const supplyMv=[],temperatureC=[],injectFault=[],clearFault=[]
    for(let i=0;i<4;i++) {
      const a=next(),b=next()
      supplyMv.push(680+(a%141))
      temperatureC.push(65+(b%46))
      injectFault.push((next()%127)===0?1:0)
      clearFault.push((next()%31)===0?1:0)
    }
    frames.push({supplyMv,temperatureC,injectFault,clearFault})
  }
  const outputs=guardTrace(frames).map(x=>({cycle:x.cycle,mode:x.mode,limitQ8:x.limitQ8,
    badCycles:x.badCycles,goodCycles:x.goodCycles,droopAlarm:x.droopAlarm,thermalAlarm:x.thermalAlarm,
    faultLatched:x.faultLatched,packed:packGuardOutput(x).toString(16).padStart(13,'0')}))
  return {count,seed,frames,outputs,packedInputs:frames.map(x=>{
    const p=packGuardVector(x)
    return ((p.clear<<92n)|(p.inject<<88n)|(p.temperature<<48n)|p.supply).toString(16).padStart(24,'0')
  })}
}

const [command='demo',a,b]=process.argv.slice(2)
if(command==='vectors') console.log(JSON.stringify(guardVectors(a===undefined?512:Number(a),b===undefined?17017:Number(b))))
else if(command==='demo') {
  let s=createGuard()
  const frame={supplyMv:[800,720,800,800],temperatureC:[40,40,95,40],injectFault:[0,0,0,0],clearFault:[0,0,0,0]}
  const rows=[]
  for(let i=0;i<4;i++) {s=stepGuard(s,frame); rows.push(s)}
  console.log(JSON.stringify(rows,null,2))
} else throw new RangeError('Expected demo or vectors')
