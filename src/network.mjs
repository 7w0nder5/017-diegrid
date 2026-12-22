// Voltage drop in mV relative to the ideal supply. A positive branch current
// flows from a to b. The supply is -1, never an unknown in the nodal system.
// Units: ps, mΩ, pH, nF, A. Stored perturbation energy is in fJ.
export function check(ok,message) {
  if (!ok) throw new RangeError(message)
}
export function limit(x,min,max,name,integer=false) {
  check(Number.isFinite(x) && x>=min && x<=max && (!integer || Number.isSafeInteger(x)),name+' outside '+min+' to '+max)
  return x
}
export function shape(obj,keys,name) {
  check(obj && typeof obj==='object' && !Array.isArray(obj) && Object.keys(obj).length===keys.length &&
    keys.every(key=>Object.hasOwn(obj,key)),'Expected '+name+' fields '+keys.join(', '))
}
export function random(seed) {
  let s=limit(seed,0,4294967295,'seed',true)
  return ()=>{
    s=(s+0x9e3779b9)>>>0
    let v=s
    v=Math.imul(v^(v>>>16),0x21f0aaad)
    v=Math.imul(v^(v>>>15),0x735a2d97)
    return (((v^(v>>>15))>>>0)+.5)/4294967296
  }
}
export function vector(n,fn) {
  return Array.from({length:n},(_,i)=>fn(i))
}
export function network(caps,links) {
  const n=limit(caps.length,1,128,'Node count',true)
  const m=limit(links.length,1,1024,'Branch count',true)
  const c=Float64Array.from(caps,x=>limit(x,.0001,1e6,'nF'))
  const a=new Int32Array(m),b=new Int32Array(m),r=new Float64Array(m),l=new Float64Array(m)
  const neighbors=vector(n+1,()=>[])
  for(let k=0;k<m;k++) {
    const edge=links[k]
    shape(edge,['a','b','r','l'],'branch')
    a[k]=limit(edge.a,-1,n-1,'a',true)
    b[k]=limit(edge.b,0,n-1,'b',true)
    check(a[k]!==b[k],'Self-loop')
    r[k]=limit(edge.r,.0001,1e6,'mΩ')
    l[k]=limit(edge.l,0,1e6,'pH')
    neighbors[a[k]+1].push(b[k]+1)
    neighbors[b[k]+1].push(a[k]+1)
  }
  const seen=new Set([0])
  for (const k of seen) for (const j of neighbors[k]) seen.add(j)
  check(seen.size===n+1,'Floating island')
  return {n,m,a,b,r,l,c}
}
export function factor(matrix,n) {
  const f=matrix.slice()
  for(let i=0;i<n;i++) for(let j=0;j<=i;j++) {
    let x=f[i*n+j]
    for(let k=0;k<j;k++) x-=f[i*n+k]*f[j*n+k]
    if (i===j) {
      check(x>0 && Number.isFinite(x),'Non-positive pivot '+i)
      f[i*n+j]=Math.sqrt(x)
    } else f[i*n+j]=x/f[j*n+j]
  }
  return x=>{
    for(let i=0;i<n;i++) {
      let s=x[i]
      for(let k=0;k<i;k++) s-=f[i*n+k]*x[k]
      x[i]=s/f[i*n+i]
    }
    for(let i=n-1;i>=0;i--) {
      let s=x[i]
      for(let k=i+1;k<n;k++) s-=f[k*n+i]*x[k]
      x[i]=s/f[i*n+i]
    }
    return x
  }
}
export function stamp(A,n,i,j,g) {
  A[j*n+j]+=g
  if(i<0) return
  A[i*n+i]+=g
  A[i*n+j]-=g
  A[j*n+i]-=g
}
export function state(net) {
  return {d:new Float64Array(net.n),i:new Float64Array(net.m)}
}
export function dcSolver(net) {
  const {n,m,a,b,r}=net,A=new Float64Array(n*n)
  for(let k=0;k<m;k++) stamp(A,n,a[k],b[k],1/r[k])
  const solve=factor(A,n)
  return load=>{
    check(load.length===n && load.every(Number.isFinite),'Expected one finite current per node')
    const out=state(net)
    out.d.set(load)
    const d=solve(out.d)
    for(let k=0;k<m;k++) out.i[k]=(d[b[k]]-(a[k]<0?0:d[a[k]]))/r[k]
    return out
  }
}
export function stored(net,x) {
  let sum=0
  for(let j=0;j<net.n;j++) sum+=net.c[j]*x.d[j]**2
  for(let k=0;k<net.m;k++) sum+=1000*net.l[k]*x.i[k]**2
  return sum/2
}

// Implicit midpoint. Factor the Schur complement once for a fixed step.
// load contains currents at the midpoint. Advance the caller-owned state.
export function integrator(net,ps) {
  limit(ps,.0001,1e9,'Step ps')
  const {n,m,c,a,b,r,l}=net
  const A=new Float64Array(n*n),u=new Float64Array(n)
  const K=c.map(x=>2*x/ps)
  const G=new Float64Array(m),H=new Float64Array(m)
  for(let j=0;j<n;j++) A[j*n+j]=K[j]
  for(let k=0;k<m;k++) {
    const h=2000*l[k]/ps
    G[k]=1/(r[k]+h)
    H[k]=h*G[k]
    stamp(A,n,a[k],b[k],G[k])
  }
  const solve=factor(A,n)
  return (x,load)=>{
    const {d,i}=x
    check(load.length===n && d.length===n && i.length===m,'Wrong state or load dimension')
    for(let j=0;j<n;j++) {
      check(Number.isFinite(load[j]),'Nonfinite current')
      u[j]=K[j]*d[j]+load[j]
    }
    for(let k=0;k<m;k++) {
      const f=H[k]*i[k]
      if(a[k]>=0) u[a[k]]+=f
      u[b[k]]-=f
    }
    solve(u)
    for(let k=0;k<m;k++) {
      const mid=H[k]*i[k]+G[k]*(u[b[k]]-(a[k]<0?0:u[a[k]]))
      i[k]=2*mid-i[k]
    }
    for(let j=0;j<n;j++) d[j]=2*u[j]-d[j]
    return x
  }
}
