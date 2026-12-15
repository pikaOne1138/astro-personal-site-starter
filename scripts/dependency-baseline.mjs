import {readFileSync,existsSync} from 'node:fs';
const bundled=new URL('./dependency-source.json',import.meta.url);
export const dependencySource=JSON.parse(readFileSync(existsSync(bundled)?bundled:new URL('../package.json',import.meta.url),'utf8'));
export function applyDependencyBaseline(pkg){
 pkg.dependencies={...pkg.dependencies,astro:dependencySource.dependencies.astro};
 pkg.overrides={...pkg.overrides,vite:dependencySource.overrides.vite};
 return pkg;
}
