const vm=require('vm'),fs=require('fs'),assert=require('assert/strict');
const S={selectedYear:2026,settings:{threshold:120000,reduction:3600,kup:300,ppkEmp:2,ppkEr:1.5},finance:{},years:{}};
const ctx={S,console,Date,Intl,F:n=>String(n),document:{getElementById(){return null},createElement(){return {}},head:{appendChild(){}}}};ctx.window=ctx;vm.createContext(ctx);
for(const f of ['v27ppk.js','v24raise.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const engine=ctx.mfPayroll66,A=ctx.mfRaise66,cfg=y=>({...S.settings,threshold:y===2027?80000:120000}),ref={regular:10000,fixed:500,emp:2,er:1.5};
const old=engine.gross(10500,0,2,1.5,0,cfg(2026)),actual=(y,m)=>y===2026&&m===0?{...old,actual:true,total:old.net}:null;
const C={ref,engine,cfg,actual,business:()=>({base:20000})},common={healthMode:'manual',regular:10000,fixed:500,extraFixed:0,oneOff:0,benefit:100,start:'2026-01',ppk:'salary',emp:2,er:1.5,annualRaise:0,inflation:3};
let before=JSON.stringify(S),r=A.calculate({...common,mode:'percent',value:10},C);
assert.equal(r.deltaGross,1000);assert.equal(r.pairs[0].a.net,old.net);assert.equal(r.first.key,'2026-02');assert.equal(r.first.a.g,11500);assert.equal(r.rolling.length,12);assert.equal(r.since.length,120);
assert.equal(r.annual[1].threshold,80000);assert.equal(r.annual[1].business,20000);
assert.equal(r.next12.benefits,1100);
let t=A.calculate({...common,mode:'netTarget',value:8000,start:'2027-01',ppk:'off'},C);
assert.ok(t.first.a.net>=7999.9&&t.first.a.net<=8001,JSON.stringify(t.first.a));assert.equal(t.first.a.pe,0);assert.ok(t.first.b.pe>0);
let h=A.calculate({...common,mode:'amount',value:500,historical:true},C);assert.ok(h.pairs[0].a.net>h.pairs[0].b.net);
let k=A.calculate({...common,mode:'amount',value:0,start:'2027-01'},C);assert.equal(k.next12.gain,0);
for(const [mode,value] of [['target',12000],['netDelta',500],['costTarget',15000]]){let x=A.calculate({...common,mode,value,start:'2027-01'},C);if(mode==='target')assert.equal(x.first.a.g,value);if(mode==='netDelta')assert.ok(Math.abs(x.first.delta-value)<1);if(mode==='costTarget')assert.ok(Math.abs(x.first.a.cost-value)<1)}
const auto={...common,healthMode:'auto',regular:7500,fixed:639.74,start:'2027-01',value:1000,mode:'amount',benefit:300};
let a=A.calculate(auto,C);assert.equal(a.first.b.g,8125);assert.equal(a.first.a.regular,8500);assert.equal(a.first.a.healthBonus,708.33);assert.equal(a.first.a.g,9208.33);assert.equal(a.next12.benefits,3600);assert.equal(a.first.a.net,engine.gross(9208.33,0,2,1.5,0,cfg(2027)).net);
let baseline=A.baselinePreview(a.d,C,a);assert.equal(baseline.regular,7500);assert.equal(baseline.healthBonus,625);assert.equal(baseline.g,8125);assert.equal(baseline.net,a.first.b.net);assert.equal(baseline.net,engine.gross(8125,0,2,1.5,0,cfg(2027)).net);let historical=A.calculate({...auto,start:'2026-01',historical:true},C),hb=A.baselinePreview(historical.d,C,historical);assert.equal(hb.g,8125);assert.equal(hb.observed,true);assert.equal(hb.net,engine.gross(8125,0,2,1.5,0,cfg(2026)).net);
let p=A.calculate({...auto,mode:'percent',value:10,annualRaise:10},C);assert.equal(p.first.a.regular,8250);assert.equal(p.first.a.healthBonus,687.5);assert.equal(p.since[12].a.regular,9075);assert.equal(p.since[12].a.healthBonus,756.25);
for(const [mode,value] of [['target',10000],['netTarget',7200],['netDelta',500],['costTarget',15000]]){let x=A.calculate({...auto,mode,value},C);assert.equal(x.first.a.healthBonus,Math.round(x.first.a.regular/12*100)/100);if(mode==='target')assert.ok(Math.abs(x.first.a.g-value)<.03);if(mode==='netTarget')assert.ok(Math.abs(x.first.a.net-value)<1);if(mode==='netDelta')assert.ok(Math.abs(x.first.delta-value)<1);if(mode==='costTarget')assert.ok(Math.abs(x.first.a.cost-value)<1)}
let oldDraft={...auto};delete oldDraft.healthMode;assert.equal(A.calculate(oldDraft,C).first.a.g,9208.33);assert.equal(oldDraft.fixed,639.74);
assert.equal(JSON.stringify(S),before,'pure calculation must not change actual data');
console.log('PASS remuneration six modes, preserved actuals, configured PIT, PPK, rolling years and pure simulation');
