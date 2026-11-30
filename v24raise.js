/* Moje Finanse 5.9.7 — symulator podwyżki; PPK wyłącznie z danych Etatu */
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
function simulate(rs,start,mode,value,target){
  let cum=0,base=[],alt=[];
  for(let i=0;i<12;i++){
    let ep=ppkPct(rs[i],'ppkEmpPct'),er=ppkPct(rs[i],'ppkErPct'),g=num(rs[i]?.g),b=fg(g,cum,ep,er,i);
    base.push({...b,i,g,ppkEmpPct:ep,ppkErPct:er});cum+=b.base
  }
  cum=0;
  for(let i=0;i<12;i++){
    let ep=ppkPct(rs[i],'ppkEmpPct'),er=ppkPct(rs[i],'ppkErPct'),g0=num(rs[i]?.g),
        add=i>=start?raiseFor(mode,value,target,g0):0,g=Math.max(0,g0+add),a=fg(g,cum,ep,er,i);
    alt.push({...a,i,g,add,ppkEmpPct:ep,ppkErPct:er});cum+=a.base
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
function compareScenarios(rs,start,mode,value,target){
  if(mode==='target'){
    const base=num(rs[start]?.g),delta=Math.max(0,num(target)-base);
    const vals=[.75,1,1.5].map(k=>base+delta*k);
    return vals.map(v=>{
      const s=simulate(rs,start,'target',0,v);
      const d=s.alt[start].net-s.base[start].net;
      const y=s.alt.reduce((a,r)=>a+r.net,0)-s.base.reduce((a,r)=>a+r.net,0);
      return{mode:'target',v,d,y,label:PLN(v)+' brutto'}
    })
  }
  const baseVal=Math.max(mode==='percent'?0.1:50,num(value)||0);
  const vals=[.75,1,1.5].map(k=>Math.round(baseVal*k*(mode==='percent'?10:1))/(mode==='percent'?10:1));
  return vals.map(v=>{
    const s=simulate(rs,start,mode,v,0);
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
     sim=simulate(rs,start,mode,value,target),full=simulate(rs,0,mode,value,target),
     base=sim.base[start],alt=sim.alt[start],delta=alt.net-base.net,
     toYear=sim.alt.reduce((a,r)=>a+r.net,0)-sim.base.reduce((a,r)=>a+r.net,0),
     fullYear=full.alt.reduce((a,r)=>a+r.net,0)-full.base.reduce((a,r)=>a+r.net,0),
     grossBase=num(rs[start]?.g),grossDelta=num(alt.g)-grossBase,
     share=grossDelta>0?delta/grossDelta*100:0,
     mx=Math.max(1,...sim.base.map((r,i)=>Math.max(r.net,sim.alt[i].net))),
     collapsed=!!S.finance.raiseCollapsed,
     tBase=thresholdMonth(sim.base),tAlt=thresholdMonth(sim.alt),
     compare=compareScenarios(rs,start,mode,value,target),
     displayValue=controlValue(mode,value,target);

 let thresholdText=tAlt<0?'Bez wejścia w 32% na samym etacie':('32% od '+FULL[tAlt]+(tBase>=0&&tAlt<tBase?' (wcześniej niż obecnie)':''));
 let ppkOn=num(alt.ppkEmpPct)>0||num(alt.ppkErPct)>0;
 let ppkStatus=ppkOn?('PPK: Ty '+num(alt.ppkEmpPct).toFixed(1).replace('.',',')+'% • firma '+num(alt.ppkErPct).toFixed(1).replace('.',',')+'%'):'PPK: wyłączone';
 let inputLabel=mode==='target'?'Docelowe brutto':(mode==='percent'?'Podwyżka procentowa':'Podwyżka brutto');

 let body=`<div class="raiseBody46" style="${collapsed?'display:none':''}">
   <div class="raiseControls24 raiseControlsNew24">
     <label>Tryb<select id="raiseMode24">
       <option value="amount" ${mode==='amount'?'selected':''}>kwota</option>
       <option value="percent" ${mode==='percent'?'selected':''}>procent</option>
       <option value="target" ${mode==='target'?'selected':''}>docelowe brutto</option>
     </select></label>
     <label>${inputLabel}<div class="raiseInputWrap24"><input id="raiseValue24" type="number" min="0" inputmode="decimal" step="${mode==='percent'?'0.1':'50'}" value="${displayValue}"><span>${modeSuffix(mode)}</span></div></label>
     <label>Od miesiąca<select id="raiseMonth24">${FULL.map((m,i)=>`<option value="${i}" ${i===start?'selected':''}>${m}</option>`).join('')}</select></label>
   </div>

   <div class="raiseMain24">
     <div class="raiseHeadline24">
       <small>NOWE WYNAGRODZENIE</small>
       <strong>${PLN(alt.g)} brutto</strong>
       <span>${PLN(alt.net)} netto <b>↑ +${PLN(delta)} / mies.</b></span><small class="raisePpkStatus24">${ppkStatus}</small>
     </div>
     <div class="raiseImpact24">
       <div><small>DO KOŃCA ROKU</small><b class="green">+${PLN(toYear)}</b></div>
       <div><small>PEŁNE 12 MIES.</small><b class="green">+${PLN(fullYear)}</b></div>
       <div><small>Z PODWYŻKI DO NETTO</small><b>${share.toFixed(1).replace('.',',')}%</b></div>
     </div>
   </div>

   <div class="raiseChartHeader24"><div><b>Netto miesiąc po miesiącu</b><small>zielona część = efekt podwyżki</small></div></div>
   <div class="raiseChart24 raiseStackChart24">${sim.base.map((r,i)=>{
     const bh=Math.max(2,r.net/mx*105),ah=Math.max(0,(sim.alt[i].net-r.net)/mx*105);
     return `<div><div class="raiseBars24 stacked"><i class="base" style="height:${bh}px"></i><i class="gain" style="height:${ah}px"></i></div><small>${M[i]}</small></div>`
   }).join('')}</div>
   <div class="payLegend23"><span><i class="raiseBaseLegend24"></i>obecne netto</span><span><i class="raiseAltLegend24"></i>efekt podwyżki</span></div>

   <div class="raiseDetails24">
     <div><small>PPK TY / MIES.</small><b>+${PLN(alt.pe-base.pe)}</b><span>+${PLN((alt.pe-base.pe)*12)} / rok</span></div>
     <div><small>PPK FIRMA / MIES.</small><b>+${PLN(alt.er-base.er)}</b><span>+${PLN((alt.er-base.er)*12)} / rok</span></div>
     <div><small>PRÓG PODATKOWY — ETAT</small><b>${thresholdText}</b><span>bez uwzględnienia JDG</span></div>
   </div>

   <div class="raiseCompare24">
     <div class="raiseCompareHead24"><b>Szybkie porównanie</b><small>wokół aktualnego scenariusza</small></div>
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
 const mode=G('raiseMode24'),val=G('raiseValue24'),month=G('raiseMonth24');
 if(mode)mode.onchange=()=>{ensure();S.finance.raiseMode=mode.value;if(mode.value==='target'&&!num(S.finance.raiseTargetGross)){let rs=rows();let i=num(S.finance.raiseStartMonth),g=num(rs[i]?.g);S.finance.raiseTargetGross=g+num(S.finance.raiseValue||500)}save();render24()};
 if(month)month.onchange=saveRaise24;
 guardNumber(val);
}
window.renderRaise24=render24;
window.toggleRaise24=function(){ensure();S.finance.raiseCollapsed=!S.finance.raiseCollapsed;save();render24()};
window.saveRaise24=function(){
 ensure();
 const mode=G('raiseMode24')?.value||S.finance.raiseMode||'amount',v=num(G('raiseValue24')?.value);
 S.finance.raiseMode=mode;
 if(mode==='target')S.finance.raiseTargetGross=v;else{S.finance.raiseValue=v;S.finance.raiseGross=mode==='amount'?v:S.finance.raiseGross}
 S.finance.raiseStartMonth=num(G('raiseMonth24')?.value??S.finance.raiseStartMonth);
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