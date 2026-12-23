// Simulated host: the settings store and colors subscription, shared by connected clients.
// contracts mirror settingsRpc("colors") and colorsWatch by name only.
export const contracts={rpc:{read:"read",write:"write"},watch:"watch"};
export function createHost(id="local") {
  let doc={id:"",colors:{}}, revision=0;
  const watchers=new Set();
  const copy=x=>JSON.parse(JSON.stringify(x));
  const host={
    offline:false, beforeWrite:null,
    colors:()=>copy(doc.colors),
    reinstall(){doc={id:"",colors:{}};revision++;},
    connect(workspaces) {
      const check=()=>{if(host.offline) throw Error("offline");};
      return {
        paseo:{workspaces,hosts:{async list(){check();return {self:{serverId:id,label:id},hosts:[]};}}},
        async rpc(contract,input) {
          check();
          const name=contract.name?.split(".").pop() ?? contract;
          if (name==="read") return {status:"ready",revision:String(revision),values:copy(doc)};
          const hook=host.beforeWrite; host.beforeWrite=null; await hook?.();
          if (input.revision!==String(revision)) return {status:"conflict",error:"conflict"};
          doc=copy(input.values); revision++;
          for (const fn of watchers) fn(copy(doc));
          return {status:"saved",revision:String(revision),values:copy(doc)};
        },
        subscribe(_contract,_input,onEvent) {
          const stop=()=>watchers.delete(onEvent);
          stop.ready=Promise.resolve().then(()=>{check();watchers.add(onEvent);onEvent(copy(doc));});
          return stop;
        }
      };
    }
  };
  return host;
}
