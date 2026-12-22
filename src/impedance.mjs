import { limit, check, vector } from './network.mjs'

// General complex LU with partial pivoting. The matrix and RHS are
// interleaved real / imaginary, in row-major order.
export function complexSolve(A,n,B,columns) {
  check(A.length===2*n*n && B.length===2*n*columns,'Complex dimensions')
  const a=A.slice(),b=B.slice()
  function swap(v,i,j,m) {
    for(let k=0;k<2*m;k++) {
      const x=v[2*i*m+k]
      v[2*i*m+k]=v[2*j*m+k]
      v[2*j*m+k]=x
    }
  }
  for(let j=0;j<n;j++) {
    let best=-1,row=-1
    for(let i=j;i<n;i++) {
      const p=2*(i*n+j),v=a[p]**2+a[p+1]**2
      if(v>best) {best=v;row=i}
    }
    check(best>0 && Number.isFinite(best),'Singular complex system')
    if(row!==j) {swap(a,j,row,n);swap(b,j,row,columns)}
    const p=2*(j*n+j),u=a[p]/best,v=-a[p+1]/best
    for(let k=p;k<2*n*(j+1);k+=2) {
      const x=a[k],y=a[k+1]
      a[k]=x*u-y*v;a[k+1]=x*v+y*u
    }
    for(let k=j*columns*2;k<(j+1)*columns*2;k+=2) {
      const x=b[k],y=b[k+1]
      b[k]=x*u-y*v;b[k+1]=x*v+y*u
    }
    for(let i=0;i<n;i++) if(i!==j) {
      const t=2*(i*n+j),x=a[t],y=a[t+1]
      if(x===0 && y===0) continue
      for(let k=0;k<2*(n-j);k+=2) {
        a[t+k]-=x*a[p+k]-y*a[p+k+1]
        a[t+k+1]-=x*a[p+k+1]+y*a[p+k]
      }
      for(let k=0;k<columns*2;k+=2) {
        const l=2*i*columns+k,h=2*j*columns+k
        b[l]-=x*b[h]-y*b[h+1]
        b[l+1]-=x*b[h+1]+y*b[h]
      }
    }
  }
  return b
}

export function impedance(net,mhz,ports=4) {
  const {n,m,c,r,l,a,b}=net
  limit(ports,1,n,'Ports',true)
  const w=2*Math.PI*limit(mhz,0,1e6,'MHz')*1e-6
  const A=new Float64Array(2*n*n),B=new Float64Array(2*n*ports)
  for(let j=0;j<n;j++) {
    A[2*(j*n+j)+1]=w*c[j]
    if(j<ports) B[2*(j*ports+j)]=1
  }
  for(let k=0;k<m;k++) {
    const i=a[k],j=b[k],xl=w*1000*l[k]
    const scale=1/(r[k]**2+xl**2)
    const g=r[k]*scale,h=-xl*scale,p=2*(j*n+j)
    A[p]+=g;A[p+1]+=h
    if(i>=0) {
      const u=2*(i*n+i),v=2*(j*n+i),z=2*(i*n+j)
      A[u]+=g;A[u+1]+=h
      A[v]-=g;A[v+1]-=h
      A[z]-=g;A[z+1]-=h
    }
  }
  const result=complexSolve(A,n,B,ports)
  return vector(ports,i=>vector(ports,j=>{
    const q=2*(i*ports+j),re=result[q],im=result[q+1]
    return {re,im,mag:Math.hypot(re,im),deg:Math.atan2(im,re)*180/Math.PI}
  }))
}

export function phasors(Z,amplitudes,angles) {
  const n=Z.length
  check(amplitudes.length===n && angles.length===n,'One phasor per port')
  const rad=angles.map(v=>limit(v,-360,360,'Phase')*Math.PI/180)
  const x=amplitudes.map((v,j)=>limit(v,0,1000,'Amplitude')*Math.cos(rad[j]))
  const y=amplitudes.map((v,j)=>v*Math.sin(rad[j]))
  const outputs=Z.map(row=>{
    let re=0,im=0,worst=0
    for(let j=0;j<n;j++) {
      re+=row[j].re*x[j]-row[j].im*y[j]
      im+=row[j].im*x[j]+row[j].re*y[j]
      worst+=row[j].mag*amplitudes[j]
    }
    return {re,im,mag:Math.hypot(re,im),worst,align:row.map(z=>-z.deg)}
  })
  const lossMw=outputs.reduce((s,v,i)=>s+(x[i]*v.re+y[i]*v.im)/2,0)
  return {outputs,lossMw}
}

export function spectrum(net,port,aggressor,count=241,start=1,end=5000) {
  limit(port,0,3,'Sense',true);limit(aggressor,0,3,'Drive',true)
  limit(count,5,4097,'Frequency count',true)
  limit(start,1e-5,1e6,'Min MHz')
  limit(end,start,1e6,'Max MHz')
  check(end>start,'Empty span')
  const at=f=>{
    const z=impedance(net,f)[port]
    const total=z.reduce((s,v)=>s+v.mag,0)
    return {mhz:f,self:z[port].mag,transfer:z[aggressor].mag,angle:z[aggressor].deg,total}
  }
  const points=vector(count,i=>at(i===count-1?end:start*(end/start)**(i/(count-1))))
  const peaks=[]
  for(let i=1;i<count-1;i++) {
    if(points[i].self<=points[i-1].self || points[i].self<points[i+1].self) continue
    let left=points[i-1].mhz,right=points[i+1].mhz
    for(let j=0;j<28;j++) {
      const a=(left*2+right)/3,b=(left+right*2)/3
      if(at(a).self>at(b).self) right=b
      else left=a
    }
    peaks.push(at((left+right)*.5))
  }
  const peak=points.concat(peaks).reduce((a,b)=>a.self>=b.self?a:b)
  return {points,peaks,peak}
}
