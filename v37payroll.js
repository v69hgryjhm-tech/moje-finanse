/* Moje Finanse 4.1 — pełne sterowanie kadrami, absencjami i dodatkami */
(function(){
'use strict';
const G=id=>document.getElementById(id),N=v=>+v||0,R2=v=>Math.round((N(v)+Number.EPSILON)*100)/100;
const PLN=v=>new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN',minimumFractionDigits:2,maximumFractionDigits:2}).format(N(v));
function daysInMonth(y,m){return new Date(y,m+1,0).getDate()}
function workdays(y,m){let n=0;for(let d=1;d<=daysInMonth(y,m);d++){let w=new Date(y,m,d,12).getDay();if(w!==0&&w!==6)n++}return n}
function ensure(){S.finance||={};S.finance.payrollControls||={};if(S.finance.payrollControls.healthBonusGross==null)S.finance.payrollControls.healthBonusGross=639.74;return S.finance.payrollControls}
const baseSal=typeof window.sal==='function'?window.sal:null;
const baseFg=typeof window.fg==='function'?window.fg:null;
let grossCache37=new Map();
function clearPayrollCache37(){grossCache37=new Map()}
function prevRows(y,m,count){let out=[];for(let k=1;k<=36&&out.length<count;k++){let d=new Date(y,m-k,1,12),yy=String(d.getFullYear()),mm=d.getMonth(),r=S.years?.[yy]?.salary?.[mm];if(r&&(N(r.net)+N(r.bonus)>0))out.push({y:d.getFullYear(),m:mm,r})}return out}
function grossSnapshot(y,m){let ck=String(y);if(grossCache37.has(ck))return N(grossCache37.get(ck)?.[m]?.g);let old=S.selectedYear,rows=[];try{S.selectedYear=y;window.mfTaxSync41?.(y);Y();rows=baseSal?baseSal().rows:[]}catch(e){rows=[]}finally{S.selectedYear=old;window.mfTaxSync41?.(old)}grossCache37.set(ck,rows);return N(rows?.[m]?.g)}
function vacationVariableDaily(y,m){let rows=prevRows(y,m,3),sum=0,days=0;rows.forEach(x=>{let v=N(x.r.variableGrossForVacation);if(v>0){sum+=v;days+=N(x.r.nominalWorkDays)||workdays(x.y,x.m)}});return days?R2(sum/days):0}
function l4Daily(y,m,pct){let rows=prevRows(y,m,12),sum=0,c=0;rows.forEach(x=>{let g=grossSnapshot(x.y,x.m);if(g>0){sum+=g;c++}});let avg=c?sum/c:0,base=avg*(1-.1371);return R2(base/30*(N(pct)||80)/100)}
function controls(y,i,row,sourceGross){
 let cfg=ensure(),wd=Math.max(1,N(row.nominalWorkDays)||workdays(y,i)),hours=Math.max(1,N(row.nominalHours)||wd*8),baseline=N(row.baseGross)||N(sourceGross),bonusGross=row.healthBonusGross==null?N(cfg.healthBonusGross)||639.74:N(row.healthBonusGross),bonusOn=row.healthBonusEligible!==false;
 let vac=Math.max(0,N(row.vacationDays)),sick=Math.max(0,N(row.sickDays)),sickWork=Math.max(0,N(row.sickWorkDays)||Math.min(sick,wd)),sickPct=row.sickPct==null?80:N(row.sickPct),care=Math.max(0,N(row.careDays)),carePct=row.carePct==null?80:N(row.carePct),unpaid=Math.max(0,N(row.unpaidDays));
 let regularBase=Math.max(0,baseline-(bonusOn?bonusGross:0)),regularDaily=regularBase/wd,hour=regularBase/hours,vacDaily=vacationVariableDaily(y,i),vacFullDaily=R2(baseline/wd+vacDaily),vacPay=R2(vacDaily*vac),sickDaily=l4Daily(y,i,sickPct),sickPay=R2(sickDaily*sick),careDaily=l4Daily(y,i,carePct),carePay=R2(careDaily*care),healthLoss=bonusOn?0:bonusGross,sickRegularLoss=R2(regularDaily*sickWork),careRegularLoss=R2(regularDaily*Math.min(care,wd)),unpaidLoss=R2(regularDaily*unpaid),ot50=R2(Math.max(0,N(row.overtime50))*hour*1.5),ot100=R2(Math.max(0,N(row.overtime100))*hour*2),night=R2(Math.max(0,N(row.nightHours))*Math.max(0,N(row.nightAddGross)));
 let modelGross=R2(Math.max(0,baseline-healthLoss-sickRegularLoss-careRegularLoss-unpaidLoss+sickPay+carePay+vacPay+ot50+ot100+night));
 return{wd,hours,baseline,bonusGross,bonusOn,vac,sick,sickWork,sickPct,care,carePct,unpaid,vacDaily,vacFullDaily,vacPay,sickDaily,sickPay,careDaily,carePay,regularDaily,healthLoss,sickRegularLoss,careRegularLoss,unpaidLoss,ot50,ot100,night,modelGross,delta:R2(modelGross-baseline)}
}
function sal41(){
 clearPayrollCache37();
 if(!baseSal)return{rows:[],avg:0,count:0,last:-1};
 let base=baseSal();grossCache37.set(String(S.selectedYear),base.rows);let cum=0,lastEmp=S.settings?.ppkEmp!=null?N(S.settings.ppkEmp):2,lastEr=S.settings?.ppkEr!=null?N(S.settings.ppkEr):1.5,yr=S.years?.[String(S.selectedYear)]?.salary||[];
 let prev=prevRows(S.selectedYear,0,1)[0],lastGross=prev?(N(prev.r.baseGross)||grossSnapshot(prev.y,prev.m)):0;
 let rows=base.rows.map((r,i)=>{
  let raw=yr[i]||{},actual=!!r.actual,emp=raw.ppkEmployeePct!=null?N(raw.ppkEmployeePct):lastEmp,er=raw.ppkEmployerPct!=null?N(raw.ppkEmployerPct):lastEr;
  if(actual){
   lastEmp=emp;lastEr=er;
   let observedGross=N(raw.baseGross)||N(r.g);
   if(observedGross>0)lastGross=observedGross;
   cum+=N(r.base);
   return{...r,payroll41:controls(S.selectedYear,i,raw,observedGross||r.g),forecastGrossSource:'actual'};
  }
  let forecastBaseline=N(raw.baseGross)||lastGross||N(r.g);
  let ctl=controls(S.selectedYear,i,raw,forecastBaseline);
  let p=baseFg?baseFg(ctl.modelGross,cum,emp,er,i):r;
  let out={...r,...p,total:N(p.net),n:N(p.net),b:0,actual:false,y:cum+N(p.base),i,payroll41:ctl,forecastGrossSource:N(raw.baseGross)>0?'manual':'lastKnownGross'};
  cum+=N(p.base);
  if(N(raw.baseGross)>0)lastGross=N(raw.baseGross);
  return out;
 });
 let actualRows=rows.filter(x=>x.actual);
 return{rows,avg:actualRows.length?actualRows.reduce((a,r)=>a+N(r.total),0)/actualRows.length:0,count:actualRows.length,last:Math.max(-1,...rows.map((r,i)=>r.actual?i:-1))}
}
function warn(ctl){let a=[];if(ctl.sickWork+ctl.care+ctl.unpaid>ctl.wd)a.push('L4 robocze + opieka + bezpłatne przekraczają liczbę dni roboczych.');if(ctl.vac>0&&!ctl.vacDaily)a.push('Brak wpisanych zmiennych składników z poprzednich 3 miesięcy — dodatek urlopowy = 0.');return a}
function render(preset){if(typeof S==='undefined')return;ensure();let yr=S.years?.[String(S.selectedYear)];if(!yr?.salary)return;let p=preset||sal41(),cards=[...document.querySelectorAll('#months .month')];cards.forEach((card,i)=>{let r=yr.salary[i]||{},row=p.rows[i]||{},ctl=row.payroll41||controls(S.selectedYear,i,r,row.g||0),box=card.querySelector('.payrollCtl37');if(!box){box=document.createElement('div');box.className='payrollCtl37';card.appendChild(box)}let fact=!!row.actual,w=warn(ctl);let head=card.querySelector('.mh>div');if(head&&!head.querySelector('.collapseSalary45')){let b=document.createElement('button');b.className='lock collapseSalary45';b.type='button';b.onclick=()=>toggleSalaryMonth45(i);head.appendChild(b)}let compact=card.querySelector('.salaryCompact45');if(!compact){compact=document.createElement('div');compact.className='salaryCompact45';card.querySelector('.mh')?.insertAdjacentElement('afterend',compact)}card.classList.toggle('salaryCollapsed45',!!r.uiCollapsed);let cb=card.querySelector('.collapseSalary45');if(cb)cb.textContent=r.uiCollapsed?'▾ Rozwiń':'▴ Zwiń';if(compact)compact.innerHTML='<span>NETTO <b>'+PLN(row.total)+'</b></span><span>BRUTTO <b>'+PLN(row.g)+'</b></span><span>'+(row.actual?'FAKT':'PROGNOZA')+'</span>';box.innerHTML=`<div class="payCtlHead37"><b>Kadry / absencje / dodatki</b><span>${fact?'FAKT — netto nie jest nadpisywane':'STERUJE PROGNOZĄ'}</span></div><div class="payCtlGrid37"><label>Normalne brutto miesiąca<input id="bg37_${i}" type="number" step="0.01" value="${r.baseGross??''}" placeholder="auto z historii"></label><label class="check37"><input type="checkbox" id="hb37_${i}" ${ctl.bonusOn?'checked':''}> Premia zdrowotna należna</label><label>Premia zdrowotna brutto<input id="hbg37_${i}" type="number" step="0.01" value="${ctl.bonusGross.toFixed(2)}"></label><label>Dni robocze<input id="wd37_${i}" type="number" min="1" value="${ctl.wd}"></label><label>Godziny nominalne<input id="nh37_${i}" type="number" step="0.5" value="${ctl.hours}"></label><label>Zmienne do urlopu brutto<input id="vg37_${i}" type="number" step="0.01" value="${r.variableGrossForVacation??''}" placeholder="premie/nadgodziny"></label><label>Dni urlopu<input id="vac37_${i}" type="number" step="0.5" min="0" value="${ctl.vac}"></label><label>L4 — dni kalendarzowe<input id="sick37_${i}" type="number" step="0.5" min="0" value="${ctl.sick}"></label><label>L4 — dni robocze<input id="sw37_${i}" type="number" step="0.5" min="0" value="${ctl.sickWork}"></label><label>L4 % podstawy<input id="sp37_${i}" type="number" min="0" max="100" value="${ctl.sickPct}"></label><label>Opieka — dni<input id="care37_${i}" type="number" step="0.5" min="0" value="${ctl.care}"></label><label>Opieka %<input id="cp37_${i}" type="number" min="0" max="100" value="${ctl.carePct}"></label><label>Urlop bezpłatny — dni<input id="up37_${i}" type="number" step="0.5" min="0" value="${ctl.unpaid}"></label><label>Nadgodziny 50% — h<input id="ot5037_${i}" type="number" step="0.5" min="0" value="${N(r.overtime50)}"></label><label>Nadgodziny 100% — h<input id="ot10037_${i}" type="number" step="0.5" min="0" value="${N(r.overtime100)}"></label><label>Godziny nocne<input id="night37_${i}" type="number" step="0.5" min="0" value="${N(r.nightHours)}"></label><label>Dodatek nocny brutto / h<input id="nightAdd37_${i}" type="number" step="0.01" min="0" value="${N(r.nightAddGross)}"></label></div><div class="payCtlStats37"><span>Urlop — pełne brutto est.: <b>${PLN(ctl.vacFullDaily)}/dzień</b></span><span>Urlop — zmienne z 3 mies.: <b>${PLN(ctl.vacDaily)}/dzień</b></span><span>Dodatek urlopowy: <b>${PLN(ctl.vacPay)}</b></span><span>L4 ${ctl.sickPct}%: <b>${PLN(ctl.sickDaily)}/dzień</b></span><span>L4 razem: <b>${PLN(ctl.sickPay)}</b></span><span>Opieka: <b>${PLN(ctl.carePay)}</b></span><span>Utrata zwykłego wyn.: <b class="red">−${PLN(ctl.sickRegularLoss+ctl.careRegularLoss+ctl.unpaidLoss)}</b></span><span>Nadgodziny: <b>${PLN(ctl.ot50+ctl.ot100)}</b></span><span>Nocne: <b>${PLN(ctl.night)}</b></span><span>Premia zdrowotna: <b>${ctl.bonusOn?PLN(ctl.bonusGross):'<span class="red">utracona −'+PLN(ctl.bonusGross)+'</span>'}</b></span><span>Brutto bazowe: <b>${PLN(ctl.baseline)}</b></span><span>Brutto po korektach: <b>${PLN(ctl.modelGross)}</b></span><span>Prognozowane netto: <b class="green">${PLN(row.net)}</b></span><span>Źródło prognozy brutto: <b>${row.actual?'faktyczne netto → brutto':row.forecastGrossSource==='manual'?'wpisane brutto':'ostatnie znane brutto'}</b></span></div>${w.map(x=>`<div class="payWarn41">⚠ ${x}</div>`).join('')}<div class="actions"><button class="btn" onclick="copyPayroll37(${i})">Kopiuj z poprzedniego</button><button class="btn primary" onclick="savePayroll37(${i})">Zapisz i przelicz</button></div><small class="muted">Faktyczne netto z paska ma zawsze pierwszeństwo. Pola kadrowe sterują prognozą i budują historię do kolejnych wyliczeń.</small>`;});}
function renderSalaryLocal37(){
 clearPayrollCache37();
 let p=null,extended=true;
 try{p=sal41()}catch(e){
  extended=false;
  console.error('Etat local calc',e);
  try{p=baseSal?baseSal():null}catch(e2){console.error('Etat fallback calc',e2)}
 }
 if(!p?.rows?.length){
  try{
   if(typeof months==='function')months(baseSal?baseSal():sal());
  }catch(e){console.error('Etat emergency months',e)}
  return
 }
 try{window.renderSalary27?.(p)}catch(e){
  console.error('Etat local 27',e);
  try{if(typeof months==='function')months(p)}catch(e2){console.error('Etat fallback months',e2)}
 }
 try{window.renderSalary23?.(p)}catch(e){console.error('Etat local 23',e)}
 try{window.renderRaise24?.(p)}catch(e){console.error('Etat local 24',e)}
 if(extended)try{render(p)}catch(e){console.error('Etat local payroll',e)}
 try{window.renderSalaryPeriod61?.(p)}catch(e){console.error('Etat okres pracy',e)}
}
window.renderSalaryLocal37=renderSalaryLocal37;
window.toggleSalaryMonth45=function(i){let r=Y().salary[i];r.uiCollapsed=!r.uiCollapsed;save();let card=document.querySelectorAll('#months .month')[i];if(card){card.classList.toggle('salaryCollapsed45',!!r.uiCollapsed);let cb=card.querySelector('.collapseSalary45');if(cb)cb.textContent=r.uiCollapsed?'▾ Rozwiń':'▴ Zwiń'}else renderSalaryLocal37()};
window.sal=sal41;
window.savePayroll37=function(i){let r=Y().salary[i],c=ensure(),val=id=>G(id)?.value;r.baseGross=val('bg37_'+i)===''?null:N(val('bg37_'+i));r.healthBonusEligible=!!G('hb37_'+i)?.checked;r.healthBonusGross=N(val('hbg37_'+i))||639.74;r.nominalWorkDays=Math.max(1,N(val('wd37_'+i))||workdays(S.selectedYear,i));r.nominalHours=Math.max(1,N(val('nh37_'+i))||r.nominalWorkDays*8);r.variableGrossForVacation=val('vg37_'+i)===''?null:N(val('vg37_'+i));r.vacationDays=Math.max(0,N(val('vac37_'+i)));r.sickDays=Math.max(0,N(val('sick37_'+i)));r.sickWorkDays=Math.max(0,N(val('sw37_'+i)));r.sickPct=Math.max(0,Math.min(100,N(val('sp37_'+i))||80));r.careDays=Math.max(0,N(val('care37_'+i)));r.carePct=Math.max(0,Math.min(100,N(val('cp37_'+i))||80));r.unpaidDays=Math.max(0,N(val('up37_'+i)));r.overtime50=Math.max(0,N(val('ot5037_'+i)));r.overtime100=Math.max(0,N(val('ot10037_'+i)));r.nightHours=Math.max(0,N(val('night37_'+i)));r.nightAddGross=Math.max(0,N(val('nightAdd37_'+i)));c.healthBonusGross=r.healthBonusGross;save();renderSalaryLocal37()};
window.copyPayroll37=function(i){if(i<=0)return alert('Brak poprzedniego miesiąca w tym roku.');let a=Y().salary[i-1],b=Y().salary[i];['baseGross','healthBonusEligible','healthBonusGross','nominalWorkDays','nominalHours','nightAddGross','ppkEmployeePct','ppkEmployerPct'].forEach(k=>{if(a[k]!=null)b[k]=a[k]});save();renderSalaryLocal37()};
window.renderPayroll37=render;
const oldRender=window.render;if(typeof oldRender==='function'&&!oldRender.__pay41){let fn=function(){oldRender();render()};fn.__pay41=true;window.render=fn}
const oldShow=window.show;if(typeof oldShow==='function'&&!oldShow.__pay41){let fn=function(v){oldShow(v);if(v==='salary')render()};fn.__pay41=true;window.show=fn}
let style=document.createElement('style');style.textContent=`#months.months{grid-template-columns:1fr!important}.payrollCtl37{margin-top:12px;padding-top:12px;border-top:1px solid #e4e9f0}.payCtlHead37{display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:8px}.payCtlHead37 span{font-size:11px;color:#73819a;font-weight:700}.payCtlGrid37{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.payCtlGrid37 label{font-size:11px;color:#68778f}.payCtlGrid37 input{width:100%;margin-top:4px;box-sizing:border-box}.payCtlGrid37 .check37{display:flex;align-items:center;gap:7px;background:#f6f8fb;border-radius:10px;padding:10px;color:#24324a}.payCtlGrid37 .check37 input{width:auto;margin:0}.payCtlStats37{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0;font-size:11px;color:#65728a}.payCtlStats37 span{background:#f7f9fc;padding:8px 10px;border-radius:9px}.payWarn41{margin:8px 0;padding:8px 10px;border-radius:9px;background:#fff4dd;color:#805d17;font-size:11px}.salaryCompact45{display:none;align-items:center;gap:14px;flex-wrap:wrap;padding:9px 0 2px;font-size:11px;color:#6d7990}.salaryCompact45 b{color:#1f2d43}.salaryCollapsed45 .salaryCompact45{display:flex}.salaryCollapsed45>.fields,.salaryCollapsed45>.ppkApplied27,.salaryCollapsed45>small,.salaryCollapsed45>.actions,.salaryCollapsed45>.payrollCtl37{display:none!important}#salary #months{grid-template-columns:1fr!important}.salaryMonthSingle46{width:100%}@media(max-width:700px){.payCtlGrid37{grid-template-columns:repeat(2,minmax(0,1fr))}.payCtlStats37{grid-template-columns:1fr}}`;document.head.appendChild(style);

})();