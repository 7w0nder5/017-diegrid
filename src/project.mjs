import { check, limit, shape } from './network.mjs'
import { pulseDesign, pulseNetwork, strategies, pulseSteps, pulseStep } from './pulse.mjs'
import { plantDefaults, plantOptions } from './coupling.mjs'
import { plate, fourValues } from './mesh.mjs'
import { catalog, install } from './parts.mjs'

export const projectFormat='diegrid/1'
export const cases=[
  ['reversal','overview',17001382,'bank','加电容后越限','When extra capacitance hurts'],
  ['rescue','scope',17000001,'bank','去耦挽救越限','Decoupling rescue'],
  ['miss','bounds',17003714,'bank','采样漏判','Missed violation'],
  ['reject','bounds',17003448,'bank','采样误报','False rejection'],
  ['skew','schedule',17000018,'both','错峰的代价','Staggering penalty'],
  ['recover','schedule',17000022,'both','用相位挽回裕量','Timing rescue'],
  ['transfer','sweep',17000527,'bank','跨芯粒谐振','Transfer resonance'],
  ['matrix','matrix',17000671,'sync','共享供电耦合','Shared rail coupling'],
  ['align','phase',17000218,'spread','激励相位合成','Drive phase alignment'],
  ['ring','fourier',17001382,'bank','窗口残余振荡','Window ringing'],
  ['extract','fit',17001382,'bank','参数反演','Parasitic extraction'],
  ['budget','parts',17000411,'bank','受限去耦面积','Area-limited decoupling'],
  ['redesign','scope',17001382,'bank','两颗 48 nF 重布','Relocated 48 nF pair'],
  ['crowding','mesh',17000001,'sync','局部电流拥挤','Current crowding'],
  ['pads','placement',17000022,'both','八个供电焊点','Eight supply contacts'],
  ['open','outage',17000018,'spread','单焊点断开','Single open contact'],
  ['hot','thermal',17000527,'bank','局部热点','Localized heat source'],
  ['cool','transient',17000671,'both','散热退化','Cooling degradation'],
  ['leak','fixed',17000411,'bank','漏电与温升','Leakage feedback'],
  ['protect','loop',17000001,'both','电热过载保护','Electrothermal limiting'],
  ['fault','guard',17000001,'bank','故障锁存与复位','Latch and recovery'],
  ['ev6','workload',17000022,'sync','EV6 功耗回放','EV6 power replay'],
  ['capture','capture',17000218,'spread','采集电流回放','Captured currents']
].map(([id,page,seed,strategy,zh,en])=>({id,page,seed,strategy,zh,en}))

export function preset(id='reversal') {
  const entry=cases.find(q=>q.id===id)
  check(entry,'Unknown example')
  let draw=pulseDesign(entry.seed)
  if(id==='redesign') draw=install(draw,catalog().find(row=>row.id==='1C48-2C48'))
  const plant=structuredClone(plantDefaults)
  const focus={strategy:entry.strategy,port:3,drive:0,mhz:195.3125,angles:[0,45,90,135],budget:12}
  if(id==='budget') focus.budget=6
  if(id==='transfer') focus.port=1
  if(id==='align') focus.angles=[0,90,180,-90]
  if(id==='crowding') plant.hotspots=[{chiplet:0,x:.9,y:.8,fraction:.62}]
  if(id==='open') plant.opened=5
  if(id==='hot') plant.hotspots=[{chiplet:1,x:.3,y:.45,fraction:.48}]
  if(id==='cool') Object.assign(plant,{cooling:.25,ambient:45,scale:1.1})
  if(id==='leak') Object.assign(plant,{cooling:.55,ambient:42,scale:1.15,leakage:.13,slope:.017})
  if(id==='protect') Object.assign(plant,{scale:1.4,cooling:.2,ambient:48,opened:5})
  if(id==='fault') plant.inject=1
  if(id==='ev6') Object.assign(plant,{workload:'ev6',frames:100,dt:.01,leakage:0})
  return validateProject({schema:projectFormat,draw,plant,focus})
}
export function validateDraw(draw) {
  const sample=pulseDesign(0)
  shape(draw,Object.keys(sample),'circuit')
  limit(draw.seed,0,4294967295,'seed',true)
  fourValues(draw.base,0,10,'Base A')
  fourValues(draw.swing,0,12,'Swing A')
  check(Array.isArray(draw.caps) && draw.caps.length===7,'Seven capacitors')
  for(const c of draw.caps) limit(c,2,500,'nF')
  check(Array.isArray(draw.links) && draw.links.length===11,'Eleven branches')
  draw.links.forEach((link,i)=>{
    shape(link,['a','b','r','l'],'branch')
    check(link.b===sample.links[i].b && (i>=9?Number.isInteger(link.a)&&link.a>=0&&link.a<4:link.a===sample.links[i].a),'Topology at branch '+i)
    limit(link.r,.05,80,'mΩ');limit(link.l,.5,150,'pH')
  })
  check(draw.links[9].a!==draw.links[10].a,'Choose distinct decap sites')
  for(const k of ['period','rise','hold','gap']) {
    limit(draw[k],k==='gap'?0:20,10000,k,true)
    check(draw[k]%pulseStep===0,'20 ps alignment required')
  }
  const width=2*draw.rise+draw.hold
  check(width<=draw.period,'Overlapping pulses on one port')
  check(400+3*draw.gap+2*draw.period+width<=pulseStep*pulseSteps,'Trace window too short')
  pulseNetwork(draw,true)
  return draw
}
export function validateProject(project) {
  shape(project,['schema','draw','plant','focus'],'project')
  check(project.schema===projectFormat,'Expected '+projectFormat)
  const {draw,plant,focus}=project
  validateDraw(draw)
  shape(plant,Object.keys(plantDefaults),'plant')
  plantOptions(plant)
  plate({sheet:plant.sheet,contact:plant.contact,pads:plant.pads,hotspots:plant.hotspots,alpha:plant.alpha})
  check(plant.hotspots.length<=16,'Up to sixteen hotspots')
  if(plant.workload==='ev6') check(plant.dt===.01 && plant.frames===100,'EV6 timing')
  shape(focus,['strategy','port','drive','mhz','angles','budget'],'focus')
  check(strategies.includes(focus.strategy),'Unknown strategy')
  limit(focus.port,0,3,'Receiver',true)
  limit(focus.drive,0,3,'Drive',true)
  limit(focus.mhz,1,5000,'MHz')
  fourValues(focus.angles,-360,360,'Angles')
  limit(focus.budget,0,12,'Budget',true)
  return project
}
export function readProject(text) {
  check(typeof text==='string' && text.length<65536,'Expected a project under 64 KiB')
  return validateProject(JSON.parse(text))
}
export function writeProject(project) {
  return JSON.stringify(validateProject(project),null,2)+'\n'
}
export function switches(project) {
  const {strategy}=project.focus
  return {bank:strategy==='bank'||strategy==='both',spread:strategy==='spread'||strategy==='both'}
}
