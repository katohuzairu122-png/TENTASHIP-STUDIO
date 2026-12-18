import {authorize,type Principal} from '../04-policy/governance.js';
import {validateProduct,type ProductRecord} from '../05-campaign/planning.js';
import {sql,one,type SqlDatabase,type SqlTransaction} from './sql.js';
/** Metadata proposals only; a record is never release or policy evidence. */
export interface ProductHistoryContext { principal(tx:SqlTransaction):Promise<Principal>; now():number }
export async function appendProductProposal(db:SqlDatabase,ctx:ProductHistoryContext,proposal:ProductRecord,expected:number){
 validateProduct(proposal);if(!Number.isSafeInteger(expected)||expected<0||proposal.revision!==expected+1)throw Error('PRODUCT_REVISION_CONFLICT');
 // The trusted resolver must map a separately approved product metadata authority, not generic admin.
 return db.transaction(async tx=>{const actor=await ctx.principal(tx);authorize(actor,'submit');const at=ctx.now();if(!Number.isSafeInteger(at)||at<0)throw Error('INVALID_SERVER_CLOCK');
 await tx.query(sql.initProduct,[proposal.id]);const head=await tx.query(sql.lockProduct,[proposal.id]);if(head.rows.length!==1||Number(head.rows[0]?.revision)!==expected)throw Error('PRODUCT_REVISION_CONFLICT');
 const record={...structuredClone(proposal),claim:'unverified' as const,releaseEvidenceRef:''};validateProduct(record);
 one(await tx.query(sql.updateProduct,[record.id,record.revision,expected]),'PRODUCT_REVISION_CONFLICT');one(await tx.query(sql.insertProductVersion,[record.id,record.revision,JSON.stringify(record),actor.id,at]),'AUDIT_FAILURE');return {record,actorId:actor.id,at,publicationBlocked:true as const};});
}
export async function listProductHistory(db:SqlDatabase,ctx:ProductHistoryContext,id:string,before=Number.MAX_SAFE_INTEGER,limit=25){
 if(!/^[a-z][a-z0-9-]{0,119}$/.test(id)||!Number.isSafeInteger(before)||before<1||!Number.isSafeInteger(limit)||limit<1||limit>50)throw Error('INVALID_COMMAND');
 return db.transaction(async tx=>{authorize(await ctx.principal(tx),'audit_read');const r=await tx.query(sql.listProductVersions,[id,before,limit]);return r.rows.map(row=>{const record=row.record as ProductRecord;validateProduct(record);if(record.id!==id||record.revision!==Number(row.revision)||record.claim!=='unverified'||record.releaseEvidenceRef!=='')throw Error('CORRUPT_PRODUCT_HISTORY');return {record,actorId:row.actor_id,at:Number(row.recorded_at_ms)};});});
}
