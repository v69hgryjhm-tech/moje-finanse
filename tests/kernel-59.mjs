import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src=fs.readFileSync('v59kernel.js','utf8');
const html=fs.readFileSync('index.html','utf8');
new Function(src);

let ready=null, salary=0, raises=0, accounting=0, business=0, loans=0, legacy=0, forecast=0;
const release=html.match(/window\.MF_VERSION='(\d+\.\d+\.\d+)'/)?.[1];
const years=Object.fromEntries(['yearNavHome','yearNavSalary','yearNavRaises','yearNavCompany'].map(id=>[id,{}]));
const mk=()=>({classList:{toggle(){},contains(){return false}},dataset:{}});
const ctx={
 MF_VERSION:release,console,performance:{now:()=>0},scrollTo(){},
 document:{
  title:'',
  documentElement:{dataset:{}},
  querySelector(sel){if(sel==='.view.active')return{id:'home'};if(sel==='.top small')return{innerHTML:''};return null},
  querySelectorAll(){return [mk(),mk()]},
  getElementById(id){return years[id]||null}
 },
 S:{selectedYear:2026},
 render(){legacy++;ctx.document.documentElement.dataset.appVersion='old'},show(){},
 renderSalaryLocal37(){salary++},
 renderRaise24(){raises++},
 renderForecast26(){forecast++},
 renderAccounting50(){accounting++},
 renderBusinessPlus44(){business++},
 loans(){loans++},
 addEventListener(name,fn){if(name==='finance-modules-ready')ready=fn}
};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext(src,ctx);
assert.ok(ready,'Kernel nie instaluje się po finance-modules-ready');
ready();

ctx.show('salary');assert.equal(salary,1);assert.equal(raises,0);assert.equal(legacy,0);
ctx.show('raises');assert.equal(raises,1);assert.equal(salary,1);assert.equal(legacy,0);
ctx.show('accounting');assert.equal(accounting,1);assert.equal(legacy,0);
ctx.show('businessplus');assert.equal(business,1);assert.equal(legacy,0);
ctx.show('loans');assert.equal(loans,1);assert.equal(legacy,0);
ctx.mfKernel59.renderLegacyHome();assert.equal(legacy,1);assert.equal(forecast,1,'Legacy Start musi odtworzyć nowy wykres forecastu');

ctx.show('home');assert.equal(ctx.document.documentElement.dataset.appVersion,release);
ctx.S.selectedYear=2027;ctx.show('salary');assert.equal(years.yearNavSalary.textContent,2027);
assert.match(html,/v59kernel\.js\?v=\d+/);
assert.doesNotMatch(html,/v58performance\.js/);
assert.ok(release);
assert.ok(!fs.readFileSync('v14b2.js','utf8').trimEnd().endsWith('render();'),'v14b2 nadal robi wczesny render');

console.log('PASS — 5.8: centralny kernel renderuje tylko aktywny widok, v58 jest odpięty, a wczesny render usunięty.');
