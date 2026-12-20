import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

// Optional argument: clientBundle produced by Paseo's compileDirectoryPlugin.
const bundle=process.argv[2];
const entry=readFileSync(new URL('../index.client.tsx',import.meta.url),'utf8');
assert(entry.includes('from "./client/peacock.js"'), 'Expected a module inside client/');
const src=bundle ? readFileSync(bundle,'utf8') : readFileSync(new URL('../client/peacock.js',import.meta.url),'utf8').replace('export function activate','function activate');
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
  const document={body:new Element(),hasFocus:()=>focused,createElement(){const el=new Element();elements.push(el);return el}};
  let tick,command,focused=true,resolveSlow;
  const window={addEventListener(k,fn){events[k]=fn},removeEventListener(k){delete events[k]},setInterval(fn){tick=fn},clearInterval(){tick=null}};
  const location={hash:'',pathname:'/h/local/workspace/'+id};
  const ctx=vm.createContext({window,document,location,localStorage:storage,Option:class{},atob,TextDecoder});
  const factory=vm.runInContext(src,ctx);
  const activate=bundle ? factory(name=>{throw Error('Unexpected dependency '+name)}).default : ctx.activate;
  const dispose=activate({
    addCommandCenterItem(item){command=item;return ()=>command=null},
    paseo:{workspaces:{ref:({id})=>({refresh:()=>id==='slow'?new Promise(r=>resolveSlow=r):Promise.resolve({projectId:id==='other'?'Q':'P'})})}}
  });
  return {frame:elements[0],fields,events,dispose,
    blur(){focused=false;events.blur()},
    go(path){location.pathname=path;tick()},
    open(name){command.onSelect({workspace:{id:name,hostId:'local',projectId:'P',name}})},
    finish(){resolveSlow({projectId:'P'})},
    clean(){assert(!tick&&!command&&!elements[0].isConnected);assert.deepEqual(events,{})}
  };
}
const a=createWindow('one'),b=createWindow('two');
a.open('one');
const x=a.fields,y=b.fields;
x.hex.value='#ff0000';x.hex.oninput();x.save.onclick();
assert.equal(a.frame.style.borderColor,'#ff0000');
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
