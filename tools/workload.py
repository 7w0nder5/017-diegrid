"""Aggregate a fixed HotSpot example into four equal geometric quadrants.
Pass a directory with the three files below, or --fetch to stream them.
No third-party modules or network access required for local reproduction.
"""
from hashlib import sha256
from pathlib import Path
from urllib.request import urlopen
from decimal import Decimal
import sys
import json

revision='f18831e48cef5d62580585cca0d7fab6c71bc3cc'
prefix=f'https://raw.githubusercontent.com/uvahotspot/HotSpot/{revision}/examples/example1/'
checksums={
    'ev6.flp':'68b345d2bde8c7f8276fdea9e1db97353c8c2daba06b6b64ad0f55558ed49ab5',
    'example.config':'6fb68dc9ed6344470f8a311624b85c62cd119d6ba8b84d80025f680999e0e0c1',
    'gcc.ptrace':'90dad388d2012ada13e3a3361909e19e67bd9dbf97cd769a09a527a04697bdd4'
}

def read(name,source):
    if source=='--fetch':
        with urlopen(prefix+name,timeout=30) as f:
            data=f.read(50000)
    else:
        data=(Path(source)/name).read_bytes()
    data=data.replace(b'\r\n',b'\n')
    if sha256(data).hexdigest()!=checksums[name]:
        raise ValueError('Unverified input '+name)
    return [line.split() for line in data.decode('ascii').splitlines() if line.strip() and not line.strip().startswith('#')]

def aggregate(source):
    boxes=read('ev6.flp',source)
    config=read('example.config',source)
    header,*trace=read('gcc.ptrace',source)
    dt,=[Decimal(v[1]) for v in config if v[0]=='-sampling_intvl']
    assert len(header)==len(set(header))==len(boxes)==30 and header==[box[0] for box in boxes]
    assert len(trace)==100 and dt==Decimal('0.01')
    # File has a bottom-left origin. DieGrid uses a top-left origin.
    edge=Decimal('0.016')
    regions=[(0,edge/2),(edge/2,edge/2),(0,0),(edge/2,0)]
    weights=[]
    for name,*coords in boxes:
        w,h,x,y=map(Decimal,coords)
        assert x>=0 and y>=0 and x+w<=edge and y+h<=edge
        split=[]
        for a,b in regions:
            dx=max(0,min(x+w,a+edge/2)-max(x,a))
            dy=max(0,min(y+h,b+edge/2)-max(y,b))
            split.append(dx*dy/(w*h))
        assert abs(sum(split)-1)<Decimal('1e-25'), name
        weights.append(split)
    power=[]
    for frame in trace:
        watts=list(map(Decimal,frame))
        assert len(watts)==len(header) and min(watts)>=0
        row=[sum(p*w[i] for p,w in zip(watts,weights)) for i in range(4)]
        assert abs(sum(watts)-sum(row))<Decimal('1e-24')
        power.append([float(round(w,9)) for w in row])
    return {'dtS':float(dt),'powersW':power}

if __name__=='__main__':
    if len(sys.argv)!=2:
        raise SystemExit('Usage: python tools/workload.py DIRECTORY | --fetch')
    obj=aggregate(sys.argv[1])
    text=('// Derived from UVA HotSpot example1 / '+revision+'\n'
          '// See NOTICE-HotSpot.txt and docs/workload.md. Top left, top right, bottom left, bottom right.\n'
          'export const ev6='+json.dumps(obj,separators=(',',':')).replace('],[','],\n[')+'\n')
    Path(__file__).resolve().parents[1].joinpath('src','ev6.mjs').write_bytes(text.encode())
    total=[sum(row) for row in obj['powersW']]
    print(len(total),'frames, min/max W',min(total),max(total),'J',sum(total)*obj['dtS'])
