import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const html=await readFile(new URL('../public/proyeccion-admin.html',import.meta.url),'utf8');
const helper=html.slice(html.indexOf('async function watchProjectionRefresh('),html.indexOf('// END WATCH PROJECTION REFRESH'));
const watch=new Function(helper+'\nreturn watchProjectionRefresh;')();
function mock(initial,states,submit){
 let time=0,idx=0,starts=0;const messages=[];
 return {args:{initial,start:async()=>{starts++;if(submit instanceof Error)throw submit;return submit},poll:async()=>{const x=states[Math.min(idx++,states.length-1)];if(x instanceof Error)throw x;return x},progress:x=>messages.push(x),sameCut:()=>true,
 sleep:async ms=>{time+=ms},now:()=>time,maxWaitMs:90000},messages,starts:()=>starts};
}
const old={status:'completed',job_id:'old'},running={status:'running',job_id:'new',totalStores:0},done={status:'completed',job_id:'new',finished_at:'2026-12-29T18:15:00Z'};
test('POST timeout and transient poll loss do not hide successful publication',async()=>{
 const f=mock(old,[old,running,new Error('stream timeout'),done],new Error('POST timeout'));
 assert.equal((await watch(f.args)).job_id,'new');assert.equal(f.starts(),1);
 assert.ok(f.messages.includes('Procesando fuentes certificadas…'));assert.ok(f.messages.includes('Reconectando al estado de actualización…'));
});
test('already-active job is attached without another POST',async()=>{
 const f=mock(running,[done],new Error('must not submit'));
 assert.equal((await watch(f.args)).job_id,'new');assert.equal(f.starts(),0);
});
test('a stale completed job is never reported as the newly requested refresh',async()=>{
 const f=mock(old,[old],new Error('HTTP 409'));
 await assert.rejects(watch(f.args),/HTTP 409/);assert.equal(f.starts(),1);
});
test('actual persisted failure is surfaced without duplicate retry',async()=>{
 const f=mock(old,[running,{status:'failed',job_id:'new',error:'SOURCES_CHANGED_DURING_REFRESH'}],null);
 await assert.rejects(watch(f.args),/SOURCES_CHANGED_DURING_REFRESH/);assert.equal(f.starts(),1);
});
test('expired job requires manual recovery; never posts again',async()=>{
 const f=mock(running,[{status:'expired',job_id:'new'}],null);
 await assert.rejects(watch(f.args),/expiró/);assert.equal(f.starts(),0);
});
test('queued job for a different cut does not wait on the wrong scope',async()=>{
 const f=mock(old,[old],{job_id:'different',week_start:'2026-12-21'});
 f.args.sameCut=x=>x.week_start!=='2026-12-21';
 await assert.rejects(watch(f.args),/otro corte/);assert.equal(f.starts(),1);
});
