"""Compare GitHub Pages with the offline bundle using an isolated Microsoft Edge."""
from hashlib import sha256
from pathlib import Path
import json
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
edge = Path(os.environ.get('DIEGRID_EDGE', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'))
if not edge.is_file() or edge.name not in ['msedge.exe', 'Microsoft Edge', 'microsoft-edge', 'microsoft-edge-stable']:
    raise FileNotFoundError('Set DIEGRID_EDGE to the Microsoft Edge executable')
site = 'https://7w0nder5.github.io/017-diegrid/'
expected = sha256((root / 'docs/index.html').read_bytes()).hexdigest()
report = json.loads((root / 'validation/browser.json').read_bytes())
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=str(edge), headless=True)
    page = browser.new_page(viewport={'width': 1366, 'height': 900})
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)[:300]))
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(site) else r.abort())
    response = page.goto(site + '?v=' + expected[:16], timeout=45000, wait_until='domcontentloaded')
    assert response and response.status == 200
    actual = sha256(response.body()).hexdigest()
    print('Pages', response.status, actual, flush=True)
    assert actual == expected, (actual, expected)
    for key in report['pages']:
        page.locator('nav [data-action="' + key + '"]').click()
        assert page.locator('nav [aria-current]').get_attribute('data-action') == key
        assert page.locator('#view').inner_text().strip()
        assert not page.locator('#alert').is_visible() and not errors, (key, errors)
    page.goto(site + '?v=' + expected[:16] + '#miss/bounds')
    page.wait_for_function("()=>document.querySelector('#view').innerText.includes('80.004')")
    page.reload()
    assert page.locator('nav [aria-current]').get_attribute('data-action') == 'page-bounds'
    assert '80.004' in page.locator('#view').inner_text() and not errors
    print(len(report['pages']), 'views, direct link and reload OK')
    browser.close()
