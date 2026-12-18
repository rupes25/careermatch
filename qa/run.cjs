// Run only against a disposable PostgreSQL database or an isolated QA schema.
const {spawn, spawnSync} = require('node:child_process');
const {join} = require('node:path');
const {readdirSync} = require('node:fs');
const assert = require('node:assert/strict');
const workflow = require('./browser.cjs');

const children = [];
function run(cmd,args,env) {
  const child=spawn(cmd,args,{windowsHide:true,env,stdio:'ignore'});
  children.push(child);
  return child;
}
async function wait(url,code,child) {
  for(let i=0;i<90;i++){
    if(child.exitCode!==null) throw Error('Test process exited before '+url+' was ready.');
    try { if((await fetch(url)).status===code)return; } catch { /* not ready */ }
    await new Promise(resolve=>setTimeout(resolve,500));
  }
  throw Error("Timed out starting "+url);
}
async function test(){
  const {QA_DB_URL, QA_DB_USERNAME, QA_DB_PASSWORD}=process.env;
  assert(QA_DB_URL?.startsWith("jdbc:postgresql://") && QA_DB_USERNAME && QA_DB_PASSWORD, "Set QA_DB_URL, QA_DB_USERNAME and QA_DB_PASSWORD.");
  const target=join(__dirname,'../backend/target');
  const jar=readdirSync(target).find(name=>/^backend-.*\.jar$/.test(name));
  assert(jar,"Package the backend first.");
  const vite=join(__dirname,'../frontend/node_modules/vite/bin/vite.js');
  const frontend=join(__dirname,'../frontend');
  const base="http://127.0.0.1:18990";
  const origin="http://localhost:15173";
  const build=spawnSync(process.execPath,[vite,"build",frontend,"--outDir",join(__dirname,"web")],{
    windowsHide:true,env:{...process.env,VITE_API_URL:"http://localhost:18081/api"},stdio:"inherit"
  });
  assert.equal(build.status,0);
  const mock=run(process.execPath,['provider-fixture.cjs'],process.env);
  await wait(base+'/stats',200,mock);
  const api=run("java",["-Daws.endpointUrl.s3="+base,"-jar",join(target,jar),
     "--gemini.api.url="+base,"--jsearch.api.url="+base],{
    ...process.env,SPRING_DATASOURCE_URL:QA_DB_URL,SPRING_DATASOURCE_USERNAME:QA_DB_USERNAME,
    SPRING_DATASOURCE_PASSWORD:QA_DB_PASSWORD,PORT:"18081",DB_INIT:"always",
    JWT_SECRET:require("node:crypto").randomBytes(48).toString("base64"),COOKIE_SECURE:"false",
    FRONTEND_ORIGIN:origin,AWS_REGION:"ap-southeast-2",S3_BUCKET:"cm-qa-test",AWS_ACCESS_KEY_ID:"test",
    AWS_SECRET_ACCESS_KEY:"test",AWS_ENDPOINT_URL_S3:base,GEMINI_API_KEY:"test",JSEARCH_API_KEY:"test",
    JOBS_ENABLED:"true",JOBS_DAILY_LIMIT:"500",JOBS_MAX_KEYWORDS:"1"
  });
  await wait("http://localhost:18081/api/auth/me",401,api);
  const web=run(process.execPath,[vite,"preview",frontend,"--outDir",join(__dirname,"web"),"--port","15173","--strictPort"],process.env);
  await wait(origin,200,web);
  await workflow();
}
function close(){ for(const child of children) if(child.exitCode===null)child.kill(); }
process.on("exit",close);
process.on("SIGINT",()=>process.exit(130));
test().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1;}).finally(close);
