"""Exercise the actual client module with a small Paseo API fixture, no network."""
from pathlib import Path
from playwright.sync_api import sync_playwright

source = (Path(__file__).resolve().parents[1] / 'client' / 'hueframe.js').read_text()
html = """<!doctype html><body><button onclick="window.clicked=true">Test</button>
<script type="module">
import { activate } from '/hueframe.js';
window.start=()=>window.stopPlugin=activate({
  addCommandCenterItem(item){ window.command=item; return ()=>delete window.command; },
  paseo:{workspaces:{ref:({id})=>({refresh:async()=>{
    if(id==='slow') await new Promise(r=>setTimeout(r,650));
    return {projectId:id==='other'?'Q':'P'};
  }})}}
});
window.start();
</script>"""
frame='[data-paseo-hueframe=frame]'
settings='[data-paseo-hueframe=settings]'
def open_dialog(page, wid, host='local'):
    page.evaluate("""([id,hostId])=>command.onSelect({workspace:{id,hostId,name:id,
       projectId:'P',projectDisplayName:'Project P'}})""",[wid,host])
    page.locator('#hex').wait_for(timeout=2000)

def check(page,color):
    page.wait_for_function("c=>document.querySelector('[data-paseo-hueframe=frame]')?.style.borderColor===c",arg=color,timeout=2500)

def none(page):
    page.locator(frame).wait_for(state='detached',timeout=2000)

def go(page,wid):
    page.evaluate("id=>history.pushState({},'', '/h/local/workspace/'+id)",wid)
    page.wait_for_timeout(270)

with sync_playwright() as p:
    browser=p.chromium.launch()
    context=browser.new_context()
    context.route('**/*',lambda route:route.fulfill(body=source,content_type='text/javascript')
                  if route.request.url.endswith('hueframe.js') else route.fulfill(body=html,content_type='text/html'))
    a,b=context.new_page(),context.new_page()
    for page,wid in [(a,'one'),(b,'two')]:
        page.goto('https://fixture.test/h/local/workspace/'+wid)
        page.wait_for_function('!!window.command')
        assert page.evaluate('window.command.title') == 'HueFrame: Change Workspace or Project Color'
        none(page)
    open_dialog(a,'one')
    assert a.locator(settings + ' h2').inner_text() == 'HueFrame'
    a.locator('#hex').fill('#ff0000')
    a.locator('#save').click()
    red='rgb(255, 0, 0)'
    blue='rgb(0, 0, 255)'
    check(a,red)
    none(b)
    open_dialog(b,'two')
    b.locator('#scope').select_option('p')
    b.locator('#hex').fill('#0000ff')
    b.locator('#mode').select_option('both')
    b.locator('#width').fill('6')
    b.locator('#save').click()
    check(b,blue)
    check(a,red)
    assert b.locator(frame).evaluate('el=>el.style.borderWidth')=='6px 0px'
    print('PASS independent windows, custom hex, width and project scope')
    a.reload()
    check(a,red)
    a.locator('button').click()
    assert a.evaluate('window.clicked')
    assert a.locator(frame).evaluate('el=>getComputedStyle(el).pointerEvents')=='none'
    open_dialog(a,'one')
    a.locator('#reset').click()
    check(a,blue)
    print('PASS persistence, click-through and inheritance')
    open_dialog(a,'one')
    a.locator('#scope').select_option('w')
    a.locator('#hex').fill('#xyz')
    assert a.locator('#save').is_disabled()
    a.locator('#random').click()
    a.keyboard.press('Escape')
    check(a,blue)
    assert not a.locator(settings).count()
    for mode,width in [('top','3px 0px 0px'),('bottom','0px 0px 3px'),('border','3px')]:
        open_dialog(a,'one')
        a.locator('#mode').select_option(mode)
        a.locator('#width').fill('3')
        assert a.locator(frame).evaluate('el=>el.style.borderWidth')==width
        a.locator('#cancel').click()
    print('PASS all styles, invalid input, cancel and Escape')
    go(a,'slow')
    go(a,'other')
    a.wait_for_timeout(600)
    none(a)
    go(a,'two')
    check(a,blue)
    a.evaluate("history.replaceState({},'', '/settings')")
    none(a)
    print('PASS navigation, stale responses and leaving workspace')
    a.goto('https://fixture.test/h/remote/workspace/two')
    none(a)
    a.goto('https://fixture.test/h/local/workspace/b64_5pel5pys')
    open_dialog(a,'日本')
    a.locator('#reset').click()
    none(a)
    none(b)
    print('PASS host isolation, encoded Unicode ID and cross-window reset')
    open_dialog(a,'日本')
    a.evaluate('stopPlugin()')
    none(a)
    assert a.evaluate('!window.command') and not a.locator(settings).count()
    print('PASS unload while editing')
    browser.close()
