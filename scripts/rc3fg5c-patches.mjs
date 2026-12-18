import {once} from './prepare-rc3c23.mjs';
export const jobPath='apps/api/src/network/official-media-jobs.ts',attachmentPath='apps/api/src/network/official-media-attachments.ts';
export const pins={[jobPath]:'4219360611a1fcdd5c82a42eada10d344831ee73',[attachmentPath]:'f07ca21cbe313ab30453d04eb061ee06d08873c8','apps/api/src/network/official-media-processing.ts':'57ef8bf17e443ef1218f2d50a7f6bb97d1517515','apps/api/src/network/official-media-provider.ts':'dddd836df8dc7502881f76a07e4f4cbd05110d4c'};
/** Optional trusted guard on existing service. Never derived from JSON. Called in real reservation and confirmation transactions. */
export function patchJobs(s){
 s=once(s,'async start(handle:string,actor:string,role:PlatformRole,request:Request){','async start(handle:string,actor:string,role:PlatformRole,request:Request,guard?: (tx:Db)=>Promise<void>){');
 s=once(s,'const reservation=await this.db.transaction(async tx=>{\n      await assertAuthor','const reservation=await this.db.transaction(async tx=>{\n      await guard?.(tx);\n      await assertAuthor');
 s=once(s,'if(existing){if(existing.checksum!==verdict.sha256)throw conflict();','if(existing){if(existing.checksum!==verdict.sha256||existing.content_digest!==draft.content_digest||existing.author_user_id!==actor)throw conflict();');
 s=once(s,'const confirmed=await this.db.transaction(async tx=>{\n      await assertAuthor(tx,actor,role);\n      await ownDraft(tx,handle,actor,true);','const confirmed=await this.db.transaction(async tx=>{\n      await guard?.(tx);\n      await assertAuthor(tx,actor,role);\n      const currentDraft=await ownDraft(tx,handle,actor,true);\n      if(currentDraft.revision_id!==draft.revision_id||currentDraft.content_digest!==draft.content_digest)throw conflict();');
 return s;
}
/** Fresh DB role/state, not a role captured before external storage/provider work. */
export function patchAttachments(s){return once(s,'  const authority = await resolveNetworkAuthority(db as unknown as Parameters<typeof resolveNetworkAuthority>[0], actor, role, { lock: true });',`  const live = (await db.execute(sql\`select platform_role,status,is_deleted from users where id=\${actor}::uuid for update\`)).rows[0] as {platform_role:PlatformRole|null;status:string;is_deleted:boolean}|undefined;
  if(!live || live.platform_role!==role || live.status!=='active' || live.is_deleted) throw new AppError('Author authority required.',403,'PLATFORM_PERMISSION_DENIED');
  const authority = await resolveNetworkAuthority(db as unknown as Parameters<typeof resolveNetworkAuthority>[0], actor, live.platform_role, { lock: true });`);}
export function hostPreparation(s){return s.replace("'../08-persistence/private-media-custody.js'","'./private-media-custody'").replace("'./host-catalogue.js'","'./campaign/09-integration/host-catalogue'");}
