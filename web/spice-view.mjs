import { L, F, N, E, port, go, button, controls, badge, caption, metrics, note, grid, card, portControl } from './ui.mjs'
import { line } from './plots.mjs'
import { peakBounds } from '../src/enclosure.mjs'
import { vector } from '../src/network.mjs'
import { interpolateSpice, spiceDeck } from '../src/spice.mjs'

export function spiceView({p,spiceRows,memo}) {
  const {draw,focus}=p
  const j=focus.port,deck=spiceDeck(p)
  const x=vector(1025,i=>20*i)
  const reference=memo('exact',()=>peakBounds(draw,focus.strategy,{record:true}))
  const curves=[[L('矩阵指数','Matrix exponential'),reference.traces[j]]]
  const signals=spiceRows?memo('ng',()=>x.map(t=>interpolateSpice(spiceRows,t))):null
  const error=signals?vector(4,k=>Math.max(...signals.map((s,i)=>Math.abs(s[k]-reference.traces[k][i])))):null
  if(signals) curves.push(['ngspice',signals.map(s=>s[j])])
  const summary=metrics([
    [L('本地参考点','Reference samples'),'1,025'],
    [L('网表步长上限','Deck max step'),'1','ps'],
    [L('导入时间点','Imported points'),signals?N(spiceRows.length):'—'],
    [L('全端口最大误差','Worst error'),signals?F(Math.max(...error)*1e3,4):'—','µV']])
  return summary+grid(
    card(port(j)+' · '+L('瞬态压降','Transient drop'),line(x.map(t=>t/1000),curves,{unit:'mV',axis:'ns',width:565,precision:6})+
      (signals?caption(L('与本地文件的最大绝对误差','Maximum absolute error against local file')+' · '+F(error[j]*1000,5)+' µV'):'')+
      controls(button('open-spice',L('载入 diegrid_tran.txt','Load diegrid_tran.txt'),'primary'),signals?button('reset-spice',L('移除对照','Remove trace')):''),7,portControl(focus)),
    card(L('在独立求解器中重放','Independent replay'),'<ol><li>'+L('把网表保存到空目录，重命名为 ','Save the deck to an empty directory as ')+'<code>test.cir</code></li>'+
      '<li>'+L('在该目录运行 ','From that directory run ')+'<code>ngspice -n -b test.cir</code></li>'+
      '<li>'+L('导入输出的瞬态文件，核对时域差异。','Load the transient file and inspect the difference.')+'</li></ol>'+
      note(L('网表会在当前目录生成或替换 diegrid_tran.txt 和 diegrid_ac.txt。界面只解析数字，不能执行导入的网表。','The deck writes diegrid_tran.txt and diegrid_ac.txt and replaces files with those names. Only numeric output is accepted here.'))+
      caption(L('本地电压按线性插值对齐到 20 ps。修改网表后自动移除对照，需重新仿真。','Voltages are interpolated onto the 20 ps grid. A changed deck clears the comparison. Run it again before importing results.'))+
      go('evidence',L('查看批量对照','Batch checks')),5,badge('ngspice')),
    card(L('可执行 SPICE 网表','SPICE deck'),'<textarea aria-label="SPICE netlist" readonly spellcheck="false">'+E(deck)+'</textarea>',12,
      button('save-spice',L('下载网表','Save deck'),'primary')))
}
