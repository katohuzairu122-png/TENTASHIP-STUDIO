/** Only server-owned route registry entries, never user-supplied redirect URLs. No actual QR is generated here. */
export interface Destination { id:string; productId:string; routeKey:string; active:boolean; }
export interface RegisteredRoute { productId:string; path:string; enabled:boolean; }
export function resolveDestination(destination:Destination, registry:ReadonlyMap<string,RegisteredRoute>, origin:string):string {
  const base=new URL(origin); if(base.protocol!=='https:'||base.username||base.password||base.pathname!=='/'||base.search||base.hash) throw new Error('INVALID_ORIGIN');
  const route=registry.get(destination.routeKey);
  if(destination.active!==true||route?.enabled!==true||route.productId!==destination.productId) throw new Error('DESTINATION_UNAVAILABLE');
  if(!/^\/[a-zA-Z0-9/_-]*$/.test(route.path)||route.path.startsWith('//')) throw new Error('INVALID_ROUTE');
  const url=new URL(route.path,base); if(url.origin!==base.origin) throw new Error('INVALID_ROUTE'); return url.href;
}
