import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'

test('public instrument archive parser and RLC residual checks',()=>{
  const run=spawnSync(process.platform==='win32'?'python':'python3',['-B','validation/public_capacitor_test.py'],{encoding:'utf8'})
  assert.equal(run.status,0,run.stdout+run.stderr)
  assert.match(run.stderr,/Ran 5 tests/)
  assert.match(run.stderr,/OK/)
})
