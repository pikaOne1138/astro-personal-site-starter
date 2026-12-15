import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {assertDependencyLock} from './check-dependency-lock.mjs';
const root=mkdtempSync(join(tmpdir(),'student-dependency-audit-'));
const site=join(root,'site'),plan=join(root,'plan.json');
try{
 writeFileSync(plan,JSON.stringify({version:1,kind:'knowledge',layoutSlug:'field-notes',visualTheme:'paper',brand:{name:'Dependency audit fixture',primaryColor:'#245E50',tagline:'Security audit'},navigation:[{id:'articles',label:'文章',enabled:true},{id:'about',label:'關於我',enabled:true}],primaryCta:{label:'閱讀文章',pageId:'articles'},content:{headline:'Dependency audit fixture',intro:'Security audit'},notes:''}));
 execFileSync(process.execPath,['scripts/export-starter.mjs',plan,site],{stdio:'inherit'});
 assertDependencyLock(site);
 execFileSync('npm',['ci','--ignore-scripts','--no-audit','--no-fund'],{cwd:site,stdio:'inherit'});
 execFileSync('npm',['ls','astro','vite','--all'],{cwd:site,stdio:'inherit'});
 const {spawnSync}=await import('node:child_process');
 const result=spawnSync('npm',['audit','--audit-level=high','--json'],{cwd:site,encoding:'utf8',maxBuffer:32*1024*1024});
 writeFileSync(resolve('npm-audit-student.json'),result.stdout||'');
 if(result.stderr)console.error(result.stderr);
 if(result.error||result.status!==0)throw Error('Student dependency audit failed: '+(result.error||result.status));
}finally{rmSync(root,{recursive:true,force:true});}
