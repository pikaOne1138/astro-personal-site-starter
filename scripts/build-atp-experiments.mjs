import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {applyDependencyBaseline} from './dependency-baseline.mjs';
const out=resolve('public/atp-lab-assets');mkdirSync(out,{recursive:true});
const source=readFileSync(resolve('public/AI-建站資料包.zip'));
function unzipStored(buf){const m=new Map();let o=0;while(o+30<buf.length&&buf.readUInt32LE(o)===0x04034b50){const method=buf.readUInt16LE(o+8),len=buf.readUInt32LE(o+18),n=buf.readUInt16LE(o+26),x=buf.readUInt16LE(o+28),name=buf.subarray(o+30,o+30+n).toString('utf8');if(method!==0)throw Error('Only stored ZIP members supported: '+name);m.set(name,buf.subarray(o+30+n+x,o+30+n+x+len));o+=30+n+x+len;}return m;}
const table=Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc(b){let c=0xffffffff;for(const v of b)c=table[(c^v)&255]^(c>>>8);return(c^0xffffffff)>>>0;}
function archive(items){const locals=[],central=[];let offset=0;for(const [name,value] of [...items].sort(([a],[b])=>a.localeCompare(b))){const b=Buffer.isBuffer(value)?value:Buffer.from(value),n=Buffer.from(name),check=crc(b),h=Buffer.alloc(30),c=Buffer.alloc(46);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(0x800,6);h.writeUInt32LE(check,14);h.writeUInt32LE(b.length,18);h.writeUInt32LE(b.length,22);h.writeUInt16LE(n.length,26);c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x800,8);c.writeUInt32LE(check,16);c.writeUInt32LE(b.length,20);c.writeUInt32LE(b.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);locals.push(h,n,b);central.push(c,n);offset+=h.length+n.length+b.length;}const size=central.reduce((s,b)=>s+b.length,0),e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50,0);e.writeUInt16LE(items.size,8);e.writeUInt16LE(items.size,10);e.writeUInt32LE(size,12);e.writeUInt32LE(offset,16);return Buffer.concat([...locals,...central,e]);}
const original=unzipStored(source);
const pick=new Map([...original].filter(([name])=>name.startsWith('src/')||name.startsWith('scripts/')||name.startsWith('public/')||name==='AGENTS.md'||name==='START-HERE.md'||name==='PROJECT-TEMPLATE.md'||name==='BUILDER-PACK-VERSION.json'||name==='COMPONENTS.md'||name==='docs/student-builder-pack/EXPANDED-LAYOUTS.md'||name.startsWith('.ai/astro-site-assembly/')||name.startsWith('.ai/astro-ui-craft/')||name.startsWith('.ai/astro-content-publishing/')||name.startsWith('.ai/astro-pr-preview/')||name.startsWith('.ai/astro-starter-deploy/')||name.startsWith('.ai/astro-layout-craft/')||name.startsWith('.ai/astro-section-pattern-craft/')));
pick.set('EXPERIMENT-README.md',`# B 組：精簡 ATP（實驗版）
測試 1 接收自然語言原始需求，由 AI 自行訪談並整理需求規格；測試 2 才與 A 組共用 Site Brief。這包只縮減文件及 Skills 的讀取範圍，保留匯出器及其依賴原始碼，並不是全新的 Layout Generator。
1. 先讀 AGENTS.md 與 .ai/astro-site-assembly/SKILL.md。測試 1 先訪談、在 AI 工作區自行完成符合既有 schema 的 Site Brief，不能要求學員先去規劃器。測試 2 直接使用給定 Site Brief。
2. 根據所選 Layout 只讀相關檔案；按需讀設計、內容、部署 Skills。
3. 使用 node scripts/export-starter.mjs brief.json output-dir 產生獨立 Astro，之後安裝依賴並建置；執行環境需具備 Node。
4. 不因 ZIP 小就推論網站品質較高；不得自行發布 Production。
`);
const bBuf=archive(pick);
writeFileSync(resolve(out,'B-lean-ATP.zip'),bBuf);
const cPkg=applyDependencyBaseline({name:'atp-skill-only-control',private:true,type:'module',scripts:{dev:'astro dev',build:'astro build'},dependencies:{}});
const starter=new Map([
['package.json',JSON.stringify(cPkg,null,2)+'\n'],
['astro.config.mjs',"import {defineConfig} from 'astro/config';\nexport default defineConfig({output:'static'});\n"],
['src/pages/index.astro',`---
// C 組只提供空白起點。請 AI 依相同 Brief 自行完成多頁網站。
---
<html lang="zh-Hant"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>待建立網站</title></head><body><main><h1>尚未建立：C 組測試起點</h1><p>請 AI 依相同的 Site Brief 完成真正網站。</p></main></body></html>`],
['SKILL.md',`---
name: atp-skill-only-site-build
description: Build a standalone Astro personal site from a supplied Site Brief without ATP's layout library or blocks.
---
# C 組：Skill 自主建站（對照組）
測試 1 只輸入與 A、B 完全相同的自然語言原始需求，必須自行對話訪談與整理已確認資訊，不要求學員先開規劃器或交 Site Brief。測試 2 才輸入與 A、B 相同的 Site Brief JSON。網站類型僅為知識／部落格或助人者／個人專業服務。先驗證所需資訊，再依目的規劃資訊架構、設計、Astro 靜態路由、文章或服務內頁與響應式互動。不得借用 A/B 的 Layout/Blocks 原始碼。可使用 Astro 的標準 API 和原生 CSS/JS；依任務自行撰寫可維護的元件。
不得虛構資格、服務價目、見證、預約成功、電子報或表單後端。缺少的內容標示待設定。保留網站自身連結，不將文章導回參考網站。
請實際執行 npm run build，檢查首頁與內頁在 1440/1280/768/390、鍵盤與動態減量。Build 不等於視覺 QA；無瀏覽器工具須註明未驗證。先建立 Branch/PR 並取得真實 Preview，使用者明確同意前不得 Merge 或正式發布。
`],
['README.md',`# C 組對照包
空白、可建置的 Astro 起點加一份自主建站 Skill。這不是完成網站，須由 AI 用相同 Brief 從零實作。
測試 1 請 AI 讀 SKILL.md 與原始需求，自行訪談，不需預先提供 Site Brief；測試 2 才給 Site Brief JSON。執行 npm install && npm run build。
`]
]);const cBuf=archive(starter);writeFileSync(resolve(out,'C-skill-only.zip'),cBuf);
const sha=(buf)=>createHash('sha256').update(buf).digest('hex');
const manifest={generatedAt:'build-time',comparison:'same-brief-and-rubric',A:{path:'/AI-建站資料包.zip',files:original.size,sha256:sha(source)},B:{path:'/atp-lab-assets/B-lean-ATP.zip',files:pick.size,sha256:sha(bBuf)},C:{path:'/atp-lab-assets/C-skill-only.zip',files:starter.size,sha256:sha(cBuf)},warning:'A is generated by the existing production pack script, and B filters its contents; test validity separately.'};
writeFileSync(resolve(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const scenarios=`# ATP A/B/C 對照實驗：共用情境
本文件不是學員真實內容。**測試 1**：三組只收到同一段自然語言需求，不預先給 Site Brief；A 依完整既有學員流程操作，B 用 AI 訪談＋精簡 ATP，C 用 AI 訪談＋獨立 Skill 從零建立 Astro。**測試 2**：才使用相同規劃器版本與完全相同的 Site Brief JSON 給 A/B/C，比較純實作層差異。

## 情境 K｜知識部落格
網站名稱「慢讀觀察」，以閱讀筆記、個人觀點與主題文章為主。目標訪客是想建立閱讀習慣的讀者。首頁主 CTA 為「閱讀文章」，不建立未串接的電子報服務。提供首頁、文章列表、兩篇範例文章（明確標 Demo）、關於頁。內容與人名皆為測試資料，不得當作真實個人品牌。

## 情境 H｜助人者
網站名稱「清楚對談」，以個人職涯教練服務的資訊介紹為主。首頁主 CTA 為「了解合作方式」。提供首頁、服務說明、合作流程、關於、FAQ、聯絡方式（沒有真實端點時標待設定）。不得虛構證照、客戶見證、價格或成功預約。

## 控制條件
- 三組相同模型、版本、工具能力與時間預算。
- A 使用完整現行資料包；B 使用精簡 ATP；C 使用空白 Astro + Skill。
- 測試 1 三組同一原始需求，不預先給 Site Brief；測試 2 三組同一 Site Brief JSON。兩次都禁止某組額外接收未規定資料。
- 運行環境必須能寫檔與執行 Node；如果不能，記錄能力差異，避免誤當架構品質差異。
- 一律 Branch/PR → Build → Preview → 人工驗收，不許自行正式發布。
- 每組都保留實際指令、錯誤、修正次數與結果證據。分開記錄測試 1（從零訪談）與測試 2（固定 Brief）。
`;
const rubric=`# ATP A/B/C 實驗評分表
每項 0=不可用，1=有重大缺陷，2=基本可用，3=完整可信。記錄證據與修正次數，不用單一分數取代問題描述。

| 維度 | A 分數與證據 | B 分數與證據 | C 分數與證據 |
| --- | --- | --- | --- |
| 頁面與路由完整性 | | | |
| Astro Build 與內容索引 | | | |
| 設計結構辨識度 | | | |
| 1440/1280/768/390 視覺 QA | | | |
| 真實內容與連結 | | | |
| 無障礙與 reduced motion | | | |
| Git/PR/Preview 可驗證 | | | |
| 後續編修可維護性 | | | |

另外逐組記錄：人工介入次數、必答問題數、重複輸入次數、指令/檔案讀取量（工具可用才量測）、產出 Commit SHA、Preview URL、已知缺陷。不可只以 Build 成功宣告完工。
`;
writeFileSync(resolve(out,'TEST-CASES.md'),scenarios);
writeFileSync(resolve(out,'RUBRIC.md'),rubric);

console.log('ATP experiments prepared',manifest);
