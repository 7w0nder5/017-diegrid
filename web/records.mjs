import { L, F, N, E, percent, rail, port, button, go, note, badge, decision, card, grid, metrics, table, number, controls, caption, select, portOptions } from './ui.mjs'
import { line } from './plots.mjs'
import { evidence } from '../src/evidence.mjs'
import { writeProject } from '../src/project.mjs'
import { summary } from '../src/report.mjs'
import { studies } from './studies.mjs'

function study() {
  const d=evidence['seven-hours']
  if(!d) return note(L('主长测正在运行。只有校验通过的完整记录才在此显示。','Endurance test in progress. This page only includes completed, verified records.'))
  const minutes=evidence.minutes
  const elapsed=minutes.map(r=>r[1]/3600)
  const curves=d.rows.map((row,j)=>[rail(j),minutes.map(r=>100*r[j+4]/r[0])])
  const cards=[card(L('等电荷配对实验','Matched load experiment'),
    table([L('方案','Strategy'),L('通过数','Pass'),L('通过率','Pass rate'),L('均值','Mean mV'),L('最大值','Max mV'),L('最坏种子','Worst seed'),L('细分翻转','Refine flips')],
      d.rows.map((v,i)=>[rail(i),N(v.pass),percent(v.pass/d.draws,3),F(v.peakSum/d.draws),F(v.worst),button('seed-'+v.worstSeed+'-'+i,v.worstSeed,'mini'),N(v.changed)]))+
      caption(L('以上为 20 ps 隐式中点采样结果。每 16 组复算一次 10 ps。选择种子可重放最坏样本。','20 ps implicit midpoint. Every 16th seed is repeated at 10 ps. Select a seed to replay the worst case.'))),
    card(L('累计通过率','Cumulative passes'),line(elapsed,curves,{axis:'h',unit:'%',min:0,width:620}),7),
    card(L('证据链','Traceability'),table([L('项目','Item'),L('记录','Value')],[
      ['UTC',d.config.startUtc.slice(0,19)],['UTC',d.utc.slice(0,19)],['CPU / s',F(d.cpuSeconds)],['KCL / A',d.peaks.kcl.toExponential(3)],['KVL / mV',d.peaks.kvl.toExponential(3)],
      [L('相对能量误差','Energy error'),d.peaks.energy.toExponential(3)],['Node.js',d.config.node]]),5),
    card(L('相同输入下的反转','Paired outcomes'),table([L('变化','Change'),L('两者通过','Both pass'),L('改善至通过','Rescued'),L('恶化至越限','Regressed'),L('两者越限','Both over'),L('最大增幅','Max increase')+' mV'],
      d.pairs.map(v=>[rail(v.x)+' → '+rail(v.y),N(v.both),N(v.onlyY),N(v.onlyX),N(v.neither),F(v.maxIncrease)])))]
  return metrics([[L('运行时长','Duration'),F(d.seconds/3600,3),'h',N(minutes.length)+L(' 份分钟记录',' minute logs'),'pass'],[L('配对输入','Designs'),N(d.draws)],[L('求解次数','Runs'),N(d.runs)],[L('时间步','Steps'),F(d.steps/1e9,3),'× 10⁹']])+grid(...cards)
}
export function evidencePage() {
  const {metrology:r,reference,guard,thermal,device,spice,resolution,threshold,decimal}=evidence
  return study()+grid(card(L('越限判定复查','Threshold audit'),
    table([L('方式','Strategy'),L('原始组数','Designs'),L('粗算漏判','False pass'),L('粗算误报','False reject'),L('曾未决','Originally open'),L('已追加复核','Resolved')],
      resolution.rows.map((v,i)=>{
        const extra=threshold.result.filter(x=>x.strategy===v.strategy)
        return [rail(i),N(resolution.draws),N(v.falsePass+extra.filter(x=>x.decision==='fail'&&x.approx<=80).length),
          N(v.falseReject+extra.filter(x=>x.decision==='pass'&&x.approx>80).length),v.open,extra.length]
      }))+caption(L('表内已计入追加复核。下方种子可重放两条接近门限的记录和两种粗算误判。','Counts include follow-up checks. Replay the two closest traces and both error types below.'))+
    table([L('种子','Seed'),L('方式','Strategy'),L('高精度峰值','Decimal peak')+' mV',L('通道','Lane'),L('判定','Verdict')],
      decimal.rows.map(v=>{const i=resolution.config.strategies.indexOf(v.strategy);return [button('seed-'+v.seed+'-'+i,v.seed,'mini'),rail(i),F(Number(v.lower),10),port(v.site),decision(v.decision)]})),12,badge('20 ps → 0.15625 ps')),
    card(L('盲测 · 阻抗反演到瞬态预测','Blind AC fit to transient prediction'),
    table([L('模型','Model'),L('样本','Cases'),L('误判前','Wrong before'),L('误判后','Wrong after'),L('剩余漏判','Missed'),L('峰值误差 P95','Peak error P95')+' mV'],
      r.results.map((v,i)=>[i?L('独立偏差 ±4%','Independent ±4%'):L('模型匹配','Matched'),N(r.draws),N(v.beforeFail),N(v.afterFail),N(v.afterMiss),F(v.after.p95,4)]))+
    caption(L('各行使用相同 65,536 个种子，另加复阻抗噪声。时域预测的参照值来自隐藏电路 10 ps 仿真。','Both panels use the same 65,536 seeds and additive impedance noise. The target is the hidden circuit at 10 ps.')),12,go('fit',L('复现反演','Open fit'))),
    studies(),
    card(L('独立数值复核','Independent checks'),table([L('项目','Check'),L('结果','Result')],[
      ['ngspice · '+N(spice.sampleCount)+L(' 点',' samples'),F(spice.worstMv*1000,5)+' µV'],
      ['ngspice · '+N(spice.acCoefficients)+L(' 项',' terms'),spice.worstMohm.toExponential(3)+' mΩ'],
      ['SciPy · '+reference.transients+L(' 条轨迹',' waveforms'),Math.max(...reference.rows.map(q=>q.exactMv)).toExponential(3)+' mV'],
      ['SciPy · '+reference.matrices+L(' 个矩阵',' matrices'),Math.max(...reference.rows.map(q=>q.acMohm)).toExponential(3)+' mΩ'],
      ['Python · '+L('热瞬态','Thermal'),thermal.transient.maxFieldErrorC.toExponential(3)+' °C'],
      ['Icarus · '+N(guard.cyclesCompared),guard.rtlMismatch+L(' 处差异',' mismatches')],
      [L('电热回放','Plant replay')+' · '+N(device.cycles),device.mismatches+L(' 处差异',' mismatches')],
      ['SciPy SVD · '+L('反演修正前','Raw inverse'),Math.max(...evidence.probe.rows.map(q=>q.rawErrorW)).toExponential(3)+' W'],
      ['SciPy SVD · '+L('反演修正后','Refined inverse'),Math.max(...evidence.probe.rows.map(q=>q.fitErrorW)).toExponential(3)+' W'],
      ['Yosys SAT',guard.proof.bound+L(' 步 + 时序归纳',' steps + induction')],
      [L('故障变体检测','Mutations caught'),guard.proof.mutationsDetected.length+' / 3']]),6),
    card(L('适用范围','Scope'),note(L('结果来自受控模拟、独立算法和数字电路仿真。没有对实物封装测量、流片签核或实际可靠性作保证。热模型按常物性计算。电源轨和二维平面分属不同空间尺度。','Controlled numerical experiments, independent solvers and RTL simulations. No measured package, fabrication sign-off or lifetime claims. The thermal model uses fixed properties. Rail and plane describe different spatial scales.'))+
      caption(L('可导出完整汇总核对源文件摘要。原始逐分钟记录和复现命令随离线包提供。','Export summaries and source digests here. Full minute logs and replay commands are in the offline bundle.'))+
      button('save-evidence',L('导出验证汇总','Export evidence')),6))
}
export function projectEditor(c) {
  const {draw,plant}=c.p
  return grid(card(L('脉冲输入','Pulse inputs'),controls(...['rise','hold','period','gap'].map((k,i)=>number('draw-'+k,L(['上升','保持','周期','相邻偏移'],['Rise','Hold','Period','Spacing'])[i]+' ps',draw[k],k==='gap'?0:20,10000,20)))+
    table([L('芯粒','Chiplet'),L('基线','Base')+' A',L('增量','Swing')+' A','nF'],draw.base.map((v,i)=>[port(i),number('base'+i,'I'+i,v,0,10),number('swing'+i,'ΔI'+i,draw.swing[i],0,12),number('caps'+i,'C'+i,draw.caps[i],2,500)]))+
    controls(...[4,5,6].map(i=>number('caps'+i,'C'+i+' nF',draw.caps[i],2,500)))+
    caption(L('所有时间需对齐 20 ps。最后一次下降沿必须位于 20.48 ns 以内。','Align all edges to 20 ps. Final falling edge must fit within 20.48 ns.')),6),
    card(L('网络支路','Circuit branches'),table(['ID',L('连接','From → to'),'mΩ','pH'],draw.links.map((e,i)=>['L'+i,i<9?(e.a<0?'VDD':e.a)+' → '+e.b:
      select('site'+i,'→ '+e.b,e.a,portOptions()),number('r'+i,'R'+i,e.r,.05,80),number('l'+i,'L'+i,e.l,.5,150)])),6),
    card(L('完整工程','Project JSON'),controls(number('seed',L('新种子','New seed'),draw.seed,0,4294967295,1),button('new-seed',L('重建脉冲','Regenerate rail')),button('open-project',L('导入工程','Load JSON')),button('save-project',L('保存工程','Save JSON')))+
      caption(L('种子重建会替换整个脉冲电路，保留封装工况。粘贴 JSON 后选择应用。无效输入不会覆盖当前工程。','Regenerating replaces the pulse circuit and preserves the plant. Apply pasted JSON explicitly. Invalid inputs leave the active project unchanged.'))+
      '<textarea spellcheck="false" id="json" aria-label="DieGrid JSON">'+E(writeProject(c.p))+'</textarea>'+button('apply-json',L('应用 JSON','Apply JSON'),'primary')))
}
export function reportPage(c) {
  const r=c.memo('report',()=>summary(c.p))
  return grid(card(L('电源完整性结论','Power integrity summary'),
    table([L('方式','Strategy'),'DC / mV',L('下界','Low')+' mV',L('上界','High')+' mV','ps',L('通道','Lane'),L('判定','Decision')],
      r.rails.map((q,i)=>[rail(i),F(q.dc,3),F(q.lower,5),F(q.upper,5),F(q.h,3),port(q.site),decision(q.decision)]))+
    caption(L('三组等电荷脉冲，80 mV 预算。上下界只约束连续时间插值误差。','Three equal-charge pulse groups, 80 mV budget. Bounds address continuous-time interpolation only.')),12,badge('SEED '+c.p.draw.seed)),
    card(L('频域与时序','Frequency and timing'),table([L('指标','Metric'),L('结果','Result')],[
      [L('自阻抗峰值','Peak |Z|'),F(r.frequency.selfPeak.self,4)+' mΩ'],
      [L('峰值频率','Frequency'),F(r.frequency.selfPeak.mhz,3)+' MHz'],
      [L('最佳顺序','Best order'),r.timing.best.order.join(' → ')],
      [L('启动间隔','Spacing'),r.timing.best.gap+' ps'],
      [L('采样峰值','Sample max'),F(r.timing.best.peak,4)+' mV']] ),6),
    card(L('封装与热','Package and thermal'),table([L('指标','Metric'),L('结果','Result')],[
      [L('焊点','Contacts'),c.p.plant.pads.join(' · ')],[L('最坏断点','Worst open'),F(r.mesh.worstMv)+' mV'],
      [L('稳态求解','Steady solve'),r.fixed.status],[L('闭环峰值','Loop peak'),F(r.loop.peakC)+' °C · '+r.loop.status],
      [L('动态电流满足率','Dynamic service'),percent(r.loop.service,2)]]),6),
    card(L('复现与导出','Reproduction'),note(L('工程报告按当前 JSON 重新计算。外部 CSV 需单独保存。生成的工程为研究与教学用的降阶模型，结果不能替代硬件测量。','Recomputed from the current JSON. Save external traces separately. This reduced-order research and teaching model does not replace hardware measurement.'))+
      '<div class="buttons">'+button('save-report',L('导出报告与参数','Report + inputs'),'primary')+button('print',L('打印报告','Print report'))+'</div>'))
}
