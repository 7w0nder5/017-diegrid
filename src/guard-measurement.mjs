import { createGuard, stepGuard } from './guard.mjs'

const CLASSIFICATIONS=new Set(['hardware-measurement','public-measurement','synthetic-test'])
const GUARD_KEYS=['tripMv','releaseMv','tripC','releaseC','persistentCycles','recoveryCycles']
const INPUT_KEYS=['supplyMv','temperatureC','injectFault','clearFault']
const OUTPUT_KEYS=['mode','limitQ8','droopAlarm','thermalAlarm','faultLatched']

export const GUARD_CAPTURE_INTERFACE=Object.freeze({
  schemaVersion:1,
  kind:'diegrid-guard-capture',
  laneOrder:Object.freeze([0,1,2,3]),
  inputWord:Object.freeze({bits:96,hexTextOrder:'most-significant-nibble-first',laneBitOrder:'lane-0-is-least-significant',
    supplyMv:'bits 0..47; four unsigned 12-bit lanes',temperatureC:'bits 48..87; four unsigned 10-bit lanes',
    injectFault:'bits 88..91; one bit per lane',clearFault:'bits 92..95; one bit per lane'}),
  outputWord:Object.freeze({bits:52,hexTextOrder:'most-significant-nibble-first',laneBitOrder:'lane-0-is-least-significant',
    limitQ8:'bits 0..31; four unsigned 8-bit lanes',mode:'bits 32..39; four unsigned 2-bit lanes',
    droopAlarm:'bits 40..43; one bit per lane',thermalAlarm:'bits 44..47; one bit per lane',
    faultLatched:'bits 48..51; one bit per lane'}),
  timing:Object.freeze({sampleEdge:'rising',cycle:'starts at 1 after reset release and is contiguous',
    transaction:'input is stable before the edge; observed is the registered output after that same edge',
    valid:'true means the complete input and post-edge output belong to this cycle; false or missing records are rejected'})
})

function check(ok,message) {
  if(!ok) throw new RangeError(message)
}
function object(value,name,keys) {
  check(value && typeof value==='object' && !Array.isArray(value),name+' must be an object')
  const actual=Object.keys(value)
  check(actual.length===keys.length && keys.every(key=>Object.hasOwn(value,key)),name+' fields must be '+keys.join(', '))
  return value
}
function text(value,name) {
  check(typeof value==='string' && value.trim()===value && value.length>0,name+' must be a non-empty trimmed string')
  return value
}
function integer(value,min,max,name) {
  check(Number.isSafeInteger(value) && value>=min && value<=max,name+' outside '+min+' to '+max)
  return value
}
function four(value,name,min,max,binary=false) {
  check(Array.isArray(value) && value.length===4,name+' must contain four values')
  return value.map((entry,index)=>{
    if(binary) {
      check(entry===true || entry===false || entry===0 || entry===1,name+' '+index+' is not binary')
      return Boolean(entry)
    }
    return integer(entry,min,max,name+' '+index)
  })
}
function utc(value) {
  text(value,'evidence.capturedAtUtc')
  const date=new Date(value)
  check(!Number.isNaN(date.valueOf()) && date.toISOString()===value,'evidence.capturedAtUtc must be canonical UTC')
  return value
}
function guardSettings(value) {
  object(value,'conditions.guard',GUARD_KEYS)
  const state=createGuard(value)
  return state.settings
}
function evidence(value) {
  const fields=['classification','origin','authorization','capturedAtUtc','board','instrument']
  const measured=value?.classification==='hardware-measurement' || value?.classification==='public-measurement'
  const published=value?.classification==='public-measurement'
  if(measured) fields.push('sha256')
  if(published) fields.push('license','authorizationUrl','retrieved')
  object(value,'evidence',fields)
  if(measured) check(/^[a-f0-9]{64}$/.test(text(value.sha256,'evidence.sha256')),'invalid source sha256')
  if(published) {
    text(value.license,'evidence.license')
    const url=new URL(text(value.authorizationUrl,'evidence.authorizationUrl'))
    check(url.protocol==='https:' && !url.username && !url.password,'authorizationUrl must use HTTPS without credentials')
    const day=text(value.retrieved,'evidence.retrieved')
    const date=new Date(day+'T00:00:00Z')
    check(Number.isFinite(date.valueOf()) && date.toISOString().slice(0,10)===day,'invalid retrieval date')
  }
  check(CLASSIFICATIONS.has(value.classification),'evidence.classification is unsupported')
  return {
    ...value,
    origin:text(value.origin,'evidence.origin'),
    authorization:text(value.authorization,'evidence.authorization'),
    capturedAtUtc:utc(value.capturedAtUtc),
    board:text(value.board,'evidence.board'),
    instrument:text(value.instrument,'evidence.instrument')
  }
}
function conditions(value) {
  object(value,'conditions',['clockHz','sampleEdge','cycleSemantics','validSemantics','units','laneOrder','resetCycles','guard'])
  check(value.sampleEdge==='rising','conditions.sampleEdge must equal rising')
  check(value.cycleSemantics===GUARD_CAPTURE_INTERFACE.timing.transaction,
    'conditions.cycleSemantics is unsupported')
  check(value.validSemantics===GUARD_CAPTURE_INTERFACE.timing.valid,
    'conditions.validSemantics is unsupported')
  object(value.units,'conditions.units',['clock','supply','temperature','limit'])
  check(value.units.clock==='Hz' && value.units.supply==='mV' && value.units.temperature==='degC' && value.units.limit==='q8-code',
    'conditions.units must be Hz, mV, degC, q8-code')
  check(Array.isArray(value.laneOrder) && value.laneOrder.length===4 && value.laneOrder.every((entry,index)=>entry===index),
    'conditions.laneOrder must equal [0, 1, 2, 3]')
  return {
    clockHz:integer(value.clockHz,1,1_000_000_000,'conditions.clockHz'),
    sampleEdge:value.sampleEdge,
    cycleSemantics:value.cycleSemantics,
    validSemantics:value.validSemantics,
    units:{...value.units},
    laneOrder:[...value.laneOrder],
    resetCycles:integer(value.resetCycles,2,1_000_000,'conditions.resetCycles'),
    guard:guardSettings(value.guard)
  }
}
function input(value,index) {
  object(value,'frames['+index+'].input',INPUT_KEYS)
  return {
    supplyMv:four(value.supplyMv,'frames['+index+'].input.supplyMv',0,4095),
    temperatureC:four(value.temperatureC,'frames['+index+'].input.temperatureC',0,1023),
    injectFault:four(value.injectFault,'frames['+index+'].input.injectFault',0,1,true),
    clearFault:four(value.clearFault,'frames['+index+'].input.clearFault',0,1,true)
  }
}
function output(value,index) {
  object(value,'frames['+index+'].observed',OUTPUT_KEYS)
  return {
    mode:four(value.mode,'frames['+index+'].observed.mode',0,3),
    limitQ8:four(value.limitQ8,'frames['+index+'].observed.limitQ8',0,255),
    droopAlarm:four(value.droopAlarm,'frames['+index+'].observed.droopAlarm',0,1,true),
    thermalAlarm:four(value.thermalAlarm,'frames['+index+'].observed.thermalAlarm',0,1,true),
    faultLatched:four(value.faultLatched,'frames['+index+'].observed.faultLatched',0,1,true)
  }
}

export function validateGuardCapture(value) {
  object(value,'capture',['schemaVersion','kind','evidence','conditions','frames'])
  check(value.schemaVersion===1,'capture.schemaVersion must equal 1')
  check(value.kind==='diegrid-guard-capture','capture.kind must equal diegrid-guard-capture')
  const e=evidence(value.evidence),c=conditions(value.conditions)
  check(Array.isArray(value.frames) && value.frames.length>=1 && value.frames.length<=32_768,
    'capture.frames must contain 1 to 32768 cycles')
  const frames=value.frames.map((entry,index)=>{
    object(entry,'frames['+index+']',['cycle','valid','input','observed'])
    check(entry.cycle===index+1,'frames['+index+'].cycle must equal '+(index+1))
    check(entry.valid===true,'frames['+index+'].valid must equal true')
    return {cycle:entry.cycle,valid:true,input:input(entry.input,index),observed:output(entry.observed,index)}
  })
  return {schemaVersion:1,kind:value.kind,evidence:e,conditions:c,frames}
}

export function compareGuardCapture(value) {
  const capture=validateGuardCapture(value)
  let state=createGuard(capture.conditions.guard)
  const mismatches={mode:0,limitQ8:0,droopAlarm:0,thermalAlarm:0,faultLatched:0}
  let mismatchFrames=0,firstMismatch=null,sumAbs=0,maxAbs=0,sumRelative=0,maxRelative=0,relativeSamples=0,zeroExpectedSamples=0
  for(const row of capture.frames) {
    state=stepGuard(state,row.input)
    let frameMismatch=false
    for(const field of OUTPUT_KEYS) for(let lane=0;lane<4;lane++) {
      const observed=row.observed[field][lane],expected=state[field][lane]
      if(observed!==expected) {
        mismatches[field]++
        frameMismatch=true
        if(!firstMismatch) firstMismatch={cycle:row.cycle,lane,field,expected,observed}
      }
      if(field==='limitQ8') {
        const absolute=Math.abs(observed-expected)
        sumAbs+=absolute
        maxAbs=Math.max(maxAbs,absolute)
        if(expected===0) zeroExpectedSamples++
        else {
          const relative=absolute/expected*100
          sumRelative+=relative
          maxRelative=Math.max(maxRelative,relative)
          relativeSamples++
        }
      }
    }
    if(frameMismatch) mismatchFrames++
  }
  const limitSamples=capture.frames.length*4
  return {
    schemaVersion:1,
    classification:capture.evidence.classification,
    origin:capture.evidence.origin,
    evidence:capture.evidence,
    cycles:capture.frames.length,
    laneSamples:limitSamples,
    allExact:mismatchFrames===0,
    mismatchFrames,
    mismatches,
    firstMismatch,
    limitError:{
      unit:'q8-code',
      meanAbsoluteCodes:sumAbs/limitSamples,
      maxAbsoluteCodes:maxAbs,
      meanFullScalePercent:sumAbs/limitSamples/255*100,
      maxFullScalePercent:maxAbs/255*100,
      relativeUnit:'percent-of-expected',
      relativeSamples,
      zeroExpectedSamples,
      meanRelativePercent:relativeSamples?sumRelative/relativeSamples:null,
      maxRelativePercent:relativeSamples?maxRelative:null
    },
    conditions:capture.conditions
  }
}
