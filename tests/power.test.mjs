import test from 'node:test'
import assert from 'node:assert/strict'
import { network, random, integrator, dcSolver, state, stored, factor } from '../src/network.mjs'
import { pulseDesign, pulseNetwork, pulseRun, pulseLoad, strategies } from '../src/pulse.mjs'
import { arcBound, peakBounds, exactStep, exponential, decide, refinePeak } from '../src/enclosure.mjs'
import { impedance, phasors, spectrum, complexSolve } from '../src/impedance.mjs'

const design=pulseDesign(17001382)
const line=(r,l)=>({a:-1,b:0,r,l})
const near=(x,y,eps=1e-9)=>assert.ok(Math.abs(x-y)<eps,`${x} differs from ${y}`)
test('single RL feed recovers the resistive DC law',()=>{
  const n=network([4],[line(5,7)])
  const q=dcSolver(n)([3])
  near(q.d[0],15); near(q.i[0],3)
  near(stored(n,q),31950)
})
test('parallel feeds distribute current by conductance',()=>{
  const q=dcSolver(network([3],[line(1,4),line(2,1)]))([9])
  near(q.i[0],6); near(q.i[1],3)
})
test('RC step matches the midpoint transfer factor',()=>{
  const n=network([8],[line(5,0)])
  const x=state(n),step=integrator(n,2)
  for(let i=1;i<=100;i++) {
    step(x,[2])
    near(x.d[0],10*(1-(39/41)**i))
  }
})
test('initial DC operating point remains fixed',()=>{
  const n=pulseNetwork(design,true),i=[...design.base,0,0,0],x=dcSolver(n)(i)
  const copy=x.d.slice(),step=integrator(n,100)
  for(let j=0;j<1000;j++) step(x,i)
  copy.forEach((v,j)=>near(v,x.d[j]))
})
test('unforced network dissipates stored energy',()=>{
  const n=pulseNetwork(design,true),x=dcSolver(n)([...design.base,0,0,0]),step=integrator(n,10)
  for(let j=0;j<100;j++) {
    const initial=stored(n,x)
    step(x,Array(7).fill(0))
    assert.ok(stored(n,x)<=initial)
  }
})
test('invalid branch endpoints, values and fields are rejected',()=>{
  for(const edge of [{...line(2,3),A:3},line(0,1),line(Infinity,1),line(2,-1),{...line(1,2),a:0}])
    assert.throws(()=>network([1],[edge]))
  assert.throws(()=>network([1,1],[line(3,4)]),/Floating/)
  assert.throws(()=>factor([1,0,0,0],2))
})
test('paired samples use deterministic draws across uint32 edges',()=>{
  for(const seed of [0,1,17000001,4294967295]) {
    assert.deepEqual(pulseDesign(seed),pulseDesign(seed))
    assert.ok(random(seed)()>0 && random(seed)()<1)
  }
  assert.throws(()=>random(2**32))
  assert.throws(()=>random(NaN))
})
test('switching knots implement three complete charge-equivalent pulses',()=>{
  for(const spread of [false,true]) for(let j=0;j<4;j++) for(let k=0;k<3;k++) {
    const a=400+k*design.period+(spread?j*design.gap:0)
    const current=t=>pulseLoad(design,spread,t,[0,0,0,0])[j]
    near(current(a),design.base[j])
    near(current(a+design.rise),design.base[j]+design.swing[j])
    near(current(a+2*design.rise+design.hold),design.base[j])
  }
})
for(const [k,name] of strategies.entries()) test(name+' charge, balance, continuous peak, convergence',()=>{
  const v=pulseRun(design,name,{record:true}),fine=pulseRun(design,name,{split:16})
  const expected=design.base.reduce((s,b,i)=>s+b*20480+3*design.swing[i]*(design.rise+design.hold),0)
  near(v.charge,expected,1e-7)
  near(v.dc,16.289244,1e-5)
  assert.equal(v.samples.length,1025)
  assert.ok(v.energy<1e-10 && v.kcl<1e-9 && v.kvl<1e-9)
  const base=peakBounds(design,name,{record:true})
  const tight=peakBounds(design,name,{split:16,record:true})
  assert.ok(tight.lower+1e-7>=base.lower && tight.upper<=base.upper+1e-7)
  near(tight.lower,[77.9133,88.6298,85.7985,97.7421][k],.0005)
  near(tight.lower,fine.peak,.0004)
  for(let j=0;j<4;j++) for(let i=0;i<16384;i++)
    assert.ok(tight.traces[j][i]<=base.arcs[j][i>>4]+1e-7)
})
test('the interpolation majorant also covers interior maxima',()=>{
  near(arcBound(0,0,8),1)
  near(arcBound(1,2,0),2)
  near(arcBound(0,5,4),5)
  near(arcBound(1,0,4),1.125)
})
test('refinement stops on separation or retains an open interval',()=>{
  assert.equal(refinePeak(design,'sync').decision,'pass')
  assert.equal(refinePeak(design,'bank').decision,'fail')
  const {lower,upper}=peakBounds(design,'spread')
  assert.equal(decide({lower,upper},upper),'pass')
  assert.equal(decide({lower,upper},lower),'open')
  assert.equal(refinePeak(design,'spread',(lower+upper)/2,1).decision,'open')
  assert.ok(refinePeak(design,'spread',(lower+upper)/2).history.length>1)
})
test('nonaligned events cannot be bounded by an affine interval',()=>{
  assert.throws(()=>peakBounds({...design,rise:401},'bank'))
  assert.throws(()=>peakBounds(design,'other'))
  assert.throws(()=>refinePeak(design,'bank',80,7))
})
test('matrix exponential recovers triangular Jordan term',()=>{
  const E=exponential([-2,5,0,-2],2)
  near(E[0],Math.exp(-2));near(E[1],5*Math.exp(-2))
  near(E[2],0);near(E[3],E[0])
  assert.throws(()=>exponential([NaN],1))
})
test('exact step preserves unexcited four-port equilibrium',()=>{
  const n=pulseNetwork(design,false),u=[...design.base,0],q=dcSolver(n)(u)
  const x=new Float64Array([...q.d,...q.i]),y=x.slice()
  exactStep(n,125)(x,u,u)
  y.forEach((v,j)=>near(v,x[j]))
})
test('AC single port agrees with inverse parallel admittance',()=>{
  const w=2*Math.PI*450*1e-6
  const z=impedance(network([7],[line(2,0)]),450,1)[0][0]
  near(z.mag,1/Math.hypot(.5,7*w))
  near(z.deg,-Math.atan2(7*w,.5)*180/Math.PI)
})
test('AC at zero MHz equals independent DC resistance matrix',()=>{
  const n=pulseNetwork(design,true),z=impedance(n,0),solve=dcSolver(n)
  for(let i=0;i<4;i++) {
    const v=solve(Array.from({length:n.n},(_,k)=>Number(i===k)))
    for(let j=0;j<4;j++) {
      near(z[j][i].re,v.d[j])
      near(z[j][i].im,0)
    }
  }
})
test('reciprocity and real power nonnegativity across five decades',()=>{
  for(const f of [.1,10,150,600,10000]) {
    const Z=impedance(pulseNetwork(design,true),f)
    for(let i=0;i<4;i++) for(let j=0;j<4;j++) {
      near(Z[i][j].re,Z[j][i].re)
      near(Z[i][j].im,Z[j][i].im)
    }
    assert.ok(phasors(Z,design.swing,[0,90,180,-90]).lossMw>0)
  }
})
test('phase conjugation attains the triangle bound at the selected receiver',()=>{
  const Z=impedance(pulseNetwork(design,true),230)
  const v=phasors(Z,design.swing,[0,0,0,0])
  v.outputs.forEach((row,j)=>{
    const p=phasors(Z,design.swing,row.align)
    near(p.outputs[j].mag,row.worst)
    near(p.outputs[j].im,0)
  })
})
test('resonance refinement never reduces the observed peak',()=>{
  const z=spectrum(pulseNetwork(design,true),3,2)
  assert.ok(z.peaks.length>=1)
  assert.ok(z.peak.self>=Math.max(...z.points.map(x=>x.self)))
  assert.equal(z.points.at(-1).mhz,5000)
})
test('reject singular AC solve and out-of-range excitations',()=>{
  assert.throws(()=>complexSolve([0,0],1,[1,0],1))
  assert.throws(()=>impedance(pulseNetwork(design,true),-1))
  assert.throws(()=>spectrum(pulseNetwork(design,true),0,4))
  assert.throws(()=>phasors([[{re:1,im:0}]],[-1],[0]))
})
