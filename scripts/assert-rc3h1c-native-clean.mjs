import {assertNoNativeResidue} from './restore-rc3h1c-native-overlay.mjs';
try{if(process.argv.length!==3)throw Error('Exact isolated host required');await assertNoNativeResidue(process.argv[2]);console.log('PASS: no unresolved native overlay or build backup');}catch(e){console.error('STUDIO PREFLIGHT BLOCKED: '+e.message);process.exitCode=1;}
