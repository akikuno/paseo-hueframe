// Desktop/web only. No Electron privileges or changes to Paseo's own elements.
import { connectColors } from "./sync.js";

const prefix = "paseo-hueframe:v1:";
const modes = {border:"Border", top:"Top bar", bottom:"Bottom bar", both:"Top + bottom"};
const defaults = {color:"#3b82f6", mode:"border", width:3, opacity:100, inactive:50};
const palette = ["#3b82f6","#8b5cf6","#22c55e","#f97316","#ef4444","#14b8a6","#eab308","#ec4899"];
const key = (host, scope, id) => prefix + JSON.stringify([host, scope, id]);
const validColor = value => /^#[0-9a-f]{6}$/i.test(value);

function route() {
  try {
    const path = location.hash.startsWith("#/h/") ? location.hash.slice(1).split("?")[0] : location.pathname;
    const match = /^\/h\/([^/]+)\/workspace\/([^/]+)\/?$/.exec(path);
    if (!match) return null;
    const host = decodeURIComponent(match[1]);
    let id = decodeURIComponent(match[2]);
    if (id.startsWith("b64_")) {
      const bytes = atob(id.slice(4).replace(/-/g, "+").replace(/_/g, "/"));
      id = new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(bytes, c=>c.charCodeAt(0)));
    }
    return id && host ? {host,id} : null;
  } catch { return null; }
}

function read(k) {
  try {
    const x = JSON.parse(localStorage.getItem(k));
    if (x && validColor(x.color) && Object.hasOwn(modes,x.mode) &&
      Number.isInteger(x.width) && x.width>=1 && x.width<=12 &&
      [x.opacity,x.inactive].every(n=>Number.isInteger(n) && n>=0 && n<=100)) return x;
  } catch { /* Ignore damaged preferences or blocked storage. */ }
  return null;
}

/** Local copies of one host's workspace and project colors. */
function keysOf(host) {
  const start=prefix+JSON.stringify([host]).slice(0,-1)+",";
  return Object.keys(localStorage).filter(k=>k.startsWith(start));
}

export function activate(client, makeSettings, contracts) {
  // Keep the old data for rollback. A reset must not reimport an old color.
  const legacy = "paseo-peacock:v1:";
  const imported = "paseo-hueframe:imported-v1";
  try {
    if (!localStorage.getItem(imported)) {
      for (const oldKey of Object.keys(localStorage)) {
        if (!oldKey.startsWith(legacy) || !read(oldKey)) continue;
        const newKey = prefix + oldKey.slice(legacy.length);
        if (localStorage.getItem(newKey) === null)
          localStorage.setItem(newKey, localStorage.getItem(oldKey));
      }
      localStorage.setItem(imported, "1");
    }
  } catch { /* Storage unavailable or full. Retry on next activation. */ }
  const listeners=new Set();
  let lastWorkspace=route();
  const frame = document.createElement("div");
  frame.dataset.paseoHueframe = "frame";
  frame.setAttribute("aria-hidden","true");
  frame.style.cssText = "position:fixed;inset:0;pointer-events:none;box-sizing:border-box;z-index:2147483646;border:0 solid;display:none";
  let selected="", project=null, generation=0, editor=null, preview=null, active=true;
  function paint() {
    const r = route();
    const prefs = preview || (r && selected===key(r.host,"w",r.id) &&
      (read(selected) || (project && read(key(r.host,"p",project)))));
    if (!prefs) {frame.remove(); return;}
    const w=prefs.width+"px";
    frame.style.borderWidth = ({border:w,top:w+" 0 0",bottom:"0 0 "+w,both:w+" 0"})[prefs.mode];
    frame.style.borderColor=prefs.color;
    frame.style.opacity=String((document.hasFocus()?prefs.opacity:prefs.inactive)/100);
    frame.style.display="block";
    if (!frame.isConnected) document.body.append(frame);
  }
  function close() {
    const old=editor;
    editor=null;
    preview=null;
    old?.remove();
    paint();
  }
  function sync(force=false) {
    const r=route();
    if (r) lastWorkspace=r;
    const next=r ? key(r.host,"w",r.id) : "";
    if (!force && next===selected) return;
    const token=++generation;
    project=null;
    selected=next;
    close();
    if (!r || read(next)) return;
    // Resolve project membership once per navigation, only if project colors exist.
    try {
      const start=prefix+JSON.stringify([r.host,"p"]).slice(0,-1)+",";
      if (!Object.keys(localStorage).some(k=>k.startsWith(start))) return;
      const handle=client.paseo.workspaces.ref({kind:"workspace",hostId:r.host,id:r.id});
      handle.refresh().then(ws=>{
        if (token!==generation || !active) return;
        project=ws?.projectId ?? null;
        paint();
      }).catch(()=>{ /* A disconnected host has no reliable project identity. */ });
    } catch { /* Workspace colors also work without project lookup. */ }
  }
  function open(workspace, fromSettings=false) {
    sync();
    const r=route();
    if (!fromSettings && (!r || workspace.id!==r.id || workspace.hostId!==r.host)) {
      window.alert("HueFrame: Cannot identify this workspace. Open a workspace and try again.");
      return;
    }
    close();
    // Settings can be open without a workspace route or edit another workspace.
    const wk=key(workspace.hostId,"w",workspace.id);
    const pk=workspace.projectId && key(workspace.hostId,"p",workspace.projectId);
    if (wk===selected) {
      generation++;
      project=workspace.projectId;
    }
    editor=document.createElement("div");
    editor.dataset.paseoHueframe="settings";
    const root=editor.attachShadow({mode:"open"});
    document.body.append(editor);
    const dialog=document.createElement("dialog");
    root.append(dialog);
    dialog.addEventListener("cancel",e=>{e.preventDefault();close();});
    dialog.addEventListener("keydown",e=>e.stopPropagation());
    // The template is static. User names are assigned via textContent below.
    dialog.innerHTML=`
      <style>
        dialog{color-scheme:light dark;background:Canvas;color:CanvasText;font:14px/1.5 system-ui;
          border:1px solid #80808066;border-radius:16px;padding:23px;width:min(370px,80vw);box-shadow:0 16px 60px #0004}
        dialog::backdrop{background:#090e1826}
        h2{font-size:19px;margin:0}p{margin:4px 0 16px;overflow-wrap:anywhere;opacity:.8}
        label,footer,section{display:flex;align-items:center;justify-content:space-between;gap:7px;margin:12px 0}
        button,select,input{font:inherit;border-radius:7px;border:1px solid #8887;padding:6px;min-width:0}
        button,select,input[type=color]{cursor:pointer}button{padding:7px 11px}
        input[type=color]{padding:1px;width:46px;height:34px}input[type=text]{width:95px}
        section button{flex:1;height:30px}button:hover{filter:brightness(1.18)}
        footer{margin:18px 0 0;flex-wrap:wrap}#save{background:#245ac7;color:white}#reset{margin-right:auto}
        output{min-width:45px;text-align:right}small{display:block;opacity:.8}
        label span{margin-right:auto}input[type=range]{width:38%}
      </style>
      <h2>HueFrame</h2><p id="name"></p>
      <label>Apply to<select id="scope"><option value="w">Workspace</option><option value="p">Project</option></select></label>
      <label><span>Color</span><input type="color" id="color"><input id="hex" aria-label="Hex color" type="text" maxlength="7"><button id="random">Random</button></label>
      <section></section>
      <label>Style<select id="mode"></select></label>
      <label><span>Width</span><input type="range" id="width" min="1" max="12"><output></output></label>
      <label><span>Active</span><input type="range" id="opacity" min="1" max="100"><output></output></label>
      <label><span>Inactive</span><input type="range" id="inactive" min="0" max="100"><output></output></label>
      <small role="status"></small>
      <footer><button id="reset">Reset</button><button id="cancel">Cancel</button><button id="save">Save</button></footer>`;
    const $=id=>root.getElementById(id);
    for (const [id,label] of Object.entries(modes)) $("mode").add(new Option(label,id));
    const scope=$("scope");
    scope.options[1].disabled=!pk;
    if (pk && !read(wk) && read(pk)) scope.value="p";
    const target=()=>scope.value==="w"?wk:pk;
    function update() {
      preview={color:$("color").value,mode:$("mode").value};
      for(const id of ["width","opacity","inactive"]) {
        preview[id]=Number($(id).value);
        $(id).nextElementSibling.value=preview[id]+(id==="width"?" px":"%");
      }
      $("save").disabled=!validColor($("hex").value);
      paint();
    }
    function change(c) { $("color").value=c; $("hex").value=c; update(); }
    function load() {
      const own=read(wk), shared=pk && read(pk);
      const x=read(target()) || (scope.value==="w" && shared) || defaults;
      $("name").textContent=scope.value==="w"?workspace.name:workspace.projectDisplayName||workspace.projectId;
      root.querySelector("small").textContent=scope.value==="p" && own ?
        "This workspace has its own color. Reset the workspace to inherit the project color." :
        "Workspace settings override project settings.";
      for (const id of ["mode","width","opacity","inactive"]) $(id).value=x[id];
      change(x.color);
    }
    for(const c of palette) {
      const b=document.createElement("button");
      b.style.backgroundColor=c; b.title=c; b.setAttribute("aria-label",c);
      b.onclick=()=>change(c);
      root.querySelector("section").append(b);
    }
    scope.onchange=load;
    $("color").oninput=()=>change($("color").value);
    $("hex").oninput=()=>{if(validColor($("hex").value)) $("color").value=$("hex").value;update();};
    $("random").onclick=()=>change("#"+Math.floor(Math.random()*16777216).toString(16).padStart(6,"0"));
    for(const id of ["mode","width","opacity","inactive"]) $(id).oninput=update;
    const own=editor;
    async function commit(reset) {
      if (!fromSettings && wk!==key(route()?.host,"w",route()?.id)) {sync();return;}
      const buttons=["save","reset"].map($);
      for (const b of buttons) b.disabled=true;
      try {
        await remote.save(workspace.hostId,target(),reset ? null : {...preview});
      } catch (error) {
        if (editor!==own) return;
        root.querySelector("small").textContent="Cannot save. "+(error?.message || "Check the connection to the host.");
        for (const b of buttons) b.disabled=false;
        return;
      }
      // Leaving the workspace while saving has already closed this editor.
      if (editor!==own) return;
      close();
      sync(true);
    }
    $("save").onclick=()=>commit(false);
    $("reset").onclick=()=>commit(true);
    $("cancel").onclick=close;
    load();
    dialog.showModal();
  }

  const unregister=client.addCommandCenterItem({
    id:"hueframe-color",title:"HueFrame: Change Workspace or Project Color",icon:"Palette",
    context:"workspace",onSelect:({workspace})=>open(workspace)
  });
  const unregisterSettings=makeSettings && client.addSettingsScreen({
    id:"colors", title:"Workspace colors", icon:"Palette",
    Component:makeSettings({
      edit:workspace=>open(workspace,true),
      current:()=>route() || lastWorkspace,
      color:ws=>{
        const own=read(key(ws.hostId,"w",ws.id));
        if (own) return {scope:"Workspace",color:own.color};
        const shared=ws.projectId && read(key(ws.hostId,"p",ws.projectId));
        return shared ? {scope:"Project",color:shared.color} : null;
      },
      subscribe:fn=>{listeners.add(fn); return ()=>{listeners.delete(fn);};}
    })
  });
  function changed() {
    if(!editor) sync(true);
    for(const fn of listeners) fn();
  }
  function storage(e) {
    if (!e.key || e.key.startsWith(prefix)) changed();
  }
  const remote=connectColors(client,contracts,{prefix,key,read,keys:keysOf},changed);
  const navigate=()=>checkLocation();
  const events={focus:paint,blur:paint,popstate:navigate,hashchange:navigate,storage};
  for (const [event,fn] of Object.entries(events)) window.addEventListener(event,fn);
  // currententrychange also covers pushState/replaceState without patching history.
  const navigation=window.navigation?.currentEntry ? window.navigation : null;
  let timer, lastPath, lastHash;
  function checkLocation() {
    if (lastPath===location.pathname && lastHash===location.hash) return;
    lastPath=location.pathname;
    lastHash=location.hash;
    sync();
  }
  function visibility() {
    if (timer!==undefined) window.clearInterval(timer);
    timer=undefined;
    if (document.hidden) return;
    sync();
    lastPath=location.pathname;
    lastHash=location.hash;
    if (!navigation) timer=window.setInterval(checkLocation,180);
  }
  navigation?.addEventListener("currententrychange",navigate);
  document.addEventListener("visibilitychange",visibility);
  visibility();
  return ()=>{
    active=false;
    if (timer!==undefined) window.clearInterval(timer);
    navigation?.removeEventListener("currententrychange",navigate);
    document.removeEventListener("visibilitychange",visibility);
    for (const [event,fn] of Object.entries(events)) window.removeEventListener(event,fn);
    remote.dispose(); listeners.clear(); unregisterSettings?.(); close(); frame.remove(); unregister();
  };
}
