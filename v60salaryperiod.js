/* Moje Finanse 5.8.2 — okres pracy vs miesiąc wypłaty */
(function(){
'use strict';
const N=v=>+v||0;
function key(y,m){let d=new Date(y,m,1,12);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
function parse(k){let [y,m]=String(k||'').split('-').map(Number);return{y:y||new Date().getFullYear(),m:Math.max(0,(m||1)-1)}}
function payKey(y,i){return key(y,i)}
function defaultWorkKey(y,i){return key(y,i)}
function workKeyForRow(y,i,row){return key(y,i)}
function ensureAll(){
 if(typeof S==='undefined')return;let changed=false;
 Object.keys(S.years||{}).forEach(yy=>{
  const y=+yy,rows=S.years[yy]?.salary||[];
  rows.forEach((r,i)=>{if(r&&r.workMonth==null){r.workMonth=defaultWorkKey(y,i);changed=true}})
 });
 if(changed)try{save()}catch{}
}
function findPaymentForWork(workKey){
 const out=[];
 Object.keys(S.years||{}).sort().forEach(yy=>{
  const y=+yy,rows=S.years[yy]?.salary||[];
  rows.forEach((r,i)=>{if(workKeyForRow(y,i,r)===workKey)out.push({paymentKey:payKey(y,i),workKey,row:r,y,i})})
 });
 return out
}
function salaryResultForPayment(paymentKey){
 const {y,m}=parse(paymentKey),old=S.selectedYear;
 try{S.selectedYear=y;window.mfTaxSync41?.(y);Y();return window.sal?.().rows?.[m]||null}
 catch{return null}
 finally{S.selectedYear=old;window.mfTaxSync41?.(old)}
}
function salaryForWork(workKey){
 const hits=findPaymentForWork(workKey);
 if(!hits.length)return null;
 const x=hits[hits.length-1],result=salaryResultForPayment(x.paymentKey);
 return{...x,result}
}
function actualWorkYear(y,preset){
 const old=S.selectedYear;
 try{S.selectedYear=y;window.mfTaxSync41?.(y);const raw=Y().salary||[],results=preset?.rows||sal().rows||[];
 return Array.from({length:12},(_,m)=>{const k=key(y,m),result=results[m]||null;return{workKey:k,paymentKey:k,row:raw[m]||null,result,actual:!!result?.actual,total:N(result?.total)}})
 }finally{S.selectedYear=old;window.mfTaxSync41?.(old)}
}
function workSummary(y,preset){
 const rows=actualWorkYear(y,preset),actual=rows.filter(x=>x.actual),forecast=rows.filter(x=>!x.actual);
 const sum=(arr,key)=>arr.reduce((a,x)=>a+N(x.result?.[key]),0);
 return{
  rows,actual,forecast,
  total:actual.reduce((a,x)=>a+N(x.total),0),
  forecastTotal:forecast.reduce((a,x)=>a+N(x.total),0),
  yearTotal:rows.reduce((a,x)=>a+N(x.total),0),
  gross:sum(actual,'g'),
  forecastGross:sum(forecast,'g'),
  yearGross:sum(rows,'g'),
  ppkEmployee:sum(actual,'pe'),
  ppkEmployer:sum(actual,'er'),
  count:actual.length,
  avg:actual.length?actual.reduce((a,x)=>a+N(x.total),0)/actual.length:0
 }
}
function label(k){let {y,m}=parse(k);return ['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'][m]+' '+y}
function decorateSalaryCards(){
 document.querySelectorAll('#months .workMonthField61').forEach(e=>e.remove());
 document.querySelectorAll('#months .salaryPeriod61').forEach(e=>e.remove());
}
function attachSave(){}
function renderWorkSummary61(preset){
 const sec=document.getElementById('salary');if(!sec)return;
 let box=document.getElementById('workSummary61');if(!box){box=document.createElement('div');box.id='workSummary61';let anchor=document.getElementById('salarySummary28');anchor?.insertAdjacentElement('afterend',box)}
 if(!box)return;
 let x=workSummary(S.selectedYear,preset),last=x.actual.at(-1);
 box.innerHTML='<div class="card"><div class="title">Etat — rok wpisania <span class="pill">styczeń–grudzień</span></div><div class="grid"><div class="tile"><small>WPISANE W '+S.selectedYear+'</small><b>'+new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'}).format(x.total)+'</b></div><div class="tile"><small>PROGNOZA ZA CAŁY ROK</small><b>'+new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'}).format(x.yearTotal)+'</b><span>w tym prognoza '+new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'}).format(x.forecastTotal)+'</span></div><div class="tile"><small>MIESIĄCE Z DANYMI</small><b>'+x.count+'/12</b></div><div class="tile"><small>OSTATNI WPISANY MIESIĄC</small><b>'+(last?label(last.workKey):'—')+'</b><span>'+(last?'wypłata '+label(last.paymentKey):'')+'</span></div></div><p class="muted">Podsumowanie obejmuje wpisy od stycznia do grudnia wybranego roku, bez przesuwania między latami.</p></div>'
}
function refresh(preset){decorateSalaryCards();renderWorkSummary61(preset)}
window.mfSalaryPeriod61={payKey,defaultWorkKey,workKeyForRow,salaryForWork,actualWorkYear,workSummary,label,refresh};
window.renderSalaryPeriod61=refresh;
window.addEventListener('finance-modules-ready',()=>{},{once:true});
let st=document.createElement('style');st.textContent='.salaryPeriod61{display:block;margin-top:2px;font-size:10px;color:#7a8799;font-weight:500}.workMonthField61{background:#f2f7ff;border-radius:9px;padding:6px}.workMonthField61 input{font-weight:700}';document.head.appendChild(st);
})();