/** RC3C local-only asset controls; provisional technical quotas, not commercial entitlements. */
export const MAX_ASSET_INTENTS=20;
export const MAX_ASSET_BYTES_PER_AUTHOR=32*1024*1024;
export function localAssetDatabase(value:unknown):boolean {try{if(typeof value!=='string')return false;const u=new URL(value);return ['postgres:','postgresql:'].includes(u.protocol)&&u.hostname==='127.0.0.1'&&u.port==='55432'&&u.pathname==='/tidcs_rc3c_rehearsal'&&u.username==='tidcs'&&!!u.password&&!u.search&&!u.hash;}catch{return false;}}
export function assetEnabled(env:{ENVIRONMENT?:unknown;TIDCS_ASSETS_API_ENABLED?:unknown;NETWORK_FEED_ENABLED?:unknown;HYPERDRIVE?:{connectionString?:unknown}}){return env.ENVIRONMENT==='development'&&env.TIDCS_ASSETS_API_ENABLED==='true'&&env.NETWORK_FEED_ENABLED==='true'&&localAssetDatabase(env.HYPERDRIVE?.connectionString);}
export function validAssetId(v:unknown):v is string{return typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v);}
