/* Pre-upgrade snapshot, before any normalization or save. Never leaves this browser. */
(function(){
'use strict';
const key='moje-finanse-v14',old='moje-finanse-v13',backup='moje-finanse-pre-5.11.0';
let raw=null,source=key,ok=false,error='';
try{
 raw=localStorage.getItem(key);if(raw===null){source=old;raw=localStorage.getItem(old)}
 if(raw===null)ok=true;
 else{
  // Reject malformed input rather than overwriting it with an empty state.
  const parsed=JSON.parse(raw);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Nieprawidłowy zapis danych');
  const existing=localStorage.getItem(backup);
  if(existing!==null){const saved=JSON.parse(existing);if(typeof saved.raw!=='string'||!saved.source)throw Error('Nieprawidłowa kopia aktualizacji');JSON.parse(saved.raw);ok=true}
  else{
   const snapshot=JSON.stringify({source,raw,createdAt:new Date().toISOString(),version:'5.10.2'});
   localStorage.setItem(backup,snapshot);
   if(localStorage.getItem(backup)!==snapshot)throw Error('Nie udało się potwierdzić kopii');ok=true
  }
 }
}catch(e){error=String(e?.message||e)}
function download(){let data=raw;try{const s=JSON.parse(localStorage.getItem(backup)||'null');if(s?.raw)data=s.raw}catch{}if(!data)return;const url=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='moje-finanse-kopia-przed-5.11.0.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function show(){if(ok)return;const b=document.createElement('div');b.id='mfBackupBlock66';b.style.cssText='position:fixed;inset:0;background:#f4f7fb;z-index:999999;display:grid;place-items:center;padding:24px;color:#243b58';const card=document.createElement('div');card.style.cssText='max-width:500px;background:white;padding:24px;border-radius:12px;box-shadow:0 10px 40px #0001';card.innerHTML='<h2>Aktualizacja wstrzymana</h2><p>Nie udało się zapisać zweryfikowanej kopii danych. Aplikacja nie zapisuje zmian do głównego magazynu. Pobierz istniejące dane i zwolnij miejsce, a następnie odśwież stronę.</p><button type="button" class="btn primary">Pobierz kopię JSON</button>';card.querySelector('button').onclick=download;b.appendChild(card);document.body.appendChild(b)}
function settings(){const host=document.getElementById('settings');if(!host||document.getElementById('backup66'))return;const b=document.createElement('section');b.id='backup66';b.className='card';b.innerHTML='<div class="title">Kopia przed aktualizacją 5.11.0</div><p class="muted">Niezależna od cyklicznych kopii. Zachowuje oryginalny zapis przed zmianami.</p><button type="button" class="btn">Pobierz kopię JSON</button>';b.querySelector('button').onclick=download;try{if(!localStorage.getItem(backup))b.querySelector('button').disabled=true}catch{b.querySelector('button').disabled=true}host.appendChild(b)}
window.mfBackup66={ok,source,error,download,show,settings,key:backup};
})();
