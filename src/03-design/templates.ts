export const requiredZones = ['brand','product','promise','visual','action','footer','conditions'] as const;
export type Zone = typeof requiredZones[number];
export type Channel = 'leaflet'|'social'|'story'|'web'|'video'|'guide';
export interface Template { id: string; channel: Channel; width: number; height: number; unit: 'mm'|'px'; zones: readonly Zone[]; }
export const templates: readonly Template[] = [
  {id:'leaflet-dl',channel:'leaflet',width:99,height:210,unit:'mm',zones:requiredZones},
  {id:'social-portrait',channel:'social',width:1080,height:1350,unit:'px',zones:requiredZones},
  {id:'story-vertical',channel:'story',width:1080,height:1920,unit:'px',zones:requiredZones},
  {id:'web-banner',channel:'web',width:1440,height:720,unit:'px',zones:requiredZones},
  {id:'video-vertical',channel:'video',width:1080,height:1920,unit:'px',zones:requiredZones},
  {id:'protection-guide',channel:'guide',width:148,height:210,unit:'mm',zones:requiredZones}
];
export function validateTemplate(t: Template): void { if (!Number.isFinite(t.width)||!Number.isFinite(t.height)||t.width<=0||t.height<=0||requiredZones.some(z=>!t.zones.includes(z))||new Set(t.zones).size!==t.zones.length) throw new Error('INVALID_TEMPLATE'); }
