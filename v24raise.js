/* Moje Finanse 6.0.0 — prosty symulator podwyżki */
(function(){
const G=id=>document.getElementById(id),num=v=>+v||0,PLN=v=>F(num(v));
const FULL=['Styczeń','Luty','Marzec','Kwiecień','Maj','Czerwiec','Lipiec','Sierpień','Wrzesień','Październik','Listopad','Grudzień'];

function ensure(){
  S.finance||={};
  if(S.finance.raiseGross==null)S.finance.raiseGross=500;
  if(S.finance.raiseStartMonth==null)S.finance.raiseStartMonth=Math.max(0,new Date().getMonth());
  if(S.finance.raiseCollapsed==null)S.finance.raiseCollapsed=true;
  if(!S.finance.raiseMode)S.finance.raiseMode='amount';
  if(S.finance.raiseValue==null)S.finance.raiseValue=S.finance.raiseGross||500;
  if(S.finance.raiseTargetGross==null)S.finance.raiseTargetGross=0;
  if(!S.finance.raisePpkScenario)S.finance.raisePpkScenario='salary';
  if(S.finance.raisePpkEmpScenario==null)S.finance.raisePpkEmpScenario=2;
  if(S.finance.raisePpkErScenario==null)S.finance.raisePpkErScenario=1.5;
}
function rows(preset){return preset?.rows?preset.rows.map((r,i)=>({...r,i})):(typeof sal==='function'?sal().rows.map((r,i)=>({...r,i})):[])}
function raiseFor(mode,value,target,gross){
  if(mode==='percent')return Math.max(0,gross*num(value)/100);
  if(mode==='target')return Math.max(0,num(target)-gross);
  return Math.max(0,num(value));
}
function ppkPct(row,key){
  const v=row?.[key];
  return v==null?0:Math.max(0,num(v));
}
function scenarioPpk(row,scenario,emp,er){
  if(scenario==='off')return{ep:0,er:0};
  if(scenario==='custom'){
    let e=Math.max(0,Math.min(4,num(emp))),r=Math.max(0,Math.min(4,num(er)));
    if(e>0&&e<0.5)e=0.5;
    if(e===0)return{ep:0,er:0};
    if(r>0&&r<1.5)r=1.5;
    return{ep:e,er:r};
  }
  return{ep:ppkPct(row,'ppkEmpPct'),er:ppkPct(row,'ppkErPct')};
}
function simulate(rs,start,mode,value,target,scenario='salary',emp=0,er=0){
  let cum=0,base=[],alt=[];
  for(let i=0;i<12;i++){
    let p=scenarioPpk(rs[i],scenario,emp,er),g=num(rs[i]?.g),b=fg(g,cum,p.ep,p.er,i);
    base.push({...b,i,g,ppkEmpPct:p.ep,ppkErPct:p.er});cum+=b.base
  }
  cum=0;
  for(let i=0;i<12;i++){
    let p=scenarioPpk(rs[i],scenario,emp,er),g0=num(rs[i]?.g),
        add=i>=start?raiseFor(mode,value,target,g0):0,g=Math.max(0,g0+add),a=fg(g,cum,p.ep,p.er,i);
    alt.push({...a,i,g,add,ppkEmpPct:p.ep,ppkErPct:p.er});cum+=a.base
  }
  return{base,alt}
}
function thresholdMonth(arr){
  let cum=0;
  for(let i=0;i<arr.length;i++){cum+=num(arr[i]?.base);if(cum>120000)return i}
  return -1
}
function controlValue(mode,value,target){return mode==='target'?target:value}
function modeSuffix(mode){return mode==='percent'?'%':'zł'}
function compareScenarios(rs,start,mode,value,target,scenario,emp,er){
  if(mode==='target'){
    const base=num(rs[start]?.g),delta=Math.max(0,num(target)-base);
    const vals=[.75,1,1.5].map(k=>base+delta*k);
    return vals.map(v=>{
      const s=simulate(rs,start,'target',0,v,scenario,emp,er);
      const d=s.alt[start].net-s.base[start].net;
      const y=s.alt.reduce((a,r)=>a+r.net,0)-s.base.reduce((a,r)=>a+r.net,0);
      return{mode:'target',v,d,y,label:PLN(v)+' brutto'}
    })
  }
  const baseVal=Math.max(mode==='percent'?0.1:50,num(value)||0);
  const vals=[.75,1,1.5].map(k=>Math.round(baseVal*k*(mode==='percent'?10:1))/(mode==='percent'?10:1));
  return vals.map(v=>{
    const s=simulate(rs,start,mode,v,0,scenario,emp,er);
    const d=s.alt[start].net-s.base[start].net;
    const y=s.alt.reduce((a,r)=>a+r.net,0)-s.base.reduce((a,r)=>a+r.net,0);
    return{mode,v,d,y,label:mode==='percent'?v.toFixed(1).replace('.',',')+'%':('+'+PLN(v)+' brutto')}
  })
}
function render24(preset){
 let sec=G('salary');if(!sec)return;let anchor=G('salaryDeep23')||sec,box=G('salaryRaise24');
 if(!box){box=document.createElement('div');box.id='salaryRaise24';anchor.appendChild(box)}
 let rs=rows(preset);if(!rs.length)return;ensure();
 let start=Math.max(0,Math.min(11,num(S.finance.raiseStartMonth))),
     mode=S.finance.raiseMode||'amount',value=num(S.finance.raiseValue),target=num(S.finance.raiseTargetGross),
     ppkScenario=S.finance.raisePpkScenario||'salary',
     ppkEmpScenario=num(S.finance.raisePpkEmpScenario),ppkErScenario=num(S.finance.raisePpkErScenario),
     sim=simulate(rs,start,mode,value,target,ppkScenario,ppkEmpScenario,ppkErScenario),
     full=simulate(rs,0,mode,value,target,ppkScenario,ppkEmpScenario,ppkErScenario),
     base=sim.base[start],alt=sim.alt[start],delta=alt.net-base.net,
     toYear=sim.alt.reduce((a,r)=>a+r.net,0)-sim.base.reduce((a,r)=>a+r.net,0),
     fullYear=full.alt.reduce((a,r)=>a+r.net,0)-full.base.reduce((a,r)=>a+r.net,0),
     grossBase=num(rs[start]?.g),grossDelta=num(alt.g)-grossBase,
     share=grossDelta>0?delta/grossDelta*100:0,
     mx=Math.max(1,...sim.base.map((r,i)=>Math.max(r.net,sim.alt[i].net))),
     collapsed=!!S.finance.raiseCollapsed,
     tBase=thresholdMonth(sim.base),tAlt=thresholdMonth(sim.alt),
     compare=compareScenarios(rs,start,mode,value,target,ppkScenario,ppkEmpScenario,ppkErScenario),
     displayValue=controlValue(mode,value,target);

 let thresholdText=tAlt<0?'Bez wejścia w 32% na samym etacie':('32% od '+FULL[tAlt]+(tBase>=0&&tAlt<tBase?' (wcześniej niż obecnie)':''));
 let ppkOn=num(alt.ppkEmpPct)>0||num(alt.ppkErPct)>0;
 let ppkStatus=ppkOn?('PPK: Ty '+num(alt.ppkEmpPct).toFixed(1).replace('.',',')+'% • firma '+num(alt.ppkErPct).toFixed(1).replace('.',',')+'%'):'PPK: wyłączone';
 let inputLabel=mode==='target'?'Docelowe brutto':(mode==='percent'?'Podwyżka procentowa':'Podwyżka brutto');
 let shownEmp=ppkScenario==='salary'?num(alt.ppkEmpPct):ppkEmpScenario;
 let shownEr=ppkScenario==='salary'?num(alt.ppkErPct):ppkErScenario;

 let body=`<div class="raiseBody46" style="${collapsed?'display:none':''}">
   <div class="raiseSimpleControls24">
     <label>Podwyżka
       <div class="raiseModeLine24">
         <select id="raiseMode24">
           <option value="amount" ${mode==='amount'?'selected':''}>kwotowo</option>
           <option value="percent" ${mode==='percent'?'selected':''}>procentowo</option>
           <option value="target" ${mode==='target'?'selected':''}>do kwoty brutto</option>
         </select>
         <div class="raiseInputWrap24"><input id="raiseValue24" type="number" min="0" inputmode="decimal" step="${mode==='percent'?'0.1':'50'}" value="${displayValue}"><span>${modeSuffix(mode)}</span></div>
       </div>
     </label>
     <label>Od kiedy
       <select id="raiseMonth24">${FULL.map((m,i)=>`<option value="${i}" ${i===start?'selected':''}>${m}</option>`).join('')}</select>
     </label>
   </div>

   <div class="raiseHeroSimple24">
     <div class="raiseHeroGain24">
       <small>ZYSK NA RĘKĘ</small>
       <strong>+${PLN(delta)} <span>/ mies.</span></strong>
       <p>Nowe netto: <b>${PLN(alt.net)}</b></p>
     </div>
     <div class="raiseHeroSalary24">
       <small>NOWE WYNAGRODZENIE</small>
       <b>${PLN(alt.g)} brutto</b>
       <span>obecnie ${PLN(base.g)} brutto</span>
     </div>
   </div>

   <div class="raiseSummarySimple24">
     <div><span>Do końca roku</span><b>+${PLN(toYear)}</b></div>
     <div><span>Pełne 12 miesięcy</span><b>+${PLN(fullYear)}</b></div>
     <div><span>Z podwyżki zostaje netto</span><b>${share.toFixed(1).replace('.',',')}%</b></div>
     <div><span>Próg PIT</span><b>${thresholdText}</b></div>
   </div>

   <details class="raiseAdvanced24">
     <summary>Ustawienia dodatkowe <span>${ppkStatus}</span></summary>
     <div class="raiseAdvancedBody24">
       <div class="raisePpkScenario24">
         <label>PPK w symulacji
           <select id="raisePpkScenario24">
             <option value="salary" ${ppkScenario==='salary'?'selected':''}>jak w danych Etatu</option>
             <option value="custom" ${ppkScenario==='custom'?'selected':''}>własny wariant</option>
             <option value="off" ${ppkScenario==='off'?'selected':''}>bez PPK</option>
           </select>
         </label>
         <label class="${ppkScenario==='custom'?'':'disabled'}">PPK Ty %
           <input id="raisePpkEmpScenario24" type="number" min="0" max="4" step="0.1" value="${shownEmp}" ${ppkScenario==='custom'?'':'disabled'}>
         </label>
         <label class="${ppkScenario==='custom'?'':'disabled'}">PPK firma %
           <input id="raisePpkErScenario24" type="number" min="1.5" max="4" step="0.1" value="${shownEr}" ${ppkScenario==='custom'?'':'disabled'}>
         </label>
       </div>
       <div class="raisePpkImpact24">
         <span>PPK Ty z podwyżki <b>+${PLN(alt.pe-base.pe)} / mies.</b></span>
         <span>PPK firma z podwyżki <b>+${PLN(alt.er-base.er)} / mies.</b></span>
       </div>
     </div>
   </details>

   <details class="raiseChartDetails24">
     <summary>Pokaż miesiąc po miesiącu</summary>
     <div class="raiseChart24 raiseStackChart24">${sim.base.map((r,i)=>{
       const bh=Math.max(2,r.net/mx*105),ah=Math.max(0,(sim.alt[i].net-r.net)/mx*105);
       return `<div><div class="raiseBars24 stacked"><i class="base" style="height:${bh}px"></i><i class="gain" style="height:${ah}px"></i></div><small>${M[i]}</small></div>`
     }).join('')}</div>
     <div class="payLegend23"><span><i class="raiseBaseLegend24"></i>obecne netto</span><span><i class="raiseAltLegend24"></i>efekt podwyżki</span></div>
   </details>

   <div class="raiseCompare24">
     <div class="raiseCompareHead24"><b>Porównaj</b><small>kliknij wariant, aby go ustawić</small></div>
     <div class="raiseCompareGrid24">${compare.map(x=>`<button onclick="setRaiseScenario24('${x.mode}',${x.v})"><small>${x.label}</small><b>+${PLN(x.d)} / mies.</b><span>+${PLN(x.y)} do końca roku</span></button>`).join('')}</div>
   </div>
 </div>`;

 box.innerHTML=`<div class="card raiseCard24"><div class="title"><span>Symulator podwyżki <span class="pill">symulacja, bez zmiany danych</span></span><button class="btn" onclick="toggleRaise24()">${collapsed?'▾ Rozwiń':'▴ Zwiń'}</button></div>${collapsed?`<div class="raiseCollapsed46"><span>Scenariusz: <b>${mode==='percent'?displayValue+'%':PLN(displayValue)}</b></span><span>od ${FULL[start]}</span><span>${ppkStatus}</span></div>`:''}${body}</div>`;
 if(!collapsed)bind24();
}
function guardNumber(el,max){
 if(!el)return;
 el.onkeydown=e=>{if(['e','E','+','-'].includes(e.key))e.preventDefault()};
 el.oninput=()=>{let v=Number(el.value);if(v<0)el.value=0;if(max!=null&&v>max)el.value=max;clearTimeout(window.__raise24t);window.__raise24t=setTimeout(saveRaise24,140)};
 el.onchange=saveRaise24;
}
function bind24(){
 const mode=G('raiseMode24'),val=G('raiseValue24'),month=G('raiseMonth24'),
       ppkScenario=G('raisePpkScenario24'),ppkEmp=G('raisePpkEmpScenario24'),ppkEr=G('raisePpkErScenario24');
 if(mode)mode.onchange=()=>{ensure();S.finance.raiseMode=mode.value;if(mode.value==='target'&&!num(S.finance.raiseTargetGross)){let rs=rows();let i=num(S.finance.raiseStartMonth),g=num(rs[i]?.g);S.finance.raiseTargetGross=g+num(S.finance.raiseValue||500)}save();render24()};
 if(month)month.onchange=saveRaise24;
 if(ppkScenario)ppkScenario.onchange=saveRaise24;
 guardNumber(val);
 guardNumber(ppkEmp,4);
 guardNumber(ppkEr,4);
}
window.renderRaise24=render24;
window.toggleRaise24=function(){ensure();S.finance.raiseCollapsed=!S.finance.raiseCollapsed;save();render24()};
window.saveRaise24=function(){
 ensure();
 const mode=G('raiseMode24')?.value||S.finance.raiseMode||'amount',v=num(G('raiseValue24')?.value);
 S.finance.raiseMode=mode;
 if(mode==='target')S.finance.raiseTargetGross=v;else{S.finance.raiseValue=v;S.finance.raiseGross=mode==='amount'?v:S.finance.raiseGross}
 S.finance.raiseStartMonth=num(G('raiseMonth24')?.value??S.finance.raiseStartMonth);
 S.finance.raisePpkScenario=G('raisePpkScenario24')?.value||S.finance.raisePpkScenario||'salary';
 if(G('raisePpkEmpScenario24')){
   let ep=Math.max(0,Math.min(4,num(G('raisePpkEmpScenario24').value)));
   if(ep>0&&ep<0.5)ep=0.5;
   S.finance.raisePpkEmpScenario=ep;
 }
 if(G('raisePpkErScenario24')){
   let er=Math.max(1.5,Math.min(4,num(G('raisePpkErScenario24').value)));
   S.finance.raisePpkErScenario=er;
 }
 save();render24()
};
window.setRaiseScenario24=function(mode,v){
 ensure();S.finance.raiseMode=mode;
 if(mode==='target')S.finance.raiseTargetGross=v;else{S.finance.raiseValue=v;if(mode==='amount')S.finance.raiseGross=v}
 save();render24()
};
let style46=document.createElement('style');style46.textContent='.raiseCollapsed46{display:flex;gap:14px;flex-wrap:wrap;color:#6f7b8d;font-size:11px}.raiseCollapsed46 b{color:#1d2b43}.raiseBody46{margin-top:10px}';document.head.appendChild(style46);
ensure();const prev=window.render;if(typeof prev==='function')window.render=function(){prev();render24()};
})();