import { L, F, N, E, palette, rail, port, button, go, note, badge, decision, card, grid, metrics, table, select, number, slider, controls, radio, portControl, driveControl, caption, dot } from './ui.mjs'
import { line, heat, bars } from './plots.mjs'
import { stack } from './package.mjs'
import { vector } from '../src/network.mjs'
import { pulseNetwork, pulseRun, strategies } from '../src/pulse.mjs'
import { switches } from '../src/project.mjs'
import { railSummary } from '../src/report.mjs'
import { decide, peakBounds } from '../src/enclosure.mjs'
import { impedance, phasors, spectrum } from '../src/impedance.mjs'
import { harmonics, synthesize } from '../src/spectral.mjs'
import { install, rankParts, evaluateParts } from '../src/parts.mjs'
import { searchSchedule, maxGap, replaySchedule } from '../src/schedule.mjs'
import { identify, parameters, measurementDemo } from '../src/identify.mjs'
import { currentCsv, replayCurrents, parseMeasurements } from '../src/data.mjs'

const sites=[0,1,2,3],time=vector(1025,i=>i*.02)
const method=s=>rail(strategies.indexOf(s))
const orderLabel=o=>o.map(i=>port(i)).join(' → ')
const powers=[1,2,4,8,16,32]
function comparison(rows) {
  return table([L('激励方式','Strategy'),L('采样峰值','Sample max')+' / mV',L('连续峰上界','Upper bound')+' / mV',L('观测端','Port'),L('判定','Verdict')],
    rows.map((r,i)=>[dot(i)+rail(i),F(r.midpoint,4),F(r.upper,4),port(r.site),decision(r.decision)]))
}
export function railView(c) {
  const {p,memo,ui,page}=c,{draw,focus}=p,{strategy,port:j,drive,mhz}=focus
  const {bank,spread}=switches(p)
  const net=pulseNetwork(draw,bank)
  const sim=()=>memo('wave',()=>pulseRun(draw,strategy,{record:true}))
  const exact=()=>memo('exact',()=>peakBounds(draw,strategy,{record:true}))
  const zControls=()=>controls(portControl(focus),driveControl(focus),number('mhz',L('频率','Frequency')+' · MHz',mhz,1,5000))
  if(page==='overview'||page==='scope') {
    const rows=memo('rails',()=>railSummary(draw)),v=rows[strategies.indexOf(strategy)]
    const q=exact(),peaks=q.traces.map(a=>Math.max(...a))
    const curves=sites.map((k)=>[port(k),q.traces[k]])
    const worst=v.decision==='fail'
    const margin=80-v.upper
    const summary=metrics([
      [L('峰值压降上界','Peak droop bound'),F(v.upper,3),'mV',port(v.site)+' · '+F(v.when/1000,3)+' ns',v.decision],
      [L('保守裕量','Conservative margin'),(margin>0?'+':'')+F(margin,3),'mV',L('预算 80 mV','80 mV budget'),v.decision],
      [L('初始直流压降','Initial DC drop'),F(v.dc,2),'mV',L('标称供电 800 mV','800 mV nominal')],
      [L('总负载电荷','Total load charge'),F(v.chargePc/1000,2),'nC',L('三组脉冲 · 20.48 ns','3 pulses · 20.48 ns')]])
    const scope=line(time,curves,{axis:'ns',unit:'mV',threshold:80,focus:j,width:page==='overview'?540:920,height:page==='overview'?280:320})
    if(page==='overview') {
      const d=rows[2].lower-rows[0].lower
      return summary+grid(
        card(L('多芯粒封装','Chiplet package'),stack(j,peaks,bank)+
          '<div class="row"><div class="buttons">'+sites.map(k=>button('set-port-'+k,port(k),'mini '+(k===j?'active':''))).join('')+'</div>'+
          badge(bank?'2 × DECAP':'BASE')+'</div>',6,badge(L('结构示意 · 各端采样峰值','Schematic · port maxima')),'dark'),
        card(L('电源轨瞬态','Rail transient'),scope+
          note(L('同步激励下，接入两组去耦后采样峰值','With synchronous loads, the banks change sampled peak droop by ')+
            L(d>0?'增加 ':'减少 ',d>0?'+':'−')+'<b>'+F(Math.abs(d))+' mV</b>'+L('。 ','. ')+go('parts',L('比较去耦方案','Compare parts')),worst?'warn':''),6,go('scope',L('展开波形','Inspect'))),
        card(L('等电荷对照','Equal-charge comparison'),comparison(rows),8,go('bounds',L('核查峰值','Check bounds'))),
        card(L('实验路径','Experiments'),[
          ['schedule',L('调整四个芯粒的启动顺序','Optimize launch order')],
          ['placement',L('枚举焊点布局及单点开路','Place contacts for open faults')],
          ['loop',L('对比开启和关闭限流保护','Compare guard on and off')],
          ['evidence',L('检查长测与复核记录','Review validation records')]
        ].map(([key,label])=>'<div class="row">'+go(key,label)+'</div>').join(''),4,badge('017 · 01')))
    }
    const wave=sim().samples
    const branch=ui.branch
    const segment=ui.zoom
    const lo=segment?Math.max(0,Math.min(824,Math.round(v.when/20)-100)):0
    const cut=t=>segment?t.slice(lo,lo+201):t
    const active=segment?line(cut(time),curves.map(([name,a])=>[name,cut(a)]),{axis:'ns',unit:'mV',threshold:80,focus:j,width:920}):scope
    return summary+grid(card(L('四端压降 · 矩阵指数采样','Four-port drop · matrix exponential'),active,12,
      radio('zoom',segment,[[0,L('全窗口','Full')],[1,L('峰值附近','Peak zoom')]])),
      card(L('负载电流','Load current'),line(cut(time),sites.map(k=>[port(k),cut(wave).map(s=>s.load[k])]),{axis:'ns',unit:'A',focus:j,width:530}),6,portControl(focus)),
      card(L('支路电流 · 隐式中点','Branch current · midpoint'),line(cut(time),[['L'+branch,cut(wave).map(s=>s.branch[branch])]],{axis:'ns',unit:'A',area:true,width:530}),6,
        select('branch',L('支路','Branch'),branch,draw.links.slice(0,net.m).map((r,i)=>[i,'L'+i+' · '+(r.a<0?'VDD':r.a)+' → '+r.b]))),
      card(L('守恒检查','Conservation checks'),table(['KCL / A','KVL / mV',L('相对能量残差','Relative energy error'),L('欧姆损耗','Ohmic loss')+' / pJ',L('采样越限时长','Sampled violation')+' / ps'],
        [[...['kcl','kvl','energy'].map(k=>sim()[k].toExponential(3)),F(sim().loss/1000,4),N(v.abovePs)]]),12,button('save-trace',L('导出中点波形','Midpoint CSV'),'mini')))
  }
  if(page==='bounds') {
    const list=memo('bound',()=>{
      const out=powers.map(split=>peakBounds(draw,strategy,{split}))
      if(decide(out.at(-1))==='open') {
        for(const split of [64,128]) out.push(peakBounds(draw,strategy,{split}))
      }
      return out
    })
    const r=list.at(-1),m=sim().peak
    const q=exact(),k=q.arcSite,start=Math.max(0,Math.min(1012,Math.round(q.arcStart/20)-6))
    const t=time.slice(start,start+13)
    const x=vector(12*32+1,i=>t[0]+i*.02/32)
    const tight=memo('boundDetail',()=>peakBounds(draw,strategy,{split:32,record:true}))
    const upper=x.map((_,i)=>q.arcs[k][start+Math.min(11,i>>5)])
    const tightDrop=tight.traces[k].slice(start*32,start*32+x.length)
    return metrics([[L('中点法 · 20 ps','Midpoint · 20 ps'),F(m,5),'mV','',m>80?'fail':'pass'],
      [L('下界','Lower'),F(r.lower,8),'mV'],[L('上界','Upper'),F(r.upper,8),'mV'],
      [L('区间宽度','Width'),F(r.gap*1000,4),'µV',port(r.site),decide(r)]])+
      grid(card(L('采样点之间','Between samples'),line(x,[[port(k),tightDrop],[L('20 ps 弧上界','20 ps arc bound'),upper,palette[2]]],{axis:'ns',unit:'mV',width:630,precision:6})+
        caption(L('显示粗网格上界最高的区间及相邻区间。','Window around the largest coarse arc bound.')),6,decision(decide(r))),
      card(L('逐层细分','Grid refinement'),table(['ps',L('下界','Low'),L('上界','High'),'Δ µV',L('判定','Verdict')],list.map(v=>[v.h,F(v.lower,6),F(v.upper,6),F(v.gap*1000,3),decision(decide(v))])),6),
      card(L('判定依据','Decision rule'),note(L('波形在分段线性激励下用矩阵指数推进。利用无源网络二阶导数能量不增加的性质，求每两点之间的压降上界。上界不超过 80 mV 才通过，下界超过 80 mV 即越限。其余情况继续细分。区间没有包含浮点舍入和器件误差。',
        'Matrix-exponential propagation plus an energy bound on curvature encloses each interval. Pass if the upper bound is at most 80 mV. Fail if the lower bound exceeds 80 mV. Refine overlaps. The enclosure excludes floating-point and component errors.'))+
        '<div class="buttons">'+go('evidence',L('核对误判统计','Audit decisions'))+'</div>'))
  }
  if(page==='schedule') {
    const s=memo('orders',()=>searchSchedule(draw,bank,Math.min(480,maxGap(draw))))
    const r=s.all[Math.min(ui.rank,s.all.length-1)]
    const trace=replaySchedule(draw,bank,r.order,r.gap)
    const list=Array.from(new Set([0,1,2,3,4,5,s.all.indexOf(r),s.all.length-1].filter(i=>i<s.all.length)))
    return metrics([[L('可行时序','Schedules'),N(s.all.length)],[L('同步峰值','Synchronous'),F(s.normal.peak),'mV'],
      [L('最优采样峰值','Best sampled peak'),F(s.best.peak),'mV',F(s.delta)+' mV '+L('改善','saved'),'pass'],
      [L('最差采样峰值','Worst sampled peak'),F(s.worst.peak),'mV']])+
      grid(card(L('启动顺序与间隔','Order and spacing'),table(['#',L('端口','Ports'),'ps','mV'],list.map(i=>[button('set-rank-'+i,N(i+1),'mini '+(r===s.all[i]?'active':'')),s.all[i].order.join(' → '),s.all[i].gap,F(s.all[i].peak,3)]))+
        caption(L('按芯粒编号显示，0 至 3 分别为计算 A、计算 B、存储、I/O。','Port order uses 0–3 for A, B, memory, I/O.')),5),
        card(orderLabel(r.order),line(time,sites.map(k=>[port(k),trace.samples.map(q=>q.drop[k])]),{axis:'ns',unit:'mV',threshold:80,width:590})+
          (s.all.length>1?slider('rank',L('排序索引（从零起）','Rank index (zero-based)'),s.all.indexOf(r),0,s.all.length-1):''),7,button('save-order',L('导出波形','Wave CSV'),'mini')),
        card(L('可复查的时序搜索','Replaying the search'),note(L('每次搜索保持原始电路和总电荷。先平移叠加四个端口的零状态响应，再直接推进选中的时序。表中只比较 20 ps 采样网格上的峰值。','Fixed network and charge. Shift and superpose four zero-state responses, then directly integrate the selected schedule. Rankings use the 20 ps sample grid.'))+
          table([L('平移叠加','Superposition'),L('直接推进','Direct replay'),L('相差','Mismatch'),'nC'],[[F(r.peak,8),F(trace.peak,8),Math.abs(r.peak-trace.peak).toExponential(2),F(trace.charge/1000,6)]])))
  }
  if(['sweep','phase','matrix'].includes(page)) {
    const Z=impedance(net,mhz),z=Z[j][drive],osc=phasors(Z,draw.swing,focus.angles)
    const controlsCard=card(L('网络端口','Port setup'),zControls(),12,badge(method(strategy)))
    if(page==='sweep') {
      const a=memo('sweep',()=>spectrum(net,j,drive,401)),b=memo('other',()=>spectrum(pulseNetwork(draw,!bank),j,drive,401))
      const freq=a.points.map(v=>v.mhz)
      return metrics([[L('自阻抗峰值','Max self |Z|'),F(a.peak.self,3),'mΩ'],[L('峰值频率','Peak frequency'),F(a.peak.mhz,2),'MHz'],
        [L('当前传输阻抗','Selected |Z|'),F(z.mag,3),'mΩ'],[L('相位','Phase'),F(z.deg,2),'°']])+grid(controlsCard,
        card(L('对数扫频','Logarithmic sweep'),line(freq,[[port(j)+' · '+L('自阻抗','Self'),a.points.map(q=>q.self)],
          [port(drive)+' → '+port(j),a.points.map(q=>q.transfer)], [bank?L('移除去耦后','Banks off'):L('接入去耦后','Banks on'),b.points.map(q=>q.self)]],
          {unit:'mΩ',axis:'MHz',log:true,min:0,marker:mhz,width:860}),12,button('save-sweep','CSV','mini')),
        card(L('局部极大值','Local maxima'),table(['MHz','|Zjj| / mΩ','|Zji| / mΩ','°'],a.peaks.map(q=>[button('set-mhz-'+q.mhz,F(q.mhz,2),'mini'),F(q.self,3),F(q.transfer,3),F(q.angle)]))+
          caption(L('在扫频网格发现局部峰后细分。窄峰仍会受频率分辨率影响。','Local grid maxima are refined. Narrow peaks can be missed.')),6),
        card(L('传输相位','Transfer phase'),line(freq,[[port(drive)+' → '+port(j),a.points.map(q=>q.angle)]],{unit:'°',axis:'MHz',log:true,width:515,marker:mhz}),6,go('matrix',L('查看矩阵','Matrix'))))
    }
    if(page==='matrix') {
      const highest=Math.max(...Z.flat().map(t=>t.mag))
      const matrix='<div class="axes"><span>mΩ</span>'+sites.map(k=>'<b>'+port(k)+'</b>').join('')+
        Z.map((row,a)=>'<b>'+port(a)+'</b>'+row.map((v,b)=>{
          const f=v.mag/highest
          return button('z-'+a+'-'+b,F(v.mag,3),j===a&&drive===b?'active':'',`style="background:${heat(f)};color:${f<.28||f>.76?'white':'#162e3c'}" aria-label="${port(b)} → ${port(a)} ${F(v.mag)} mΩ"`)
        }).join('')).join('')+'</div>'
      return grid(controlsCard,card(L('四端口阻抗矩阵','Four-port |Z|'),matrix+caption(L('行对应观测端，列对应激励端。选择单元查看复数值。','Rows sense, columns drive. Select a coefficient for details.')),6),
        card(port(drive)+' → '+port(j),table([L('分量','Component'),L('数值','Value')],[['Re Z',F(z.re,6)+' mΩ'],['Im Z',F(z.im,6)+' mΩ'],['|Z|',F(z.mag,6)+' mΩ'],['∠Z',F(z.deg,4)+'°'],['|Zij − Zji|',Math.hypot(z.re-Z[drive][j].re,z.im-Z[drive][j].im).toExponential(2)]])+
          note(L('每次向一端口注入 1 A 小信号，其他端口交流负载为零。支路是互易无源元件。','Unit AC current at one drive, zero elsewhere. All branches are reciprocal and passive.')),6,go('phase',L('叠加激励','Combine drives'))))
    }
    const r=osc.outputs[j],t=vector(257,i=>i*360/256)
    return metrics([[L('输出幅值','Response'),F(r.mag),'mV'],[L('同向叠加上限','Aligned bound'),F(r.worst),'mV'],
      [L('总有功损耗','Real power'),F(osc.lossMw),'mW'],[L('激励频率','Excitation'),F(mhz),'MHz']])+grid(controlsCard,
      card(L('四路相位','Drive phase'),controls(...sites.map(i=>slider('angle'+i,port(i),F(focus.angles[i],1).replaceAll(',',''),-180,180,.1,'°')))+
        caption(L('各路峰值电流采用当前工程的脉冲增量。','Amplitudes use the project current swings.'))+
        '<div class="buttons">'+button('align',L('对齐观测端相位','Align at sense'),'primary')+button('zero',L('同相','In phase'))+'</div>',5),
      card(L('单频响应','Single-frequency drop'),line(t,osc.outputs.map((v,i)=>[port(i),t.map(x=>v.re*Math.cos(x*Math.PI/180)-v.im*Math.sin(x*Math.PI/180))]),{axis:'°',unit:'mV',focus:j,width:590}),7))
  }
  if(page==='fourier') {
    const h=memo('harmonics',()=>harmonics(draw,strategy,j,ui.terms)),v=exact().traces[j]
    const corrected=time.map(t=>synthesize(h,Math.min(20480,t*1000)))
    const periodic=time.map(t=>synthesize(h,Math.min(20480,t*1000),ui.terms,false))
    const err=a=>Math.max(...a.map((x,i)=>Math.abs(x-v[i])))
    const order=h.terms.slice(1).sort((a,b)=>b.full.mag-a.full.mag).slice(0,8)
    return metrics([[L('最强非直流频率','Dominant AC bin'),F(h.strongest.mhz,2),'MHz'],[L('首尾压降差','Endpoint change'),F(h.change,3),'mV'],
      [L('周期假设最大误差','Periodic error'),F(err(periodic),3),'mV'],[L('修正后最大误差','Corrected error'),F(err(corrected),6),'mV']])+
      grid(card(L('瞬态与频域重建','Finite-window reconstruction'),line(time,[[L('直接解','Direct'),v],[L('周期假设','Periodic'),periodic],[L('首尾修正','Corrected'),corrected]],{axis:'ns',unit:'mV',width:925,height:305}),
        12,controls(portControl(focus),select('terms',L('谐波数','Harmonics'),ui.terms,[16,32,64,128,256,512].map(v=>[v,v])))),
        card(L('主要谐波','Largest harmonics'),table(['k','MHz','2|Dk| / mV','2|edge| / mV'],order.map(z=>[z.k,F(z.mhz,3),F(2*z.full.mag,4),F(2*z.edge.mag,4)])),6),
        card(L('为什么首尾不同','Why the ends differ'),note(L('三组脉冲结束后，电容和电感仍然储能。对整个观察窗做分部积分时，端点状态变化也要作为激励。重建前再消除压降值和斜率的跳变，减小截断误差。','Residual capacitor and inductor energy adds a boundary term to the frequency-domain equations. Subtracting value and slope jumps before truncation improves convergence.'))+caption(L('表中幅度按实信号的正频率分量乘二。','Positive-frequency amplitudes are doubled for real signals.'))+go('sweep',L('对照阻抗曲线','Compare impedance')),6))
  }
  if(page==='parts') {
    const r=memo('parts',()=>rankParts(draw,{budget:focus.budget,spread}))
    const q=memo('samples',()=>evaluateParts(draw,[r.baseline,r.nominal,r.robust],64,39000001))
    return metrics([[L('配置总数','Configurations'),N(r.rows.length)],[L('工艺角','Corners'),9],[L('标称最优','Best nominal'),F(r.nominal.nominal),'mV'],[L('九角最优最坏值','Minimax peak'),F(r.robust.worst),'mV']])+
      grid(card(L('面积与最坏压降的取舍','Area versus worst peak'),table([L('布置','Layout'),L('面积','Area'),'nF',L('标称','Nominal'),L('最坏','Worst'),''],r.frontier.map(row=>[row.id,row.area,row.nf,F(row.nominal),F(row.worst),button('install-'+row.id,L('应用','Apply'),'mini')]))+
        caption(L('编号是端口号，C 和 D 是理想化元件族，面积为相对单位。优化比较 20 ps 采样峰值。','Leading digits identify ports. C and D denote illustrative parts with normalized area. Ranking uses 20 ps sampled peaks.')),7,select('budget',L('面积预算','Budget'),focus.budget,vector(13,i=>[i,i]))),
        card(L('角点分布','Corner peaks'),bars(r.robust.values.map((x,i)=>['P'+i,x,x>80?palette[2]:palette[0]]),'mV'),5,badge(r.robust.id)),
        card(L('固定布置后的独立偏差回放','Independent tolerances after selection'),
          table([L('选择','Choice'),'ID',L('均值','Mean')+' / mV','P95 / mV',L('最大','Max')+' / mV',L('越限','Over')],q.map((v,i)=>[[L('无去耦','Bare'),L('标称最优','Nominal'),L('九角最优','Minimax')][i],v.id,F(v.mean),F(v.p95),F(v.max),v.fail+' / 64']))+
          note(L('九角搜索使所有元件同向变化。此处对每个元件单独抽样，九角最优不保证越限率最低。','Corner sweeps move components together. Independent draws can reverse the ranking.')),12,go('evidence',L('批量验证','Batch evidence'))))
  }
  if(page==='fit') {
    const rows=c.impedanceCsv?parseMeasurements(c.impedanceCsv):measurementDemo(draw,{noise:ui.noise})
    const q=memo('fit',()=>identify(draw,rows))
    const valid=q.rank===6 && q.converged && !q.bounded
    const path=q.predicted.filter(v=>v.sense===q.predicted[0].sense&&v.drive===q.predicted[0].drive).sort((a,b)=>a.mhz-b.mhz)
    const curve=path.length>1?line(path.map(t=>t.mhz),[[L('输入','Input'),path.map(t=>t.measured)],[L('拟合','Fit'),path.map(t=>t.expected)]],{axis:'MHz',unit:'mΩ',width:540,log:path[0].mhz>0}):''
    return metrics([[L('训练 / 留出','Train / held out'),q.training+' / '+q.testing],[L('原始留出误差','Initial test RMS'),F(q.initialTest,4),'mΩ'],
      [L('拟合留出误差','Fitted test RMS'),F(q.testRmse,5),'mΩ'],[L('灵敏度秩','Sensitivity rank'),q.rank+' / 6','',valid?L('迭代收敛','Converged'):L('检查可辨性及边界','Check fit and bounds'),valid?'pass':'fail']])+
      grid(card(L('六参数反演','Six-parameter fit'),table([L('参数','Term'),L('比例','Scale'),L('变化','Change')],parameters.map((name,i)=>[name,F(q.scales[i],6),F(100*(q.scales[i]-1),3)+'%']))+
        caption(L('每五个频点留出一个，所有端口使用相同分组。拟合始终使用带两组去耦的网络。','Every fifth frequency is held out across all ports. The model always includes both banks.'))+
        button('apply-fit',L('应用拟合值','Apply fitted values'),'primary',valid?'':'disabled'),5,badge(c.impedanceCsv?L('本地数据','Local CSV'):L('合成示例','Synthetic'))),
        card(port(path[0].drive)+' → '+port(path[0].sense),curve+controls(button('open-fit',L('导入阻抗 CSV','Load impedance CSV')),button('save-fit',L('导出输入','Save inputs')),
          c.impedanceCsv?button('reset-fit',L('恢复示例','Reset')):number('noise',L('噪声 σ','Noise σ')+' · mΩ',ui.noise,0,2))+
          note('<code>MHz,sense,drive,re_mOhm,im_mOhm</code><br>'+L('检查留出误差后再应用。达到收敛条件并不能排除局部极小值或拓扑错误。','Check held-out error before applying. Convergence does not exclude local minima or topology mismatch.')),7))
  }
  if(page==='capture') {
    const csv=c.currentText||currentCsv(sim().samples)
    const r=memo('replay',()=>replayCurrents(draw,bank,csv))
    const t=r.samples.map(s=>s.ps/1000)
    return metrics([[L('采样点','Samples'),N(t.length)],[L('步长','Step'),r.dt,'ps'],[L('采样最大值','Sample max'),F(r.peak,4),'mV',port(r.site)],[L('输入电荷','Input charge'),F(r.charge/1000),'nC']])+
      grid(card(L('电流轨迹回放','Current replay'),controls(button('open-current',L('导入 CSV','Import CSV'),'primary'),button('save-input',L('导出输入','Input CSV')),button('save-replay',L('导出回放','Replay CSV')),button('reset-current',L('恢复内置','Use generated')))+
        note('<code>ps,A0,A1,A2,A3</code> · '+L('第一行从 0 ps 开始，等间隔 1 至 200 ps，各端 0 至 25 A，至多 16,385 行。按相邻两点线性插值，用首帧直流状态启动。','From zero, 1–200 ps uniform steps, 0–25 A per port, up to 16,385 rows. Linear interpolation and first-frame DC initialization.')),12,badge(c.currentText?L('本地数据','Local CSV'):L('合成示例','Synthetic'))),
      card(L('输入负载','Input currents'),line(t,sites.map(i=>[port(i),r.samples.map(q=>q.load[i])]),{axis:'ns',unit:'A',width:540}),6),
      card(L('输出压降','Output drop'),line(t,sites.map(i=>[port(i),r.samples.map(q=>q.drop[i])]),{axis:'ns',unit:'mV',threshold:80,width:540}),6))
  }
  throw Error('Unknown electrical view')
}
