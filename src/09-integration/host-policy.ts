import type {Principal,GovernancePermission} from '../04-policy/governance.js';
/** No role-derived author/publish grants. Only server-resolved, explicitly approved preparation grants. */
export interface HostActor { id:string; status:string; platformRole:string|null; impersonatedBy:string|null; preparationGrants:readonly GovernancePermission[]; authorityMappingApproved:boolean }
export function preparationPrincipal(actor:HostActor):Principal {
 const active=actor.status==='active'&&actor.platformRole==='admin'&&actor.impersonatedBy===null&&actor.authorityMappingApproved===true;
 return {id:actor.id,scope:'platform',active,impersonating:actor.impersonatedBy!==null,permissions:active?[...actor.preparationGrants]:[]};
}
