import { L, F, N, button, card, controls, table, badge, note, caption, grid, metrics, number, portControl, select } from './ui.mjs'
import { line } from './plots.mjs'
import { vector } from '../src/network.mjs'
import { sensorReplay } from '../src/refinement.mjs'
import { encodeRows } from '../src/data.mjs'

function options(ctx) {
  const {ui,p}=ctx
  return {layer:ui.layer,coolingScale:p.plant.cooling,layout:['robust','nominal','reference'][ui.layout],
    sigma:ui.sigma,lambda:ui.lambda,failed:!!ui.failed,seed:p.draw.seed}
}
function replay(ctx) {
  return ctx.memo('sensors',()=>sensorReplay(options(ctx)))
}
export function sensorCsv(ctx) {
  const data=replay(ctx)
  const header=['s','Q0_W','Q1_W','Q2_W','Q3_W','est0_W','est1_W','est2_W','est3_W',...data.ids.map(k=>'S'+k+'_K')]
  return encodeRows(header.join(','),data.actual.map((q,i)=>[(i+1)*data.dt,...q,...data.estimates[i],...data.observed[i]]))
}
export function sensorView(ctx) {
  const r=replay(ctx),{p,ui}=ctx,k=p.focus.port,settings=options(ctx)
  const plan=r.plans[settings.layout]
  const layers=L(['硅层','热界面','均热层','冷却层'],['Silicon','TIM','Spreader','Cooling'])
  const layouts=L(['单点容错','完整最优','参照布局'],['One-out minimax','Intact optimum','Reference'])
  const items=labels=>labels.map((x,j)=>[j,x])
  const t=r.actual.map((_,j)=>r.dt*(j+1))
  const chart=line(t,[[L('EV6 输入','EV6 power'),r.actual.map(q=>q[k])],
    [L('反演功耗','Estimate'),r.estimates.map(q=>q[k])]],{axis:'s',unit:'W',width:610,steps:true})
  const map='<div class="tilemap">'+vector(16,i=>{
    const live=r.ids.includes(i),missing=settings.failed && i===plan.missing
    return `<div class="sensor ${live?'on':missing?'lost':''}">S${i}<small>${live?F(r.observed.at(-1)[r.ids.indexOf(i)])+' K':missing?L('失效','Lost'):'—'}</small></div>`
  }).join('')+'</div>'
  return metrics([[L('功耗均方根误差','Power RMSE'),F(r.score.rms,4),'W'],[L('最大绝对误差','Maximum error'),F(r.score.max,4),'W'],
    [L('能量偏差','Energy bias'),F(r.energyBiasJ,4),'J'],[L('负功耗估计','Negative powers'),r.score.negative,'/ 400','',r.score.negative?'fail':'pass']])+
    grid(card(L('温度反演设置','Inverse model'),controls(
      select('layer',L('测温层','Layer'),ui.layer,items(layers)),select('layout',L('布置','Layout'),ui.layout,items(layouts)),
      select('failed',L('测点失效','Sensor outage'),ui.failed,items([L('无','None'),'S'+plan.missing])),
      number('sigma',L('读数噪声','Reading σ')+' · K',ui.sigma,0,1),
      select('lambda',L('平滑权重','Smoothing λ'),ui.lambda,[0,.00005,.0005,.005,.05].map(x=>[x,x]))),
      12,button('save-sensors','CSV','mini'))+
    (ui.lambda===0?card(L('零平滑残差修正','Residual correction without smoothing'),
      caption(L('重算温升残差后，单点修正最大值为 ','Re-solving the temperature residual changed a power estimate by up to ')+
        r.correctionW.toExponential(3)+' W. '+L('此值反映数值修正量，传感器噪声仍会被放大。','Sensor noise can still be amplified.'))):''),
    card(layers[ui.layer]+' · '+L('末帧温升','Final rise'),map+caption(L('每个测点取 2 × 2 个有限体积单元的平均温度，相对环境温升以 K 表示。','Each sensor averages a 2 × 2 block of cells. Temperatures are relative to ambient.')),5,badge(r.ids.length+' / 16')),
    card('Q'+k+' · '+L('功率时间序列','Power history'),chart+
      caption(L('四区热输入取 EV6 几何聚合功耗。没有使用真实功耗作反演先验。','The forward model uses EV6 quadrant powers. The inverse has no access to true powers.')),7,portControl(p.focus)),
    card(L('六点布置比较','Six-probe comparison'),table([L('目标','Objective'),L('位置','IDs'),L('完整','Intact')+' W/K',L('断一处','One lost')+' W/K',L('最弱点','Critical')],
      ['robust','nominal','reference'].map((name,i)=>{
        const v=r.plans[name]
        return [layouts[i],v.ids.join(' · '),F(v.intact,3),F(v.worst,3),'S'+v.missing]
      }))+note(L('布置按稳态噪声放大系数排序。瞬态反演使用 100 帧脉冲响应和一阶差分正则化。增大平滑权重能抑制噪声，也会抹平快速变化。负值保留用于诊断。','Placement uses steady noise amplification. Reconstruction uses 100 impulse-response taps and first-difference regularization. More smoothing trades temporal resolution for noise rejection. Negative estimates remain visible.')),12,badge(N(r.plans.evaluated)+L(' 种布局',' layouts'))))
}
