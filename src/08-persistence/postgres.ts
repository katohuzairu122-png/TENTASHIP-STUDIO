import type {SqlDatabase,SqlResult,SqlTransaction} from './sql.js';
/** Structural interface for a dedicated pg.Client (not a Pool). Host supplies and closes the connection. */
export interface DedicatedClient { query(text:string,values?:unknown[]):Promise<{rows:Record<string,unknown>[];rowCount:number|null}> }
/** One checked-out connection, one SERIALIZABLE transaction at a time. No retry of side effects. */
export function postgresDatabase(client:DedicatedClient):SqlDatabase {
 let busy=false,poisoned=false;
 return {async transaction<T>(work:(tx:SqlTransaction)=>Promise<T>):Promise<T>{
  if(busy||poisoned)throw Error('CONNECTION_UNAVAILABLE');busy=true;let began=false,active=false,committing=false;
  try{await client.query('BEGIN ISOLATION LEVEL SERIALIZABLE');began=true;active=true;
   const tx:SqlTransaction={async query(text,values=[]):Promise<SqlResult>{if(!active)throw Error('TRANSACTION_CLOSED');const r=await client.query(text,[...values]);return {rows:r.rows,rowCount:r.rowCount??0};}};
   const result=await work(tx);active=false;committing=true;await client.query('COMMIT');began=false;return result;
  }catch(e){active=false;if(committing)poisoned=true;if(began){try{await client.query('ROLLBACK');}catch{poisoned=true;}}else poisoned=true;throw e;}finally{busy=false;}
 }};
}
