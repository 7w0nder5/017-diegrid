import { L, F, N, percent, button, card, badge, table, caption, go } from './ui.mjs'
import { evidence } from '../src/evidence.mjs'

function contacts(d) {
  const names=L({reference:'参照',mean:'完好均值',minimax:'完好最大值',faultMean:'断点均值',faultMinimax:'断点最大值'},
    {reference:'Reference',mean:'Intact mean',minimax:'Intact max',faultMean:'Open mean',faultMinimax:'Open max'})
  return card(L('固定供电布局 · 跨工况检验','Fixed pad layouts across operating conditions'),
    table([L('优化目标','Objective'),L('焊点编号','Pads'),L('完好越限','Over intact'),L('断点越限','Over with loss'),
      L('断点 P95','Loss P95')+' mV',L('断点最大','Loss max')+' mV',L('当前工程','Design')],
      d.rows.map(r=>[names[r.name],r.pads.join(' · '),N(r.over),N(r.faultOver),F(r.fault.p95),F(r.max),
        button('pads-'+r.pads.join('_'),L('应用布局','Apply pads'),'mini')]))+
    caption(L('用 '+N(d.training)+' 组工况比较 '+N(d.combinations)+' 种布局。固定焊点后，在另外 '+N(d.holdout)+' 组工况逐一断开八个焊点，取每组最坏压降。越限指超过 80 mV。应用布局只替换当前工程的焊点集合。',
      'Train on '+N(d.training)+' conditions and '+N(d.combinations)+' layouts. Freeze the pads, then use the worst of eight single opens on each of '+N(d.holdout)+' new draws. Count peaks above 80 mV. Apply pads keeps your current loads.')),
    12,badge(N(d.states)+L(' 个状态',' states')))
}

function probes(d) {
  const layers=L(['硅层','热界面','均热层','冷却层'],['Silicon','TIM','Spreader','Cooling'])
  return card(L('热反演 · 失去最弱测点','Thermal inverse with critical sensor lost'),
    table([L('测温层','Layer'),'λ = 0','λ = 0.0005','λ = 0.005',L('散热降至 80%','Cooling 80%'),L('散热升至 120%','Cooling 120%')],
      layers.map((name,layer)=>{
        const result=(lambda,actual=1)=>d.results.find(r=>r.layer===layer && r.name==='robust' && r.failed && r.actual===actual && r.lambda===lambda)
        return [name,...[result(0),result(.0005),result(.005),result(.0005,.8),result(.0005,1.2)].map(q=>F(q.p95,4))]
      }))+caption(L('每格为 '+N(d.trials)+' 组噪声下功率 RMSE 的第 95 百分位，单位 W。按单点容错选址，读数噪声 σ = 0.04 K。后两列固定 λ = 0.0005，反演仍用标称散热。原始批量记录未做残差修正。',
      'Power RMSE in W, 95th percentile over '+N(d.trials)+' noise draws per cell. One-loss layout with σ = 0.04 K. Last two columns keep λ = 0.0005 and nominal cooling in the inverse. Batch results precede residual correction.')),
      12,go('sensors',L('查看反演','Inspect inverse')))
}

function parts(d) {
  const labels=L(['不装外接电容','标称最优','九角最坏值最小'],['No bank','Nominal minimum','Nine-corner minimax'])
  return card(L('去耦选型 · 元件独立偏差','Decoupling with independent component errors'),
    table([L('选择方法','Rule'),L('越限次数','Over'),L('越限率','Over rate'),L('平均峰值','Mean peak')+' mV',
      L('九角全通过','Clear corners'),L('其中复测越限','Later failures')],
      d.totals.map((v,i)=>[labels[i],N(v.fail),percent(v.fail/(d.draws*d.trials),3),F(v.sum/d.draws),N(v.cornerPass),N(v.cornerMiss)]))+
    caption(L('每组从 '+N(d.config.designs)+' 个方案选型。固定后用 '+N(d.trials)+' 组独立元件偏差复测。末两列按设计计数，复测只要有一次超过 80 mV 就计入。',
      'Choose among '+N(d.config.designs)+' designs, freeze the parts, then apply '+N(d.trials)+' independent trials. The last two columns count designs. One peak above 80 mV is enough to count a later failure.'))+
    [d.comparison.maxGain,d.comparison.maxPenalty].filter(Boolean).map(q=>button('design-'+q.seed,
      L('复查选型 ','Inspect design ')+q.seed+' · ΔP95 '+F(q.gain)+' mV','mini')).join(' ')+
    caption(L('ΔP95 为标称选型减去九角选型。按钮会载入标称电路，页面上的交互抽样与上表的独立验证批次不同。',
      'ΔP95 is nominal minus minimax. Buttons load the original circuit. The interactive sampling set differs from the holdout above.')),
    12,badge(N(d.draws*d.trials)+L(' 组配对',' matched trials')))
}

function timing(d) {
  const labels=L(['无外接电容','接入两颗电容'],['Bare','With bank'])
  const cells=[]
  for(const [i,row] of d.rows.entries()) {
    for(const [key,label] of [['firstRegression',L('首次越限反转','First regression')],['largestBenefit',L('最大改善','Largest gain')]]) {
      const q=row.holdout[key]
      if(q) cells.push([labels[i],label,q.seed,q.trial,F(q.x,4),F(q.y,4),
        button('frozen-'+i+'-'+key,q.order.join(' → ')+' · '+q.gap+' ps','mini')])
    }
  }
  return card(L('固定时序 · 独立元件复测','Frozen launch order under independent variation'),
    table([L('网络','Network'),L('同步通过','Sync pass'),L('固定时序通过','Frozen pass'),L('挽回','Rescued'),
      L('新增越限','Regressed'),L('平均改善','Mean gain')+' mV'],d.rows.map(({holdout:h},i)=>
        [labels[i],N(h.basePass),N(h.chosenPass),N(h.rescued),N(h.regressed),F(h.gainSum/(d.draws*d.trials),3)]))+
    caption(L('每个标称电路搜索 577 种时序。固定顺序与间隔后，再配对测试 '+d.trials+' 组偏差。两列通过数使用相同的 20 ps 采样点和矩阵指数推进。',
      'Search 577 schedules per nominal circuit. Freeze the result before '+d.trials+' paired tolerance tests. Both columns use matrix-exponential samples at 20 ps.'))+
    table([L('网络','Network'),L('案例','Case'),L('设计','Design'),L('偏差','Trial'),L('同步','Sync')+' mV',
      L('固定','Frozen')+' mV',L('重放固定顺序','Replay frozen order')],cells)+
    caption(L('点击载入带偏差的电路并选中原定时序。排名基于变化后的元件，所以选中项可能排在首位之后。','Load the perturbed circuit with the frozen order selected. Its rank reflects the changed components.')),
    12,badge(N(d.schedules)+L(' 种时序评估',' schedules scored')))
}

function feedbackStudy(d) {
  const labels=L(['只观测','闭环限流'],['Monitor only','Closed loop'])
  const records=[['saved',L('减少越限帧最多','Most frames saved')],['lowestService',L('满足率最低','Lowest service')],
    ['dropCost',L('最大压降代价','Largest droop penalty')],['temperatureCost',L('最大温升代价','Largest thermal penalty')]]
  return card(L('电热保护 · 限流的代价','Electrothermal protection and service trade-off'),
    table([L('控制','Control'),L('压降越限帧','Over 80 mV'),L('过热帧','At least 95 °C'),L('平均动态满足率','Mean service'),
      L('平均输入','Mean input')+' J',L('超模型范围','Cutoffs')],[d.off,d.on].map((q,i)=>[
      labels[i],N(q.overMvFrames),N(q.overCFrames),percent(q.serviceSum/d.paired,3),F(q.energySum/d.paired,3),N(q.cutoff)]))+
    caption(L('完整配对 '+N(d.paired)+' 组。'+N(d.fewerViolations)+' 组越限帧减少，'+N(d.moreViolations)+' 组增加。任一条件触发的帧只计一次。越限按原始浮点值统计，硬件读取取整后的数值，下一帧执行。',
      N(d.paired)+' complete pairs. '+N(d.fewerViolations)+' saw fewer violating frames and '+N(d.moreViolations)+' saw more. Count the union once. The monitor sees rounded codes and commands the next frame.'))+
    records.filter(([k])=>d[k]).map(([k,label])=>button('feedback-'+k,label+' · '+d[k].seed,'mini')).join(' ')+
    caption(L('按钮载入该工况并开启保护。关闭限流可对照相同输入。','Load the test settings with protection enabled. Disable limiting for the matched comparison.')),
    12,badge(N(d.frames)+L(' 帧',' frames')))
}

export function studies() {
  return (evidence.parts?parts(evidence.parts):'')+(evidence.timing?timing(evidence.timing):'')+
    contacts(evidence.layouts)+(evidence.control?feedbackStudy(evidence.control):'')+(evidence.inverse?probes(evidence.inverse):'')
}
