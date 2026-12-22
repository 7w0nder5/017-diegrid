import { port, L, F } from './ui.mjs'

// Isometric construction in package coordinates. The bumps and upper
// metal are explanatory. The numeric overlays use the current simulation.
export function stack(active,drops,bank) {
  const xy=(x,y,z)=>[293+1.07*(x-y),69+.5*(x+y)-z]
  const pos=(x,y,z)=>xy(x,y,z).join(',')
  const tile=(x,y,w,h,z,fill,stroke='none',sw=.7)=>`<polygon points="${pos(x,y,z)} ${pos(x+w,y,z)} ${pos(x+w,y+h,z)} ${pos(x,y+h,z)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
  function layer(x,y,w,h,z,height,top,front,right,edge) {
    return `<polygon points="${pos(x+w,y,z)} ${pos(x+w,y+h,z)} ${pos(x+w,y+h,z-height)} ${pos(x+w,y,z-height)}" fill="${right}"/>
      <polygon points="${pos(x,y+h,z)} ${pos(x+w,y+h,z)} ${pos(x+w,y+h,z-height)} ${pos(x,y+h,z-height)}" fill="${front}"/>`+tile(x,y,w,h,z,top,edge)
  }
  let body=''
  for(let k=-15;k<28;k++) {
    body+=`<path d="M${pos(k*18,-320,-6)} L${pos(k*18,530,-6)} M${pos(-320,k*18,-6)} L${pos(530,k*18,-6)}" stroke="#365867" stroke-width=".5" opacity=".55"/>`
  }
  body+=tile(-6,-6,236,236,-36,'#06151e')
  for(let j=4;j<224;j+=12) for(const i of [210,222]) {
    for(const [x,y] of [[j,i],[i,j]]) body+=`<ellipse cx="${xy(x,y,-23)[0]}" cy="${xy(x,y,-23)[1]}" rx="5.4" ry="4.8" fill="url(#solder)"/>`
  }
  body+=layer(0,0,224,224,-1,17,'#245160','#153749','#102f3f','#74a3ad')
  for(let k=0;k<3;k++) body+=`<polyline points="${pos(0,224,-6-k*4)} ${pos(224,224,-6-k*4)} ${pos(224,0,-6-k*4)}" fill="none" stroke="${k===1?'#c58a51':'#397180'}" stroke-width=".9"/>`
  for(let i=0;i<12;i++) {
    const a=35+13*i
    body+=`<path d="M${pos(a,218,0)}L${pos(a,205,0)}L${pos(a+5,198,0)} L${pos(a+5,170,0)} M${pos(218,a,0)}L${pos(208,a,0)}L${pos(188,a-8,0)}" fill="none" stroke="#daae73" stroke-width=".9"/>`
  }
  body+=layer(14,14,196,196,19,10,'url(#sub)','#39747e','#244a59','#85c2c6')
  for(let i=0;i<26;i++) {
    const t=20+7*i
    body+=`<path d="M${pos(t,19,20)}L${pos(t,205,20)} M${pos(19,t,20)}L${pos(205,t,20)}" stroke="#4e8190" stroke-width=".55"/>`
  }
  for(let j=0;j<4;j++) {
    const x=25+(j%2)*92,y=25+Math.floor(j/2)*92,z=52
    const color=['#48b8a4','#5598c3','#c28a58','#9275b4'][j],lit=j===active
    body+=tile(x-2,y-2,86,86,20,'#163444')
    for(let k=0;k<10;k++) {
      const d=3+k*8.3
      for(const [a,b] of [[x+d,y+80],[x+80,y+d]])
        body+=`<path d="M${pos(a,b,23)} L${pos(a,b,35)}" stroke="#d89c51" stroke-width="3.7" stroke-linecap="round"/>`
    }
    body+=layer(x,y,82,82,z,16,lit?'#1f5e6a':'#234658','#102c39','#102333',lit?'#bafbf0':'#739fa6')
    body+=tile(x+2,y+2,78,78,z+.1,color+'4d',color)
    for(let a=0;a<4;a++) for(let b=0;b<4;b++) {
      const u=x+5+18.2*a,v=y+5+18.2*b
      body+=tile(u,v,16.6,16.6,z+.2,a===b?color:color+'99','#a2cad4')
      body+=tile(u+1.8,v+2,8.2,12.2,z+.3,'#163849')
      for(let i=0;i<3;i++) body+=tile(u+11.6,v+2+i*4.6,3,3,z+.4,'#265264')
    }
    if(lit) body+=tile(x-2,y-2,86,86,z+1,'none','#cafff1',2.1)
  }
  if(bank) for(const [x,y] of [[3,54],[142,3]]) for(let i=0;i<4;i++) {
    const u=x+(x===3?0:11*i),v=y+(x===3?11*i:0)
    body+=layer(u,v,8,8,25,11,'#ffd392','#b76932','#7c4f3c','#ffe0bc')
  }
  const anchors=[[135,48],[462,66],[98,264],[472,268]]
  for(let i=0;i<4;i++) {
    const [x,y]=anchors[i],left=i%2===0
    const target=xy(64+(i%2)*92,64+Math.floor(i/2)*92,54)
    const shade=active===i?'#9bffdf':'#d1e9ed',tx=x+(left?-8:8)
    body+=`<path d="M${target.join(',')} L${x+(left?32:-32)} ${y}H${x}" fill="none" stroke="${shade}" stroke-width="1.1"/>
      <circle cx="${target[0]}" cy="${target[1]}" r="3.5" fill="${shade}" stroke="#102b37"/>
      <g text-anchor="${left?'end':'start'}" fill="${shade}"><text x="${tx}" y="${y-4}" font-size="13" font-weight="600">${port(i)}</text>
      <text x="${tx}" y="${y+15}" font-size="13" font-family="monospace">${F(drops[i],1)} mV</text></g>`
  }
  return `<svg class="package" viewBox="0 0 586 334" role="img" aria-label="${L('四芯粒封装示意，端口峰值压降','Four-chiplet package and peak droop per port')}">
      <defs><linearGradient id="sub"><stop stop-color="#367078"/><stop offset="1" stop-color="#183f51"/></linearGradient>
      <radialGradient id="solder" cx=".22" cy=".2" r=".75"><stop stop-color="#ffe1ac"/><stop offset="1" stop-color="#916439"/></radialGradient></defs>${body}</svg>`
}
