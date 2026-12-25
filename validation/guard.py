"""Independent guard reference, RTL co-simulation, and bounded formal record."""
from pathlib import Path
from hashlib import sha256
from datetime import datetime, timezone
import json, os, re, shutil, subprocess, sys, time

ROOT=Path(__file__).resolve().parents[1]
TOOLS=ROOT.parent/'.verification'/'bitforge'
IV_BIN=TOOLS/'iv'/'ucrt64'/'bin'
FORMAL_BIN=TOOLS/'formal'/'Scripts'
COUNT=4096
BOUND=12

def resolve_tool(variable,name,fallback):
    override=os.environ.get(variable)
    if override:
        path=Path(override).expanduser()
        if not path.is_file():
            raise FileNotFoundError(f'{variable} does not name a file: {override}')
        return path.resolve()
    found=shutil.which(name)
    if found:
        return Path(found).resolve()
    if fallback.is_file():
        return fallback.resolve()
    raise FileNotFoundError(f'Cannot resolve {name}; set {variable}')

IVERILOG=resolve_tool('DIEGRID_IVERILOG','iverilog',IV_BIN/'iverilog.exe')
VVP=resolve_tool('DIEGRID_VVP','vvp',IV_BIN/'vvp.exe')
YOSYS=resolve_tool('DIEGRID_YOSYS','yowasp-yosys',FORMAL_BIN/'yowasp-yosys.exe')

def run(args,**kwargs):
    value=subprocess.run([str(x) for x in args],cwd=ROOT,text=True,capture_output=True,check=True,**kwargs)
    return value.stdout+value.stderr
def digest(path):
    return sha256((ROOT/path).read_bytes().replace(b'\r\n',b'\n')).hexdigest()
def utc():
    return datetime.now(timezone.utc).isoformat()
def packed(state,droop,thermal):
    limit=sum(v<<(8*i) for i,v in enumerate(state['limit']))
    mode=sum(v<<(2*i) for i,v in enumerate(state['mode']))
    d=sum(bool(v)<<i for i,v in enumerate(droop))
    t=sum(bool(v)<<i for i,v in enumerate(thermal))
    fault=sum((v==3)<<i for i,v in enumerate(state['mode']))
    return (fault<<48)|(t<<44)|(d<<40)|(mode<<32)|limit
def initial():
    return {'mode':[0]*4,'limit':[255]*4,'bad':[0]*4,'good':[0]*4}
def step(old,frame,persistent=3,recovery=4):
    out={k:v[:] for k,v in old.items()}
    droop=[v<=720 for v in frame['supplyMv']]
    thermal=[v>=95 for v in frame['temperatureC']]
    for i in range(4):
        trip=droop[i] or thermal[i]
        release=frame['supplyMv'][i]>=760 and frame['temperatureC'][i]<=85
        mode=old['mode'][i]
        if frame['injectFault'][i]:
            out['mode'][i]=3; out['limit'][i]=0; out['bad'][i]=3; out['good'][i]=0
        elif mode==0:
            if trip:
                out['mode'][i]=1; out['limit'][i]=128; out['bad'][i]=1; out['good'][i]=0
            else:
                out['limit'][i]=255; out['bad'][i]=0; out['good'][i]=0
        elif mode==1:
            if trip:
                if old['bad'][i]>=persistent-1:
                    out['mode'][i]=3; out['limit'][i]=0; out['bad'][i]=persistent; out['good'][i]=0
                else:
                    out['limit'][i]=64; out['bad'][i]=old['bad'][i]+1; out['good'][i]=0
            elif release:
                out['mode'][i]=2; out['limit'][i]=64; out['bad'][i]=0; out['good'][i]=1
        elif mode==2:
            if trip:
                out['mode'][i]=1; out['limit'][i]=64; out['bad'][i]=1; out['good'][i]=0
            elif release:
                good=old['good'][i]+1
                if good>=recovery:
                    out['mode'][i]=0; out['limit'][i]=255; out['bad'][i]=0; out['good'][i]=0
                else:
                    out['good'][i]=good; out['limit'][i]=min(224,64*good)
        elif mode==3:
            if frame['clearFault'][i] and release:
                out['mode'][i]=2; out['limit'][i]=64; out['bad'][i]=0; out['good'][i]=1
            else:
                out['limit'][i]=0; out['bad'][i]=persistent; out['good'][i]=0
    return out,droop,thermal

start_utc=utc(); before=time.perf_counter()
environment=os.environ.copy()
environment['PATH']=os.pathsep.join(dict.fromkeys([str(IVERILOG.parent),str(VVP.parent),str(YOSYS.parent),environment.get('PATH','')]))
vectors=json.loads(run(['node','tools/guard.mjs','vectors',COUNT,17017],env=environment))
state=initial(); python_mismatch=0
for frame,expected in zip(vectors['frames'],vectors['outputs']):
    state,droop,thermal=step(state,frame)
    if f'{packed(state,droop,thermal):013x}'!=expected['packed']:
        python_mismatch+=1

out=ROOT/'out'/'guard'
out.mkdir(parents=True,exist_ok=True)
memory=out/'vectors.mem'
memory.write_text('\n'.join(vectors['packedInputs'])+'\n',encoding='ascii')
sim=out/'guard.vvp'
run([IVERILOG,'-g2012','-s','guard_tb',f'-Pguard_tb.COUNT={COUNT}','-o',sim,'rtl/diegrid_guard.v','rtl/guard_tb.sv'],env=environment)
sim_text=run([VVP,sim,'+VECTORS=out/guard/vectors.mem'],env=environment)
rtl=[line.lower() for line in sim_text.splitlines() if re.fullmatch(r'[0-9a-fA-F]{13}',line)]
rtl_mismatch=sum(a!=b['packed'] for a,b in zip(rtl,vectors['outputs']))+abs(len(rtl)-COUNT)

# Exercise a legal non-default recovery parameter.  The JavaScript model
# saturates its Q8 command at 224; an 8-bit RTL multiply used to wrap to zero
# on the fourth and fifth recovery samples when RECOVERY_CYCLES exceeded four.
parameter_frames=[]
safe={'supplyMv':[800]*4,'temperatureC':[40]*4,'injectFault':[0]*4,'clearFault':[0]*4}
bad={**safe,'supplyMv':[700,800,800,800]}
parameter_frames=[bad]+[safe]*6
parameter_state=initial(); parameter_expected=[]; parameter_memory=[]
for frame in parameter_frames:
    parameter_state,droop,thermal=step(parameter_state,frame,recovery=6)
    parameter_expected.append(f'{packed(parameter_state,droop,thermal):013x}')
    supply=sum(value<<(12*i) for i,value in enumerate(frame['supplyMv']))
    temperature=sum(value<<(10*i) for i,value in enumerate(frame['temperatureC']))
    inject=sum(value<<i for i,value in enumerate(frame['injectFault']))
    clear=sum(value<<i for i,value in enumerate(frame['clearFault']))
    parameter_memory.append(f'{(clear<<92)|(inject<<88)|(temperature<<48)|supply:024x}')
parameter_mem=out/'recovery6.mem'
parameter_mem.write_text('\n'.join(parameter_memory)+'\n',encoding='ascii')
parameter_sim=out/'recovery6.vvp'
run([IVERILOG,'-g2012','-s','guard_tb',f'-Pguard_tb.COUNT={len(parameter_frames)}',
     '-Pguard_tb.RECOVERY_CYCLES=6','-o',parameter_sim,'rtl/diegrid_guard.v','rtl/guard_tb.sv'],env=environment)
parameter_text=run([VVP,parameter_sim,'+VECTORS=out/guard/recovery6.mem'],env=environment)
parameter_rtl=[line.lower() for line in parameter_text.splitlines() if re.fullmatch(r'[0-9a-fA-F]{13}',line)]
parameter_mismatch=sum(a!=b for a,b in zip(parameter_rtl,parameter_expected))+abs(len(parameter_rtl)-len(parameter_expected))
if parameter_mismatch:
    raise AssertionError({'parameterMismatch':parameter_mismatch,'rtl':parameter_rtl,'expected':parameter_expected})

formal_cache=out/'cache'
formal_cache.mkdir(parents=True,exist_ok=True)
environment['YOWASP_CACHE_DIR']=str(formal_cache)
def formal(design,command):
    script=(f'read_verilog -formal -sv {design} rtl/guard_formal.sv; prep -top guard_formal -flatten; '
            'memory_map; opt; check -assert; '+command)
    result=run([YOSYS,'-p',script],env=environment)
    if 'Warning:' in result or 'ERROR:' in result:
        raise AssertionError('Formal elaboration reported a warning or error')
    return result
bounded=f'sat -verify -prove mismatch 0 -seq {BOUND} -set-init-zero'
formal_text=formal('rtl/diegrid_guard.v',bounded)
proof_passed='SAT proof finished - no model found: SUCCESS!' in formal_text
induction=formal('rtl/diegrid_guard.v','sat -verify -tempinduct -maxsteps 12 -prove mismatch 0 -seq 2 -set-init-zero')
if 'Induction step proven: SUCCESS!' not in induction:
    raise AssertionError('Inductive argument incomplete')
mutations=[]
original=(ROOT/'rtl/diegrid_guard.v').read_text('utf8')
cell_source,top_source=original.split('\nmodule diegrid_guard #(',1)
for label,before_value,after_value in [
    ('droop threshold','TRIP_MV=720','TRIP_MV=719'),
    ('persistence','PERSIST_CYCLES=3','PERSIST_CYCLES=4'),
    ('recovery','RECOVERY_CYCLES=4','RECOVERY_CYCLES=5')]:
    assert cell_source.count(before_value)==1
    mutant=cell_source.replace(before_value,after_value)+'\nmodule diegrid_guard #('+top_source
    (out/'mutant.v').write_text(mutant,'utf8')
    result=formal('out/guard/mutant.v',bounded.replace('-verify','-falsify'))
    if 'SAT proof finished - model found: FAIL!' not in result:
        raise AssertionError('Undetected mutation '+label)
    mutations.append(label)
synthesis_text=run([YOSYS,'-p','read_verilog -sv rtl/diegrid_guard.v; synth -top diegrid_guard; check -assert'],env=environment)
synthesis_passed='ERROR:' not in synthesis_text
if python_mismatch or rtl_mismatch or parameter_mismatch or not proof_passed or not synthesis_passed:
    raise AssertionError({'pythonMismatch':python_mismatch,'rtlMismatch':rtl_mismatch,'rtlLines':len(rtl),
        'rtlFirst':rtl[:2],'expectedFirst':[x['packed'] for x in vectors['outputs'][:2]],
        'proofPassed':proof_passed,'synthesisPassed':synthesis_passed,'formalTail':formal_text[-2000:]})

iverilog_version=run([IVERILOG,'-V'],env=environment).splitlines()[0]
yosys_version=run([YOSYS,'-V'],env=environment).strip().splitlines()[-1]
node_version=run(['node','--version']).strip()
sources=['src/guard.mjs','tools/guard.mjs','rtl/diegrid_guard.v','rtl/guard_tb.sv','rtl/guard_formal.sv',
         'tests/guard.test.mjs','validation/guard.py','docs/guard.md']
source_hashes={name:digest(name) for name in sources}
end_utc=utc(); elapsed=time.perf_counter()-before
report={
    'startUtc':start_utc,'utc':end_utc,'seconds':elapsed,
    'node':node_version,'python':sys.version.split()[0],
    'iverilog':iverilog_version,'yosys':yosys_version,
    'tools':{'iverilog':IVERILOG.name,'vvp':VVP.name,'yosys':YOSYS.name},
    'sources':source_hashes,
    'seed':vectors['seed'],'vectors':COUNT,'cyclesCompared':COUNT,
    'pythonMismatch':python_mismatch,'rtlMismatch':rtl_mismatch,
    'parameterCoverage':{'recoveryCycles':6,'cyclesCompared':len(parameter_frames),
                         'rtlMismatch':parameter_mismatch,'limitQ8Lane0':[128,64,128,192,224,224,255]},
    'proof':{'engine':'yowasp-yosys sat','bound':BOUND,'passed':proof_passed,'warnings':0,
             'temporalInduction':True,'states':8,'mutationsDetected':mutations},
    'synthesis':{'engine':'yowasp-yosys synth','top':'diegrid_guard','passed':synthesis_passed},
    'thresholds':{'nominalMv':800,'droopLimitMv':80,'tripMv':720,'releaseMv':760,'tripC':95,'releaseC':85},
}
(ROOT/'validation'/'guard.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
print(json.dumps(report,indent=2))
