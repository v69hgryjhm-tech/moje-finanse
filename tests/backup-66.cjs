const vm=require('vm'),fs=require('fs'),assert=require('assert/strict');
const source=fs.readFileSync('v66backup.js','utf8'),raw='{"selectedYear":2026,"years":{"2026":{"salary":[{"net":123.45}]}}}';
function run(storage,fail=false){const ctx={Date,JSON,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');storage.set(k,v)}},document:{}};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(source,ctx);return ctx.mfBackup66}
const main='moje-finanse-v14',key='moje-finanse-pre-5.11.0',m=new Map([[main,raw]]);
assert.equal(run(m).ok,true);assert.equal(JSON.parse(m.get(key)).raw,raw);assert.equal(m.get(main),raw);
const copy=m.get(key);m.set(main,'{"updated":true}');assert.equal(run(m).ok,true);assert.equal(m.get(key),copy);
const fail=new Map([[main,raw]]);assert.equal(run(fail,true).ok,false);assert.equal(fail.get(main),raw);
assert.equal(run(new Map([[main,'{expired']])).ok,false);
assert.equal(run(new Map()).ok,true);
assert.match(fs.readFileSync('index.html','utf8'),/v66backup\.js[^>]+><\/script><script src="v14a\.js/);
assert.match(fs.readFileSync('v14a.js','utf8'),/function save\(\)\{if\(window\.mfBackup66\?\.ok===false\)return/);
console.log('PASS exact pre-upgrade snapshot, persist once, invalid storage and quota protection');
