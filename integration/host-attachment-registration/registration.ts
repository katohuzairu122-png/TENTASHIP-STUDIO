/** RC3FG5C.1 local-only server bridge. No HTTP mount, provider configuration or publication. */
import {sql} from 'drizzle-orm';
import type {Database,Db} from '../db/client';
import type {Bindings} from '../config/env';
import type {PlatformRole} from '../db/schema/users';
import {AppError} from '../lib/errors';
import {resolveNetworkAuthority} from '../platform/network-authority';
import {ownDraft} from '../network/official-media-attachments';
import {OfficialMediaJobService,officialMediaJobsEnabled} from '../network/official-media-jobs';
import {SqlCustodyRegistry} from './registry';
import {R2PrivateInputStore} from './r2-adapter';
import {prepareTidcsRaster} from './preflight-adapter';
import {registerPreparedAttachment,type PreparationScope,type CurrentScope} from './attachment-preparation';
import {digest} from './campaign/09-integration/host-catalogue';
import {localCopyDatabase} from './campaign/09-integration/copy-review-contract';
const missing=()=>new AppError('Not found.',404,'NOT_FOUND');
const denied=()=>new AppError('Author authority required.',403,'PLATFORM_PERMISSION_DENIED');
const conflict=()=>new AppError('Refresh project, asset and official draft.',409,'MEDIA_ATTACHMENT_CONFLICT');
/** Trusted caller derives actor from verified session; the candidate is never mounted as a public API. */
export async function registerLocalTidcsAsset(db:Database,env:Bindings,handle:string,scope:PreparationScope){
 if(env.ENVIRONMENT!=='development'||env.NETWORK_FEED_ENABLED!=='true'||!localCopyDatabase(env.HYPERDRIVE?.connectionString)||!env.TIDCS_PRIVATE_INPUT_BUCKET||!officialMediaJobsEnabled(env))throw missing();
 if(!/^[A-Za-z0-9_-]{22}$/.test(handle))throw missing();
 const actor=scope.actorId;
 async function current(tx:Db,expected:PreparationScope,lock:boolean):Promise<{scope:CurrentScope;role:PlatformRole}>{
  const user=(await tx.execute(sql`select platform_role,status,is_deleted from users where id=${actor}::uuid ${lock?sql`for update`:sql``}`)).rows[0] as {platform_role:PlatformRole|null;status:string;is_deleted:boolean}|undefined;
  if(!user||!user.platform_role||user.status!=='active'||user.is_deleted)throw denied();
  const authority=await resolveNetworkAuthority(tx,actor,user.platform_role,{lock});if(!authority.permissions.has('network:author'))throw denied();
  const p=(await tx.execute(sql`select p.current_revision,r.composition from tidcs_projects p join tidcs_project_revisions r on r.project_id=p.id and r.revision=p.current_revision where p.id=${expected.projectId}::uuid and p.owner_id=${actor}::uuid ${lock?sql`for share of p,r`:sql``}`)).rows[0] as {current_revision:number;composition:unknown}|undefined;
  if(!p)throw missing();const d=await ownDraft(tx,handle,actor,lock);
  return {role:user.platform_role,scope:{actorId:actor,projectId:expected.projectId,assetId:expected.assetId,projectRevision:p.current_revision,compositionDigest:await digest(p.composition),officialRevisionId:d.revision_id,officialContentDigest:d.content_digest,officialState:'draft',authorAuthorized:true}};
 }
 const registry=new SqlCustodyRegistry(db,actor),store=new R2PrivateInputStore(env.TIDCS_PRIVATE_INPUT_BUCKET);
 return registerPreparedAttachment(scope,{registry,store,resolve:async()=> (await current(db,scope,false)).scope,preflight:prepareTidcsRaster},async(bound,record,request)=>{
  const {role}=await current(db,bound,false);
  const guard=async(tx:Db)=>{
   const live=await current(tx,bound,true);if(live.role!==role||live.scope.projectRevision!==bound.projectRevision||live.scope.compositionDigest!==bound.compositionDigest||live.scope.officialRevisionId!==bound.officialRevisionId||live.scope.officialContentDigest!==bound.officialContentDigest)throw conflict();
   const asset=(await tx.execute(sql`select state,content_type,byte_size,sha256 from tidcs_private_assets where id=${bound.assetId}::uuid and project_id=${bound.projectId}::uuid and actor_id=${actor}::uuid for share`)).rows[0] as {state:string;content_type:string;byte_size:number;sha256:string}|undefined;
   if(!asset||asset.state!=='quarantined'||asset.content_type!==record.contentType||asset.byte_size!==record.byteSize||asset.sha256!==record.sha256)throw conflict();
  };
  return new OfficialMediaJobService(db,env).start(handle,actor,role,request,guard);
 });
}
