/** Reuse current institutional catalogue and existing text-only MEDIA handoff.
 * A native typed video adapter is intentionally not mounted: current host is raster-only.
 */
import {readFile} from 'node:fs/promises';
import {productInventory,catalogue} from '../dist/13-intelligence/institutional-templates.js';
import {parseDraftHandoff} from '../dist/09-integration/draft-handoff.js';
import {readHostCatalogue,digest} from '../dist/09-integration/host-catalogue.js';
import {publisherCommand} from '../integration/host-full-publisher/publisher-policy.ts';
import {registrationInput} from '../integration/host-attachment-api/contract.ts';
import {fields,int,digest as sha,fail} from '../dist/11-production/av-timeline.js';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
export function copy(raw){
 const p=parseDraftHandoff(raw);
 if(p.title!==raw.title||p.body!==raw.body||p.contentLocale!==raw.contentLocale)fail('COPY_NOT_EXACT');
 return p;
}
export const catalogueFixture=()=>({products:productInventory(),templates:catalogue(),publicationBlocked:true,availabilityVerified:false});
/** Existing host catalogue reads are schema/policy metadata, never product release evidence. */
export async function readProductEvidence(tx){
 const snapshot=await readHostCatalogue(tx);
 return {snapshot,availabilityVerified:false,claimEvidenceVerified:false,publicationBlocked:true};
}
/** Prepare an exact typed reference for a future existing MEDIA job adapter.
 * No client-provided identity/rights flags are accepted, no legacy raster transfer,
 * and no registration/attachment whatsoever until a separately verified compatible capability exists.
 */
export async function inspectNativeVideo(ports,raw){
 const r=fields(raw,['registration','originDigest','copyDigest','durationFrames','byteSize','contentType']);
 const ref=registrationInput(r.registration);if(!ref||r.contentType!=='video/mp4')fail('INVALID_VIDEO_REFERENCE');
 const originDigest=sha(r.originDigest),copyDigest=sha(r.copyDigest),durationFrames=int(r.durationFrames,1,3600),byteSize=int(r.byteSize,1,200*1024*1024);
 const scope=await ports.resolveCurrent(ref);
 if(!scope||scope.authorAuthorized!==true||scope.officialState!=='draft'||scope.projectId!==ref.projectId||scope.projectRevision!==ref.projectRevision||scope.compositionDigest!==ref.compositionDigest||scope.officialRevisionId!==ref.officialRevisionId||scope.officialContentDigest!==ref.officialContentDigest||scope.assetId!==ref.assetId||scope.originDigest!==originDigest||scope.copyDigest!==copyDigest||scope.durationFrames!==durationFrames||scope.byteSize!==byteSize||scope.contentType!=='video/mp4'||scope.current!==true||scope.archived!==false||scope.candidateMarked!==true)fail('MEDIA_SCOPE_OR_CURRENTNESS_DENIED');
 if(!publisherCommand('preview',true,true)||publisherCommand('publish',true,true))fail('PUBLISHER_POLICY');
 // Inspect existing host capability via separately injected trusted read-only port.
 const capability=await ports.readVideoCapability();
 const current=await ports.resolveCurrent(ref);
 if(JSON.stringify(current)!==JSON.stringify(scope))fail('MEDIA_SCOPE_CHANGED');
 const reason=capability===null?'HOST_TYPED_VIDEO_CAPABILITY_UNAVAILABLE':!capability||capability.kind!=='existing-media-typed-av'||capability.isolated!==true||capability.previewOnly!==true||capability.publicationBlocked!==true?'HOST_TYPED_VIDEO_CAPABILITY_UNVERIFIED':'HOST_TYPED_VIDEO_ADAPTER_UNMOUNTED';
 return {format:'tidcs-p4d-native-video-inspection-v1',reference:ref,originDigest,copyDigest,reason,publicationBlocked:true,actualAVAttachment:false,hostAcceptance:false,releaseReady:false,providerAuthorized:false};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const [cmd,path,...extra]=process.argv.slice(2);if(extra.length)fail('ARGUMENTS');
 if(cmd==='catalogue'&&!path)console.log(JSON.stringify(catalogueFixture()));
 else if(cmd==='copy'&&path){const b=await readFile(path);if(b.length>16*1024)fail('COPY_LIMIT');const p=copy(JSON.parse(b));console.log(JSON.stringify({copy:p,digest:await digest(p)}));}
 else fail('ARGUMENTS');
}
