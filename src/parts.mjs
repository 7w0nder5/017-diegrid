import { check, limit, random } from './network.mjs'
import { pulseRun } from './pulse.mjs'

// Illustrative on-package capacitor choices. "area" is a normalized cost.
// Each branch includes the entire loop back to the local supply plate.
export const parts=Object.freeze([
  {name:'C24',nf:24,r:1.1,l:3,area:2},
  {name:'C48',nf:48,r:1.8,l:5,area:4},
  {name:'D48',nf:48,r:8.0,l:5,area:4},
  {name:'C82',nf:82,r:2.2,l:11,area:6},
  {name:'D82',nf:82,r:11,l:11,area:6}
].map(x=>Object.freeze(x)))

export function catalog(budget=12) {
  limit(budget,0,12,'Area units',true)
  const rows=[{pads:[],items:[],area:0,nf:0,id:'bare'}]
  for(let a=0;a<4;a++) for(let b=a+1;b<4;b++) {
    for(const i of parts) for(const j of parts) {
      const area=i.area+j.area
      if(area<=budget) rows.push({pads:[a,b],items:[i.name,j.name],area,nf:i.nf+j.nf,id:a+i.name+'-'+b+j.name})
    }
  }
  return rows
}
export function install(draw,row) {
  if(!row.items.length) return draw
  const setup=structuredClone(draw)
  for(let j=0;j<2;j++) {
    const part=parts.find(p=>p.name===row.items[j])
    check(part,'Unknown part')
    setup.caps[5+j]=part.nf
    setup.links[9+j]={a:row.pads[j],b:5+j,r:part.r,l:part.l}
  }
  return setup
}
export function variant(row,spread) {
  return row.items.length?(spread?'both':'bank'):(spread?'spread':'sync')
}
export const corners=Object.freeze([
  [1,1,1],
  ...[.85,1.15].flatMap(c=>[.90,1.25].flatMap(r=>[.8,1.2].map(l=>[c,r,l])))
].map(v=>Object.freeze(v)))
export function processCorner(draw,index) {
  const [c,r,l]=corners[limit(index,0,corners.length-1,'Corner',true)]
  return {...draw,caps:draw.caps.map(x=>c*x),links:draw.links.map(v=>({...v,r:r*v.r,l:l*v.l}))}
}
export function vary(draw,seed) {
  const u=random(seed)
  // Independent tolerances; keep the same draw order on bank-free cases.
  const caps=draw.caps.map(x=>x*(.85+.30*u()))
  const links=draw.links.map(edge=>({...edge,r:edge.r*(.90+.35*u()),l:edge.l*(.8+.4*u())}))
  return {...draw,caps,links}
}
export function rankParts(draw,{budget=12,spread=false,robust=true}={}) {
  const rows=catalog(budget).map(row=>{
    const setup=install(draw,row),strategy=variant(row,spread)
    const values=corners.slice(0,robust?corners.length:1).map((_,j)=>pulseRun(processCorner(setup,j),strategy).peak)
    const worst=Math.max(...values)
    return {...row,strategy,values,nominal:values[0],worst,corner:values.indexOf(worst)}
  })
  rows.sort((a,b)=>a.worst-b.worst || a.area-b.area)
  const nominal=rows.reduce((a,b)=>a.nominal<=b.nominal?a:b)
  const frontier=[]
  let cost=Infinity
  for(const row of rows) {
    if(row.area>=cost) continue
    cost=row.area
    frontier.push(row)
  }
  return {rows,nominal,robust:rows[0],frontier,baseline:rows.find(r=>!r.area)}
}
export function evaluateParts(draw,rows,count,first) {
  limit(count,1,100000,'Trials',true)
  limit(first,0,4294967296-count,'First seed',true)
  return rows.map(row=>{
    const setup=install(draw,row)
    let max=-Infinity,seed,fail=0,sum=0
    const values=[]
    for(let j=0;j<count;j++) {
      const v=pulseRun(vary(setup,first+j),row.strategy).peak
      if(v>max) {max=v;seed=first+j}
      fail+=Number(v>80)
      sum+=v
      values.push(v)
    }
    values.sort((a,b)=>a-b)
    return {id:row.id,max,seed,mean:sum/count,fail,p95:values[Math.ceil(.95*count)-1]}
  })
}
