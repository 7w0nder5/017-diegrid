import { check, limit, vector } from '../src/network.mjs'
import { ev6 } from '../src/ev6.mjs'
import { probeLayouts, thermalGain, kernels, directTrace, forwardTrace, inverseTrace, noisyReadings, reconstructionError } from '../src/probes.mjs'
import { runlog } from './runlog.mjs'

const [dir,n='1024']=process.argv.slice(2)
const trials=limit(Number(n),1,32768,'Trials',true),sigma=.04,first=91000001
const cooling=[.8,1,1.2],penalties=[0,.0005,.005],layers=[0,1,2,3]
const log=runlog(dir,['src/thermal.mjs','src/probes.mjs','src/ev6.mjs','validation/inverse-study.mjs'],
  {trials,first,sigma,cooling,penalties,layers})
const results=[]
let fits=0,convolutionError=0
for(const layer of layers) {
  const gain=thermalGain(layer,1),layouts=probeLayouts(gain)
  const data=kernels(layer)
  const all=vector(16,i=>i)
  const fields=cooling.map(c=>directTrace({...data,coolingScale:c},all,ev6.powersW))
  const reference=forwardTrace(data,all,ev6.powersW)
  for(let t=0;t<100;t++) for(let k=0;k<16;k++)
    convolutionError=Math.max(convolutionError,Math.abs(reference[t][k]-fields[1][t][k]))
  check(convolutionError<1e-7,'Impulse superposition')
  for(const name of ['nominal','robust']) for(const failed of [false,true]) {
    const plan=layouts[name]
    const ids=plan.ids.filter(i=>!failed || i!==plan.missing)
    const formulas=penalties.map(lambda=>inverseTrace(data,ids,lambda))
    for(const [j,actual] of cooling.entries()) {
      const records=penalties.map(lambda=>({lambda,mean:0,negativeTraces:0,max:0,values:[]}))
      for(let i=0;i<trials;i++) {
        // Draw a full noise field first, so different layouts sharing a site
        // see exactly the same errors. Never provide the inverse with truth.
        const noisy=noisyReadings(fields[j],sigma,first+i)
        const measurements=noisy.map(row=>ids.map(k=>row[k]))
        for(const [k,solve] of formulas.entries()) {
          const r=reconstructionError(ev6.powersW,solve(measurements)),out=records[k]
          check(Number.isFinite(r.rms),'Divergent fit')
          out.mean+=r.rms
          out.negativeTraces+=Number(r.negative>0)
          out.max=Math.max(out.max,r.max)
          out.values.push(r.rms)
          fits++
        }
        log.tick({layer,name,failed,actual,trial:i+1,fits,convolutionError})
      }
      for(const {values,...record} of records) {
        values.sort((a,b)=>a-b)
        record.mean/=trials
        record.p95=values[Math.ceil(trials*.95)-1]
        results.push({layer,name,failed,ids,actual,...record})
      }
    }
  }
}
log.finish({trials,frames:100,fits,convolutionError,results})
