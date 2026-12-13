import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import worker from '../worker.mjs';
const origin = 'https://drchhuang.com';
const logs = [];
const log = console.log;
console.log = v => logs.push(v);
const send = async (overrides={},method='POST') => {
  const request = new Request(origin+'/clinic-event',{method,headers:{
    Origin:origin,'User-Agent':'Mozilla/5.0','X-Clinic-Action':'line','X-Clinic-Source':'google',
    'X-Clinic-Article':'thread-lift',...overrides}});
  return (await worker.fetch(request)).status;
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
console.log=log;
log('Worker and browser event tests passed');
