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

export function studies() {
  return contacts(evidence.layouts)+(evidence.inverse?probes(evidence.inverse):'')
}
