import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdtempSync, unlinkSync, rmdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { verifyScreens } from '../validation/screens.mjs'
import { verifyRun } from '../validation/endurance-check.mjs'

const read=path=>JSON.parse(readFileSync(path,'utf8'))
const screen=read('validation/browser.json')
const timing=read('validation/timing/summary.json')

test('offline Edge record covers every page, screenshot and frozen timing trace',()=>{
  verifyScreens(screen,timing)
})
for(const [name,damage] of [
  ['online browser',s=>s.offline=false],
  ['missing image inventory',s=>s.shots={}],
  ['duplicate view',s=>s.pages[4]=s.pages[3]],
  ['missing viewport data',s=>s.sweeps=[{},{},{},{}]],
  ['wrong language',s=>s.sweeps[1].language='zh-CN'],
  ['wrong placement count',s=>s.placement.remaining[1][2]++],
  ['incomplete replay',s=>s.replayed.pop()],
  ['altered CSV peak',s=>s.wavePeakMv[0]+=.001]
]) test('browser audit rejects '+name,()=>{
  const copy=structuredClone(screen)
  damage(copy)
  assert.throws(()=>verifyScreens(copy,timing),assert.AssertionError)
})

test('fresh smoke run cannot satisfy duration rules or conceal changed counts and residuals',t=>{
  const temp=mkdtempSync(join(tmpdir(),'diegrid-check-')),dir=join(temp,'smoke')
  execFileSync(process.execPath,['validation/endurance.mjs','--draws','32',dir])
  const path=join(dir,'summary.json')
  t.after(()=>{
    unlinkSync(path)
    unlinkSync(join(dir,'config.json'))
    rmdirSync(dir)
    rmdirSync(temp)
  })
  assert.equal(verifyRun(dir,'smoke').draws,32)
  assert.throws(()=>verifyRun(dir),/Release duration and seed/)
  const real=read(path)
  for(const edit of [
    r=>r.steps++,
    r=>r.peaks.energy=1,
    r=>r.pairs[0].onlyY++,
    r=>r.rows[0].hist[0]++,
    r=>r.rows[1].worst+=2,
    r=>r.rows[2].changed=r.fine+1,
    r=>r.utc='invalid'
  ]) {
    const copy=structuredClone(real)
    edit(copy)
    writeFileSync(path,JSON.stringify(copy))
    assert.throws(()=>verifyRun(dir,'smoke'))
  }
})
