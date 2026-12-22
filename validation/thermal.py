"""Independent standard-library recomputation of the saved thermal cases."""
from __future__ import annotations
from datetime import datetime, timezone
from hashlib import sha256
from pathlib import Path
import json, math, platform, subprocess, sys, time

ROOT=Path(__file__).resolve().parents[1]
FILES=['src/thermal.mjs','tools/thermal.mjs','validation/thermal.py']
def utc(): return datetime.now(timezone.utc).isoformat()
def digest(path): return sha256((ROOT/path).read_bytes().replace(b'\r\n',b'\n')).hexdigest()
def cholesky(a,n):
    f=a[:]
    for i in range(n):
        for j in range(i+1):
            x=f[i*n+j]
            for k in range(j): x-=f[i*n+k]*f[j*n+k]
            if i==j:
                assert x>0 and math.isfinite(x)
                f[i*n+i]=math.sqrt(x)
            else: f[i*n+j]=x/f[j*n+j]
    def solve(rhs):
        x=rhs[:]
        for i in range(n):
            x[i]=(x[i]-sum(f[i*n+k]*x[k] for k in range(i)))/f[i*n+i]
        for i in range(n-1,-1,-1):
            x[i]=(x[i]-sum(f[k*n+i]*x[k] for k in range(i+1,n)))/f[i*n+i]
        return x
    return solve
def build(model,scale,dt=math.inf):
    nx,ny=model['nx'],model['ny']; layers=model['layers']; nz=len(layers); n=nx*ny*nz
    dx,dy=model['widthM']/nx,model['heightM']/ny; area=dx*dy
    cap=[0.0]*n; a=[0.0]*(n*n); boundary=[0.0]*n
    ix=lambda x,y,z:(z*ny+y)*nx+x
    def edge(i,j,g):
        a[i*n+i]+=g; a[j*n+j]+=g; a[i*n+j]-=g; a[j*n+i]-=g
    for z,q in enumerate(layers):
        for y in range(ny):
            for x in range(nx):
                i=ix(x,y,z)
                cap[i]=q['densityKgM3']*q['heatCapacityJkgK']*q['thicknessM']*area
                if x: edge(i-1,i,q['kWmK']*q['thicknessM']*dy/dx)
                if y: edge(i-nx,i,q['kWmK']*q['thicknessM']*dx/dy)
                if z:
                    p=layers[z-1]
                    g=area/(p['thicknessM']/(2*p['kWmK'])+q['thicknessM']/(2*q['kWmK']))
                    edge(ix(x,y,z-1),i,g)
    for y in range(ny):
        for x in range(nx):
            q=(2 if y>=ny//2 else 0)+(1 if x>=nx//2 else 0)
            top=ix(x,y,nz-1); bottom=ix(x,y,0)
            gt=model['topH']*area*scale[q]; gb=model['bottomH']*area
            a[top*n+top]+=gt; boundary[top]+=gt
            a[bottom*n+bottom]+=gb; boundary[bottom]+=gb
    if math.isfinite(dt):
        for i in range(n): a[i*n+i]+=cap[i]/dt
    return cholesky(a,n),boundary,cap
def sources(model,powers,hotspots):
    nx,ny=model['nx'],model['ny']; n=nx*ny*len(model['layers']); out=[0.0]*n
    cells=[[] for _ in range(4)]
    for y in range(ny):
        for x in range(nx): cells[(2 if y>=ny//2 else 0)+(1 if x>=nx//2 else 0)].append(y*nx+x)
    fractions=[0.0]*4
    for h in hotspots: fractions[h['chiplet']]+=h['fraction']
    for q in range(4):
        share=powers[q]*(1-fractions[q])/len(cells[q])
        for i in cells[q]: out[i]+=share
    for h in hotspots:
        q=h['chiplet']; ox=(q%2)*nx//2; oy=(q//2)*ny//2
        x=ox+min(nx//2-1,math.floor(h['x']*nx/2)); y=oy+min(ny//2-1,math.floor(h['y']*ny/2))
        out[y*nx+x]+=powers[q]*h['fraction']
    return out,cells
def summarize(model,field,powers,boundary,ambient,cells,old=None,cap=None,dt=math.inf):
    chip=[sum(field[i] for i in c)/len(c) for c in cells]
    flux=sum(g*(field[i]-ambient) for i,g in enumerate(boundary))
    accumulation=0 if old is None else sum(cap[i]*(field[i]-old[i]) for i in range(len(field)))/dt
    return chip,max(field),sum(powers)-flux-accumulation
def scale(run):
    x=run.get('coolingScale',1)
    return [x]*4 if isinstance(x,(int,float)) else x
def steady(model,case):
    solve,boundary,cap=build(model,scale(case['run']))
    source,cells=sources(model,case['powersW'],case['run'].get('hotspots',[]))
    rhs=[source[i]+boundary[i]*case['ambientC'] for i in range(len(source))]
    field=solve(rhs); chip,peak,residual=summarize(model,field,case['powersW'],boundary,case['ambientC'],cells)
    return field,chip,peak,residual
def transient(model,spec):
    run=spec['run']; dt=run['durationS']/run['steps']; ambient=spec['ambientC']; powers=spec['powersW']
    solve,boundary,cap=build(model,scale(run),dt); source,cells=sources(model,powers,run.get('hotspots',[]))
    field=[ambient]*len(cap); residual=0.0
    for _ in range(run['steps']):
        old=field
        field=solve([source[i]+boundary[i]*ambient+cap[i]*old[i]/dt for i in range(len(cap))])
        chip,peak,residual=summarize(model,field,powers,boundary,ambient,cells,old,cap,dt)
    return field,chip,peak,residual
def maximum(a,b): return max(abs(x-y) for x,y in zip(a,b))

start_utc=utc(); start=time.perf_counter(); before={f:digest(f) for f in FILES}
node=subprocess.run(['node','tools/thermal.mjs','--reference'],cwd=ROOT,text=True,capture_output=True,check=True)
data=json.loads(node.stdout); model=data['model']; rows=[]; field_error=chip_error=0.0; residual=0.0
for case in data['steady']:
    field,chip,peak,balance=steady(model,case)
    fe=maximum(field,case['fieldC']); ce=maximum(chip,case['chipletC'])
    field_error=max(field_error,fe); chip_error=max(chip_error,ce); residual=max(residual,abs(balance),abs(case['energyResidualW']))
    rows.append({'name':case['name'],'maxFieldErrorC':fe,'maxChipletErrorC':ce,'peakErrorC':abs(peak-case['peakC'])})
spec=data['transient']; field,chip,peak,balance=transient(model,spec)
transient_error=maximum(field,spec['fieldC']); chip_error=max(chip_error,maximum(chip,spec['chipletC']))
residual=max(residual,abs(balance),abs(spec['energyResidualW']))
after={f:digest(f) for f in FILES}; assert before==after
assert field_error<1e-9 and transient_error<1e-9 and chip_error<1e-9 and residual<1e-8
report={'schema':1,'startUtc':start_utc,'utc':utc(),'seconds':time.perf_counter()-start,
  'inputs':before,'node':subprocess.run(['node','--version'],text=True,capture_output=True,check=True).stdout.strip(),
  'python':platform.python_version(),'implementation':'Python standard library dense Cholesky',
  'cases':rows,'transient':{'steps':spec['run']['steps'],'durationS':spec['run']['durationS'],'maxFieldErrorC':transient_error},
  'maximumSteadyFieldErrorC':field_error,'maximumChipletErrorC':chip_error,'maximumEnergyResidualW':residual}
(ROOT/'validation/thermal.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
print(json.dumps(report,indent=2))

