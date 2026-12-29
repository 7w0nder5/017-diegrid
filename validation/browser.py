"""Isolated offline Microsoft Edge integration tests and visual captures."""
from pathlib import Path
from hashlib import sha256
from datetime import datetime, timezone
from tempfile import TemporaryDirectory
from importlib.metadata import version
from time import perf_counter
from platform import python_version
from playwright.sync_api import sync_playwright
import json
import os
import sys

root=Path(__file__).resolve().parents[1]
source=root/'docs/index.html'
edge=Path(os.environ.get('DIEGRID_EDGE',r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'))
if not edge.is_file() or edge.name not in ['msedge.exe','Microsoft Edge','microsoft-edge','microsoft-edge-stable']:
    raise FileNotFoundError('Set DIEGRID_EDGE to the isolated Microsoft Edge executable')
target=Path(sys.argv[1]) if len(sys.argv)>1 else root/'out/browser'
target.mkdir(parents=True,exist_ok=True)
def stamp():
    return datetime.now(timezone.utc).isoformat(timespec='milliseconds')
def digest(p):
    return sha256(p.read_bytes().replace(b'\r\n',b'\n')).hexdigest()
started=stamp()
clock=perf_counter()
report={'startUtc':started,'inputs':{'docs/index.html':digest(source),'validation/browser.py':digest(Path(__file__))},
    'python':python_version(),'playwright':version('playwright'),'offline':True,'shots':{},'sweeps':[]}
with sync_playwright() as pw, TemporaryDirectory() as temp:
    browser=pw.chromium.launch(executable_path=str(edge),headless=True)
    report['edge']=browser.version
    pg=browser.new_page(offline=True,viewport={'width':1440,'height':980},accept_downloads=True)
    pg.set_default_timeout(8000)
    failures=[]
    pg.on('pageerror',lambda e:failures.append(str(e)[:250]))
    pg.on('console',lambda m:failures.append(m.text[:250]) if m.type=='error' else None)
    pg.on('request',lambda r:failures.append('external '+r.url[:100]) if r.url.startswith(('http:','https:')) else None)
    pg.goto(source.as_uri(),wait_until='load')
    # Exercise the finder without loading a different dataset.
    browser_page = pg
    browser_page.locator('#lab-find').click()
    search = browser_page.locator('#lab-finder input')
    rows = browser_page.locator('#lab-finder .lf-row')
    assert rows.count() >= 2 and 'undefined' not in browser_page.locator('#lab-finder').inner_text()
    search.press('ArrowUp')
    assert rows.last.evaluate("e => e.classList.contains('lf-current')")
    assert rows.last.get_attribute('target') == '_blank'
    search.fill('zzzz-no-matches')
    search.press('Enter')
    assert rows.count() == 0 and search.is_visible()
    search.fill('scope')
    assert rows.count() > 0
    search.press('Escape')
    assert not search.is_visible()

    def action(k): return pg.locator('[data-action="'+k+'"]').first
    def field(k): return pg.locator('[data-field="'+k+'"]').first
    def click(k): action(k).click()
    def choose(k,v): field(k).select_option(str(v))
    def edit(k,v):
        field(k).fill(str(v))
        field(k).press('Enter')
        field(k).evaluate('el=>el.blur()')
    def name(): return pg.locator('nav [aria-current]').get_attribute('data-action')
    def good(key):
        assert not pg.locator('#alert').is_visible(),(key,pg.locator('#alert').inner_text())
        assert not failures,(key,failures)
        assert not pg.locator('#view').evaluate("el=>/NaN|undefined|Infinity/.test(el.innerHTML)"),key
        assert pg.locator('#view').inner_text().strip(),key
        assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(key,'overflow',pg.viewport_size)
        assert not pg.locator('main button:visible,header button:visible').evaluate_all(
            "items=>items.some(el=>!el.innerText.trim()&&!el.getAttribute('aria-label'))"),key
    def goto(key):
        pg.evaluate("v=>location.hash=v",key)
        pg.wait_for_function("id=>document.querySelector('[data-field=case]').value===id",arg=key.split('/')[0])
        pg.wait_for_timeout(60)
        good(key)
    def shot(key):
        good(key)
        pg.wait_for_function("()=>!document.querySelector('#status').textContent.trim()")
        pg.evaluate("window.scrollTo(0,0)")
        pg.mouse.move(1,1)
        dest=target/(key+'.png')
        pg.screenshot(path=dest,animations='disabled')
        report['shots'][key]=sha256(dest.read_bytes()).hexdigest()
    def save(key):
        path=Path(temp)/(key+'.txt')
        with pg.expect_download() as dl:
            click('save-'+key)
        dl.value.save_as(path)
        assert path.stat().st_size>8,key
        return path.read_text('utf8')
    def upload(key,path):
        with pg.expect_file_chooser() as fc: click('open-'+key)
        fc.value.set_files(path)
        pg.wait_for_timeout(150)
    ids=field('case').locator('option').evaluate_all('a=>a.map(x=>x.value)')
    pages=pg.locator('nav button').evaluate_all("a=>a.map(el=>el.dataset.action)")
    assert len(ids)==23 and len(pages)==25
    report.update(cases=ids,pages=pages)
    for width,lang in [(1440,'zh-CN'),(1280,'en'),(390,'en'),(360,'zh-CN')]:
        pg.set_viewport_size({'width':width,'height':980})
        if pg.locator('html').get_attribute('lang')!=lang: click('language')
        assert pg.locator('html').get_attribute('lang')==lang
        for key in pages:
            if width<=1000: click('menu')
            click(key)
            assert name()==key,(name(),key)
            good(key)
        report['sweeps'].append({'width':width,'language':lang,'views':len(pages)})
        print(width,lang,len(pages),'views OK',flush=True)
    pg.set_viewport_size({'width':1440,'height':980})
    for key in ids:
        choose('case',key)
        good(key)
        assert field('case').input_value()==key
    goto('reversal')
    shot('overview')
    assert '85.805' in pg.locator('#view').inner_text()
    click('page-scope')
    assert pg.url.endswith('#reversal/scope')
    click('page-bounds')
    assert pg.url.endswith('#reversal/bounds')
    pg.reload()
    assert name()=='page-bounds'
    pg.go_back()
    pg.wait_for_function("()=>location.hash==='#reversal/scope' && document.querySelector('[data-action=page-scope].active')")
    pg.go_forward()
    pg.wait_for_function("()=>location.hash==='#reversal/bounds' && document.querySelector('[data-action=page-bounds].active')")
    click('page-spice')
    assert 'wrdata diegrid_tran.txt' in save('spice')
    sample=Path(temp)/'diegrid_tran.txt'
    sample.write_text('0 .8 .8 .8 .8\n2.048e-8 .8 .8 .8 .8\n','ascii')
    upload('spice',sample)
    good('spice')
    choose('port',1)
    assert action('reset-spice').is_visible()
    click('set-strategy-sync')
    assert not action('reset-spice').is_visible()
    upload('spice',sample)
    click('reset-spice')
    click('page-overview')
    click('set-strategy-sync')
    assert '77.921' in pg.locator('#view').inner_text()
    click('set-port-1')
    assert action('set-port-1').get_attribute('class').endswith('active')
    click('page-scope')
    click('set-zoom-1')
    plot=pg.locator('.plot svg').first
    plot.focus()
    plot.press('End')
    assert plot.get_attribute('aria-valuenow')=='200'
    assert 'mV' in pg.locator('.tip').first.inner_text()
    choose('branch',4)
    good('scope')
    assert len(save('trace').splitlines())==1026
    goto('miss')
    assert '80.004' in pg.locator('#view').inner_text()
    shot('bounds')
    goto('skew')
    click('set-rank-576')
    assert len(save('order').splitlines())==1026
    goto('transfer')
    edit('mhz',222)
    assert field('mhz').input_value()=='222'
    assert len(save('sweep').splitlines())==402
    goto('matrix')
    click('z-2-1')
    assert field('port').input_value()=='2' and field('drive').input_value()=='1'
    goto('align')
    click('align')
    good('phase')
    goto('ring')
    choose('terms',512)
    assert '0.000304' in pg.locator('#view').inner_text()
    shot('fourier')
    goto('budget')
    choose('budget',12)
    pg.locator('[data-action^="install-"]').first.click()
    assert name()=='page-scope'
    goto('pads')
    shot('placement')
    trial=json.loads(save('placement'))
    selected=trial['decision']['pads']
    assert selected==[1,2,4,5,6,9,11,14]
    assert trial['decision']['remaining']==[1471,282,1]
    assert trial['decision']['feasible'] and len(trial['replay']['rows'])==37
    assert trial['replay']['maxErrorMv']<1e-7
    shifted=json.loads(save('pair'))
    assert shifted['decision']['remaining']==[1170,175,0]
    assert shifted['endpoints']['B']['remaining'][-1]==5
    assert shifted['replay']['midpointErrorMv']<1e-9
    assert '16.4573%' in pg.locator('#view').inner_text()
    click('pair-io')
    io=json.loads(save('pair'))
    assert io['decision']['remaining']==[1236,163,1]
    assert io['decision']['pads']==selected and io['retainA']['fractionB']==1
    assert io['decision']['stages'][2]['endpoint']=='B'
    click('pair-compute')
    assert json.loads(save('pair'))==shifted
    report['placementPair']={'shared':[r['decision']['remaining'][-1] for r in [shifted,io]],
                             'replays':len(io['replay']['rows'])}
    click('set-shift-1')
    base=json.loads(save('shift'))
    assert abs(base['best']['radiusA']-.290223112635)<1e-8
    edit('doubleLimit',62)
    wide=json.loads(save('shift'))
    assert wide['layouts']==11 and wide['best']['pads']==[1,2,4,5,6,11,13,14]
    assert wide['best']['witness']['opened']==[1,4]
    assert '0.340090' in pg.locator('#view').inner_text()
    edit('doubleLimit',61)
    assert json.loads(save('shift'))==base
    report['migration']=[base['layouts'],wide['layouts']]
    edit('singleLimit',49)
    assert json.loads(save('shift'))['best'] is None
    click('set-shift-0')
    tight=json.loads(save('placement'))
    assert tight['decision']['remaining']==[1471,84,0] and not tight['decision']['feasible']
    assert '无可行布局' in pg.locator('#view').inner_text()
    assert not pg.locator('#view .card').first.locator('[data-action^="pads-"]').count()
    click('language')
    assert 'No feasible layout' in pg.locator('#view').inner_text()
    click('language')
    edit('singleLimit',50)
    assert json.loads(save('placement'))==trial
    assert '36.2015' in pg.locator('#view').inner_text()
    edit('ambient',37)
    hot=json.loads(save('placement'))
    assert hot['source']['plant']['ambient']==37 and hot['decision']['remaining']==[1203,194,0]
    assert abs(hot['uniformAmbient']['limitC']-trial['uniformAmbient']['limitC'])<1e-8
    edit('ambient',35)
    assert json.loads(save('placement'))==trial
    report['placement']={'pads':selected,'remaining':[r['decision']['remaining'] for r in [trial,tight]],
                         'at37C':hot['decision']['remaining'],'replays':len(trial['replay']['rows'])}
    click('pads-'+'_'.join(map(str,selected)))
    assert name()=='page-mesh'
    click('exports')
    assert json.loads(save('project'))['plant']['pads']==selected
    click('toggle-0')
    good('toggle')
    assert len(save('mesh').splitlines())==257
    goto('crowding')
    shot('plane')
    goto('open')
    click('set-opened-2')
    assert action('set-opened-2').get_attribute('class').endswith('active')
    goto('hot')
    shot('heat')
    choose('layer',2)
    edit('fraction',.28)
    good('heat')
    goto('cool')
    field('duration').press('End')
    good('duration')
    goto('protect')
    shot('feedback')
    choose('guard',0)
    assert field('guard').input_value()=='0'
    assert len(save('loop').splitlines())==161
    goto('fault')
    field('frame').press('Home')
    assert len(save('vectors').splitlines())==160
    assert len(save('expected').splitlines())==160
    goto('ev6')
    assert len(save('workload').splitlines())==101
    click('use-ev6')
    assert name()=='page-loop' and field('workload').input_value()=='ev6'
    click('page-sensors')
    choose('layer',3)
    choose('failed',1)
    choose('lambda',0)
    assert '零平滑残差修正' in pg.locator('#view').inner_text()
    assert len(save('sensors').splitlines())==101
    choose('lambda',.005)
    assert len(save('sensors').splitlines())==101
    good('sensors')
    shot('sensing')
    goto('extract')
    upload('fit',root/'examples/impedance.csv')
    good('fit')
    assert len(save('fit').splitlines())==145
    shot('fit')
    click('apply-fit')
    assert name()=='page-scope'
    goto('capture')
    upload('current',root/'examples/currents.csv')
    good('capture')
    assert len(save('input').splitlines())==1026 and len(save('replay').splitlines())==1026
    upload('current',root/'examples/impedance.csv')
    assert pg.locator('#alert').is_visible()
    click('reset-current')
    good('reset')
    click('page-project')
    before=json.loads(pg.locator('#json').input_value())
    edit('draw-rise',41)
    assert pg.locator('#alert').is_visible()
    assert before==json.loads(pg.locator('#json').input_value())
    edit('draw-rise',400)
    assert json.loads(pg.locator('#json').input_value())['draw']['rise']==400
    pg.locator('#json').fill('{"schema":"<img onerror=bad>"}')
    click('apply-json')
    assert pg.locator('#alert').is_visible() and pg.locator('img').count()==0
    upload('project',root/'examples/reversal.json')
    good('project import')
    click('exports')
    assert json.loads(save('project'))==json.loads((root/'examples/reversal.json').read_text('utf8'))
    click('exports')
    assert json.loads(save('report'))['source']['draw']['seed']==17001382
    goto('reversal')
    click('page-evidence')
    evidence=json.loads(save('evidence'))
    assert 'metrology' in evidence
    assert evidence['timing']['schedules']==75628544
    assert len(evidence['minutes'])==421
    assert f"{evidence['seven-hours']['draws']:,}" in pg.locator('#view').inner_text()
    assert f"{evidence['seven-hours']['runs']:,}" in pg.locator('#view').inner_text()
    click('notice')
    assert 'HotSpot' in pg.locator('dialog').inner_text()
    click('close')
    good('evidence')
    shot('validation')
    for prefix, target_page in [('pads-', 'mesh'), ('design-', 'parts'), ('feedback-', 'loop')]:
        pg.locator('#view [data-action^="'+prefix+'"]').first.click()
        assert name()=='page-'+target_page
        good(prefix)
        click('page-evidence')
    report['replayed']=[]
    report['wavePeakMv']=[]
    for key in pg.locator('#view [data-action^="frozen-"]').evaluate_all('a=>a.map(el=>el.dataset.action)'):
        click(key)
        assert name()=='page-schedule'
        good(key)
        _,index,kind=key.split('-')
        expected=evidence['timing']['rows'][int(index)]['holdout'][kind]
        rows=save('order').splitlines()
        assert len(rows)==1026
        assert rows[0]=='ps,A0,A1,A2,A3,drop0_mV,drop1_mV,drop2_mV,drop3_mV'
        samples=[list(map(float,line.split(','))) for line in rows[1:]]
        assert all(len(r)==9 and r[0]==20*i for i,r in enumerate(samples))
        peak=max(max(row[5:]) for row in samples)
        assert abs(peak-expected['y'])<1e-7
        assert f"{expected['y']:.3f}" in pg.locator('#view table').first.inner_text()
        report['replayed'].append(key)
        report['wavePeakMv'].append(peak)
        click('page-evidence')
    click('language')
    goto('rescue')
    goto('reversal')
    shot('english')
    pg.set_viewport_size({'width':390,'height':844})
    click('language')
    shot('mobile')
    assert not failures,failures
    browser.close()
report.update(seconds=perf_counter()-clock,utc=stamp(),errors=failures)
assert digest(source)==report['inputs']['docs/index.html']
(target/'browser.json').write_bytes((json.dumps(report,indent=2)+'\n').encode('utf8'))
print('Offline Edge checks passed',round(report['seconds'],2),'seconds')
