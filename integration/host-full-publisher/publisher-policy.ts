/** Local draft-only publisher integration. No publication or provider authority. */
export const reviewedIdPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
export function localPublisherEnabled(flag:string|undefined,api:string|undefined,studio:string|undefined,copy:string|undefined,handoff:string|undefined):boolean {
 if(flag!=='true'||studio!=='true'||copy!=='true'||handoff!=='true'||!api)return false;
 try{const u=new URL(api);return u.protocol==='http:'&&u.hostname==='127.0.0.1'&&!!u.port&&u.pathname==='/'&&!u.username&&!u.password&&!u.search&&!u.hash;}catch{return false;}
}
export function publisherCommand(operation:string,localRequested:boolean,localEnabled:boolean):boolean {
 return !localRequested||(localEnabled&&(operation==='save'||operation==='preview'));
}
export function reviewedPath(id:unknown):string|null {
 return typeof id==='string'&&reviewedIdPattern.test(id)?'/platform/tidcs-copy-review/'+id+'/handoff':null;
}
export function exactReviewedText(content:{title:string|null;body:string;contentLocale:string},handoff:{title:string;body:string;contentLocale:string}):boolean {
 return (content.title??'')===handoff.title&&content.body===handoff.body&&content.contentLocale===handoff.contentLocale;
}
export function rtlLocale(locale:string):boolean{return locale==='ar'||locale==='ur';}
