import { writeFileSync } from 'node:fs'
import { guardTrace, packGuardVector, packGuardOutput } from '../src/guard.mjs'

// Eight episodes exercise both edges of the hysteresis band and the
// interaction of a forced fault with a simultaneous clear.
const inputs = []
for (let lane = 0; lane < 4; lane++) {
  for (const kind of ['droop', 'thermal']) {
    for (let i = 0; i < 16; i++) {
      const supplyMv = [800, 800, 800, 800], temperatureC = [40, 40, 40, 40]
      const injectFault = [0, 0, 0, 0], clearFault = [0, 0, 0, 0]
      if (kind === 'droop') supplyMv[lane] = [721,720,719,720,759,760,761][i] ?? 800
      else temperatureC[lane] = [94,95,96,95,86,85,84][i] ?? 40
      clearFault[lane] = Number(i === 4 || i === 5)
      const neighbor = (lane + 1) % 4
      injectFault[neighbor] = Number(i === 2)
      clearFault[neighbor] = Number(i === 2 || i === 7)
      inputs.push({ supplyMv, temperatureC, injectFault, clearFault })
    }
  }
}
const events = inputs.map(input => {
  const { supply, temperature, inject, clear } = packGuardVector(input)
  return (supply | temperature << 48n | inject << 88n | clear << 92n).toString(16).padStart(24, '0')
})
const outputs = guardTrace(inputs)
const frame = Buffer.alloc(8 + 8 * inputs.length)
frame.write('DG17v001')
outputs.forEach((state, i) => frame.writeBigUInt64BE(BigInt(i) << 52n | packGuardOutput(state), 8 + 8*i))
writeFileSync('events.hex', events.join('\n') + '\n')
writeFileSync('expected.bin', frame)
writeFileSync('stimulus.json', JSON.stringify(inputs, null, 2) + '\n')
console.log({ cycles: inputs.length, laneCycles: inputs.length * 4 })
