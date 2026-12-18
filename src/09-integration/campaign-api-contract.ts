import {uuidPattern} from './host-catalogue.js';
import {parseCampaignCommand,type CampaignCommand} from '../08-persistence/campaign-intents.js';
export function localCampaignDatabase(value:unknown):boolean {try{if(typeof value!=='string')return false;const u=new URL(value);return ['postgres:','postgresql:'].includes(u.protocol)&&u.hostname==='127.0.0.1'&&u.port==='55432'&&u.pathname==='/tidcs_rc3de_rehearsal'&&u.username==='tidcs'&&!!u.password&&!u.search&&!u.hash;}catch{return false;}}
export function campaignEnabled(env:{ENVIRONMENT?:unknown;TIDCS_CAMPAIGNS_API_ENABLED?:unknown;NETWORK_FEED_ENABLED?:unknown;HYPERDRIVE?:{connectionString?:unknown}}){return env.ENVIRONMENT==='development'&&env.TIDCS_CAMPAIGNS_API_ENABLED==='true'&&env.NETWORK_FEED_ENABLED==='true'&&localCampaignDatabase(env.HYPERDRIVE?.connectionString);}
export function parseCampaignChange(input:unknown):{expectedRevision:number;action:'edit'|'schedule_intent'|'cancel';command?:CampaignCommand}{
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('INVALID_COMMAND');const r=input as Record<string,unknown>;const a=r.action;
 if(a!=='edit'&&a!=='schedule_intent'&&a!=='cancel')throw Error('INVALID_COMMAND');const keys=a==='edit'?['action','expectedRevision','command']:['action','expectedRevision'];if(Object.keys(r).length!==keys.length||keys.some(k=>!Object.hasOwn(r,k))||typeof r.expectedRevision!=='number'||!Number.isSafeInteger(r.expectedRevision)||r.expectedRevision<1||r.expectedRevision>=100)throw Error('INVALID_COMMAND');
 return {expectedRevision:r.expectedRevision,action:a,...(a==='edit'?{command:parseCampaignCommand(r.command)}:{})};
}
export function campaignId(v:unknown):v is string{return typeof v==='string'&&uuidPattern.test(v);}
