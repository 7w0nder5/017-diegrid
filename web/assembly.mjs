import { L, F, N, percent, palette, port, button, go, note, badge, card, grid, metrics, table, select, number, slider, controls, radio, portControl, portOptions, caption } from './ui.mjs'
import { line, field, bars, scatter } from './plots.mjs'
import { vector } from '../src/network.mjs'
import { solveMesh, sheetBasis, analyzePads } from '../src/mesh.mjs'
import { rankPlacements } from '../src/placement.mjs'
import { thermalModel, solveSteady, simulateTransient } from '../src/thermal.mjs'
import { equilibrium, feedback } from '../src/coupling.mjs'
import { ev6 } from '../src/ev6.mjs'
import { meshFor, placementStudy } from '../src/report.mjs'

const lanes=[0,1,2,3]
const modes=()=>L(['正常','限流','恢复','锁存'],['Normal','Limited','Recover','Latched'])
const off=()=>L('关闭','Off')
const on=()=>L('开启','On')
function plantInputs(p) {
  return controls(number('ambient',L('环境','Ambient')+' °C',p.ambient,0,80),
    number('cooling',L('冷却倍数','Cooling ×'),p.cooling,.05,5),
    number('scale',L('负载倍数','Activity ×'),p.scale,.1,2.5),
    number('leakage',L('漏电占比','Leakage fraction'),p.leakage,0,.3),
    number('slope',L('漏电温度系数','Leakage slope')+' K⁻¹',p.slope,0,.03))
}
function railInputs(p) {
  return controls(...p.currents.map((x,i)=>number('amps'+i,port(i)+' · A',x,0,80)),
    number('sheet',L('方阻','Sheet')+' · mΩ/□',p.sheet,.01,50),
    number('contact',L('接触','Contact')+' · mΩ',p.contact,.01,100))
}
function hotInputs(p) {
  const h=p.hotspots[0]||{chiplet:0,x:.5,y:.5,fraction:0}
  return controls(select('hchip',L('热源区域','Heat source'),h.chiplet,portOptions()),
    number('hx','X / W',h.x,0,1),number('hy','Y / H',h.y,0,1),
    number('fraction',L('热点占比','Hotspot fraction'),h.fraction,0,1))
}
function controlInputs(p) {
  return controls(select('workload',L('负载','Workload'),p.workload,[['burst',L('阶跃','Burst')],['constant',L('恒定','Flat')],['ev6','EV6']]),
    select('opened',L('开路焊点','Open contact'),p.opened,[[-1,L('无','None')],...p.pads.map(k=>[k,'P'+k])]),
    select('inject',L('注入故障','Inject fault'),p.inject,[[-1,L('无','None')],...portOptions()]),
    select('guard',L('应用保护','Guard applied'),Number(p.guard),[[1,on()],[0,off()]]))
}
function combo(p) {
  return card(L('封装工况','Package settings'),plantInputs(p)+controlInputs(p)+caption(L('故障注入在全程 28% 处。焊点开路覆盖 30% 到 70% 的区间。进入最后 30% 后请求清除故障，仍需满足释放门限。','Fault injection at 28%. Contact opens from 30% to 70%. Clear requests begin at 70% and require safe release conditions.')))
}
function padsTable(rows) {
  return table([L('焊点编号','Contacts'),L('正常','Intact')+' mV',L('最坏','Worst')+' mV',L('断开','Open'),''],rows.map(v=>[
    v.pads.join(' · '),F(v.peak,3),F(v.worst,3),v.missing==null?'—':'P'+v.missing,button('pads-'+v.pads.join('_'),L('应用','Apply'),'mini')]))
}
function padStudy(c) {
  return c.memo('placement-two',()=>placementStudy(c.p))
}
export function padReport(c) {
  const {intactLimit,singleLimit,doubleLimit}=c.ui
  return padStudy(c).assess([intactLimit,singleLimit,doubleLimit])
}
export function pairReport(c) {
  const {intactLimit,singleLimit,doubleLimit}=c.ui
  return padStudy(c).across([intactLimit,singleLimit,doubleLimit],lanes.map(i=>c.ui['alt'+i]))
}
export function shiftReport(c) {
  const {intactLimit,singleLimit,doubleLimit}=c.ui
  return padStudy(c).migration([intactLimit,singleLimit,doubleLimit])
}
function shiftCard(c) {
  const title=L('负载会往哪个方向移动？','What if the direction of the load shift is unknown?')
  const hint=caption(L('从工况 A 出发，保持总电流不变。每区 0 至 80 A，均为乘负载倍数前的数值。转移量只计流出电流，各区可同时变化。','Start at A and hold total demand fixed. Allow 0 to 80 A per region before activity scaling. Count outgoing current once, with simultaneous changes allowed.'))
  if(!c.ui.shift) return card(title,hint,12,button('set-shift-1',L('计算全方向余量','Find safe redistribution'),'mini'))
  const {layouts,solves,original,best}=shiftReport(c)
  const controls=button('save-shift',L('转移边界','Boundary')+' JSON','mini')+' '+button('set-shift-0',L('收起','Hide'),'mini')
  if(!best) return card(title,hint+note(L('起始负载已无可行布局。','No layout passes the starting load.'),'warn'),12,controls)
  const rows=[original,best].map(({pads,radiusA,witness:w},i)=>[
    i?L('转移量最大','Largest safe shift'):L('原负载最优','Nominal optimum'),pads.join(', '),F(Math.floor(radiusA*1e6)/1e6,6),
    w?w.currents.map(x=>F(x,4)).join(', '):L('全部可行','All loads pass'),
    w?.opened.map(k=>'P'+k).join(' + ')||'—',w?.site??'—',w?.limitMv??'—'])
  return card(title,hint+table([L('目标','Objective'),L('焊点','Pads'),L('安全转移量','Safe shift')+' A',
    L('临界四区电流','Boundary currents')+' A',L('开路','Open'),L('节点','Cell'),'mV'],rows)+
    caption(N(layouts)+L(' 个起始布局，',' nominal layouts, ')+N(solves)+L(' 次矩阵分解。每次复用四组单位电流响应，临界电流另行求解。温度和热点占比固定。',' matrix factorizations. Reuse four unit responses and independently replay the boundary. Temperature and hotspot fractions stay fixed.'))+
    button('pads-'+best.pads.join('_'),L('应用转移量最大布局','Apply shift optimum'),'mini'),12,controls)
}
function pairCard(c) {
  const {decision:d,endpoints:{A,B},replay,retainA,alternateCurrents:b}=pairReport(c)
  const {currents:a,scale}=c.p.plant
  const amps=v=>F(v.reduce((s,x)=>s+x,0)*scale,3)+' A'
  const fields=controls(...b.map((v,i)=>number('alt'+i,'B · '+port(i)+' · A',v,0,80)))
  const presets=button('pair-compute','B = [22, 23, 14, 9]','mini')+' '+button('pair-io','B = [22, 21, 14, 11]','mini')
  const mark=d.feasible?button('pads-'+d.pads.join('_'),L('应用联合布局','Apply joint layout'),'mini'):''
  const text=d.feasible?L('同一布局覆盖所有混合负载','One layout covers every mixture'):
    L('没有共同布局。下表列出最大占用率最低的方案','No shared layout. The table shows the smallest worst-case utilization')
  const cases=table([L('最多开路数','Max opens'),L('仅 A','A only'),L('仅 B','B only'),L('共同达标','Both'),
    L('最坏负载','Worst load'),L('断点','Open'),L('节点','Cell'),'mV',L('预算占用率','Budget used')],
    d.stages.map((s,i)=>[i,N(A.remaining[i]),N(B.remaining[i]),N(s.remaining),s.endpoint,
      s.opened.map(k=>'P'+k).join(' + ')||'—',s.site,F(s.peakMv,4),
      badge(percent(s.peakMv/s.limitMv,4),s.marginMv<0?'fail':'pass')+(s.binding?' '+L('瓶颈','Binding'):'')]))
  const transfer=retainA?L('保留 A 最优布局，B 的占比可从 0 提高到 ','Keep the A optimum and increase the B share from 0 to ')+percent(retainA.fractionB,4):
    L('负载 A 已无解。','No layout passes load A.')
  return card(L('负载改变后还能用同一布局吗？','Can both loads share one layout?'),
    caption('A = ['+a.join(', ')+'] · '+L('两组区域电流共用负载倍数 ','Both use the same activity factor ')+scale+
      ' · A → '+amps(a)+' · B → '+amps(b))+fields+presets+
    note(text+' · '+d.pads.join(' · ')+' '+mark,d.feasible?'':'warn')+cases+caption(transfer)+
    caption(L('混合负载 (1−t)A + tB。固定温度、电阻、热点占比和断点时，节点压降随 t 线性变化，峰值受两个端点约束。选中布局逐个断点重算，中点节点最大误差 ',
      'Mix (1−t)A + tB. With temperature, resistances, hotspot fractions and outages fixed, each node varies linearly. The endpoints bound the peak. Direct midpoint checks across all outages give a maximum nodal error of ')+replay.midpointErrorMv.toExponential(2)+' mV.'),
    12,button('save-pair',L('两组负载与复核','Load pair and replay')+' JSON','mini'))
}
function budgetCard(c) {
  const {count,decision:d,replay,uniformAmbient:t,source:{plant}}=padReport(c)
  const labels=L(['正常','至多一处开路','至多两处开路'],['Intact','Up to one open','Up to two opens'])
  const fields=['intactLimit','singleLimit','doubleLimit']
  const inputs=controls(...d.limitsMv.map((x,i)=>number(fields[i],labels[i]+' · mV',x,.001,800)),
    number('ambient',L('环境温度','Ambient')+' · °C',plant.ambient,t.minC,t.maxC))
  const summary=d.feasible?N(d.remaining[2])+' / '+N(count)+L(' 个布局达标',' layouts pass'):
    L('无可行布局。下表列出最接近要求的方案。','No feasible layout. The table shows the lowest worst-case utilization.')
  const scale=d.loadFactor===null?L('没有可表示的有限倍率','No finite scale to display'):
    L('电流上限为当前的 ','Uniform current limit is ')+F(d.loadFactor,6)+L(' 倍',' × present current')
  const body=table([L('工况','Cases'),L('累计合格数','Still feasible'),L('最坏断点','Worst opens'),
    L('限值','Limit')+' mV',L('峰值','Peak')+' mV',L('余量','Slack')+' mV',L('判定','Decision')],
    d.stages.map(s=>[
      labels[s.upTo]+(s.binding?' '+badge(L('瓶颈','Binding')):''),N(s.remaining),
      s.opened.map(k=>'P'+k).join(' + ')||'—',s.limitMv,F(s.peakMv,4),
      Math.abs(s.marginMv)<.0001 && s.marginMv!==0?s.marginMv.toExponential(3):F(s.marginMv,4),
      s.marginMv>=0?badge(L('达标','Pass'),'pass'):badge(L('越限','Over'),'fail')
    ]))
  const mark=d.feasible?button('pads-'+d.pads.join('_'),L('应用达标布局','Apply feasible layout'),'mini'):''
  const amps=plant.currents.reduce((a,b)=>a+b,0)*plant.scale
  const thermal=t.range==='partial'?L('当前电流下临界均温 ','Uniform temperature limit at this load ')+F(t.limitC,4)+' °C':
    t.range==='none'?L('0 至 80 °C 全程无解','No feasible layout from 0 to 80 °C'):L('0 至 80 °C 全程可行','Feasible throughout 0 to 80 °C')
  const input=L('当前总电流 ','Total current ')+F(amps,3)+' A · '+plant.pads.length+L(' 个焊点',' pads')
  return card(L('三档压降预算 · 固定焊点数量','Three drop budgets at fixed pad count'),inputs+
    caption(input)+note(summary+' · '+scale+' · '+thermal,d.feasible?'':'warn')+
    '<div class="row"><p>'+L('选中焊点','Selected pads')+'　'+d.pads.join(' · ')+'</p>'+mark+'</div>'+body+
    caption(L('每行继续筛选上一行的布局。选择最高预算占用率最小的布局。电流上限固定温度和各区电流比例，温度上限固定电流且假定铜层和接触点均温，不计自热。示例限值随本页 JSON 导出。',
      'Each row filters the preceding set. Minimize the highest fraction of budget used. Scale currents together at fixed temperature, or vary uniform sheet and contact temperature at fixed load. No self-heating. This JSON includes the example limits.'))+
    caption(N(replay.rows.length)+L(' 个工况逐一重建节点方程，峰值最大差异 ',' full nodal replays. Maximum peak difference ')+replay.maxErrorMv.toExponential(2)+' mV.'),
    12,button('save-placement',L('预算与复核','Limits and replay')+' JSON','mini'))
}
function hotName(layer) {
  return L(['硅层','热界面层','均热层','冷却层'],['Silicon','TIM','Spreader','Cooling'])[layer]
}
function thermalSlice(model,values,layer,extent) {
  const n=model.nx*model.ny
  return field(values.slice(layer*n,(layer+1)*n),model.nx,'°C',{label:hotName(layer),extent})
}
export function assemblyView(c) {
  const {p,ui,page,memo}=c,{plant,focus}=p
  const q=focus.port
  const model=()=>memo('model',()=>thermalModel())
  const layerPicker=()=>select('layer',L('层','Layer'),ui.layer,lanes.map(i=>[i,hotName(i)]))
  const loop=()=>memo('feedback',()=>feedback(plant))
  if(['mesh','outage','placement'].includes(page)) {
    const sheet=memo('plate',()=>meshFor(plant)),pads=sheet.pads
    const base=memo('mesh',()=>solveMesh(sheet))
    const faults=memo('faults',()=>analyzePads(sheetBasis(sheet),pads,{fields:true}))
    const stats=metrics([[L('最大直流压降','Peak DC drop'),F(base.peak,3),'mV',L('环境温度下','At ambient')],
      [L('铜层损耗','Sheet loss'),F(base.sheetLoss*.001,3),'W'],
      [L('焊点损耗','Contact loss'),F(base.contactLoss*.001,3),'W'],
      [L('当前布局最坏单开路','Current worst single open'),F(faults.worst,3),'mV',faults.missing==null?'—':'P'+faults.missing,faults.worst>80?'fail':'pass']])
    if(page==='mesh') {
      const amp=Math.max(...base.current.map(Math.abs))||1
      const arrows=sheet.edges.flatMap(([a,b],i)=>{
        const t=base.current[i],r=Math.abs(t)/amp
        return r>.29?[t>=0?[a,b,r]:[b,a,r]]:[]
      })
      const pins='<div class="tilemap">'+sheet.at.map((_,j)=>button('toggle-'+j,'P'+j+'<small>'+F(base.viaA[j],2)+' A</small>',pads.includes(j)?'active':'',`aria-pressed="${pads.includes(j)}"`)).join('')+'</div>'
      return stats+grid(card(L('供电平面 · 16 × 16','Power plate · 16 × 16'),field(base.drop,16,'mV',{pins:sheet.at,active:pads,arrows})+
        caption(L('箭头显示超过最大支路电流 29% 的电流方向。温度取设定的环境值。','Arrows show branches above 29% of maximum current. Sheet temperature equals ambient.')),6,button('save-mesh','CSV','mini')),
        card(L('切换供电焊点','Toggle supply contacts'),pins+
          caption(L('保留至少两个触点。每次操作都会重新求解整张铜层。','Keep at least two contacts. The sheet is solved after each edit.'))+
          '<div class="row">'+go('placement',L('搜索布局','Search layouts'))+go('outage',L('断点分析','Outage analysis'))+'</div>',6,badge(pads.length+' / 16')),
        card(L('恒流负载与铜层','Current demand and plate'),railInputs(plant)+hotInputs(plant)+caption(L('这里的安培值表示整区负载，乘以负载倍数。该平面与纳秒级脉冲网络采用不同的空间和时间尺度。','Region currents are multiplied by activity. This DC plate is distinct from the nanosecond pulse model.')),12,number('scale',L('负载倍数','Activity ×'),plant.scale,.1,2.5)))
    }
    if(page==='placement') {
      const two=pads.length>=3?padStudy(c).search:null
      const r=two?.single??memo('placement',()=>rankPlacements(sheet,pads.length))
      const prior=two?.ranking.find(v=>v.pads.join(',')===r.robust.pads.join(','))
      const comparison=two?table([L('设计目标','Design'),L('焊点','Pads'),L('最坏断点','Worst opens'),'mV'],
        [prior,two.robust].map((v,i)=>[i?L('容忍两处','Two opens'):L('容忍一处','One open'),v.pads.join(', '),v.opened.join(', ')||'—',F(v.worst,3)]))+
        caption(L('两种方案都复核完好、单开路和双开路。相同剩余焊点共用一次求解。','Both designs face intact, single and double outages. Each surviving set is solved once.'))+
        caption(N(two.cases)+L(' 个工况，',' cases, ')+N(two.solves)+L(' 次求解',' solves')):
        note(L('比较双开路需要至少三个焊点。','Use at least three contacts for double outages.'))
      return grid(two?budgetCard(c)+pairCard(c)+shiftCard(c):'',card(L('所有等预算布局','All fixed-budget layouts'),scatter(r.ranking,r.nominal,r.robust)+
        caption(L('每种布局均复算完整供电和每一个单点开路。相近点合并显示。','Every layout is evaluated intact and with every individual contact open. Nearby plot points are merged.')),7,badge(N(r.count)+' × '+(pads.length+1))),
        card(L('最优方案对照','Best layouts'),bars([[L('正常最优','Intact optimum'),r.nominal.peak],[L('其最坏开路','Its worst open'),r.nominal.worst,palette[2]],[L('容错最优','Fault optimum'),r.robust.peak],[L('其最坏开路','Its worst open'),r.robust.worst,palette[2]]],'mV')+
          note(L('采用容错最优方案，最坏压降降低 ','Minimax placement reduces worst drop by ')+F(r.nominal.worst-r.robust.worst,3)+' mV'+L('，完整供电压降增加 ',' and increases intact drop by ')+F(r.robust.peak-r.nominal.peak,3)+' mV.')+go('mesh',L('调整焊点数量','Change pad count')),5),
        card(L('同时断开两个焊点','Two simultaneous opens'),comparison,12),
        card(L('单点开路帕累托前沿','Single-open Pareto frontier'),padsTable(r.frontier),12,badge(N(r.frontier.length))))
    }
    const missing=plant.opened>=0?plant.opened:faults.missing??pads[0]
    const target=faults.faults.find(x=>x.pad===missing)
    const direct=solveMesh(sheet,pads.filter(k=>k!==missing))
    const residual=Math.max(...direct.drop.map((v,j)=>Math.abs(v-target.drop[j])))
    return stats+grid(card(L('开路后的电压分布','Drop after opening'),field(target.drop,16,'mV',{pins:sheet.at,active:pads,missing})+
      caption(L('红叉为断开位置。与直接重算的最大差异为 ','Red cross marks the open. Maximum difference from direct refactorization is ')+residual.toExponential(2)+' mV.'),6,badge('P'+missing)),
      card(L('单点失效扫描','Single-contact failures'),table([L('断开','Opened'),'mV','Δ mV',L('最差节点','Peak cell')],faults.faults.map(v=>[button('set-opened-'+v.pad,'P'+v.pad,'mini '+(missing===v.pad?'active':'')),F(v.peak,3),F(v.peak-base.peak,3),'('+(v.site%16)+', '+Math.floor(v.site/16)+')']))+
        caption(L('选择断点也会更新闭环实验中的临时开路设置。','Selecting a contact also sets the temporary outage for feedback.'))+go('loop',L('观察限流','Inspect controller')),6))
  }
  if(['thermal','transient'].includes(page)) {
    const m=model(),watts=plant.currents.map(i=>i*plant.scale*.8)
    const options={hotspots:plant.hotspots,coolingScale:plant.cooling}
    const steady=memo('steady',()=>solveSteady(m,watts,plant.ambient,options))
    const transient=page==='transient'
    const result=transient?memo('transient',()=>simulateTransient(m,watts,plant.ambient,{...options,durationS:ui.duration,steps:160,recordEvery:1})):steady
    const range=[Math.min(...result.fieldC),Math.max(...result.fieldC)]
    const header=metrics([[L('峰值温度','Peak temperature'),F(result.peakC),'°C',hotName(0),result.peakC>=95?'fail':'pass'],
      [L('输入功率','Input'),F(watts.reduce((s,v)=>s+v,0)),'W'],[L('边界散热','Boundary'),F(result.boundaryW),'W'],
      [L('储热速率','Storage rate'),F(result.accumulationW),'W',L('平衡残差 ','Residual ')+result.energyResidualW.toExponential(1)+' W']])
    const curve=transient?line(result.history.map(h=>h.timeS),lanes.map(i=>[port(i),result.history.map(h=>h.chipletC[i])]),{unit:'°C',axis:'s',width:566}):''
    return header+grid(card(hotName(ui.layer)+' · 8 × 8',thermalSlice(m,result.fieldC,ui.layer,range),6,layerPicker()),
      card(transient?L('各区平均温度','Region averages'):L('热源与峰值','Source and peak'),curve+
        table([L('区域','Region'),'W',L('平均','Mean')+' °C',L('峰值','Peak')+' °C'],lanes.map(i=>[port(i),F(watts[i]),F(result.chipletC[i]),F(result.chipletPeakC[i])]))+
        (transient?slider('duration',L('加热时长','Duration'),ui.duration,.1,12,.1,'s'):bars(lanes.map(k=>[hotName(k),Math.max(...result.fieldC.slice(k*64,k*64+64)),palette[k]]),'°C')),
        6,go(transient?'thermal':'transient',transient?L('稳态','Steady'):L('瞬态','Transient'))),
      card(L('热源设置','Heat source settings'),hotInputs(plant)+plantInputs(plant)+caption(L('四区恒定热源取请求电流 × 0.8 V × 负载倍数，单独考察导热。完整的电阻温漂和漏电反馈见耦合求解。','This isolated heat study uses constant current requests × 0.8 V × activity. The coupled solver also models resistance drift and leakage.')),12,go('fixed',L('电热耦合','Coupling'))))
  }
  if(page==='fixed') {
    const v=memo('equilibrium',()=>equilibrium(plant))
    const ok=v.status==='converged'
    return metrics([[L('最终迭代峰温','Last peak'),F(v.thermal.peakC),'°C','',ok?'pass':'fail'],[L('电源输入','Input'),F(v.input),'W'],
      [L('最大压降','Peak drop'),F(v.result.peak),'mV'],[L('迭代残差','Fixed-point residual'),v.residualK.toExponential(2),'K']])+
      grid(card(L('迭代过程','Iteration history'),line(v.history.map(r=>r.iteration),[[L('峰温','Peak temperature'),v.history.map(r=>r.peak)]],{axis:L('迭代','Iteration'),unit:'°C',width:540})+
        note(ok?L('芯粒均温最大残差已小于 10⁻⁶ K。','Largest temperature update below 10⁻⁶ K.'):
          v.status==='range'?L('峰温超过 150 °C 模型边界，已停止迭代，末步不可用作稳态。','Peak over 150 °C. The final iterate is outside the model range, not a steady state.'):
          L('已到迭代上限。','Iteration limit reached.'),ok?'':'warn'),6,badge(v.status,ok?'pass':'fail')),
        card(L('耦合硅层温度','Coupled silicon temperature'),thermalSlice(model(),v.thermal.fieldC,0),6),
        card(L('分区功率收支','Region power balance'),table([L('区域','Region'),'A',L('芯粒功率','Die W')+' / W',L('互连损耗','Loss')+' / W',L('总热源','Heat')+' / W','°C'],lanes.map(i=>[port(i),F(v.currents[i]),F(v.result.delivered[i],4),F(v.result.chipLoss[i]/1000,4),F(v.watts[i],4),F(v.thermal.chipletC[i])]))+
          caption(L('固定负载，不启用保护。选择了开路焊点时，整个稳态求解都将其移除。','Constant load with no active limiting. The selected open contact is absent for the entire steady solve.'))+plantInputs(plant),12,go('loop',L('瞬态闭环','Dynamic loop'))))
  }
  if(page==='workload') {
    const t=ev6.powersW.map((_,i)=>(i+1)*ev6.dtS)
    const aligned=ev6.powersW.map(x=>x.reduce((a,b)=>a+b,0))
    const replay=memo('ev6',()=>feedback({...plant,workload:'ev6',scale:1,guard:false,leakage:0,inject:-1,opened:-1}))
    return metrics([[L('采样间隔','Sample interval'),10,'ms'],[L('总时长','Window'),1,'s'],[L('峰值功率','Peak load'),F(Math.max(...aligned),4),'W'],
      [L('总能量','Energy'),F(replay.inputJ,6),'J']])+grid(card(L('原始功耗按几何区域聚合','Power grouped by quadrant'),
      line(t,lanes.map(i=>['Q'+i,ev6.powersW.map(q=>q[i])]),{unit:'W',axis:'s',steps:true,width:580}),6,button('save-workload','CSV','mini')),
      card(L('映射后的结温','Mapped temperatures'),
      line(t,lanes.map(i=>['Q'+i,replay.history.map(q=>q.temps[i])]),{unit:'°C',axis:'s',width:580}),6,badge('EV6 · gcc')),
      card(L('数据来源与假设','Provenance and assumptions'),note(L('UVA HotSpot 的 EV6 示例提供 30 个功能块的模拟功耗。每块按与四个等面积区域的重叠比例分配，逐帧保持总功率。四区标签只表示位置。图中重放关闭保护和漏电，不使用额外活动缩放。','The UVA HotSpot EV6 example supplies 30 simulated block powers. Area overlap maps each block to four geometric quadrants with total power conserved per frame. This replay uses unit activity, no leakage and no limiting.'))+
        caption(L('该示例没有实测芯粒和纳秒开关的信息。','This trace provides no physical chiplet measurements or nanosecond switching activity.'))+
        '<div class="buttons">'+button('use-ev6',L('送入闭环','Apply to feedback'),'primary')+button('notice',L('来源和许可','Source and terms'))+'</div>'))
  }
  const r=loop(),x=r.history.map(s=>s.time)
  const status=metrics([[L('最高温度','Peak temperature'),F(r.peakC),'°C',r.status,r.peakC>=95?'fail':'pass'],
    [L('最大压降','Maximum drop'),F(r.peakMv),'mV','',r.peakMv>80?'fail':'pass'],[L('动态电流满足率','Dynamic service'),percent(r.served,2)],
    [L('限流通道帧数','Limited lane frames'),N(r.limited),' / '+N(4*x.length)]])
  const warning=r.status==='range'?note(L('峰温超过 150 °C，显示截至模型边界的记录。','Peak temperature exceeded 150 °C. Records end at cutoff.'),'warn'):''
  if(page==='loop') {
    const other=memo('opposite',()=>feedback({...plant,guard:!plant.guard}))
    const pair=plant.guard?[r,other]:[other,r]
    const length=Math.min(...pair.map(f=>f.history.length))
    const chart=(key,unit,threshold)=>line(x.slice(0,length),pair.map((f,i)=>[i?off():on(),f.history.slice(0,length).map(v=>v[key]),palette[i?2:0]]),{unit,axis:'s',threshold,width:555})
    return status+warning+grid(card(L('热点温度','Hottest cell'),chart('peak','°C',95),6,badge(L('保护对照','Guard comparison'))),
      card(L('供电压降','Rail drop'),chart('drop','mV',80),6,go('guard',L('检查时钟周期','Inspect cycles'))),
      card(L('电热能量账本','Energy balance'),table([L('保护','Guard'),L('输入','Input')+' J',L('互连损耗','Loss')+' J',L('边界','Boundary')+' J',L('储热','Stored')+' J',L('残差','Residual')+' J',L('满足率','Service'),L('帧数','Frames')],
        pair.map((f,i)=>[i?off():on(),F(f.inputJ,4),F(f.lossJ,4),F(f.boundaryJ,4),F(f.storedJ,4),f.balance.toExponential(2),percent(f.served,2),N(f.history.length)]))+
        caption(L('互连损耗已计入热源。两条曲线显示相同长度的区间，表格保留每次运行的全部帧。','Interconnect loss is included in heat sources. Curves share a common time span. Totals use all frames in each run.')),12,button('save-loop','CSV','mini')),
      combo(plant))
  }
  const index=Math.min(ui.frame,x.length-1),h=r.history[index]
  return status+warning+grid(card(L('保护器寄存器轨迹','Registered controller trace'),
    line(x,[[L('本拍应用','Applied now'),r.history.map(t=>t.applied[q])],[L('下拍命令','Next command'),r.history.map(t=>t.control.limitQ8[q])]],{unit:'0–255',axis:'s',width:870,steps:true,min:0,max:255,marker:x[index]})+
      slider('frame',L('帧序号','Frame index'),index,0,x.length-1),12,portControl(focus)),
    card(L('四通道传感器与状态','Sensors and state'),table([L('端口','Port'),'mV','°C',L('状态','State'),L('危险计数','Trips'),L('释放计数','Clear'),L('本拍','Now'),L('下拍','Next')],lanes.map(i=>[port(i),h.frame.supplyMv[i],h.frame.temperatureC[i],modes()[h.control.mode[i]],h.control.badCycles[i],h.control.goodCycles[i],h.applied[i],h.control.limitQ8[i]]))+
      note(L('最低电压和最高温度先四舍五入为整数。≤720 mV 或 ≥95 °C 触发，迟滞带保持计数，≥760 mV 且 ≤85 °C 才满足释放条件。保护关闭时仍记录旁路监视器的输出。','Round minimum voltage and maximum temperature to integers. Trip at ≤720 mV or ≥95 °C. The hysteresis band holds counters. Release needs ≥760 mV and ≤85 °C. With limiting off, the guard runs as an observer.'))+
      '<div class="buttons">'+button('save-vectors',L('导出 RTL 输入','RTL input'))+button('save-expected',L('导出预期输出','RTL output'))+'</div>',12,badge(F(h.time,3)+' s')),combo(plant))
}
