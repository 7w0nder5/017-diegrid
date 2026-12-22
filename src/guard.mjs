// Cycle-accurate reference for the synthesizable four-chiplet guard.
// Voltages are integer mV, temperatures integer degC, limits 8-bit full-scale codes.
export const GUARD=Object.freeze({
  chiplets:4, nominalMv:800, droopLimitMv:80, tripMv:720, releaseMv:760,
  tripC:95, releaseC:85, persistentCycles:3, recoveryCycles:4,
  mode:Object.freeze({normal:0,limited:1,recover:2,fault:3})
})

function check(ok,message) {
  if(!ok) throw new RangeError(message)
}
function integer(value,min,max,name) {
  check(Number.isSafeInteger(value) && value>=min && value<=max,name+' outside '+min+' to '+max)
  return value
}
function four(value,name,min,max,boolean=false) {
  check((Array.isArray(value) || ArrayBuffer.isView(value)) && value.length===4,'Expected four '+name)
  return Array.from(value,(x,i)=>boolean ? (check(x===true || x===false || x===0 || x===1,name+' '+i+' is not binary'),Boolean(x)):
    integer(x,min,max,name+' '+i))
}
function settings(options) {
  check(options && typeof options==='object' && !Array.isArray(options),'Expected guard options')
  const allowed=['tripMv','releaseMv','tripC','releaseC','persistentCycles','recoveryCycles']
  check(Object.keys(options).every(k=>allowed.includes(k)),'Unknown guard option')
  const p={...GUARD,...options}
  integer(p.tripMv,0,4095,'tripMv')
  integer(p.releaseMv,p.tripMv,4095,'releaseMv')
  integer(p.tripC,0,1023,'tripC')
  integer(p.releaseC,0,p.tripC,'releaseC')
  integer(p.persistentCycles,2,255,'persistentCycles')
  integer(p.recoveryCycles,2,255,'recoveryCycles')
  return Object.freeze({tripMv:p.tripMv,releaseMv:p.releaseMv,tripC:p.tripC,releaseC:p.releaseC,
    persistentCycles:p.persistentCycles,recoveryCycles:p.recoveryCycles})
}

export function createGuard(options={}) {
  return {cycle:0,settings:settings(options),mode:[0,0,0,0],limitQ8:[255,255,255,255],
    badCycles:[0,0,0,0],goodCycles:[0,0,0,0],droopAlarm:[false,false,false,false],
    thermalAlarm:[false,false,false,false],faultLatched:[false,false,false,false]}
}

function guardState(state) {
  const keys=['cycle','settings','mode','limitQ8','badCycles','goodCycles','droopAlarm','thermalAlarm','faultLatched']
  check(state && typeof state==='object' && !Array.isArray(state) && Object.keys(state).length===keys.length &&
    keys.every(k=>Object.hasOwn(state,k)),'Expected guard state fields '+keys.join(', '))
  integer(state.cycle,0,Number.MAX_SAFE_INTEGER,'cycle')
  const p=settings(state.settings)
  const mode=four(state.mode,'mode',0,3),limitQ8=four(state.limitQ8,'limitQ8',0,255)
  const badCycles=four(state.badCycles,'badCycles',0,255),goodCycles=four(state.goodCycles,'goodCycles',0,255)
  const droopAlarm=four(state.droopAlarm,'droopAlarm',0,1,true)
  const thermalAlarm=four(state.thermalAlarm,'thermalAlarm',0,1,true)
  const faultLatched=four(state.faultLatched,'faultLatched',0,1,true)
  check(faultLatched.every((v,i)=>v===(mode[i]===GUARD.mode.fault)),'Fault latch disagrees with mode')
  return {p,mode,limitQ8,badCycles,goodCycles,droopAlarm,thermalAlarm,faultLatched}
}

function frame(input) {
  check(input && typeof input==='object' && !Array.isArray(input),'Expected guard frame')
  const keys=['supplyMv','temperatureC','injectFault','clearFault']
  check(Object.keys(input).length===keys.length && keys.every(k=>Object.hasOwn(input,k)),'Expected guard frame fields '+keys.join(', '))
  return {supplyMv:four(input.supplyMv,'supply mV',0,4095),temperatureC:four(input.temperatureC,'temperature C',0,1023),
    injectFault:four(input.injectFault,'injectFault',0,1,true),clearFault:four(input.clearFault,'clearFault',0,1,true)}
}

export function stepGuard(state,input) {
  const s=guardState(state),f=frame(input),p=s.p,m=GUARD.mode
  const next={cycle:state.cycle+1,settings:p,mode:s.mode,limitQ8:s.limitQ8,
    badCycles:s.badCycles,goodCycles:s.goodCycles,droopAlarm:Array(4),
    thermalAlarm:Array(4),faultLatched:Array(4)}
  for(let i=0;i<4;i++) {
    const droop=f.supplyMv[i]<=p.tripMv, hot=f.temperatureC[i]>=p.tripC
    const trip=droop || hot, release=f.supplyMv[i]>=p.releaseMv && f.temperatureC[i]<=p.releaseC
    next.droopAlarm[i]=droop
    next.thermalAlarm[i]=hot
    if(f.injectFault[i]) {
      next.mode[i]=m.fault; next.limitQ8[i]=0; next.badCycles[i]=p.persistentCycles; next.goodCycles[i]=0
    } else if(state.mode[i]===m.normal) {
      if(trip) { next.mode[i]=m.limited; next.limitQ8[i]=128; next.badCycles[i]=1; next.goodCycles[i]=0 }
      else { next.limitQ8[i]=255; next.badCycles[i]=0; next.goodCycles[i]=0 }
    } else if(state.mode[i]===m.limited) {
      if(trip) {
        if(state.badCycles[i]>=p.persistentCycles-1) {
          next.mode[i]=m.fault; next.limitQ8[i]=0; next.badCycles[i]=p.persistentCycles; next.goodCycles[i]=0
        } else { next.limitQ8[i]=64; next.badCycles[i]=state.badCycles[i]+1; next.goodCycles[i]=0 }
      } else if(release) {
        next.mode[i]=m.recover; next.limitQ8[i]=64; next.badCycles[i]=0; next.goodCycles[i]=1
      }
    } else if(state.mode[i]===m.recover) {
      if(trip) { next.mode[i]=m.limited; next.limitQ8[i]=64; next.badCycles[i]=1; next.goodCycles[i]=0 }
      else if(release) {
        const good=state.goodCycles[i]+1
        if(good>=p.recoveryCycles) {
          next.mode[i]=m.normal; next.limitQ8[i]=255; next.badCycles[i]=0; next.goodCycles[i]=0
        } else {
          next.goodCycles[i]=good
          next.limitQ8[i]=Math.min(224,64*(good))
        }
      }
    } else if(state.mode[i]===m.fault) {
      if(f.clearFault[i] && release) {
        next.mode[i]=m.recover; next.limitQ8[i]=64; next.badCycles[i]=0; next.goodCycles[i]=1
      } else { next.limitQ8[i]=0; next.badCycles[i]=p.persistentCycles; next.goodCycles[i]=0 }
    } else throw new RangeError('Invalid guard mode '+state.mode[i])
    next.faultLatched[i]=next.mode[i]===m.fault
  }
  return next
}

export function guardTrace(frames,options={}) {
  check(Array.isArray(frames),'Expected frame array')
  let state=createGuard(options)
  return frames.map(input=>(state=stepGuard(state,input)))
}

function packed(values,width) {
  let out=0n
  for(let i=0;i<4;i++) out|=BigInt(values[i])<<BigInt(i*width)
  return out
}
export function packGuardVector(input) {
  const f=frame(input)
  return {supply:packed(f.supplyMv,12),temperature:packed(f.temperatureC,10),
    inject:packed(f.injectFault.map(Number),1),clear:packed(f.clearFault.map(Number),1)}
}

export function packGuardOutput(state) {
  const fault=packed(state.faultLatched.map(Number),1),thermal=packed(state.thermalAlarm.map(Number),1)
  const droop=packed(state.droopAlarm.map(Number),1),mode=packed(state.mode,2),limit=packed(state.limitQ8,8)
  return (fault<<48n)|(thermal<<44n)|(droop<<40n)|(mode<<32n)|limit
}
