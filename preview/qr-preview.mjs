import QRCode from './vendor/qr/index.js';
import levels from './vendor/qr/QRErrorCorrectLevel.js';
// Local concept QR only. Actual service routes and ownership require release verification.
export function candidateUrl(input){const u=new URL(input);if(u.protocol!=='https:'||u.hostname!=='echo-grid.uk'||u.port||u.username||u.password||u.search||u.hash||!/^\/[a-zA-Z0-9/_-]*$/.test(u.pathname)||u.pathname.startsWith('//')||u.href.length>180)throw Error('Use a candidate https://echo-grid.uk/ path without query, fragment or credentials.');return u.href;}
export function qrGeometry(input){const url=candidateUrl(input);const q=new QRCode(-1,levels.M);q.addData(url);q.make();const n=q.getModuleCount();let path='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))path+=`M${x+4} ${y+4}h1v1h-1z`;return {size:n+8,path,url};}
export function qrSvg(input){const {size,path}=qrGeometry(input);return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="white"/><path d="${path}" fill="black"/></svg>`;}
