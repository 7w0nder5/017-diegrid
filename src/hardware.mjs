import { packGuardVector, packGuardOutput } from './guard.mjs'
import { encodeRows } from './data.mjs'

export function memoryWords(history) {
  return history.map(t=>{
    const v=packGuardVector(t.frame)
    const bits=(v.clear<<92n)|(v.inject<<88n)|(v.temperature<<48n)|v.supply
    return bits.toString(16).padStart(24,'0')
  }).join('\n')+'\n'
}
export function outputWords(history) {
  return history.map(t=>packGuardOutput(t.control).toString(16).padStart(13,'0')).join('\n')+'\n'
}
export function frameCsv(history) {
  return encodeRows('s,input_W,loss_W,peak_C,peak_mV,applied0,applied1,applied2,applied3',
    history.map(t=>[t.time,t.input,t.loss,t.peak,t.drop,...t.applied]))
}
