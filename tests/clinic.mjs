import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import worker from '../worker.mjs';
const origin = 'https://drchhuang.com';
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');
db.exec(readFileSync('sql/clinic.sql','utf8'));
const env = {CLINIC_DB:{prepare:sql=>({bind:(...args)=>({run:()=>db.prepare(sql).run(...args)})})}};
const weekly = () => db.prepare(readFileSync('sql/weekly.sql','utf8')).get();
const logs = [];
const log = console.log;
console.log = v => logs.push(v);
const send = async (overrides={},method='POST') => {
  const request = new Request(origin+'/clinic-event',{method,headers:{
    Origin:origin,'User-Agent':'Mozilla/5.0','X-Clinic-Action':'line','X-Clinic-Source':'google',
    'X-Clinic-Article':'thread-lift',...overrides}});
  return (await worker.fetch(request,env)).status;
};
for(const action of ['line','station','banqiao','yonghe','xinzhuang','view','email']){
  assert.equal(await send({'X-Clinic-Action':action}),204);
  assert.equal(logs.at(-1).action,action);
}
assert.equal(await send({Origin:'https://example.com'}),403);
assert.equal(await send({'X-Clinic-Article':'private'}),400);
assert.equal(await send({},'GET'),405);
await send({'User-Agent':'Googlebot'});
assert.equal(logs.length,7);
await send({'X-Clinic-Mode':'test'});
assert.equal(logs.at(-1).message,'clinic_test');
assert.equal(await worker.fetch(new Request(origin+'/other'),{ASSETS:{fetch:()=>42}}),42);
const script=name=>readFileSync('drchhuang-venus-v2/'+name+'.js','utf8');
let saved,listener,posts=[];
function visit(path,referrer,search=''){
  const context={URL,URLSearchParams,window:{},location:{pathname:path,origin,search},
    document:{referrer,querySelector:()=>({addEventListener:(_,fn)=>listener=fn})},
    sessionStorage:{getItem:()=>saved,setItem:(_,v)=>saved=v},
    navigator:{},fetch:async(url,opts)=>posts.push(opts.headers)};
  vm.runInNewContext(script('clinic-source'),context);
  if(path==='/') vm.runInNewContext(script('clinic'),context);
  return context.window.clinicSource;
}
visit('/articles/jowls/','https://chatgpt.com/?private');
visit('/',origin+'/articles/jowls/');
listener({isTrusted:true,target:{closest:()=>({dataset:{clinic:'email'}})}});
assert.equal(posts[0]['X-Clinic-Source'],'ai');
assert.equal(posts[0]['X-Clinic-Article'],'jowls');
assert.equal(posts[0]['X-Clinic-Action'],'email');
assert(!saved.includes('private'));
assert.equal(visit('/','').article,'none');
assert.equal(visit('/','https://www.google.com.tw/').source,'google');
assert(visit('/','', '?clinic_test=1').test);
assert(visit('/articles/jowls/',origin+'/').test);
assert(visit('/','').test);
assert.equal(visit('/','', '?clinic_test=0').test,false);
assert.equal(weekly().line_clicks,1);
const click = () => listener({isTrusted:true,target:{closest:()=>({dataset:{clinic:'line'}})}});
click();
click();
for (const headers of posts.slice(-3)) await send(headers);
assert.equal(weekly().views,2);
assert.equal(weekly().line_clicks,3);
assert.equal(weekly().clicked_views,1);
assert.equal(weekly().ctr_pct,50);
console.log=log;
log('Worker and browser event tests passed');

// Every listed article must survive the trip to the home page and LINE.
const listing = readFileSync('drchhuang-venus-v2/articles/index.html','utf8');
const items = JSON.parse(listing.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1]).mainEntity.itemListElement;
const cards = [...listing.matchAll(/<a class="story" href="([^"]+)"><h2>(.*?)<\/h2>/g)];
assert(cards.length > 0);
assert.equal(items.length,cards.length);
for (const [i,[,path,title]] of cards.entries()) {
  const slug = path.split('/')[2];
  assert.deepEqual(items[i],{'@type':'ListItem',position:i+1,url:origin+path,name:title});
  visit(path, 'https://www.google.com/');
  visit('/',origin+path);
  listener({isTrusted:true,target:{closest:()=>({dataset:{clinic:'line'}})}});
  const headers = posts.at(-1);
  assert.equal(headers['X-Clinic-Article'],slug);
  console.log = v => logs.push(v);
  try { assert.equal(await send(headers),204); } finally { console.log=log; }
  assert.equal(logs.at(-1).article,slug);
  assert.equal(logs.at(-1).action,'line');
}
log('Article list and attribution verified: '+cards.length);
for (const platform of ['chatgpt','claude','gemini','perplexity','copilot','grok']) {
  visit('/articles/harmonyca/','', '?utm_source='+platform+'&private=secret');
  visit('/',origin+'/articles/harmonyca/');
  listener({isTrusted:true,target:{closest:()=>({dataset:{clinic:'line'}})}});
  assert(!saved.includes('secret'));
  console.log = v => logs.push(v);
  try { assert.equal(await send(posts.at(-1)),204); } finally { console.log=log; }
  assert.deepEqual(logs.at(-1),{message:'clinic_event',source:'ai',platform,article:'harmonyca',action:'line'});
}
assert.equal(visit('/','https://chatgpt.com/').platform,'chatgpt');
assert.equal(visit('/','https://chatgpt.com.example.org/').platform,'unknown');
assert.equal(await send({'X-Clinic-Platform':'secret'}),400);
assert.equal(await send({'X-Clinic-Platform':'claude'}),400);
import { topics } from '../topics.mjs';
for (const [keys,,path] of topics) {
  for (const key of keys) {
    const response = await worker.fetch(new Request(origin+'/agent-topic?q='+encodeURIComponent(key)));
    assert.equal(response.status,200);
    assert((await response.text()).includes(origin+path));
    assert.equal(response.headers.get('X-Robots-Tag'),'noindex');
  }
}
assert.equal((await worker.fetch(new Request(origin+'/agent-topic?q=unknown'))).status,404);

const about = await worker.fetch(new Request(origin+'/about?ref=test'));
assert.equal(about.status,301);
assert.equal(about.headers.get('Location'),origin+'/about/?ref=test');
