import test from 'node:test'
import assert from 'node:assert/strict'
import { pulseDesign, pulseRun, pulseLimit } from '../src/pulse.mjs'

test('separate bank, timing and interaction effects at fixed load charge', () => {
  const design = pulseDesign(17001382)
  const rows = ['sync', 'bank', 'spread', 'both'].map(strategy => {
    const { charge, dc, peak } = pulseRun(design, strategy, { split: 16 })
    return { strategy, charge, dc, peak, marginMv: pulseLimit - peak }
  })
  console.table(rows)
  for (const r of rows) {
    assert.ok(Math.abs(r.charge - rows[0].charge) < 1e-7)
    assert.ok(Math.abs(r.dc - rows[0].dc) < 1e-8)
  }
  const [base, bank, spread, both] = rows
  const interaction = (both.peak - spread.peak) - (bank.peak - base.peak)
  console.log('Interaction (mV)', interaction)
  assert.deepEqual(rows.map(r => r.marginMv >= 0), [true, false, false, false])
  assert.ok(interaction > 1.2 && interaction < 1.3)
})
