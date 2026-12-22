const numbers=new Map()
export const palette=['#007971','#385db2','#bd591b','#8555a4','#5e7480','#b62e55']
export const rails=['同步','错峰','去耦','联合']
export const englishRails=['Synchronous','Staggered','Decoupled','Combined']
let en=false
export function language(english) {en=english}
export function L(zh,eng) {return en?eng:zh}
export function rail(k) {return L(rails,englishRails)[k]}
export function port(i) {return L(['计算 A','计算 B','存储','I/O'],['Compute A','Compute B','Memory','I/O'])[i]}
export function F(value,digits=2) {
  if(!Number.isFinite(value)) return '—'
  if(!numbers.has(digits)) numbers.set(digits,new Intl.NumberFormat('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits}))
  return numbers.get(digits).format(value)
}
export function N(value) {return F(value,0)}
export function percent(value,digits=1) {return F(value*100,digits)+'%'}
export function E(value) {
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
}
export function icon(id) {
  const paths={
    home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    scope:'M2 12h4l3-9 5 18 3-9h5',
    stack:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    dial:'M3 18a10 10 0 1 1 18 0M12 14l4-6M12 15h.1',
    edit:'M3 6h6m4 0h8M3 12h11m4 0h3M3 18h3m4 0h11M9 4v4m9 2v4m-8 2v4',
    chip:'M6 6h12v12H6zM10 10h4v4h-4zM9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3',
    flame:'M10 2Q20 9 18 16a7 7 0 1 1-13-3l3-6 1 5q4-4 1-10z',
    data:'M4 3h16v18H4zM8 8h8M8 12h8M8 16h5',
    down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    up:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
    next:'M4 12h15m-6-6 6 6-6 6',
    globe:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18',
    close:'M5 5l14 14M5 19 19 5',
    reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    menu:'M3 5h18M3 12h18M3 19h18',
    magnify:'M4 10a6 6 0 1 0 12 0A6 6 0 1 0 4 10m10 4 6 6'
  }
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`
}
export function button(key,text,style='',extra='') {
  return `<button type="button" data-action="${E(key)}" class="${style}" ${extra}>${text}</button>`
}
export function go(page,text) {return button('page-'+page,text+icon('next'),'textlink')}
export function note(text,kind='') {return `<div class="note ${kind}">${text}</div>`}
export function badge(text,kind='') {return `<span class="badge ${kind}">${text}</span>`}
export function decision(state) {
  const labels={pass:L('通过','Pass'),fail:L('越限','Over'),open:L('待细分','Unresolved')}
  return badge(labels[state],state)
}
export function card(title,body,span=12,extra='',style='') {
  return `<section class="card c${span} ${style}"><div class="cardhead"><h2>${title}</h2>${extra}</div>${body}</section>`
}
export function grid(...items) {return '<div class="grid">'+items.join('')+'</div>'}
export function metrics(items) {
  return `<div class="metrics">${items.map(([label,value,unit='',caption='',kind=''])=>`<div class="metric ${kind}"><span>${label}</span><strong>${value}<small>${unit}</small></strong>${caption?`<small>${caption}</small>`:''}</div>`).join('')}</div>`
}
export function table(head,rows,extra='') {
  return `<div class="scroll" tabindex="0"><table class="${extra}"><thead><tr>${head.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map((x,i)=>i?'<td>'+x+'</td>':'<th scope="row">'+x+'</th>').join('')+'</tr>').join('')}</tbody></table></div>`
}
export function select(field,title,value,options,extra='') {
  return `<label class="control"><span>${title}</span><select data-field="${field}" ${extra}>${options.map(([key,label])=>`<option value="${E(key)}"${String(key)===String(value)?' selected':''}>${E(label)}</option>`).join('')}</select></label>`
}
export function number(field,title,value,min,max,step='any') {
  return `<label class="control"><span>${title}</span><input type="number" data-field="${field}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`
}
export function slider(field,title,value,min,max,step=1,unit='') {
  return `<label class="slider"><span>${title} <b>${value} ${unit}</b></span><input type="range" data-field="${field}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`
}
export function controls(...items) {return '<div class="controls">'+items.join('')+'</div>'}
export function radio(field,value,pairs) {
  return `<div class="radio">${pairs.map(([key,label])=>button('set-'+field+'-'+key,label,String(value)===String(key)?'active':'',`aria-pressed="${String(value)===String(key)}"`)).join('')}</div>`
}
export function portOptions() {return [0,1,2,3].map(i=>[i,port(i)])}
export function portControl(focus) {return select('port',L('观测端','Sense'),focus.port,portOptions())}
export function driveControl(focus) {return select('drive',L('激励端','Drive'),focus.drive,portOptions())}
export function caption(s) {return `<p class="caption">${s}</p>`}
export function dot(i) {return `<i class="dot" style="background:${palette[i]}"></i>`}
