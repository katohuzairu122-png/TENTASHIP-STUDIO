/** Proposed permission names. Not grants; adapter must resolve current server-side platform authority. */
export const permissions = ['tidcs:read','tidcs:author','tidcs:review','tidcs:publish','tidcs:archive'] as const;
export type Permission = typeof permissions[number];
export interface Actor { id: string; scope: 'platform'|'business'|'customer'; permissions: readonly Permission[]; }
export function requireAuthority(actor: Actor, permission: Permission): void {
  if (!actor.id.trim() || actor.scope !== 'platform' || !actor.permissions.includes(permission)) throw new Error('PLATFORM_PERMISSION_DENIED');
}
export function differentActor(actor: Actor, previous: string): void { if (actor.id === previous) throw new Error('SEPARATION_OF_DUTIES'); }
