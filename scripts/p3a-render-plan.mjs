import {syntheticRenderPlan} from '../dist/11-production/av-render-plan.js';
try{const [profile,preset,...extra]=process.argv.slice(2);if(extra.length)throw Error('RENDER_ARGS');const p=await syntheticRenderPlan(profile,preset);process.stdout.write(JSON.stringify({...p,pcm:Buffer.from(p.pcm).toString('base64')}));}catch(e){console.error('P3A plan blocked: '+e.message);process.exitCode=1;}
