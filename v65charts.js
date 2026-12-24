/* Interactive debt charts — presentation only, no storage or financial calculations. */
(function(){
'use strict';
const W=window,D=document,DAY=86400000,states=new Map();let seq=0,observer;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'}).format(n);
const fmtDate=t=>new Intl.DateTimeFormat('pl-PL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(t);
const axisDate=t=>new Intl.DateTimeFormat('pl-PL',{month:'short',year:'2-digit',timeZone:'UTC'}).format(t);
const colors=['#23836b','#8493a8'],names={balance:'Saldo zadłużenia',required:'Obowiązkowe raty miesięczne'};
function time(key){const k=String(key||'');if(/^\d{4}-\d{2}$/.test(k)){const [y,m]=k.split('-').map(Number);return Date.UTC(y,m,0)}if(/^\d{4}-\d{2}-\d{2}$/.test(k))return Date.parse(k+'T00:00:00Z');return NaN}
function normalize(rows,field){const points=new Map();for(const r of rows||[]){const t=time(r.key),v=Number(r[field]);if(Number.isFinite(t)&&r[field]!=null&&Number.isFinite(v))points.set(t,v)}return [...points].sort((a,b)=>a[0]-b[0]).map(([t,v])=>({t,v}))}
function model(series,field,comparison){const a=normalize(series,field),b=normalize(comparison,field);const map=[new Map(a.map(p=>[p.t,p.v])),new Map(b.map(p=>[p.t,p.v]))],dates=[...new Set([...a,...b].map(p=>p.t))].sort((a,b)=>a-b);return{lines:[a,b],map,dates}}
function windowFor(dates,months,offset=0){if(!dates.length)return{from:0,to:0,maxOffset:0};const first=dates[0],last=dates.at(-1),start=new Date(first),lastMonth=new Date(last);let length=(lastMonth.getUTCFullYear()-start.getUTCFullYear())*12+lastMonth.getUTCMonth()-start.getUTCMonth()+1;const maxOffset=months?Math.max(0,length-months):0;offset=Math.max(0,Math.min(maxOffset,offset));if(!months||length<=months)return{from:first,to:last,maxOffset:0};const from=offset===0?first:Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+offset,1),to=Math.min(last,Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+offset+months,0));return{from,to,maxOffset}}
function nearest(dates,target){let lo=0,hi=dates.length-1;while(lo<hi){const m=(lo+hi)>>1;if(dates[m]<target)lo=m+1;else hi=m}return lo>0&&target-dates[lo-1]<=dates[lo]-target?lo-1:lo}
function ticks(dates,count){if(dates.length<=count)return dates;const out=[];for(let i=0;i<count;i++)out.push(dates[Math.round(i*(dates.length-1)/(count-1))]);return [...new Set(out)]}
function reset(){observer?.disconnect();states.clear();seq=0}
function chart(series,field='balance',comparison=[],opts={}){
 const m=model(series,field,comparison);if(m.dates.length<2)return '<p class="muted">Brak danych do wykresu.</p>';
 const id='d65-'+(++seq),labels=[opts.label|| (comparison.length?'Wybrana strategia':names[field]||'Wartość'),opts.baseLabel||'Obecny harmonogram'];
 states.set(id,{...m,field,labels,months:0,offset:0,showBase:true,pick:null,opts});
 return '<section class="d65chart" data-d65="'+id+'" aria-label="'+esc(opts.title||names[field]||'Wykres')+'"><div class="d65top"><strong>'+esc(opts.title||names[field]||'Wykres')+'</strong><div class="d65zoom" role="group" aria-label="Zakres wykresu">'+[[12,'1 rok'],[36,'3 lata'],[60,'5 lat'],[0,'Całość']].map(([n,l])=>'<button type="button" class="d65btn" data-d65-range="'+n+'" aria-pressed="'+(n===0)+'">'+l+'</button>').join('')+'</div></div><div class="d65legend"><span><i></i>'+esc(labels[0])+'</span>'+(m.lines[1].length?'<button type="button" class="d65btn d65base" data-d65-base aria-pressed="true"><i></i>'+esc(labels[1])+'</button>':'')+'</div><div class="d65read" aria-live="polite"></div><svg class="d65plot" role="img" aria-label="'+esc(opts.title||names[field]||'Wykres')+'" viewBox="0 0 640 244"></svg><div class="d65pan" hidden><label>Przesuń okres <input data-d65-pan type="range" min="0" max="0" value="0" step="1"></label></div><label class="d65pick">Wybierz punkt <input data-d65-pick type="range" min="0" max="0" value="0" step="1" aria-label="Wybierz datę na wykresie"></label><p class="d65hint">Najedź lub dotknij wykresu, aby odczytać wartości. Wybierz zakres, aby przybliżyć okres.</p></section>';
}
function q(root,s){return root.querySelector(s)}
function line(x1,y1,x2,y2,stroke,more=''){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+stroke+'" '+more+'/>'}
function draw(root,s){
 const svg=q(root,'.d65plot');if(!svg)return;
 const w=Math.max(260,Math.floor(root.clientWidth||640)),h=244,L=w<420?55:70,R=w-14,T=12,B=208;
 const activeDates=s.showBase?s.dates:s.lines[0].map(p=>p.t);const win=windowFor(activeDates,s.months,s.offset);s.offset=Math.min(win.maxOffset,s.offset);s.win=win;
 const dates=activeDates.filter(t=>t>=win.from&&t<=win.to);const pan=q(root,'[data-d65-pan]');pan.max=win.maxOffset;pan.value=s.offset;pan.closest('.d65pan').hidden=!win.maxOffset;const input=q(root,'[data-d65-pick]');input.disabled=!dates.length;if(!dates.length){s.visible=[];s.geom=null;svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.innerHTML='<text x="'+w/2+'" y="120" text-anchor="middle" class="d65axis">Brak zapisów w tym okresie</text>';q(root,'.d65read').textContent='Brak danych w wybranym zakresie.';input.max=0;input.value=0;return}
 s.visible=dates;const X=t=>L+(R-L)*(t-win.from)/Math.max(DAY,win.to-win.from);
 const groups=s.lines.map(a=>a.filter(p=>p.t>=win.from&&p.t<=win.to));
 const vals=[...groups[0],...(s.showBase?groups[1]:[])].map(p=>p.v),maxVal=Math.max(1,...vals),magnitude=10**Math.floor(Math.log10(maxVal/4)),step=Math.ceil(maxVal/4/magnitude)*magnitude,max=step*4;
 const min=Math.min(0,...vals),Y=v=>B-(B-T)*(v-min)/(max-min||1);
 s.geom={X,Y,L,R,T,B,w,h};svg.setAttribute('viewBox','0 0 '+w+' '+h);
 let markup='';
 for(let i=0;i<=4;i++){const value=min+(max-min)*i/4,y=Y(value);markup+=line(L,y,R,y,'#e1e9f0')+'<text x="'+(L-7)+'" y="'+(y+4)+'" text-anchor="end" class="d65axis">'+esc(new Intl.NumberFormat('pl-PL',{notation:'compact',maximumFractionDigits:1}).format(value))+'</text>'}
 const tickDates=ticks(dates,Math.max(2,Math.floor((R-L)/90)+1));let prevX=-Infinity;for(let i=0;i<tickDates.length;i++){const t=tickDates[i],x=X(t);if(x-prevX<58)continue;prevX=x;markup+=line(x,B,x,B+4,'#c7d3de')+'<text x="'+x+'" y="'+(B+19)+'" text-anchor="'+(x-L<22?'start':R-x<22?'end':'middle')+'" class="d65axis">'+esc(axisDate(t))+'</text>'}
 for(const i of [1,0]){if(i===1&&!s.showBase)continue;const a=groups[i];if(a.length>1)markup+='<polyline points="'+a.map(p=>X(p.t)+','+Y(p.v)).join(' ')+'" fill="none" stroke="'+colors[i]+'" stroke-width="'+(i===0?2.8:2)+'" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" '+(i===1?'stroke-dasharray="6 5"':'')+'/>';else if(a.length===1)markup+='<circle cx="'+X(a[0].t)+'" cy="'+Y(a[0].v)+'" r="3" fill="'+colors[i]+'"/>'}
 markup+='<line data-d65-cross y1="'+T+'" y2="'+B+'" stroke="#53758b" stroke-dasharray="3 3"/><circle data-d65-dot="0" r="4.5" stroke="white" stroke-width="2" fill="'+colors[0]+'"/><circle data-d65-dot="1" r="4.5" stroke="white" stroke-width="2" fill="'+colors[1]+'"/>';
 svg.innerHTML=markup;
 input.max=dates.length-1;
 const index=nearest(dates,s.pick??dates[0]);select(root,s,index);
}
function select(root,s,index){
 const dates=s.visible;if(!dates?.length)return;const t=dates[Math.max(0,Math.min(dates.length-1,index))];s.pick=t;
 const a=s.map[0].get(t),b=s.showBase?s.map[1].get(t):undefined,{X,Y}=s.geom;const x=X(t);
 const cross=q(root,'[data-d65-cross]');cross?.setAttribute('x1',x);cross?.setAttribute('x2',x);
 for(const [i,v] of [[0,a],[1,b]]){const dot=q(root,'[data-d65-dot="'+i+'"]');if(dot){dot.setAttribute('visibility',v==null?'hidden':'visible');if(v!=null){dot.setAttribute('cx',x);dot.setAttribute('cy',Y(v))}}}
 const input=q(root,'[data-d65-pick]');input.value=dates.indexOf(t);input.setAttribute('aria-valuetext',fmtDate(t));const read=q(root,'.d65read');
 read.innerHTML='<div class="d65date">'+fmtDate(t)+'</div><div class="d65values"><span><small>'+esc(s.labels[0])+'</small><b>'+(a==null?'—':money(a))+'</b></span>'+(s.lines[1].length&&s.showBase?'<span><small>'+esc(s.labels[1])+'</small><b>'+(b==null?'—':money(b))+'</b></span>':'')+(a!=null&&b!=null?'<span><small>'+esc(s.opts.differenceLabel||'Różnica salda (wybrany − obecny)')+'</small><b>'+money(a-b)+'</b></span>':'')+'</div>';
}
function mount(host){if(!host?.querySelectorAll)return;if(typeof ResizeObserver==='function'){observer=new ResizeObserver(entries=>{for(const e of entries){const s=states.get(e.target.dataset.d65);if(s&&e.contentRect.width>0)draw(e.target,s)}})}
 for(const root of host.querySelectorAll('[data-d65]')){const s=states.get(root.dataset.d65);if(s){draw(root,s);observer?.observe(root)}}
}
function get(e){const root=e.target.closest?.('[data-d65]');return [root,root&&states.get(root.dataset.d65)]}
D.addEventListener?.('click',e=>{const [root,s]=get(e);if(!s)return;const range=e.target.closest('[data-d65-range]');if(range){s.months=Number(range.dataset.d65Range);s.offset=0;s.pick=null;for(const b of root.querySelectorAll('[data-d65-range]'))b.setAttribute('aria-pressed',String(b===range));draw(root,s);return}const base=e.target.closest('[data-d65-base]');if(base){s.showBase=!s.showBase;base.setAttribute('aria-pressed',String(s.showBase));draw(root,s)}});
D.addEventListener?.('input',e=>{const [root,s]=get(e);if(!s)return;if(e.target.matches('[data-d65-pan]')){s.offset=Number(e.target.value);s.pick=null;draw(root,s)}else if(e.target.matches('[data-d65-pick]'))select(root,s,Number(e.target.value))});
function point(e){const [root,s]=get(e);if(!s?.geom||!e.target.closest('.d65plot')||!s.visible?.length)return;const svg=q(root,'.d65plot'),r=svg.getBoundingClientRect();if(!r.width)return;const {L,R,w}=s.geom,x=(e.clientX-r.left)*w/r.width;const t=s.win.from+Math.max(0,Math.min(1,(x-L)/(R-L)))*(s.win.to-s.win.from);const i=nearest(s.visible,t);if(s.visible[i]!==s.pick)select(root,s,i)}
D.addEventListener?.('pointermove',point);D.addEventListener?.('pointerdown',point);
W.mfDebtCharts65={chart,reset,mount,normalize,model,windowFor,nearest,ticks};
})();
