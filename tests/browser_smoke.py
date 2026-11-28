"""Optional UI smoke test. Requires Playwright and a Chromium browser.
All requests are intercepted; no provider is contacted.
"""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright

HTML = (Path(__file__).resolve().parents[1] / 'index.html').read_text(encoding='utf-8')
URL = 'http://localhost:8765/'
REGISTRY = 'https://openrouter.ai/api/v1/models'
FIXTURE = {'data': [{'id':'demo/test:free','name':'Synthetic UI test','context_length':8000,'pricing':{'prompt':'0','completion':'0'},'architecture':{'input_modalities':['text'],'output_modalities':['text']}}, {'id':'demo/paid','pricing':{'prompt':'0','completion':'0'}}]}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None, headless=True, args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':1360,'height':1000})
    errors, outbound = [], []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('request', lambda req: outbound.append(req.url) if req.url != URL else None)
    page.route('**/*', lambda route: route.abort())
    page.set_content(HTML)
    page.locator('.provider').first.wait_for()
    assert page.locator('.provider').count() == 5
    assert not outbound, outbound
    assert page.locator('.verdict').first.inner_text().startswith('Within published cap')
    page.locator('#daily').fill('51')
    assert 'Over published cap' in page.locator('.verdict').first.inner_text()
    page.locator('#daily').fill('30'); page.locator('#neurons').fill('400')
    assert 'Over published cap' in page.locator('.verdict').nth(3).inner_text()
    page.locator('#neurons').fill('')
    if os.environ.get('SCREENSHOT_DIR'):
        page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'zero-budget-desktop.png'), full_page=True)
    page.evaluate('''fixture => { window.fetch = async (url, options) => { if (url !== 'https://openrouter.ai/api/v1/models' || options.credentials !== 'omit') throw new Error('Unexpected fetch'); return new Response(JSON.stringify(fixture), {status: 200}); }; }''', FIXTURE)
    page.locator('#refresh').click()
    page.get_by_role('button', name='Use model').wait_for()
    assert page.locator('#models tr').count() == 1
    page.get_by_role('button', name='Use model').click()
    assert 'demo/test:free' in page.locator('#code').input_value()
    page.locator('#search').fill('missing'); assert page.locator('#models tr').count() == 0
    page.locator('#search').fill('')
    page.locator('#import').set_input_files({'name':'fixture.json','mimeType':'application/json','buffer':json.dumps(FIXTURE).encode()})
    page.wait_for_function("document.getElementById('model-count').textContent.includes('Imported metadata')")
    page.locator('#router').click(); assert 'openrouter/free' in page.locator('#code').input_value()
    assert not errors, errors
    mobile = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, device_scale_factor=1, has_touch=True)
    mobile.route('**/*', lambda route: route.abort())
    mobile.set_content(HTML); mobile.locator('.provider').first.wait_for()
    assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth')
    if os.environ.get('SCREENSHOT_DIR'):
        mobile.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'zero-budget-mobile.png'), full_page=True)
    browser.close()
    print('Browser checks passed: no initial external request, 5 cards, quota changes, mocked registry, import, filtering, snippets, responsive viewport.')
