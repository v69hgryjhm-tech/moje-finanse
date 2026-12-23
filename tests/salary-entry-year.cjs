const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
// Synthetic data includes legacy workMonth metadata. It must remain stored but must not move any salary.
const pln=n=>new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'}).format(n);
function run(){
 const withNextYear=true;
 const el=()=>({innerHTML:'',textContent:'',style:{},querySelector:()=>null,appendChild(){},append(){},insertAdjacentElement(){},classList:{add(){},remove(){}},parentElement:{querySelector:()=>null},previousElementSibling:{},closest:()=>null});
 const nodes=new Map();
 const document={head:el(),getElementById:id=>{if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)},querySelector:()=>null,createElement:el};
 const years={2025:{salary:Array.from({length:12},()=>({})),company:Array.from({length:12},()=>({}))},2026:{salary:Array.from({length:12},(_,i)=>({net:null,bonus:null,locked:true,workMonth:i===0?'2025-12':'2026-'+String(i).padStart(2,'0')})),company:Array.from({length:12},()=>({}))}};
 Object.assign(years[2026].salary[0],{net:5000,ppkEmployeePct:4,ppkEmployerPct:1.5});
 Object.assign(years[2026].salary[10],{net:3210.45,ppkEmployeePct:4,ppkEmployerPct:1.5});
 Object.assign(years[2026].salary[11],{net:8765,ppkEmployeePct:4,ppkEmployerPct:1.5});
 if(withNextYear)years[2027]={salary:Array.from({length:12},(_,i)=>({net:i===0?7788:null,workMonth:i===0?'2026-12':undefined})),company:Array.from({length:12},()=>({}))};
 const state={selectedYear:2026,years,loans:[],finance:{payrollProfile202607:true},settings:{kup:300}};
 const storage=new Map([['moje-finanse-v14',JSON.stringify(state)]]);
 const ctx=vm.createContext({document,console,Intl,Date,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},addEventListener(){}});ctx.window=ctx;
 const read=file=>vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
 read('v14a.js');read('v27ppk.js');read('v37payroll.js');read('v60salaryperiod.js');read('v26forecast.js');
 const before=vm.runInContext('JSON.stringify(S.years["2026"].salary)',ctx),ppk=vm.runInContext('JSON.stringify(sal().rows.map(r=>[r.pe,r.er,r.ppkEmpPct,r.ppkErPct]))',ctx);
 const render=()=>{ctx.renderForecast26();return [...nodes.get('earningsChart').innerHTML.matchAll(/aria-label="([^"]+): etat netto ([^"]+?) — (wpisane|prognoza),/g)].map(m=>[m[1],m[2],m[3]])};
 const chart=render();const result={chart,net:nodes.get('netTile').textContent};
 console.log('Chart',chart[0],chart[10],chart[11],result.net);
 assert.deepEqual(chart[0],['Sty',pln(5000),'wpisane']);assert.deepEqual(chart[10],['Lis',pln(3210.45),'wpisane']);assert.deepEqual(chart[11],['Gru',pln(8765),'wpisane']);assert.equal(result.net,pln(16975.45));
 assert.equal(vm.runInContext('JSON.stringify(S.years["2026"].salary)',ctx),before);
 assert.equal(vm.runInContext('JSON.stringify(sal().rows.map(r=>[r.pe,r.er,r.ppkEmpPct,r.ppkErPct]))',ctx),ppk);
 assert.equal(vm.runInContext('S.selectedYear',ctx),2026);
 if(withNextYear){vm.runInContext('S.selectedYear=2027',ctx);const next=render();assert.deepEqual(next[0],['Sty',pln(7788),'wpisane']);assert.equal(nodes.get('netTile').textContent,pln(7788));}
 const saved=JSON.parse(storage.get('moje-finanse-v14'));assert.equal(saved.years[2026].salary[11].net,8765);assert.equal(saved.years[2026].salary[11].workMonth,'2026-11');
}
run();
console.log('PASS chart, year separation, PPK and stored salary unchanged');
