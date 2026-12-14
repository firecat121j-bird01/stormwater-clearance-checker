// Local demo storage: files and saved checks persist on this browser/origin.
let connection;
function openDb(){return connection??=(new Promise((resolve,reject)=>{
  const req=indexedDB.open('rbg-clearance-library',1);
  req.onupgradeneeded=()=>{for(const s of ['plans','annotations'])if(!req.result.objectStoreNames.contains(s))req.result.createObjectStore(s,{keyPath:'id'});};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('Close other website tabs and reload.'));
}).catch(e=>{connection=null;throw e;}));}
async function run(stores,mode,fn){const db=await openDb();return new Promise((resolve,reject)=>{
 const t=db.transaction(stores,mode);let value;
 t.oncomplete=()=>resolve(value);t.onabort=()=>reject(t.error||new Error('Local storage aborted'));t.onerror=()=>reject(t.error||new Error('Local storage failed'));
 try{fn(t,v=>{value=v;});}catch(e){t.abort();reject(e);}
});}
export const localAll=s=>run([s],'readonly',(t,done)=>{const q=t.objectStore(s).getAll();q.onsuccess=()=>done(q.result);});
export const localPut=(s,row)=>run([s],'readwrite',(t,done)=>{t.objectStore(s).put(row);done(row);});
export const localDelete=(s,id)=>run([s],'readwrite',t=>{t.objectStore(s).delete(id);});
export const deleteLocalPlan=id=>run(['plans','annotations'],'readwrite',t=>{t.objectStore('plans').delete(id);const q=t.objectStore('annotations').openCursor();q.onsuccess=()=>{const c=q.result;if(c){if(c.value.plan_id===id)c.delete();c.continue();}};});
export const patchCheck=(id,patch)=>run(['annotations'],'readwrite',(t,done)=>{const s=t.objectStore('annotations'),q=s.get(id);q.onsuccess=()=>{if(!q.result){t.abort();return;}const row={...q.result,...patch};s.put(row);done(row);};});
