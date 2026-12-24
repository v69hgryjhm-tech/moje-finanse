// Optional real browser integration test. Runs in CI with Playwright installed.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json'};
const server=http.createServer((req,res)=>{const pathname=new URL(req.url,'http://localhost').pathname;const f=path.join(root,pathname==='/'?'index.html':pathname);if(!f.startsWith(root)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}res.setHeader('content-type',types[path.extname(f)]||'text/plain');res.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({headless:true});try{
 const p=await b.newPage({viewport:{width:1250,height:950}}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 const raw=JSON.stringify({selectedYear:2026,years:{2026:{salary:Array.from({length:12},(_,i)=>({net:i<11?5000+i*10:null,bonus:i===10?200:null,baseGross:i<11?7500:null,ppkEmployeePct:2,ppkEmployerPct:1.5,locked:true})),company:Array.from({length:12},()=>({}))}},loans:[{name:'Synthetic loan',balance:10000,originalBalance:10000,payment:250,rate:8,loanType:'interest',asOfDate:'2026-12-01',dueDay:27,months:60,history:[]}],finance:{informalDebts:[{name:'Synthetic private',amount:1000,payments:[]}]},settings:{threshold:120000,reduction:3600,kup:300,ppkEmp:2,ppkEr:1.5}});
 await p.addInitScript(raw=>{if(!localStorage.getItem('moje-finanse-v14'))localStorage.setItem('moje-finanse-v14',raw)},raw);
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');await p.locator('html.app-ready').waitFor({timeout:30000});
 assert.equal(await p.title(),'Moje Finanse 5.11.0');assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('moje-finanse-pre-5.11.0')).raw),raw);
 const salaryBefore=await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('moje-finanse-v14')).years['2026'].salary));
 await p.locator('button[data-v="salary"]').click();await p.locator('#salaryRaise24').waitFor();await p.locator('#salaryRaise24 button').first().click();await p.locator('#r66result .r66tile').first().waitFor();
 await p.locator('#r66mode').selectOption('netTarget');await p.locator('#r66value').fill('7200');await p.locator('#r66value').dispatchEvent('change');const target=await p.locator('#r66result .r66tile').nth(1).locator('b').textContent();assert.ok(Math.abs(Number(target.replace(/[^0-9,]/g,'').replace(',','.'))-7200)<1,target);
 await p.locator('#salaryRaise24').getByRole('button',{name:'Etat + JDG',exact:true}).click();await p.locator('#r66result .r66table').waitFor();
 await p.locator('#salaryRaise24').getByRole('button',{name:'Wieloletnia prognoza',exact:true}).click();await p.locator('#r66result .d65plot polyline').first().waitFor();await p.locator('#r66result [data-d65-range="12"]').click();
 await p.locator('#salaryRaise24').getByRole('button',{name:'Historia',exact:true}).click();assert.ok(await p.locator('#r66result .r66tile').count()>=5);
 await p.locator('button[data-v="loans"]').click();await p.locator('#debtBody').getByRole('button',{name:'Prognozy',exact:true}).click();await p.locator('#debtBody .d65plot').first().waitFor();
 await p.locator('button[data-v="businessplus"]').click();await p.locator('#businessPlusBody').waitFor();
 await p.locator('button[data-v="home"]').click();assert.ok((await p.locator('#netTile').textContent()).includes('zł'));
 const salaryAfter=await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('moje-finanse-v14')).years['2026'].salary));assert.equal(salaryAfter,salaryBefore);
 assert.deepEqual(errors,[]);console.log('PASS real browser: snapshot, salary target, tabs, chart, debt, business, immutable salary entries');
 }finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exit(1)});
