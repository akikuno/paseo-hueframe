"""Exercise the actual client module with a small Paseo API fixture, no network."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sources = {name: (root / folder / name).read_text(encoding='utf-8')
           for folder, name in [('client', 'hueframe.js'), ('client', 'sync.js')]}
html = """<!doctype html><body><button onclick="window.clicked=true">Test</button>
<script type="module">
import { activate } from '/hueframe.js';
// Simulated host, shared by the pages through one storage key.
const raw=()=>localStorage.getItem('fixture-host') || '{"id":"","colors":{}}';
const watchers=new Set();
window.addEventListener('storage',e=>{
  if(e.key==='fixture-host') for(const fn of watchers) fn(JSON.parse(raw()));
});
const connection={
  async rpc(name,input){
    if(name==='read') return {status:'ready',revision:raw(),values:JSON.parse(raw())};
    if(input.revision!==raw()) return {status:'conflict',error:'conflict'};
    localStorage.setItem('fixture-host',JSON.stringify(input.values));
    for(const fn of watchers) fn(input.values);
    return {status:'saved',revision:raw(),values:input.values};
  },
  subscribe(_name,_input,fn){
    watchers.add(fn);
    const stop=()=>watchers.delete(fn);
    stop.ready=Promise.resolve();
    fn(JSON.parse(raw()));
    return stop;
  }
};
window.start=()=>window.stopPlugin=activate({
  ...connection,
  addCommandCenterItem(item){ window.command=item; return ()=>delete window.command; },
  paseo:{hosts:{list:async()=>({self:{serverId:'local',label:'Local'},hosts:[]})},workspaces:{ref:({id})=>({refresh:async()=>{
    if(id==='slow') await new Promise(r=>setTimeout(r,650));
    return {projectId:id==='other'?'Q':'P'};
  }})}}
},undefined,{rpc:{read:'read',write:'write'},watch:'watch'});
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
    context.route('**/*',lambda route:route.fulfill(body=sources[route.request.url.rsplit('/',1)[-1]],content_type='text/javascript')
                  if route.request.url.endswith('.js') else route.fulfill(body=html,content_type='text/html'))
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
