import {once} from './prepare-rc3c23.mjs';
export function jobs(s){
 s=once(s,"import {sql} from 'drizzle-orm';","import {sql} from 'drizzle-orm';\nimport {assertAttachmentOrigin,type ReservationOrigin} from '../tidcs/attachment-origin';");
 s=once(s,'guard?: (tx:Db)=>Promise<void>){','guard?: (tx:Db)=>Promise<void>,bindOrigin?: (tx:Db,job:ReservationOrigin,created:boolean)=>Promise<void>){');
 s=once(s,'return {job:existing,created:false};','await bindOrigin?.(tx,existing,false);return {job:existing,created:false};');
 s=once(s,"await event(tx,job,'network.official_media_reserved');","await bindOrigin?.(tx,job,true);\n      await event(tx,job,'network.official_media_reserved');");
 s=once(s,"const leased=['PROCESSING','MODERATION_PENDING'].includes(j.state);","await assertAttachmentOrigin(tx,j.id);\n      const leased=['PROCESSING','MODERATION_PENDING'].includes(j.state);");
 s=once(s,"await event(tx,row,'network.official_media_retry_requested');","await assertAttachmentOrigin(tx,row.id);\n      await event(tx,row,'network.official_media_retry_requested');");
 return s;
}
export function attachments(s){
 s=once(s,"import { sql } from 'drizzle-orm';","import { sql } from 'drizzle-orm';\nimport {assertAttachmentOrigin} from '../tidcs/attachment-origin';");
 // assertMediaLease is also invoked without transaction before processing; keep the extra checks ONLY in locked transactions.
 for(const [a,b] of [["await assertMediaLease(tx,current.revision_id,job);","await assertMediaLease(tx,current.revision_id,job);\n        await assertAttachmentOrigin(tx,job.id);"],["await assertMediaLease(tx,current.revision_id,job);\n      await tx.execute(sql`select pg_advisory", "await assertMediaLease(tx,current.revision_id,job);\n      if(job)await assertAttachmentOrigin(tx,job.id);\n      await tx.execute(sql`select pg_advisory"],["await assertMediaLease(tx,current.revision_id,job);\n      const a =", "await assertMediaLease(tx,current.revision_id,job);\n      if(job)await assertAttachmentOrigin(tx,job.id);\n      const a ="]]){
 // first anchor must include exact following indentation to distinguish three calls
 if(a==='await assertMediaLease(tx,current.revision_id,job);')s=once(s,a+"\n        await tx.execute",b+"\n        await tx.execute");else s=once(s,a,b);
 }return s;
}
export function registration(s){s=once(s,"import {localCopyDatabase} from './campaign/09-integration/copy-review-contract';","import {localOriginDatabase,bindAttachmentOrigin} from './attachment-origin';");s=once(s,'!localCopyDatabase(env.HYPERDRIVE?.connectionString)','!localOriginDatabase(env.HYPERDRIVE?.connectionString)');s=once(s,"import {sql} from 'drizzle-orm';","import {sql} from 'drizzle-orm';\nimport {sha256Hex} from '../assets/asset-store';");return once(s,'return new OfficialMediaJobService(db,env).start(handle,actor,role,request,guard);',`const preparedBytes=new Uint8Array(await request.clone().arrayBuffer());
  const preparedSha256=await sha256Hex(preparedBytes);
  return new OfficialMediaJobService(db,env).start(handle,actor,role,request,guard,async(tx,job,created)=>{
   if(job.checksum!==preparedSha256||job.byte_size!==preparedBytes.length)throw conflict();
   await bindAttachmentOrigin(tx,bound,record,job,created);
  });`);}
export function schema(s){return s.trimEnd()+"\n\nexport * from './tidcs-attachment-origins';\n";}
