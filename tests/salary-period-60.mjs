import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src=fs.readFileSync('v60salaryperiod.js','utf8');
const html=fs.readFileSync('index.html','utf8');
new Function(src);

const blank=()=>Array.from({length:12},()=>({net:null,bonus:null,locked:true}));
const years={
  2026:{salary:blank()},
  2027:{salary:blank()}
};
// Stara informacja o miesiącu pracy nie może zmienić roku wpisania.
years[2027].salary[0]={net:7000,bonus:0,locked:true,workMonth:'2026-12'};
years[2026].salary[11]={net:4000,bonus:0,locked:true,workMonth:'2026-11'};

let ready=null,saves=0;
const ctx={
  console,Intl,Date,
  S:{selectedYear:2026,years,finance:{}},
  save(){saves++},
  Y(){return ctx.S.years[String(ctx.S.selectedYear)]},
  sal(){
    const rows=ctx.S.years[String(ctx.S.selectedYear)].salary.map((r,i)=>({
      total:(+r.net||0)+(+r.bonus||0),
      actual:((+r.net||0)+(+r.bonus||0))>0,
      i
    }));
    return{rows};
  },
  document:{
    getElementById(){return null},
    querySelectorAll(){return[]},
    createElement(){return {style:{},appendChild(){}}},
    head:{appendChild(){}}
  },
  addEventListener(name,fn){if(name==='finance-modules-ready')ready=fn}
};
ctx.window=ctx;
vm.createContext(ctx);
vm.runInContext(src,ctx);

assert.ok(ready,'Brak inicjalizacji warstwy okresu pracy');
ready();

assert.equal(ctx.mfSalaryPeriod61.defaultWorkKey(2027,0),'2027-01');
assert.equal(years[2027].salary[0].workMonth,'2026-12','Historyczna informacja pozostaje bez zmian');
assert.equal(saves,0,'Odczyt nie może zapisywać migracji');

const dec=ctx.mfSalaryPeriod61.salaryForWork('2026-12');
assert.equal(dec.paymentKey,'2026-12');
assert.equal(dec.workKey,'2026-12');
assert.equal(dec.result.total,4000);
assert.equal(dec.result.actual,true);

const sum2026=ctx.mfSalaryPeriod61.workSummary(2026);
assert.equal(sum2026.rows[11].paymentKey,'2026-12');
assert.equal(sum2026.rows[11].actual,true);
assert.equal(sum2026.rows[11].total,4000);
assert.equal(sum2026.total,4000);
const sum2027=ctx.mfSalaryPeriod61.workSummary(2027);
assert.equal(sum2027.rows[0].paymentKey,'2027-01');
assert.equal(sum2027.total,7000);
assert.equal(ctx.S.selectedYear,2026);
assert.equal(years[2026].salary[11].net,4000);
assert.equal(years[2027].salary[0].net,7000);
assert.equal(saves,0);

assert.match(html,/v60salaryperiod\.js\?v=\d+/);
console.log('PASS — wypłaty są przypisane do roku i miesiąca wpisania bez migracji danych.');
