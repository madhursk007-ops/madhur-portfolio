let KEY='applytrack-applications-v1';
const seedApps=[];
let apps=[];
const $=s=>document.querySelector(s),modal=$('#modal'),form=$('#appForm');let editing=null;
function syncEmailRecords(){for(const incoming of seedApps){const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();const found=apps.find(a=>norm(a.company)===norm(incoming.company)&&norm(a.role)===norm(incoming.role));if(!found){apps.push(incoming);continue}const previousDate=String(found.lastEmailDate||found.emailDate||'');if(!found.manualEdited&&String(incoming.emailDate||'')>=previousDate){found.stage=incoming.stage;found.emailDate=incoming.emailDate;found.lastEmailDate=incoming.emailDate;found.emailSynced=true;found.notes=[found.notes,incoming.notes].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(' · ')}}}
function save(){localStorage.setItem(KEY,JSON.stringify(apps));render()}
function render(){const q=$('#search').value.toLowerCase(),f=$('#filter').value;const shown=apps.filter(a=>(f==='All'?a.stage!=='Rejected':f==='Rejected'?false:a.stage===f)&&[a.company,a.role,a.notes].join(' ').toLowerCase().includes(q));const rejected=apps.filter(a=>a.stage==='Rejected'&&[a.company,a.role,a.notes].join(' ').toLowerCase().includes(q));$('#total').textContent=apps.length;$('#progress').textContent=apps.filter(a=>['Applied','Under Review','Assessment','Interview','Shortlisted'].includes(a.stage)).length;$('#interviews').textContent=apps.filter(a=>a.stage==='Interview').length;$('#offers').textContent=apps.filter(a=>a.stage==='Offer').length;$('#rejectedCount').textContent=apps.filter(a=>a.stage==='Rejected').length;$('#list').innerHTML=shown.length?shown.map(a=>'<article class="item"><div><h3>'+esc(a.role)+' · '+esc(a.company)+'</h3><p>'+ (a.emailDate?'Applied: '+esc(a.emailDate)+' · ':'') +(a.followup?'Follow up: '+esc(a.followup)+' · ':'')+esc(a.notes||'No notes')+'</p>'+(a.url?'<a target="_blank" rel="noreferrer" href="'+safeUrl(a.url)+'">View job ↗</a>':'')+'</div><div class="actions"><span class="tag">'+esc(a.stage)+'</span><button data-edit="'+esc(a.id)+'">Edit</button><button data-delete="'+esc(a.id)+'">Delete</button></div></article>').join('') :' <div class="empty">No applications match this view.</div>';$('#rejectedList').innerHTML=rejected.length?rejected.map(a=>'<article class="item"><div><h3>'+esc(a.role)+' · '+esc(a.company)+'</h3><p>'+(a.emailDate?'Applied: '+esc(a.emailDate)+' · ':'')+esc(a.notes||'Rejection confirmed')+'</p></div><div class="actions"><span class="tag rejected-tag">Rejected</span><button data-edit="'+esc(a.id)+'">Edit</button></div></article>').join(''):'<div class="empty">No rejected applications recorded.</div>'}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function safeUrl(s=''){try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)?esc(u.href):'#'}catch{return '#'}}
$('#addBtn').onclick=()=>{editing=null;form.reset();$('#formTitle').textContent='Add application';modal.showModal()};
$('#close').onclick=()=>modal.close();
form.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(form));if(editing){apps=apps.map(a=>a.id===editing?{...a,...d,manualEdited:true}:a)}else apps.unshift({id:crypto.randomUUID(),...d});save();modal.close()};
const handleListClick=e=>{const del=e.target.dataset.delete,edit=e.target.dataset.edit;if(del){apps=apps.filter(a=>a.id!==del);save()}if(edit){const a=apps.find(a=>a.id===edit);editing=edit;Object.keys(a).forEach(k=>{if(form.elements[k])form.elements[k].value=a[k]});$('#formTitle').textContent='Edit application';modal.showModal()}};$('#list').onclick=handleListClick;$('#rejectedList').onclick=handleListClick;
$('#search').oninput=render;$('#filter').onchange=render;
const GMAIL_API='https://applytrack-gmail-sync.onrender.com';
const DEFAULT_ACCOUNT='madhursk007@gmail.com';
const gmailStatus=$('#gmailStatus'),signinStatus=$('#signinStatus'),gmailAccount=$('#gmailAccount');
const signin=$('#signin'),dashboard=$('#dashboard'),gmailConnect=$('#gmailConnect'),gmailSync=$('#gmailSync'),gmailLogout=$('#gmailLogout');
let activeAccount=null;
const stageRank={'Applied':1,'Under Review':2,'Assessment':3,'Shortlisted':4,'Interview':5,'Offer':6,'Rejected':7,'Not Eligible':7,'Closed':7};
function normText(v){return String(v||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
async function api(path,options={}){return fetch(GMAIL_API+path,{...options,credentials:'include',headers:{...(options.headers||{})}})}
function loadAccount(email){
 activeAccount=email;
 const scopedKey='applytrack-applications-v1:'+email;
 const previous=localStorage.getItem(KEY);
 if(!localStorage.getItem(scopedKey)&&email===DEFAULT_ACCOUNT&&previous){localStorage.setItem(scopedKey,previous);localStorage.removeItem(KEY)}
 KEY=scopedKey;
 try{const parsed=JSON.parse(localStorage.getItem(KEY)||'[]');apps=Array.isArray(parsed)?parsed:[]}catch{apps=[]}
 if(email===DEFAULT_ACCOUNT){syncEmailRecords();save()}else render();
 signin.hidden=true;dashboard.hidden=false;
 gmailAccount.textContent='Signed in as '+email;
 gmailStatus.textContent='Mailbox connected. Application updates are private to this Google account.';
}
function signedOut(message='Sign in with Google to load your applications.'){
 activeAccount=null;apps=[];signin.hidden=false;dashboard.hidden=true;
 if(signinStatus)signinStatus.textContent=message;
 if(gmailStatus)gmailStatus.textContent='';
}
async function refreshGmailStatus(){
 try{
  const r=await api('/api/status');
  if(r.status===401){signedOut();return false}
  if(!r.ok)throw Error('Mailbox service unavailable');
  const d=await r.json();loadAccount(d.account);
  gmailStatus.textContent=d.events+' detected email updates'+(d.last_sync?' · Last sync '+new Date(d.last_sync).toLocaleString():'');
  return true;
 }catch(e){signedOut('Could not verify your Google session. Try signing in again.');return false}
}
async function importGmailEvents(){
 const r=await api('/api/events');if(!r.ok)return 0;
 const events=await r.json();let changed=0;
 for(const ev of events){
  const hay=normText((ev.subject||'')+' '+(ev.snippet||'')+' '+(ev.company||'')+' '+(ev.role||''));
  if(!hay)continue;
  const matches=apps.filter(a=>{
   const company=normText(a.company),role=normText(a.role);
   if(!company||company.length<3||!hay.includes(company))return false;
   if(role&&!role.includes('role not identified')&&role!=='role not stated in confirmation email'&&!hay.includes(role))return false;
   return true;
  });
  if(matches.length===1){
   const a=matches[0],eventDate=String(ev.email_date||'');
   if(eventDate&&a.lastEmailDate&&eventDate<String(a.lastEmailDate))continue;
   if((stageRank[ev.stage]||0)<(stageRank[a.stage]||0)&&a.stage!=='Applied'&&a.stage!=='Under Review')continue;
   if(a.stage!==ev.stage){a.stage=ev.stage;a.lastEmailDate=eventDate||a.lastEmailDate;a.emailSynced=true;a.notes=[a.notes,'Gmail update: '+(ev.subject||ev.stage)+' ('+eventDate+')'].filter(Boolean).join(' · ');changed++}
  }else if(matches.length===0){
   apps.push({id:'gmail-'+ev.id,company:ev.company||'Employer not identified',role:ev.role||'Role not identified from email',stage:ev.stage,emailDate:ev.email_date||'',notes:'Detected from Gmail: '+(ev.subject||'Application-related email'),emailSynced:true});
   changed++;
  }
 }
 if(changed)save();
 return changed;
}
async function runGmailSync(){
 gmailSync.disabled=true;gmailSync.textContent='Syncing…';
 try{
  const r=await api('/api/sync',{method:'POST'});const d=await r.json();
  if(!r.ok||!d.ok)throw Error(d.error||d.detail||'Sync failed');
  const n=await importGmailEvents();
  gmailStatus.textContent='Sync complete · '+d.checked+' emails checked · '+d.new_events+' new events · '+n+' application records updated.';
  await refreshGmailStatus();
 }catch(e){gmailStatus.textContent='Sync unavailable: '+e.message}
 finally{gmailSync.disabled=false;gmailSync.textContent='Sync now'}
}
gmailConnect.onclick=()=>{window.location.href=GMAIL_API+'/auth/google'};
gmailSync.onclick=runGmailSync;
gmailLogout.onclick=async()=>{
 try{await api('/api/logout',{method:'POST'})}catch{}
 signedOut('Signed out. Connect another Google account to open a separate tracker.');
};
async function initAuth(){
 const params=new URLSearchParams(window.location.search);
 if(params.get('gmail')==='connected')history.replaceState({},'',window.location.pathname);
 const ok=await refreshGmailStatus();
 if(ok){await importGmailEvents();render();refreshGmailStatus()}
}
initAuth();
window.setInterval(()=>{if(activeAccount)importGmailEvents().catch(()=>{})},300000);
