"""High-precision check of threshold witnesses, no nonstandard libraries.
Use binary64 component values exactly, then an independent Decimal power
series in real time. Taylor truncation and arithmetic are convergence-tested,
not interval-rounded. The chord remainder uses the physical energy norm.
"""
from decimal import Decimal as D, localcontext
from pathlib import Path
from time import perf_counter
from datetime import datetime, timezone
from hashlib import sha256
from platform import python_version
import heapq
import itertools
import json
import subprocess
import sys

ZERO=D(0)
def now():
    return datetime.now(timezone.utc).isoformat(timespec='milliseconds')
def digest(f):
    return sha256(Path(f).read_bytes().replace(b'\r\n',b'\n')).hexdigest()

def solve(matrix,rhs):
    # Gaussian elimination of the passive DC conductance matrix.
    n=len(rhs)
    a=[r[:]+[b] for r,b in zip(matrix,rhs)]
    for i in range(n):
        pivot=max(range(i,n),key=lambda k:abs(a[k][i]))
        a[i],a[pivot]=a[pivot],a[i]
        v=a[i][i]
        for j in range(i,n+1):
            a[i][j]/=v
        for k in range(n):
            if i==k: continue
            t=a[k][i]
            for j in range(i,n+1):
                a[k][j]-=t*a[i][j]
    return [r[-1] for r in a]

def peak(draw,strategy,order,tolerance):
    bank=strategy in ('bank','both')
    shift=strategy in ('spread','both')
    n=7 if bank else 5
    c=list(map(D,draw['caps'][:n]))
    edges=[(e['a'],e['b'],D(e['r']),D(e['l'])*1000) for e in draw['links'][:11 if bank else 9]]
    weights=c+[e[3] for e in edges]
    a=[[ZERO]*n for _ in range(n)]
    for i,j,r,l in edges:
        g=1/r
        a[j][j]+=g
        if i>=0:
            a[i][i]+=g
            a[i][j]-=g
            a[j][i]-=g
    u0=list(map(D,draw['base']))+[ZERO]*(n-4)
    d=solve(a,u0)
    state=d+[(d[j]-(d[i] if i>=0 else ZERO))/r for i,j,r,l in edges]
    def load(time):
        y=u0.copy()
        for i in range(4):
            for k in range(3):
                offset=time-400-k*draw['period']-i*shift*draw['gap']
                w=min(offset,2*draw['rise']+draw['hold']-offset,draw['rise'])
                if w>0: y[i]+=D(draw['swing'][i])*w/draw['rise']
        return y
    def rhs(x,current):
        out=current.copy()
        for k,(i,j,r,l) in enumerate(edges):
            v=x[n+k]
            out[j]-=v
            if i>=0: out[i]+=v
            out.append((x[j]-(x[i] if i>=0 else ZERO)-r*v)/l)
        for j in range(n): out[j]/=c[j]
        return out
    empty=[ZERO]*n
    def advance(x,u,du,h):
        slope=rhs(x,u)
        second=rhs(slope,du)
        out=[v+h*(a+h*b/2) for v,a,b in zip(x,slope,second)]
        term=second
        coeff=h*h/2
        for k in range(3,order+1):
            term=rhs(term,empty)
            coeff*=h/k
            out=[v+coeff*b for v,b in zip(out,term)]
        norm2=sum(w*v*v for w,v in zip(weights,second))
        return out,(norm2/min(c[:4])).sqrt()*h*h/8
    best=max(d[:4])
    site=d.index(best)
    when=ZERO
    heap=[]
    ticket=itertools.count()
    def push(x,time,h,u,du):
        nonlocal best,site,when
        end,slack=advance(x,u,du,h)
        bound=max(*x[:4],*end[:4])+slack
        if max(end[:4])>best:
            best=max(end[:4])
            site=end.index(best)
            when=time+h
        if bound>best:
            heapq.heappush(heap,(-bound,next(ticket),time,h,x,u,du))
        return end
    # All load kinks are on integer multiples of 20 ps.
    for t in range(0,20480,20):
        u=load(t)
        du=[(b-a)/20 for a,b in zip(u,load(t+20))]
        state=push(state,D(t),D(20),u,du)
    splits=0
    while heap and -heap[0][0]>best+tolerance:
        _,_,t,h,x,u,du=heapq.heappop(heap)
        h/=2
        mid=push(x,t,h,u,du)
        push(mid,t+h,h,[v+h*w for v,w in zip(u,du)],du)
        splits+=1
        if splits>5000: raise ArithmeticError('Refinement cap')
    hi=max(best,-heap[0][0]) if heap else best
    return best,hi,site,when,splits

def main():
    files=['validation/decimal_peak.py','validation/threshold/summary.json','src/pulse.mjs',
           'src/network.mjs','src/project.mjs','cli.mjs']
    start=perf_counter()
    report={'startUtc':now(),'python':python_version(),'inputs':{f:digest(f) for f in files}}
    old=json.loads(Path(files[1]).read_text('utf8'))['result']
    cases=[(v['seed'],v['strategy']) for v in old]+[(17003448,'bank'),(17003714,'bank')]
    rows=[]
    for seed,strategy in cases:
        data=json.loads(subprocess.check_output(['node','cli.mjs','seed',str(seed)]))['draw']
        with localcontext() as ctx:
            ctx.prec=36
            a=peak(data,strategy,24,D('1e-14'))
            ctx.prec=52
            lo,hi,site,when,splits=peak(data,strategy,32,D('1e-16'))
            gap=abs(a[0]-lo)
            if gap>D('2e-14') or lo<=80<hi: raise ArithmeticError((seed,strategy,lo,hi,gap))
            row=dict(seed=seed,strategy=strategy,lower=str(lo),upper=str(hi),site=site,whenPs=str(when),
                     decision='pass' if hi<=80 else 'fail',change=str(gap),splits=splits)
            rows.append(row)
            print(seed,strategy,row['decision'],float(lo),float(gap),flush=True)
    report.update(seconds=perf_counter()-start,utc=now(),rows=rows,precisions=[36,52],orders=[24,32])
    Path(sys.argv[1]).write_bytes((json.dumps(report,indent=2)+'\n').encode('utf8'))
if __name__=='__main__':
    main()
