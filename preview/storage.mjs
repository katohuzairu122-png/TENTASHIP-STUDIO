// The host route provides a verified actor namespace. Browser storage is still local, not a security boundary.
export function workspaceDatabaseName(scope){
 if(scope===undefined||scope===null)return 'tentaship-tidcs-local-v03';
 if(typeof scope!=='string'||!/^[a-f0-9]{64}$/.test(scope))throw Error('Invalid host workspace scope');
 return 'tentaship-tidcs-host-v1-'+scope;
}
const DB=workspaceDatabaseName(typeof document==='undefined'?undefined:document.documentElement.dataset.tidcsScope);
export function openStore(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore('workspace');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Storage blocked by another tab'));});}
export async function readWorkspace(){const db=await openStore();try{return await new Promise((resolve,reject)=>{const req=db.transaction('workspace','readonly').objectStore('workspace').get('current');req.onsuccess=()=>resolve(req.result??null);req.onerror=()=>reject(req.error);});}finally{db.close();}}
export async function writeWorkspace(value){const db=await openStore();try{await new Promise((resolve,reject)=>{const tx=db.transaction('workspace','readwrite');tx.objectStore('workspace').put(value,'current');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error??Error('Save aborted'));});}finally{db.close();}}
