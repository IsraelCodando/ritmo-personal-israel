import {defaultState} from './data.js';
import {migrateState} from './domain.js';
const DB='ritmo-private',STORE='app';let db;
export async function openStore(){db=await new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return db;}
export async function load(){if(!db)await openStore();return new Promise((res,rej)=>{const r=db.transaction(STORE,'readonly').objectStore(STORE).get('state');r.onsuccess=()=>{try{res(r.result?migrateState(r.result):defaultState())}catch(error){rej(error)}};r.onerror=()=>rej(r.error)})}
export async function save(s){if(!db)await openStore();return new Promise((res,rej)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(structuredClone(s),'state');tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)})}
