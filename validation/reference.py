"""Independent electrical, frequency and outage checks. Run from repo root."""
import os
for name in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','MKL_NUM_THREADS'):
    os.environ[name]='1'
from pathlib import Path
from time import perf_counter
from datetime import datetime, timezone
from platform import python_version
from hashlib import sha256
from subprocess import check_output
import json
import sys
import numpy as np
import scipy
from scipy.signal import lsim, StateSpace
from scipy.linalg import solve, block_diag
from scipy.sparse import diags, eye, kron
from scipy.sparse.linalg import spsolve

def now():
    return datetime.now(timezone.utc).isoformat(timespec='milliseconds')
def sources():
    files=['src/network.mjs','src/pulse.mjs','src/enclosure.mjs','src/impedance.mjs','src/mesh.mjs',
           'validation/fixture.mjs','validation/reference.py']
    return {p:sha256(Path(p).read_bytes().replace(b'\r\n',b'\n')).hexdigest() for p in files}
def electrical(draw,bank):
    c=np.array(draw['caps'][:7 if bank else 5])
    edges=draw['links'][:11 if bank else 9]
    n=len(c)
    inc=(np.eye(n+1)[[e['b'] for e in edges]]-np.eye(n+1)[[e['a'] for e in edges]])[:,:n]
    r=np.array([e['r'] for e in edges])
    l=np.array([e['l'] for e in edges])*1e3
    return c,inc,r,l

def compare_ac(data,bank):
    c,h,r,l=electrical(data['draw'],bank)
    errors=[]
    for f,mat in zip(data['frequencies'],data['ac'][int(bank)]):
        s=2j*np.pi*f*1e-6
        y=h.T@np.diag(1/(r+s*l))@h+np.diag(s*c)
        z=solve(y,np.eye(len(c)))[:4,:4]
        actual=np.array([[complex(e['re'],e['im']) for e in row] for row in mat])
        errors.append(np.max(np.abs(actual-z)))
    return float(max(errors))

def compare_transient(draw,case):
    bank=case['name'] in ['bank','both']
    spread=case['name'] in ['spread','both']
    c,h,r,l=electrical(draw,bank)
    # M x' + Y x = B I(t). Build the full descriptor instead of eliminating currents.
    mass=block_diag(np.diag(c),np.diag(l))
    y=np.block([[np.zeros((len(c),len(c))),h.T],[-h,np.diag(r)]])
    n=len(y)
    b=np.eye(n)[:,:4]
    x0=solve(y,b@draw['base'])
    divisor=8
    t=np.arange(1024*divisor+1)*(20/divisor)
    current=np.tile(draw['base'],(len(t),1))
    duration=draw['rise']*2+draw['hold']
    for j in range(4):
        start=400+j*spread*draw['gap']
        for k in range(3):
            t0=start+k*draw['period']
            current[:,j]+=draw['swing'][j]*np.interp(t-t0,[0,draw['rise'],duration-draw['rise'],duration],[0,1,1,0])
    system=StateSpace(-solve(mass,y),solve(mass,b),b.T,np.zeros((4,4)))
    _,response,_=lsim(system,current,t,X0=x0,interp=True)
    traces=np.array(case['traces']).T
    arcs=np.array(case['arcs']).T
    exact_error=np.max(np.abs(response[::divisor]-traces))
    inside=np.max(response[:-1].reshape(1024,divisor,4),axis=1)
    above=np.max(np.maximum(inside,response[divisor::divisor])-arcs)
    # Solve every midpoint update as a full simultaneous linear system.
    mat=solve(mass+10*y,np.column_stack((mass-10*y,20*b)))
    samples=np.array(case['samples'])
    residual=[np.max(np.abs(samples[0]-x0))]
    x=x0
    for j,load in enumerate(current[divisor//2::divisor]):
        x=mat[:,:n]@x+mat[:,n:]@load
        residual.append(np.max(np.abs(x-samples[j+1])))
    return float(exact_error),float(above),float(max(residual))

def compare_mesh(options,mesh):
    n=options['size']
    y,x=np.indices((n,n))
    q=((x>=n//2)+2*(y>=n//2)).flatten()
    r=1+options['alpha']*(np.array(options['temperature'])[q]-25)
    rail=diags([-1.,1.],[0,1],shape=(n-1,n))
    dx=kron(eye(n),rail)
    dy=kron(rail,eye(n))
    def conductance(h):
        return h.T@diags(2/(abs(h)@r*options['sheet']))@h
    conduct=conductance(dx)+conductance(dy)
    demand=np.array(options['currents'])[q].astype(float)*4/(n*n)
    for point in options['hotspots']:
        k=point['chiplet']
        fraction=point['fraction']
        demand[q==k]*=1-fraction
        i=int((k//2+point['y'])*(n/2))*n+int((k%2+point['x'])*(n/2))
        demand[i]+=fraction*options['currents'][k]
    assert n==16
    coords=np.array([1,5,10,14])
    pads=(coords[:,None]*n+coords[None,:]).flatten()
    err=0.
    for f in [{'pad':None,'drop':mesh['drop']}]+mesh['faults']:
        where=pads[[i for i in options['pads'] if i!=f['pad']]]
        d=np.zeros(n*n)
        d[where]=1/(r[where]*options['contact'])
        field=spsolve((conduct+diags(d)).tocsc(),demand)
        err=max(err,float(np.max(np.abs(field-f['drop']))))
    return err

def main():
    start=perf_counter()
    report={'startUtc':now(),'inputs':sources(),'scipy':scipy.__version__,'numpy':np.__version__,
            'python':python_version(),'node':check_output(['node','--version'],text=True).strip()}
    seeds=[17000001,17000018,17000022,17000527,17001382,17654321]
    rows=[]
    for seed in seeds:
        f=json.loads(check_output(['node','validation/fixture.mjs',str(seed)]))
        exact,overshoot,midpoint=np.max([compare_transient(f['draw'],q) for q in f['transients']],axis=0)
        ac=max(compare_ac(f,b) for b in [True,False])
        plate=compare_mesh(f['options'],f['mesh'])
        result={'seed':seed,'exactMv':float(exact),'boundExcessMv':float(max(0.,overshoot)),
                'midpointMvOrA':float(midpoint),'acMohm':ac,'plateMv':plate}
        if not all(np.isfinite(v) and v<1e-7 for k,v in result.items() if k!='seed'):
            raise ArithmeticError(result)
        rows.append(result)
    assert sources()==report['inputs']
    report.update(utc=now(),seconds=perf_counter()-start,rows=rows,subdivisions=8,
                  transients=len(rows)*4,matrices=len(rows)*2*len(f['frequencies']),meshes=len(rows)*10)
    Path(sys.argv[1]).write_text(json.dumps(report,indent=2)+'\n',encoding='utf8',newline='\n')
    print({k:max(row[k] for row in rows) for k in rows[0] if k!='seed'})
if __name__=='__main__':
    main()
