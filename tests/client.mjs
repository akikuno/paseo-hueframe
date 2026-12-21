import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

// Optional argument: clientBundle produced by Paseo's compileDirectoryPlugin.
const bundle=process.argv[2];
const entry=readFileSync(new URL('../index.client.tsx',import.meta.url),'utf8');
assert(entry.includes('from "./client/hueframe.js"'), 'Expected a module inside client/');
const src=bundle ? readFileSync(bundle,'utf8') : readFileSync(new URL('../client/hueframe.js',import.meta.url),'utf8').replace('export function activate','function activate');
const data=Object.create(null);
const storage=Object.assign(Object.create({
  getItem:k=>data[k]??null,
  setItem(k,v){this[k]=data[k]=v},
  removeItem(k){delete this[k];delete data[k]}
}));
function createWindow(id){
  const fields={},events={};
  class Element{
    style={};dataset={};options=[{},{}];nextElementSibling={};value='w';
    append(e){e.isConnected=true}
    remove(){this.isConnected=false}
    attachShadow(){return this}
    addEventListener(){}
    setAttribute(){}
    showModal(){}
    add(){}
    querySelector(){return new Element()}
    getElementById(k){return fields[k]??=new Element()}
  }
  const elements=[];
  const document={body:new Element(),hasFocus:()=>focused,createElement(){const el=new Element();elements.push(el);return el},
    addEventListener(k,fn){events[k]=fn},removeEventListener(k){delete events[k]}};
  let tick,command,focused=true,resolveSlow;
  const window={addEventListener(k,fn){events[k]=fn},removeEventListener(k){delete events[k]},setInterval(fn){tick=fn;return 1},clearInterval(){tick=null}};
  const location={hash:'',pathname:'/h/local/workspace/'+id};
  const ctx=vm.createContext({window,document,location,localStorage:storage,Option:class{},atob,TextDecoder});
  const factory=vm.runInContext(src,ctx);
  let settings,query='',renders=0,unsubscribe;
  const workspaces=['one','two','other','remote'].map(name=>({
    id:name,hostId:name==='remote'?'otherHost':'local',name,branch:name+'-branch',
    projectId:name==='other'?'Q':'P',projectDisplayName:name==='other'?'Beta':'Alpha'
  }));
  function jsx(type,props){return typeof type==='function'?type(props):{type,props}}
  const modules={
    '@getpaseo/plugin/client/ui':{Icon:'Icon'},
    'react/jsx-runtime':{jsx,jsxs:jsx},
    react:{useState:x=>typeof x==='string'?[query,v=>query=v]:[0,()=>renders++],
           useEffect:fn=>{if(!unsubscribe) unsubscribe=fn()}},
    'react-native':{View:'View',Text:'Text',Pressable:'Pressable',TextInput:'TextInput'},
    '@getpaseo/plugin/client':{
      useWorkspaces:({hosts,where,orderBy})=>workspaces.filter(w=>hosts.includes(w.hostId)&&where(w)).sort(orderBy),
      useWorkspace:(item,selector)=>selector(item)
    }
  };
  const activate=bundle ? factory(name=>{if(!modules[name]) throw Error(name);return modules[name]}).default : ctx.activate;
  const dispose=activate({
    addSettingsScreen(item){settings=item;return ()=>{unsubscribe?.();settings=null}},
    addCommandCenterItem(item){command=item;return ()=>command=null},
    paseo:{workspaces:{ref:({id})=>({refresh:()=>id==='slow'?new Promise(r=>resolveSlow=r):Promise.resolve({projectId:id==='other'?'Q':'P'})})}}
  });
  return {frame:elements[0],fields,events,dispose,
    rows(search=''){
      assert.equal(settings.id,'colors');
      const render=()=>settings.Component({host:{id:'local'},theme:{colors:{}}}).props.children;
      const logo=render()[0].props.children.find(el=>el.type==='Icon');
      assert.match(logo.props.icon.svg, /<svg\b/);
      render().find(el=>el?.type==='TextInput').props.onChangeText(search);
      return render().flat().filter(el=>el?.type==='Pressable').map(el=>el.props);
    },
    renders:()=>renders,
    blur(){focused=false;events.blur()},
    hide(){document.hidden=true;events.visibilitychange();assert(!tick)},
    show(){document.hidden=false;events.visibilitychange();assert(tick)},
    go(path){location.pathname=path;tick?.()},
    open(name){command.onSelect({workspace:{id:name,hostId:'local',projectId:'P',name}})},
    finish(){resolveSlow({projectId:'P'})},
    clean(){assert(!settings&&!tick&&!command&&!elements[0].isConnected);assert.deepEqual(events,{})}
  };
}
const oldKey='paseo-peacock:v1:["local","w","legacy"]';
const newKey=oldKey.replace('paseo-peacock','paseo-hueframe');
const saved=JSON.stringify({color:'#123456',mode:'border',width:3,opacity:100,inactive:50});
storage.setItem(oldKey,saved);
storage.setItem(oldKey+'2',saved);
storage.setItem(newKey+'2','newer');
const migrated=createWindow('legacy');
assert.equal(migrated.frame.style.borderColor,'#123456');
assert.equal(storage.getItem(newKey+'2'),'newer');
assert.equal(storage.getItem(oldKey),saved);
migrated.dispose();
storage.removeItem(newKey);
const a=createWindow('one'),b=createWindow('two');
assert.equal(storage.getItem(newKey),null);
console.log('PASS one-time color migration, newer settings and reset');
a.open('one');
const x=a.fields,y=b.fields;
x.hex.value='#ff0000';x.hex.oninput();x.save.onclick();
assert.equal(a.frame.style.borderColor,'#ff0000');
a.hide();a.go('/settings');a.show();assert(!a.frame.isConnected);
a.go('/h/local/workspace/one');assert.equal(a.frame.style.borderColor,'#ff0000');
assert.equal(a.frame.style.borderWidth,'3px');
assert(!b.frame.isConnected);
a.blur();assert.equal(a.frame.style.opacity,'0.5');
console.log('PASS independent window and inactive opacity');
b.open('two');y.scope.value='p';y.scope.onchange();
y.mode.value='both';y.width.value='6';y.hex.value='#0000ff';y.hex.oninput();y.save.onclick();
a.events.storage({key:null});
assert.equal(a.frame.style.borderColor,'#ff0000');
assert.equal(b.frame.style.borderWidth,'6px 0');
const c=createWindow('one');
assert.equal(c.frame.style.borderColor,'#ff0000');
c.dispose();c.clean();
a.open('one');x.reset.onclick();
assert.equal(a.frame.style.borderColor,'#0000ff');
console.log('PASS persistence, priority, reset, project inheritance');
a.go('/settings');assert(!a.frame.isConnected);
a.go('/h/local/workspace/slow');a.go('/h/local/workspace/other');await Promise.resolve();
a.finish();await Promise.resolve();assert(!a.frame.isConnected);
a.go('/h/remote/workspace/two');assert(!a.frame.isConnected);
a.go('/h/local/workspace/b64_5pel5pys');await Promise.resolve();
assert(a.frame.isConnected);
console.log('PASS late response, host separation, Unicode navigation');
a.open('日本');
for(const [mode,width] of Object.entries({top:'6px 0 0',bottom:'0 0 6px',both:'6px 0',border:'6px'})){
  x.mode.value=mode;x.mode.oninput();assert.equal(a.frame.style.borderWidth,width)
}
x.hex.value='oops';x.hex.oninput();assert(x.save.disabled);
x.cancel.onclick();assert.equal(a.frame.style.borderWidth,'6px 0');
b.open('two');y.reset.onclick();a.events.storage({key:null});assert(!a.frame.isConnected);
a.dispose();b.dispose();a.clean();b.clean();
console.log('PASS styles, validation, cancel, cross-window removal and cleanup');
if (bundle) {
  const win=createWindow('two'),f=win.fields;
  win.go('/settings/plugins/paseo-hueframe');
  assert.equal(win.rows().length,3);
  assert.match(win.rows()[0].accessibilityLabel,/two/);
  assert.equal(win.rows('alpha').length,2);
  assert.equal(win.rows('remote').length,0);
  win.rows('one-branch')[0].onPress();
  assert.equal(f.name.textContent,'one');
  f.hex.value='#102030'; f.hex.oninput(); f.save.onclick();
  assert(win.renders()>0);
  assert(!win.frame.isConnected);
  assert(JSON.stringify(win.rows('one')).includes('#102030'));
  win.go('/h/local/workspace/two');
  assert(!win.frame.isConnected);
  win.rows('one')[0].onPress();
  f.scope.value='p';f.scope.onchange();
  f.hex.value='#abcd12';f.hex.oninput();f.save.onclick();
  await Promise.resolve();
  assert.equal(win.frame.style.borderColor,'#abcd12');
  win.go('/h/local/workspace/one');
  assert.equal(win.frame.style.borderColor,'#102030');
  win.rows('one')[0].onPress();f.scope.value='w';f.scope.onchange();f.reset.onclick();
  assert.equal(win.frame.style.borderColor,'#abcd12');
  win.rows('beta')[0].onPress();f.cancel.onclick();
  assert.equal(win.frame.style.borderColor,'#abcd12');
  win.dispose();win.clean();
  console.log('PASS plugin settings, filtering, independent targets, project fallback, reset, cancel, disposal');
}
