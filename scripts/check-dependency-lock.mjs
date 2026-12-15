import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
export function assertDependencyLock(dir='.'){
 const read=name=>JSON.parse(readFileSync(resolve(dir,name),'utf8'));
 const pkg=read('package.json'), lock=read('package-lock.json');
 for(const key of ['dependencies','devDependencies']){
  const sorted=obj=>JSON.stringify(Object.entries(obj??{}).sort());
  if(sorted(pkg[key])!==sorted(lock.packages?.['']?.[key]))throw Error('Lock manifest mismatch: '+key);
 }
 const minimum=pkg.overrides?.vite?.match(/^\^(\d+)\.(\d+)\.(\d+)$/);
 if(!minimum)throw Error('Missing bounded Vite baseline');
 const floor=minimum.slice(1).map(Number);
 const entries=Object.entries(lock.packages??{});
 const astros=entries.filter(([path])=>/(^|\/)node_modules\/astro$/.test(path));
 const vites=entries.filter(([path])=>/(^|\/)node_modules\/vite$/.test(path));
 if(!astros.length||!vites.length)throw Error('Astro or Vite missing from lockfile');
 if(astros.some(([,v])=>v.version!==pkg.dependencies.astro))throw Error('Astro lock differs from manifest');
 for(const [path,v] of vites){
  const match=v.version?.match(/^(\d+)\.(\d+)\.(\d+)$/);
  if(!match)throw Error('Unexpected Vite version '+v.version);
  const [major,minor,patch]=match.slice(1).map(Number);
  if(major!==floor[0]||minor<floor[1]||(minor===floor[1]&&patch<floor[2]))throw Error('Unsafe Vite '+path+' '+v.version);
 }
 console.log('Dependency versions:',JSON.stringify({astro:astros.map(([path,v])=>({path,version:v.version})),vite:vites.map(([path,v])=>({path,version:v.version}))}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)assertDependencyLock(process.argv[2]||'.');
