import { bindFinder, findButton, labEnglish, rememberLanguage } from './finder.mjs'
import { L, language, F, E, icon, rail, button, controls, select, radio, caption, badge } from './ui.mjs'
import { clearPlots, bindPlots } from './plots.mjs'
import { railView } from './power.mjs'
import { assemblyView, padReport, pairReport, shiftReport } from './assembly.mjs'
import { projectEditor, reportPage, evidencePage } from './records.mjs'
import { cases, preset, switches, readProject, writeProject, validateProject } from '../src/project.mjs'
import { pulseDesign, pulseNetwork, pulseRun, strategies } from '../src/pulse.mjs'
import { impedance, spectrum } from '../src/impedance.mjs'
import { summary, meshFor } from '../src/report.mjs'
import { catalog, install, variant, vary } from '../src/parts.mjs'
import { solveMesh } from '../src/mesh.mjs'
import { feedback, plantOptions } from '../src/coupling.mjs'
import { ev6 } from '../src/ev6.mjs'
import { parseMeasurements, parseCurrents, replayCurrents, waveformCsv, currentCsv, measurementCsv, encodeRows } from '../src/data.mjs'
import { identify, measurementDemo } from '../src/identify.mjs'
import { searchSchedule, maxGap, replaySchedule } from '../src/schedule.mjs'
import { memoryWords, outputWords, frameCsv } from '../src/hardware.mjs'
import { evidence } from '../src/evidence.mjs'
import { spiceDeck, loadSpice } from '../src/spice.mjs'
import { spiceView } from './spice-view.mjs'
import { sensorView, sensorCsv } from './sensors.mjs'

const groups=[
  ['stack','工程','Project',[
    ['overview','封装总览','Package overview'],['project','参数编辑','Edit design'],['report','工程报告','Design report']]],
  ['scope','电源完整性','Power integrity',[
    ['scope','瞬态波形','Transient scope'],['bounds','峰值判定','Peak bounds'],['schedule','时序搜索','Timing search'],
    ['sweep','阻抗扫频','Impedance'],['matrix','耦合矩阵','Port matrix'],['phase','相位合成','Phasor sum'],
    ['fourier','谐波重建','Fourier analysis'],['parts','去耦选型','Decoupling']]],
  ['chip','封装互连','Interconnect',[
    ['mesh','供电平面','Power plate'],['placement','焊点布局','Pad placement'],['outage','单点开路','Open contact']]],
  ['flame','电热协同','Electrothermal',[
    ['thermal','分层热图','Thermal layers'],['transient','温升过程','Warm-up'],['fixed','电热平衡','Equilibrium'],
    ['loop','闭环保护','Feedback'],['guard','数字保护器','RTL guard'],['sensors','测温反演','Thermal sensing']]],
  ['data','数据与验证','Data & validation',[
    ['workload','EV6 功耗','EV6 workload'],['capture','电流回放','CSV replay'],['fit','阻抗反演','Model fitting'],
    ['spice','SPICE 复算','SPICE replay'],['evidence','验证记录','Validation']]]
]
const pages=groups.flatMap((g,j)=>g[3].map(([id,zh,en])=>({id,zh,en,group:j})))
const seeds=cases.map(q=>q.id)
const $=q=>document.querySelector(q)
const side=$('#side'),view=$('#view'),modal=$('#modal'),file=$('#file')
const initial=()=>({terms:128,rank:0,zoom:0,branch:0,noise:.008,layer:0,frame:50,duration:4,layout:0,sigma:.04,lambda:.0005,failed:0,
  intactLimit:40,singleLimit:50,doubleLimit:61,alt0:22,alt1:23,alt2:14,alt3:9,shift:0})
let en=labEnglish(),id='reversal',page='overview',p=preset(),ui=initial(),dirty=false
let currentText='',impedanceCsv='',spiceRows=null,fileMode='',toastId,epoch=0
const cache=new Map()
function memo(key,fn) {
  if(!cache.has(key)) cache.set(key,fn())
  return cache.get(key)
}
function notify(s) {
  clearTimeout(toastId)
  $('#status').textContent=s
  toastId=setTimeout(()=>$('#status').textContent='',3200)
}
function error(e) {
  const box=$('#alert')
  box.textContent=L('输入或求解错误 · ','Input or solver error · ')+e.message
  box.hidden=false
  box.scrollIntoView({block:'nearest'})
}
function context() {return {page,p,ui,currentText,impedanceCsv,spiceRows,memo}}
function go(next,mode='push') {
  if(!pages.some(q=>q.id===next)) throw Error('Unknown view')
  page=next
  const route='#'+id+'/'+page
  if(mode!=='skip' && location.hash!==route) {
    if(mode==='replace') history.replaceState(null,'',route)
    else history.pushState(null,'',route)
  }
  side.classList.remove('open')
  if(modal.open) modal.close()
  render()
  window.scrollTo(0,0)
  $('#workspace').focus({preventScroll:true})
}
function loadExample(key,next,mode='push') {
  const item=cases.find(q=>q.id===key)
  if(!item) throw Error('Unknown example')
  epoch++
  p=preset(key);id=key;ui=initial()
  dirty=false;currentText='';impedanceCsv='';spiceRows=null
  cache.clear()
  go(next||item.page,mode)
}
function parseHash() {
  if(location.hash==='#workspace') return $('#workspace').focus()
  const parts=location.hash.slice(1).split('/')
  const key=parts[0]||'reversal'
  if(parts.length>2 || !seeds.includes(key) || (parts[1]&&!pages.some(q=>q.id===parts[1]))) {
    loadExample('reversal',null,'replace')
    return error(Error(L('无效的示例链接','Unknown example link')))
  }
  if(key===id && parts[1]) go(parts[1],'skip')
  else loadExample(key,parts[1],'replace')
}
function showNav() {
  const scroll=side.querySelector('nav')?.scrollTop??0
  let n=0
  side.innerHTML=`<div class="identity"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#69d8be" d="M2 2h12v12H2zM18 2h12v12H18zM2 18h12v12H2z"/><path fill="#f3b36d" d="M18 18h12v12H18z"/></svg>DieGrid<small>017</small></div>`+
    '<nav aria-label="'+L('实验目录','Experiments')+'">'+groups.map(([symbol,zh,eng,links])=>
      '<div class="group">'+icon(symbol)+L(zh,eng)+'</div>'+links.map(([key,a,b])=>
        button('page-'+key,'<small>'+String(++n).padStart(2,'0')+'</small>'+L(a,b),key===page?'active':'',key===page?'aria-current="page"':'')).join('')).join('')+
    '</nav><div class="bottom"><i class="dot" style="background:#75d7bd"></i>LOCAL <b>v1.0.0</b></div>'
  const nav=side.querySelector('nav')
  nav.scrollTop=scroll
  const active=nav.querySelector('[aria-current]')
  if(active && nav.clientHeight) {
    const a=active.getBoundingClientRect(),b=nav.getBoundingClientRect()
    if(a.bottom>b.bottom||a.top<b.top) nav.scrollTop+=(a.top+a.bottom-b.top-b.bottom)*.5
  }
}
function render() {
  const item=pages.find(q=>q.id===page)
  document.documentElement.lang=en?'en':'zh-CN'
  language(en)
  $('#alert').hidden=true
  showNav()
  const label=L('菜单','Menu')
  $('header').innerHTML=button('menu',icon('menu'),'mobile','aria-label="'+label+'"')+
    select('case',L('实验工程','Experiment'),id,cases.map((v,j)=>[v.id,String(j+1).padStart(2,'0')+' · '+L(v.zh,v.en)+(dirty&&id===v.id?' *':'')]))+
    '<div class="grow"></div>'+
    button('reset',icon('reset'),'iconbtn','aria-label="'+L('恢复内置示例','Reset example')+'" title="'+L('重置','Reset')+'"')+
    findButton(en)+button('language',icon('globe')+L('EN','中文'),'')+
    button('page-project',icon('edit')+'<span class="label">'+L('参数','Edit')+'</span>','narrow','aria-label="'+L('编辑工程','Edit project')+'"')+
    button('exports',icon('down')+'<span class="label">'+L('导出','Export')+'</span>','primary','aria-label="'+L('导出','Export')+'"')
  const showStrategy=item.group===1||['overview','capture','report','spice'].includes(page)
  const title=L(item.zh,item.en)
  document.title='DieGrid · '+title+' / 017'
  $('#heading').innerHTML='<div><div class="kicker">DIEGRID &nbsp; / &nbsp; '+groups[item.group][2]+' &nbsp; / &nbsp; '+String(pages.indexOf(item)+1).padStart(2,'0')+'</div><h1>'+title+'</h1>'+
    (page==='overview'?caption(L('四芯粒供电与电热实验台 · 800 mV 电源轨','Four-chiplet power and thermal lab · 800 mV rail')):'')+'</div>'+
    (showStrategy?radio('strategy',p.focus.strategy,strategies.map((key,k)=>[key,rail(k)])):badge('SEED '+p.draw.seed))
  clearPlots()
  try {
    const c=context()
    if(page==='project') view.innerHTML=projectEditor(c)
    else if(page==='report') view.innerHTML=reportPage(c)
    else if(page==='evidence') view.innerHTML=evidencePage()
    else if(page==='spice') view.innerHTML=spiceView(c)
    else if(page==='sensors') view.innerHTML=sensorView(c)
    else if(item.group===1||['overview','capture','fit'].includes(page)) view.innerHTML=railView(c)
    else view.innerHTML=assemblyView(c)
    bindPlots(view)
  } catch(e) {
    view.innerHTML=controls(button('page-project',L('检查参数','Review project')),button('reset',L('重置','Reset')))
    error(e)
  }
  $('footer').innerHTML='<span>DieGrid 017 &nbsp; / &nbsp; '+L('降阶仿真 · 不作为硬件签核依据','Reduced-order simulation · no hardware sign-off')+'</span>'+
    button('notice',L('数据来源与许可','Data and terms'),'textlink')
}
function update(fn,next,rank=0) {
  const data=structuredClone(p)
  fn(data)
  validateProject(data)
  epoch++
  if(spiceRows && spiceDeck(data)!==spiceDeck(p)) {
    spiceRows=null
    notify(L('网表已变更，已移除上一次 SPICE 结果。','Netlist changed. Previous SPICE results cleared.'))
  }
  p=data;dirty=true
  if(!switches(p).bank && ui.branch>=9) ui.branch=0
  ui.rank=rank
  cache.clear()
  if(next) go(next)
  else render()
}
function fieldChange(name,value) {
  if(name==='case') {
    loadExample(value)
    return
  }
  if(name==='seed') return
  if(Object.hasOwn(ui,name)) {
    ui[name]=Number(value)
    if(['noise','terms','duration','layer','layout','sigma','lambda','failed'].includes(name)) cache.clear()
    render()
    return
  }
  const v=Number(value)
  update(({draw,plant,focus})=>{
    if(name==='strategy') focus.strategy=value
    else if(['port','drive','mhz','budget'].includes(name)) focus[name]=v
    else if(['scale','ambient','leakage','slope','cooling','opened','inject','contact','sheet'].includes(name)) plant[name]=v
    else if(name==='workload') {
      plant.workload=value
      plant.dt=value==='ev6' ? .01 : .025
      plant.frames=value==='ev6'?100:160
    } else if(name==='guard') plant.guard=Boolean(v)
    else if(['fraction','hx','hy','hchip'].includes(name)) {
      const h=plant.hotspots[0]??{chiplet:0,x:.5,y:.5,fraction:0}
      h[{fraction:'fraction',hx:'x',hy:'y',hchip:'chiplet'}[name]]=v
      plant.hotspots[0]=h
    } else if(['draw-rise','draw-hold','draw-period','draw-gap'].includes(name)) draw[name.slice(5)]=v
    else {
      const match=/^(base|swing|caps|r|l|site|angle|amps)(\d+)$/.exec(name)
      if(!match) throw Error('Unknown control')
      const key=match[1],j=+match[2]
      if(key==='amps') plant.currents[j]=v
      else if(key==='angle') focus.angles[j]=v
      else if(['base','swing','caps'].includes(key)) draw[key][j]=v
      else draw.links[j][key==='site'?'a':key]=v
    }
  })
}
function dialog(title,body) {
  modal.innerHTML='<div class="cardhead"><h2>'+title+'</h2>'+button('close',icon('close'),'iconbtn','aria-label="'+L('关闭','Close')+'"')+'</div>'+body
  modal.showModal()
}
function download(name,text) {
  const blob=new Blob([text],{type:name.endsWith('.json')?'application/json':name.endsWith('.csv')?'text/csv;charset=utf-8':'text/plain'})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download='DieGrid-'+p.draw.seed+'-'+name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  if(modal.open) modal.close()
}
function save(key) {
  const {draw,focus,plant}=p,{bank}=switches(p)
  const samples=()=>pulseRun(draw,focus.strategy,{record:true}).samples
  const live=()=>feedback(plant).history
  switch(key) {
    case 'project':return download('project.json',writeProject(p))
    case 'spice':return download('ngspice.cir',spiceDeck(p))
    case 'sensors':return download('sensors.csv',sensorCsv(context()))
    case 'report':return download('report.json',JSON.stringify(summary(p),null,2)+'\n')
    case 'placement':return download('placement.json',JSON.stringify(padReport(context()),null,2)+'\n')
    case 'pair':return download('placement-pair.json',JSON.stringify(pairReport(context()),null,2)+'\n')
    case 'shift':return download('placement-shift.json',JSON.stringify(shiftReport(context()),null,2)+'\n')
    case 'evidence':return download('evidence.json',JSON.stringify(evidence,null,2)+'\n')
    case 'trace':return download('midpoint.csv',waveformCsv(samples()))
    case 'input':return download('current.csv',currentText||currentCsv(samples()))
    case 'replay':return download('replay.csv',waveformCsv(replayCurrents(draw,bank,currentText||currentCsv(samples())).samples))
    case 'fit':return download('impedance.csv',impedanceCsv||measurementCsv(measurementDemo(draw,{noise:ui.noise})))
    case 'order': {
      const s=searchSchedule(draw,bank,Math.min(480,maxGap(draw))).all[ui.rank]
      return download('timing.csv',waveformCsv(replaySchedule(draw,bank,s.order,s.gap).samples))
    }
    case 'sweep': {
      const r=spectrum(pulseNetwork(draw,bank),focus.port,focus.drive,401)
      return download('sweep.csv',encodeRows('MHz,self_mOhm,transfer_mOhm,transfer_deg,row_sum_mOhm',r.points.map(s=>[s.mhz,s.self,s.transfer,s.angle,s.total])))
    }
    case 'mesh': {
      const m=meshFor(plant),r=solveMesh(m)
      return download('plate.csv',encodeRows('x,y,region,load_A,drop_mV',Array.from(r.drop,(d,i)=>[i%m.size,Math.floor(i/m.size),m.region[i],m.load[i],d])))
    }
    case 'loop':return download('loop.csv',frameCsv(live()))
    case 'vectors':return download('vectors.mem',memoryWords(live()))
    case 'expected':return download('expected.mem',outputWords(live()))
    case 'workload':return download('workload.csv',encodeRows('s,Q0_W,Q1_W,Q2_W,Q3_W',ev6.powersW.map((x,i)=>[(i+1)*ev6.dtS,...x])))
    default:throw Error('Unknown export')
  }
}
function action(key) {
  if(key==='pair-compute'||key==='pair-io') {
    Object.assign(ui,{alt0:22,alt1:key==='pair-compute'?23:21,alt2:14,alt3:key==='pair-compute'?9:11})
    return render()
  }
  if(key.startsWith('page-')) return go(key.slice(5))
  if(key.startsWith('save-')) return save(key.slice(5))
  if(key.startsWith('set-')) {
    const [,name,...value]=key.split('-')
    return fieldChange(name,value.join('-'))
  }
  if(key.startsWith('open-')) {
    fileMode=key.slice(5)
    file.value=''
    file.accept=fileMode==='project'?'.json':fileMode==='spice'?'.txt':'.csv'
    file.click()
    return
  }
  if(key.startsWith('z-')) {
    const [,a,b]=key.split('-')
    return update(x=>{x.focus.port=+a;x.focus.drive=+b})
  }
  if(key.startsWith('design-')) {
    const seed=Number(key.slice(7))
    return update(x=>{x.draw=pulseDesign(seed);x.focus.strategy='sync';x.focus.budget=evidence.parts.config.budget},'parts')
  }
  if(key.startsWith('feedback-')) {
    const q=evidence.control[key.slice(9)]
    return update(x=>{x.plant=plantOptions({...q.settings,guard:true})},'loop')
  }
  if(key.startsWith('frozen-')) {
    const [,index,name]=key.split('-')
    const row=evidence.timing.rows[+index],q=row.holdout[name]
    const draw=vary(pulseDesign(q.seed),q.trial)
    const orders=searchSchedule(draw,row.bank)
    const rank=orders.all.findIndex(r=>r.gap===q.gap && r.order.join('')===q.order.join(''))
    if(rank<0 || Math.abs(orders.all[rank].peak-q.y)>1e-7) throw Error('Schedule replay mismatch')
    return update(x=>{x.draw=draw;x.focus.strategy=row.bank?'bank':'sync'},'schedule',rank)
  }
  if(key.startsWith('seed-')) {
    const [,a,b]=key.split('-')
    return update(x=>{x.draw=pulseDesign(+a);x.focus.strategy=strategies[+b]},'bounds')
  }
  if(key.startsWith('install-')) {
    const row=catalog().find(q=>q.id===key.slice(8))
    return update(x=>{x.draw=install(x.draw,row);x.focus.strategy=variant(row,switches(x).spread)},'scope')
  }
  if(key.startsWith('toggle-')||key.startsWith('pads-')) return update(({plant:v})=>{
    if(key.startsWith('pads-')) v.pads=key.slice(5).split('_').map(Number)
    else {
      const k=Number(key.slice(7))
      v.pads=v.pads.includes(k)?v.pads.filter(x=>x!==k):[...v.pads,k].sort((a,b)=>a-b)
    }
    if(!v.pads.includes(v.opened)) v.opened=-1
  },key.startsWith('pads-')?'mesh':null)
  switch(key) {
    case 'language':en=!en;rememberLanguage(en);return render()
    case 'reset':return loadExample(id)
    case 'menu':side.classList.toggle('open');if(side.classList.contains('open')) showNav();return
    case 'close':return modal.close()
    case 'notice':return dialog(L('数据来源和许可','Sources and terms'),caption('UVA HotSpot · example1 / ev6.flp + gcc.ptrace · f18831e48cef5d62580585cca0d7fab6c71bc3cc')+
      '<div style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px">'+E(evidence.notice)+'</div>')
    case 'exports':return dialog(L('保存到本机','Save locally'),'<div class="buttons">'+[
      ['project',L('工程参数','Project')+' JSON'],['report',L('工程报告','Report')+' JSON'],['trace',L('脉冲波形','Rail trace')+' CSV'],
      ['sweep',L('扫频数据','Sweep')+' CSV'],['mesh',L('供电网格','Sheet')+' CSV'],['loop',L('闭环记录','Feedback')+' CSV'],
      ['vectors','RTL · .mem'],['spice','ngspice · .cir'],['evidence',L('验证记录','Evidence')+' JSON']
    ].map(([k,v])=>button('save-'+k,icon('down')+v)).join('')+'</div>'+caption(L('工程 JSON 保存电路、封装、端口和相位等参数。图表、测温反演的临时选项和外部文件需单独记录。','Project JSON saves circuit, plant, ports and phases. Record temporary plot and sensing options and external files separately.')))
    case 'print':return window.print()
    case 'apply-json':return importProject($('#json').value)
    case 'new-seed': {
      const seed=$('[data-field="seed"]').valueAsNumber
      return update(x=>x.draw=pulseDesign(seed),'overview')
    }
    case 'align':case 'zero':return update(({focus})=>{
      const z=impedance(pulseNetwork(p.draw,switches(p).bank),focus.mhz)
      focus.angles=z[focus.port].map(v=>key==='align'?-v.deg:0)
    })
    case 'reset-fit':impedanceCsv='';cache.clear();return render()
    case 'reset-current':currentText='';cache.clear();return render()
    case 'reset-spice':spiceRows=null;cache.clear();return render()
    case 'apply-fit': {
      const fit=memo('fit',()=>identify(p.draw,impedanceCsv?parseMeasurements(impedanceCsv):measurementDemo(p.draw,{noise:ui.noise})))
      const original=impedanceCsv||measurementCsv(measurementDemo(p.draw,{noise:ui.noise}))
      update(x=>{x.draw=fit.design;x.focus.strategy='bank'},'scope')
      impedanceCsv=original
      return
    }
    case 'use-ev6':return update(x=>Object.assign(x.plant,{workload:'ev6',frames:100,dt:.01,scale:1,leakage:0,opened:-1,inject:-1}),'loop')
    default:throw Error('Unknown action')
  }
}
function importProject(text) {
  const next=readProject(text)
  epoch++;p=next;ui=initial();dirty=true
  currentText='';impedanceCsv='';spiceRows=null;cache.clear()
  go('overview')
  notify(L('已载入工程','Project loaded'))
}
document.addEventListener('click',e=>{
  if(e.target.closest('.skip')) {e.preventDefault();$('#workspace').focus();return}
  const item=e.target.closest('button[data-action]')
  if(side.classList.contains('open') && !side.contains(e.target) && item?.dataset.action!=='menu') {
    side.classList.remove('open')
    return
  }
  if(!item || item.disabled) return
  try {action(item.dataset.action)} catch(e) {error(e)}
})
document.addEventListener('keydown',e=>{if(e.key==='Escape') side.classList.remove('open')})
document.addEventListener('change',e=>{
  const el=e.target,name=el.dataset.field
  if(!name) return
  try {
    if(el.type==='number' && (el.value===''||!el.validity.valid)) throw Error(L('输入超出范围或不符合步长。','Check numeric range and step.'))
    fieldChange(name,el.value)
    if(name!=='case' && name!=='seed') document.querySelector('[data-field="'+name+'"]')?.focus({preventScroll:true})
  } catch(err) {render();error(err)}
})
file.addEventListener('change',async()=>{
  const f=file.files[0],rev=epoch,mode=fileMode
  if(!f) return
  try {
    if(f.size>(mode==='project'?65536:mode==='spice'?12000000:2000000)) throw Error(L('文件太大','File too large'))
    const text=await f.text()
    if(epoch!==rev) return
    if(mode==='project') return importProject(text)
    if(mode==='fit') {identify(p.draw,parseMeasurements(text));impedanceCsv=text}
    else if(mode==='spice') {
      const input=loadSpice(text,5)
      if(input.length<2 || input[0][0]!==0 || Math.abs(input.at(-1)[0]-2.048e-8)>1e-17)
        throw Error(L('需要完整的 20.48 ns 仿真','Expected a complete 20.48 ns transient'))
      spiceRows=input
    }
    else {parseCurrents(text);currentText=text}
    cache.clear()
    go(mode==='fit'?'fit':mode==='spice'?'spice':'capture')
    notify(L('已载入本地数据','Local data loaded'))
  } catch(e) {error(e)}
})
bindFinder(()=>({
  english:en,views:pages.map(row=>[row.id,row.zh,row.en]),
  examples:cases.map(row=>[row.id,row.zh,row.en]),go
}))
window.addEventListener('hashchange',parseHash)
parseHash()
