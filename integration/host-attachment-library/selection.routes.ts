/** Local author-only discovery. Registration and processing remain in accepted MEDIA API. */
import {Hono,type Context} from 'hono';
import {sql} from 'drizzle-orm';
import type {Bindings} from '../config/env';
import {createDb,type Db} from '../db/client';
import {authenticate,type AuthVariables} from '../middleware/authenticate';
import {requirePlatformRole,type PlatformVariables} from '../middleware/require-platform-role';
import {AppError} from '../lib/errors';
import {ok} from '../lib/response';
import {assertAuthor,ownDraft} from '../network/official-media-attachments';
import {digest} from './campaign/09-integration/host-catalogue';
import {parseComposition} from './project-contract';
import {attachmentApiEnabled} from './attachment-api-service';
import {uuid,handle} from './attachment-api-contract';
type Env={Bindings:Bindings;Variables:AuthVariables&PlatformVariables};
const absent=()=>new AppError('Not found.',404,'NOT_FOUND');
const held={publicationBlocked:true,releaseReady:false} as const;
export const platformTidcsAttachmentSelectionRoutes=new Hono<Env>();
const routes=platformTidcsAttachmentSelectionRoutes;
routes.use('*',async(c,next)=>{c.header('Cache-Control','private, no-store');if(!attachmentApiEnabled(c.env)||new URL(c.req.url).search)throw absent();await next();});
routes.use('*',authenticate,requirePlatformRole(['admin','support','billing']));
async function run<T>(c:Context<Env>,work:(tx:Db,actor:string)=>Promise<T>){
 if(c.get('impersonatedBy')||c.get('cashier'))throw absent();
 const actor=c.get('userId'),{db,close}=await createDb(c.env.HYPERDRIVE);
 try{return await db.transaction(async tx=>{await assertAuthor(tx,actor,c.get('platformRole'));return work(tx,actor);});}finally{await close();}
}
routes.get('/projects',async c=>ok(c,await run(c,async(tx,actor)=>({projects:(await tx.execute(sql`select p.id,p.current_revision as revision,r.title from tidcs_projects p join tidcs_project_revisions r on r.project_id=p.id and r.revision=p.current_revision where p.owner_id=${actor}::uuid order by p.id limit 50`)).rows,...held}))));
routes.get('/projects/:id',async c=>ok(c,await run(c,async(tx,actor)=>{
 const id=c.req.param('id');if(!uuid(id))throw absent();
 const p=(await tx.execute(sql`select p.id,p.current_revision as revision,r.composition,r.title from tidcs_projects p join tidcs_project_revisions r on r.project_id=p.id and r.revision=p.current_revision where p.id=${id}::uuid and p.owner_id=${actor}::uuid for share of p,r`)).rows[0];if(!p)throw absent();
 const assets=(await tx.execute(sql`select id as "assetId",sha256,content_type as "contentType",byte_size as "byteSize" from tidcs_private_assets where project_id=${id}::uuid and actor_id=${actor}::uuid and state='quarantined' order by id limit 20`)).rows;
 return {id:p.id,revision:p.revision,title:p.title,compositionDigest:await digest(p.composition),reviewCompositionDigest:await digest(parseComposition(p.composition)),assets,...held};
})));
routes.get('/drafts',async c=>ok(c,await run(c,async(tx,actor)=>({drafts:(await tx.execute(sql`select n.handle,r.title,r.content_locale as locale,r.revision_no as revision from network_posts n join network_post_revisions r on r.post_id=n.id where n.author_user_id=${actor}::uuid and r.created_by=${actor}::uuid and n.content_class='official' and n.state in ('unpublished','published') and r.status='draft' order by r.created_at desc limit 50`)).rows,...held}))));
routes.get('/drafts/:handle',async c=>ok(c,await run(c,async(tx,actor)=>{
 const h=c.req.param('handle');if(!handle(h))throw absent();const d=await ownDraft(tx,h,actor,true);
 const r=(await tx.execute(sql`select title,body,content_locale as locale from network_post_revisions where id=${d.revision_id}::uuid`)).rows[0];if(!r)throw absent();
 const j=(await tx.execute(sql`select j.id as "jobId",j.state,o.project_id as "projectId",o.project_revision as "projectRevision",o.composition_digest as "compositionDigest",o.asset_id as "assetId",o.source_sha256 as "sourceSha256",o.prepared_sha256 as "preparedSha256",o.official_revision_id as "officialRevisionId",o.official_content_digest as "officialContentDigest" from network_official_media_jobs j join tidcs_attachment_origins o on o.job_id=j.id where j.revision_id=${d.revision_id}::uuid and j.cancelled_at is null and o.actor_id=${actor}::uuid`)).rows[0]??null;
 return {handle:h,officialRevisionId:d.revision_id,officialContentDigest:d.content_digest,title:r.title,body:r.body,locale:r.locale,origin:j,...held};
})));
