import { L, F, N, E, palette, port } from './ui.mjs'
import { vector } from '../src/network.mjs'

const slots=[]
export function clearPlots() {slots.length=0}
function tick(n) {
  if(n===0) return '0'
  if(Math.abs(n)<.001 || Math.abs(n)>=1e5) return n.toExponential(1)
  return String(Number(n.toPrecision(4)))
}
function sampleIndices(values,max) {
  if(values.length<=max) return vector(values.length,i=>i)
  const step=Math.ceil(values.length*2/max),pick=[0]
  for(let j=1;j<values.length-1;j+=step) {
    let lo=j,hi=j
    for(let i=j;i<Math.min(j+step,values.length-1);i++) {
      if(values[i]<values[lo]) lo=i
      if(values[i]>values[hi]) hi=i
    }
    pick.push(Math.min(lo,hi))
    if(lo!==hi) pick.push(Math.max(lo,hi))
  }
  pick.push(values.length-1)
  return pick
}
export function line(x,curves,{unit='',axis='',threshold,log=false,height=265,width=720,marker,area=false,
  steps=false,min,max,focus,precision=3}={}) {
  const left=63,top=28,right=width-17,bottom=height-38,slot=slots.length
  const low=log?Math.log10(x[0]):x[0],high=log?Math.log10(x.at(-1)):x.at(-1)
  const px=v=>left+((log?Math.log10(v):v)-low)/(high-low||1)*(right-left)
  const signals=curves.map(([name,v,color],i)=>({name,v,color:color||palette[i]}))
  const all=signals.flatMap(q=>[Math.min(...q.v),Math.max(...q.v)])
  if(threshold!==undefined) all.push(threshold)
  let a=Math.min(...all),b=Math.max(...all)
  const range=b-a||Math.abs(b)*.05||1
  a=min??a-range*.09;b=max??b+range*.10
  if(b<=a) b=a+1
  const py=v=>bottom-(v-a)/(b-a)*(bottom-top)
  let body=`<text x="8" y="15">${unit}</text><text x="${right}" y="${height-3}" text-anchor="end">${axis}</text>`
  for(let i=0;i<5;i++) {
    const value=a+i*(b-a)/4,y=py(value)
    body+=`<path d="M${left} ${y}H${right}" class="rule"/><text x="${left-10}" y="${y+4}" text-anchor="end">${tick(value)}</text>`
  }
  const divisions=width>600?6:4
  for(let i=0;i<=divisions;i++) {
    const v=low+(high-low)*i/divisions,p=log?10**v:v,u=px(p)
    body+=`<path d="M${u} ${bottom}V${top}" class="gridline"/><text x="${u}" y="${bottom+19}" text-anchor="${i===divisions?'end':i===0?'start':'middle'}">${tick(p)}</text>`
  }
  if(threshold!==undefined) {
    const y=py(threshold)
    body+=`<path d="M${left} ${y}H${right}" stroke="#c44b36" stroke-width="1.4" stroke-dasharray="5 4"/><text x="${right-3}" y="${y-5}" style="fill:#a03324" text-anchor="end">${threshold} ${unit}</text>`
  }
  for(const [j,q] of signals.entries()) {
    const d=sampleIndices(q.v,1600).map((i,k)=>{
      const xx=px(x[i]).toFixed(2),yy=py(q.v[i]).toFixed(2)
      return !k?'M'+xx+' '+yy:steps?'H'+xx+'V'+yy:'L'+xx+' '+yy
    }).join('')
    if(area && j===0) body+=`<path d="${d} L${right} ${bottom}H${left}Z" fill="${q.color}" opacity=".08"/>`
    body+=`<path d="${d}" fill="none" stroke="${q.color}" stroke-linejoin="round" stroke-width="${focus===j?2.9:1.9}" opacity="${focus==null||focus===j?1:.62}" vector-effect="non-scaling-stroke"/>`
  }
  if(marker!=null && marker>=x[0] && marker<=x.at(-1))
    body+=`<path d="M${px(marker)} ${top}V${bottom}" stroke="#6b7c89" stroke-dasharray="3 3"/>`
  slots.push({x,signals,px,py,axis,unit,precision,width,left,right,index:0})
  const title=signals.map(q=>q.name).join(' / ')+' · '+unit+' · '+axis
  const legend=signals.map(q=>`<span><i class="dot" style="background:${q.color}"></i>${E(q.name)}</span>`).join('')
  return `<div class="plot" data-slot="${slot}"><div class="legend">${legend}</div>
    <svg viewBox="0 0 ${width} ${height}" tabindex="0" role="slider" aria-label="${E(title)}" aria-valuemin="0" aria-valuemax="${x.length-1}" aria-valuenow="0">
      <title>${E(title)}</title>${body}<g class="cursor" visibility="hidden"><path stroke="#445d6d" d="M0 ${top}V${bottom}"/></g></svg>
    <output class="tip"></output></div>`
}
export function bindPlots(root) {
  for(const el of root.querySelectorAll('[data-slot]')) {
    const v=slots[+el.dataset.slot],svg=el.querySelector('svg'),cursor=svg.querySelector('.cursor')
    const tip=el.querySelector('output')
    const update=i=>{
      v.index=Math.max(0,Math.min(i,v.x.length-1))
      const xx=v.px(v.x[v.index])
      cursor.setAttribute('visibility','visible')
      cursor.setAttribute('transform','translate('+xx+' 0)')
      const values=v.signals.map(s=>s.name+' '+F(s.v[v.index],v.precision)+' '+v.unit)
      tip.textContent=[tick(v.x[v.index])+' '+v.axis,...values].join('   ·   ')
      svg.setAttribute('aria-valuenow',v.index)
      svg.setAttribute('aria-valuetext',tip.textContent)
    }
    const point=e=>{
      const r=svg.getBoundingClientRect(),p=(e.clientX-r.left)/r.width*v.width
      let a=0,b=v.x.length-1
      while(b-a>1) {
        const k=(a+b)>>1
        if(v.px(v.x[k])<p) a=k
        else b=k
      }
      update(p-v.px(v.x[a])<v.px(v.x[b])-p?a:b)
    }
    svg.onpointermove=point
    svg.onpointerdown=point
    svg.onfocus=()=>update(v.index)
    svg.onkeydown=e=>{
      const step=e.shiftKey?10:1
      const map={ArrowLeft:v.index-step,ArrowRight:v.index+step,Home:0,End:v.x.length-1}
      if(Object.hasOwn(map,e.key)) {e.preventDefault();update(map[e.key])}
    }
  }
}
export function heat(t) {
  const stops=[[27,62,95],[30,132,154],[98,192,171],[248,222,135],[229,116,68],[162,47,58]]
  const f=Math.max(0,Math.min(.999999,t))*(stops.length-1),i=Math.floor(f)
  return 'rgb('+stops[i].map((x,j)=>Math.round(x+(stops[i+1][j]-x)*(f-i))).join(',')+')'
}
export function field(values,size,unit,{pins=[],active=[],missing=-1,arrows=[],label='',names=true,extent}={}) {
  const lo=extent?.[0]??Math.min(...values),hi=extent?.[1]??Math.max(...values)
  const cell=320/size
  let body=''
  for(let j=0;j<values.length;j++) {
    const x=cell*(j%size),y=cell*Math.floor(j/size),v=values[j],t=(v-lo)/(hi-lo||1)
    body+=`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${heat(t)}" stroke="#ffffff26" stroke-width=".5"><title>(${j%size}, ${Math.floor(j/size)}) · ${F(v,3)} ${unit}</title></rect>`
    if(size<=8) body+=`<text x="${x+cell/2}" y="${y+cell/2+4}" text-anchor="middle" fill="${t>.25&&t<.8?'#0a2631':'white'}" font-size="11">${F(v,1)}</text>`
  }
  body+='<path stroke="white" opacity=".8" stroke-width="1.5" stroke-dasharray="5 4" d="M160 0V320M0 160H320"/>'
  const pos=i=>[(i%size+.5)*cell,(Math.floor(i/size)+.5)*cell]
  for(const [from,to,weight] of arrows) {
    const [x,y]=pos(from),[u,v]=pos(to),dir=Math.atan2(v-y,u-x)*180/Math.PI
    body+=`<path d="M-6 0H5M1 -3L5 0 1 3" stroke="white" stroke-linecap="round" stroke-width="${1+weight*1.4}" fill="none" opacity=".8" transform="translate(${(x+u)/2} ${(y+v)/2}) rotate(${dir})"/>`
  }
  for(const [k,i] of pins.entries()) {
    const [x,y]=pos(i),used=active.includes(k)
    body+=`<g transform="translate(${x} ${y})"><circle r="10" fill="${k===missing?'#a52034':used?'#122e3e':'#ffffff50'}" stroke="white" stroke-width="${used?1.6:.6}"/>
      <text y="4" text-anchor="middle" fill="${used||k===missing?'white':'#182f43'}" font-size="11" font-weight="700">${k===missing?'×':k}</text></g>`
  }
  if(names && !pins.length) for(let j=0;j<4;j++)
    body+=`<text x="${80+160*(j%2)}" y="${j<2?-9:338}" text-anchor="middle" fill="#405566" font-size="12">${port(j)}</text>`
  const alt=E(label+' '+F(lo)+' – '+F(hi)+' '+unit)
  return `<figure class="field"><svg role="img" aria-label="${alt}" viewBox="-6 -22 332 366"><title>${alt}</title>${body}</svg><figcaption><b>${F(lo,1)}</b><span></span><b>${F(hi,1)} ${unit}</b></figcaption></figure>`
}
export function bars(rows,unit) {
  const hi=Math.max(...rows.map(r=>Math.abs(r[1])))||1
  return '<div class="bars">'+rows.map(([name,v,color])=>`<div><span>${name}</span><div><i style="width:${100*Math.abs(v)/hi}%;background:${color||palette[0]}"></i></div><b>${F(v)} ${unit}</b></div>`).join('')+'</div>'
}
export function scatter(points,primary,secondary) {
  const box=[Math.min(...points.map(p=>p.peak)),Math.max(...points.map(p=>p.peak)),Math.min(...points.map(p=>p.worst)),Math.max(...points.map(p=>p.worst))]
  const [left,right,lo,hi]=box
  const x=v=>60+540*(v-left)/(right-left||1),y=v=>252-219*(v-lo)/(hi-lo||1)
  const bin=new Set()
  let body='<path d="M50 18V260H620" stroke="#9dabb3" fill="none"/>'
  for(const p of points) {
    const a=x(p.peak),b=y(p.worst)
    const key=Math.round(a/3)*1000+Math.round(b/3)
    if(bin.has(key)) continue
    bin.add(key)
    body+=`<circle cx="${a}" cy="${b}" r="1.7" fill="#276ca3" opacity=".35"/>`
  }
  for(const [i,p] of [primary,secondary].entries()) body+=`<circle cx="${x(p.peak)}" cy="${y(p.worst)}" r="6" stroke="white" fill="${palette[i?2:0]}"/>`
  return `<svg class="scatter" role="img" aria-label="${N(points.length)} ${L('种布局','layouts')}" viewBox="0 0 652 308">${body}
    <text x="3" y="20">${F(hi,1)}</text><text x="3" y="259">${F(lo,1)}</text><text x="61" y="280">${F(left,1)}</text><text x="604" y="280" text-anchor="end">${F(right,1)}</text>
    <text x="50" y="13">${L('最坏断点','Worst open')} / mV</text><text x="330" y="297" text-anchor="middle">${L('正常','Intact')} / mV</text></svg>`
}
