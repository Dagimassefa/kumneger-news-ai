const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const {chromium}=require('C:/Users/muluh/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright');
const env=Object.fromEntries(fs.readFileSync(path.join(root,'.env'),'utf8').split(/\r?\n/).map(x=>x.match(/^([A-Z_]+)=(.*)$/)).filter(Boolean).map(x=>[x[1],x[2].replace(/^"|"$/g,'')]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function main(){
 const mysql=require(path.join(root,'apps/api/node_modules/mysql2/promise'));
 const {JwtService}=require(path.join(root,'apps/api/node_modules/@nestjs/jwt'));
 const db=await mysql.createConnection({host:env.DB_HOST,port:+env.DB_PORT,user:env.DB_USER,password:env.DB_PASSWORD,database:env.DB_NAME});
 const [[user]]=await db.query("SELECT id,email,displayName,role FROM editorial_users WHERE isActive=1 AND role='admin' LIMIT 1");
 await db.end();
 if(!user)throw new Error('No active local admin account');
 // Short-lived local development session for the existing account; no account or password changes.
 const token=await new JwtService().signAsync({sub:user.id,email:user.email,displayName:user.displayName,role:user.role},{secret:env.JWT_SECRET,expiresIn:'1h'});
 const headers={Authorization:`Bearer ${token}`};
 const results=[];const data={};
 for(const [name,url,auth] of [['health','/health'],['sources','/ingestion/sources',true],['status','/ingestion/run/status',true],['queue','/ingestion/review-queue',true],['articles','/cms/articles',true],['feed','/reader/feed'],['settings','/ingestion/settings',true]]){
   const r=await fetch('http://127.0.0.1:4000/api'+url,{headers:auth?headers:{},signal:AbortSignal.timeout(30000)});
   data[name]=await r.json();results.push({check:'GET /api'+url,status:r.status,pass:r.ok});
 }
 fs.writeFileSync(path.join(root,'reports/evidence/runtime-data.json'),JSON.stringify({capturedAt:new Date().toISOString(),health:data.health,status:data.status,sourceCount:data.sources.length,articleCount:data.articles.length,queueCount:data.queue.length,feedCount:data.feed.length,settings:data.settings},null,2));
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const context=await browser.newContext({viewport:{width:1600,height:1100},deviceScaleFactor:1,timezoneId:'Africa/Nairobi'});
 await context.addCookies([{name:'km_editor_session',value:token,url:'http://127.0.0.1:3200',httpOnly:true,sameSite:'Lax'}]);
 const page=await context.newPage();const shots=[];
 async function shot(id,url,kind='live UI',selector){
  console.log('Capturing',id,url);
  const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForTimeout(1600);await page.evaluate(()=>document.fonts.ready);
  const file=id+'.png';
  if(selector){const loc=page.locator(selector).first();if(await loc.count())await loc.screenshot({path:path.join(root,'reports/screenshots',file)});else await page.screenshot({path:path.join(root,'reports/screenshots',file),fullPage:true});}
  else await page.screenshot({path:path.join(root,'reports/screenshots',file),fullPage:true});
  const body=await page.locator('body').innerText();
  shots.push({id,file,url,kind,title:await page.title(),httpStatus:response?.status(),capturedAt:new Date().toISOString()});
  results.push({check:id,status:response?.status(),pass:response?.ok()&&!body.includes('Internal Server Error')&&!body.includes('Application error'),url:page.url()});
  return body;
 }
 await shot('01-reader-home','http://127.0.0.1:3200/');
 const feedText=await shot('02-reader-stories','http://127.0.0.1:3200/stories');
 results.push({check:'Feed displays publication dates',pass:feedText.includes('Published')});
 results.push({check:'Feed displays credibility labels',pass:/Likely Supported|Likely False|Mixed Evidence|Unverified/.test(feedText)});
 if(data.feed.length){await shot('03-reader-story-detail','http://127.0.0.1:3200/stories/'+data.feed[0].slug);}
 await shot('04-editorial-dashboard','http://127.0.0.1:3200/editorial');
 const listText=await shot('05-editorial-articles','http://127.0.0.1:3200/editorial/articles');
 results.push({check:'Editorial list has Published column',pass:listText.includes('Published')});
 const dated=data.articles.find(x=>x.sourcePublishedAt)||data.articles[0];
 if(dated){const text=await shot('06-editorial-article-dates','http://127.0.0.1:3200/editorial/articles/'+dated.id);results.push({check:'Editorial detail shows original source date',pass:text.includes('Originally posted')});}
 await shot('07-editorial-review-queue','http://127.0.0.1:3200/editorial/review-queue');
 await shot('08-editorial-sources','http://127.0.0.1:3200/editorial/sources');
 await shot('09-scrape-running-message','http://127.0.0.1:3200/editorial/sources?error=running','live UI; explicit error query, no scrape was started');
 await shot('10-model-selection-brief','file:///'+root.replaceAll('\\','/')+'/model-selection-brief.html','existing untracked document');
 const audit=JSON.parse(fs.readFileSync(path.join(root,'reports/evidence/git-audit.json'),'utf8'));
 const panels=[
  ['11-git-period-evidence','Git history and reporting scope',[['Local audit',JSON.stringify(audit,null,2)]]],
  ['12-background-scrape-code','Background scraping and live progress',[
   ['apps/api/src/ingestion/ingestion.controller.ts',fs.readFileSync(path.join(root,'apps/api/src/ingestion/ingestion.controller.ts'),'utf8').split('\n').slice(60,99).join('\n')],
   ['apps/web/src/app/editorial/sources/scrape-progress.tsx',fs.readFileSync(path.join(root,'apps/web/src/app/editorial/sources/scrape-progress.tsx'),'utf8')]]],
  ['13-source-date-code','Source date extraction and timestamp storage',[
   ['apps/api/src/ingestion/sources/html-source.adapter.ts',fs.readFileSync(path.join(root,'apps/api/src/ingestion/sources/html-source.adapter.ts'),'utf8').split('\n').slice(44).join('\n')],
   ['Timestamp lines from ingestion.service.ts',fs.readFileSync(path.join(root,'apps/api/src/ingestion/ingestion.service.ts'),'utf8').split('\n').map((l,i)=>/fetchedAt:|sourcePublishedAt/.test(l)?`${i+1}: ${l}`:'').filter(Boolean).join('\n')]]],
  ['14-ai-startup-code','Three local model warm-up hooks',[
   ...['translation/nllb-translation.service.ts','fact-check/embedding.service.ts','fact-check/nli-verifier.service.ts'].map(p=>[p,fs.readFileSync(path.join(root,'apps/api/src/ingestion',p),'utf8').split('\n').slice(0,45).join('\n')])]],
  ['15-feed-order-code','Latest-first ordering and timestamps in API types',[
   ['apps/api/src/reader/reader.service.ts',fs.readFileSync(path.join(root,'apps/api/src/reader/reader.service.ts'),'utf8').split('\n').slice(28,58).join('\n')],
   ['Timestamp fields across entities and API types',audit.changes.filter(x=>/entity.ts|api.ts|demo-data/.test(x.file)).map(x=>x.file+'\n'+fs.readFileSync(path.join(root,x.file),'utf8').split('\n').filter(l=>/sourcePublishedAt/.test(l)).join('\n')).join('\n\n')]]],
  ['16-pipeline-guide','New pipeline guide and expanded README',[
   ['PIPELINE_README.md (opening sections)',fs.readFileSync(path.join(root,'PIPELINE_README.md'),'utf8').split('\n').slice(0,62).join('\n')],
   ['README.md (overview)',fs.readFileSync(path.join(root,'README.md'),'utf8').split('\n').slice(0,36).join('\n')]]],
  ['17-runtime-checks','Runtime API checks',[['Observed runtime data',fs.readFileSync(path.join(root,'reports/evidence/runtime-data.json'),'utf8')],['Checks',JSON.stringify(results,null,2)]]]
 ];
 for(const [id,title,blocks] of panels){
  const html=`<!doctype html><meta charset="utf-8"><title>${esc(title)}</title><style>body{margin:0;background:#f3f5f7;color:#172b3a;font:18px system-ui;padding:44px}h1{font-size:32px;margin:0 0 10px}header{border-bottom:3px solid #287b72;margin-bottom:24px;padding-bottom:20px}p{color:#526571}section{background:white;border:1px solid #d9e1e7;border-radius:10px;margin:20px 0;padding:22px}h2{font-size:19px;margin:0 0 14px}pre{font:15px/1.55 Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;margin:0}</style><header><h1>${esc(title)}</h1><p>Kumneger Media · October 12–16, 2026 · Source/document evidence captured October 16</p><p>This screenshot shows existing source or recorded evidence; it does not demonstrate a completed live workflow.</p></header>${blocks.map(([label,text])=>`<section><h2>${esc(label)}</h2><pre>${esc(text)}</pre></section>`).join('')}`;
  const rel='reports/evidence/'+id+'.html';fs.writeFileSync(path.join(root,rel),html);
  await shot(id,'file:///'+path.join(root,rel).replaceAll('\\','/'),'source/document evidence');
 }
 fs.writeFileSync(path.join(root,'reports/evidence/screenshots.json'),JSON.stringify(shots,null,2));
 fs.writeFileSync(path.join(root,'reports/evidence/checks.json'),JSON.stringify(results,null,2));
 await browser.close();console.log(JSON.stringify({screenshots:shots.length,checks:results.length,failed:results.filter(x=>!x.pass)},null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1});
