// The host owns the colors. localStorage is this device's copy, used for painting and offline.
const linkPrefix = "paseo-hueframe:synced-v1:";
const retryDelay = 15000;

/**
 * Keeps this device's copy equal to the colors saved on the plugin's host.
 * `local` reads and writes the copy: keys(host), read(key), key(host, scope, id), prefix.
 */
export function connectColors(client, {rpc, watch}, local, onChange) {
  let host=null, stop=null, timer, active=true;
  // Snapshots are handled in order, because importing waits for the host.
  let queue=Promise.resolve();
  const localKey=k=>local.key(host,...JSON.parse(k));
  const hostKey=k=>JSON.stringify(JSON.parse(k.slice(local.prefix.length)).slice(1));

  async function findHost() {
    host ??= (await client.paseo.hosts.list()).self.serverId;
  }
  /** `change` returns the new document, or null to leave it. Other devices may save first. */
  async function update(change) {
    for (let attempt=0; attempt<5; attempt++) {
      const current=await client.rpc(rpc.read,{});
      if (current.status!=="ready") throw Error(current.error);
      const next=change(current.values);
      if (!next) return current.values;
      if (!next.id) next.id=Date.now().toString(36)+Math.random().toString(36).slice(2);
      const result=await client.rpc(rpc.write,{revision:current.revision,values:next});
      if (result.status==="saved") return result.values;
      if (result.status!=="conflict") throw Error(result.error);
    }
    throw Error("Another device is saving colors. Try again.");
  }
  function apply(doc) {
    const next=new Map(Object.entries(doc.colors).filter(([,v])=>v).map(([k,v])=>[localKey(k),JSON.stringify(v)]));
    for (const k of local.keys(host)) if (!next.has(k)) localStorage.removeItem(k);
    for (const [k,v] of next) if (localStorage.getItem(k)!==v) localStorage.setItem(k,v);
    if (doc.id) localStorage.setItem(linkPrefix+host,doc.id);
    onChange();
  }
  /** On first contact with a document, add local colors the host has no entry for. */
  function importMissing(doc) {
    if (doc.id && localStorage.getItem(linkPrefix+host)===doc.id) return doc;
    const missing=current=>local.keys(host).filter(k=>local.read(k) && !Object.hasOwn(current.colors,hostKey(k)));
    if (!missing(doc).length) return doc;
    return update(current=>{
      const keys=missing(current);
      return keys.length ? {...current,colors:{...current.colors,
        ...Object.fromEntries(keys.map(k=>[hostKey(k),local.read(k)]))}} : null;
    });
  }
  function enqueue(work) {
    const result=queue.then(()=>active ? work() : undefined);
    queue=result.catch(()=>{});
    return result;
  }
  function retry() {
    if (!active || timer!==undefined) return;
    stop?.();
    stop=null;
    timer=window.setTimeout(()=>{timer=undefined; void connect();},retryDelay);
  }
  async function connect() {
    try {
      await findHost();
      if (!active) return;
      stop=client.subscribe(watch,{},doc=>{
        enqueue(async()=>{
          const merged=await importMissing(doc);
          if (active) apply(merged);
        }).catch(retry);
      },{onClosed:retry});
      await stop.ready;
    } catch { retry(); /* Offline: the local copy still paints. */ }
  }
  void connect();
  return {
    /** Saves one color, or resets it with null. Rejects when the host did not save it. */
    save(workspaceHost,k,value) {
      return enqueue(async()=>{
        await findHost();
        if (workspaceHost!==host) throw Error("This workspace belongs to another host.");
        // Import first, or this save would hide the colors that only this device has.
        const current=await client.rpc(rpc.read,{});
        if (current.status!=="ready") throw Error(current.error);
        await importMissing(current.values);
        const doc=await update(d=>({...d,colors:{...d.colors,[hostKey(k)]:value}}));
        if (active) apply(doc);
      });
    },
    dispose() {
      active=false;
      if (timer!==undefined) window.clearTimeout(timer);
      stop?.();
    }
  };
}
