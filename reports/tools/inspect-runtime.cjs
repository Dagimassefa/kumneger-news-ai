const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const env=Object.fromEntries(fs.readFileSync(path.join(root,'.env'),'utf8').split(/\r?\n/).map(x=>x.match(/^([A-Z_]+)=(.*)$/)).filter(Boolean).map(x=>[x[1],x[2].replace(/^"|"$/g,'')]));
async function main(){
 const mysql=require(path.join(root,'apps/api/node_modules/mysql2/promise'));
 const db=await mysql.createConnection({host:env.DB_HOST,port:+env.DB_PORT,user:env.DB_USER,password:env.DB_PASSWORD,database:env.DB_NAME});
 const [tables]=await db.query('SHOW TABLES');console.log('Tables:',tables.map(x=>Object.values(x)[0]).join(', '));
 for(const t of ['articles','ingested_articles','editorial_users','news_sources','fact_check_reports']){
  try{const [cols]=await db.query('SHOW COLUMNS FROM '+t);const [counts]=await db.query('SELECT COUNT(*) AS n FROM '+t);console.log(t,counts[0].n,'rows; columns:',cols.map(x=>x.Field).join(', '));}catch(e){console.log(t,e.message)}
 }
 const [a]=await db.query('SELECT id,slug,status,publishedAt,sourcePublishedAt FROM articles LIMIT 5').catch(()=>[[]]);console.log('Article sample:',a);
 const [users]=await db.query('SELECT id,role,isActive FROM editorial_users');console.log('User roles:',users);
 await db.end();
 for(const url of ['http://127.0.0.1:4000/api/health','http://127.0.0.1:3200/stories']){try{const r=await fetch(url,{signal:AbortSignal.timeout(30000)});console.log(url,r.status,(await r.text()).slice(0,150))}catch(e){console.log(url,e.message)}}
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
