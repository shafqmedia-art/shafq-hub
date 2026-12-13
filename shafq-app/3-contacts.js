/* Account-backed private contacts draft. Never submits WhatsApp messages. */
(function(){
'use strict';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function parsePhone(input){const s=String(input).trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)<1776?1632:1776))).replace(/[\s()-]/g,'');const v=s.startsWith('00')?'+'+s.slice(2):s;return /^\+[1-9]\d{6,14}$/.test(v)?v:null;}
function view(container, api, active){
 if(!container||!api)return;
 let entries=[],editing=null,allowed=false,busy=false;
 const alive=()=>container.isConnected&&active();
 function render(){if(!alive()||!allowed)return;const selected=entries.find(x=>x.id===editing)||{};
 container.innerHTML=`<section class="sbox shafq-contacts" dir="rtl"><p class="mu">احفظ رقم واسم وملاحظة، وافتح واتساب بدون إرسال.</p><div class="contact-grid"><form class="form contact-form" data-contact><label class="fld">رقم واتساب الدولي<input name="phone" type="tel" autocomplete="off" value="${escape(selected.phone)}" placeholder="+963 ..." required></label><label class="fld">الاسم<input name="name" value="${escape(selected.name)}" maxlength="100" required></label><label class="fld">الملاحظة<textarea name="note" maxlength="500">${escape(selected.note)}</textarea></label><p role="status" data-contact-status></p><button class="btn pri" type="submit">${editing?'حفظ التعديل':'إضافة'}</button>${editing?'<button class="btn" type="button" data-cancel>إلغاء</button>':''}</form><div class="contact-stack">${entries.map(x=>`<article class="sline contact-card"><span class="s-main"><b>${escape(x.name)}</b><small dir="ltr">${escape(x.phone)}</small><small>${escape(x.note)}</small></span><span class="acts"><button type="button" class="btn sm" data-edit="${escape(x.id)}">تعديل</button><a class="btn sm pri" target="_blank" rel="noopener noreferrer" href="https://wa.me/${escape(x.phone.slice(1))}">فتح واتساب</a></span></article>`).join('')||'<p class="mu">ما في جهات اتصال لسا.</p>'}</div></div></section>`;}
 container.onclick=e=>{const b=e.target.closest('button');if(b?.dataset.edit){editing=b.dataset.edit;render();}else if(b?.hasAttribute('data-cancel')){editing=null;render();}};
 container.onsubmit=async e=>{if(!e.target.matches('[data-contact]'))return;e.preventDefault();if(!alive()||busy)return;const f=new FormData(e.target),phone=parsePhone(f.get('phone')),name=String(f.get('name')).trim(),note=String(f.get('note')).trim();const status=e.target.querySelector('[data-contact-status]');if(!phone||!name){status.textContent='اكتب الاسم والرقم مع رمز البلد.';return;}if(entries.some(x=>x.phone===phone&&x.id!==editing)){status.textContent='هالرقم محفوظ من قبل.';return;}busy=true;try{const item=await api.save(editing,{phone,name,note});if(!alive())return;entries=[item,...entries.filter(x=>x.id!==item.id)];editing=null;render();}catch(e){if(alive())status.textContent=e.status===409?'هالرقم محفوظ من قبل.':'تعذّر حفظ جهة الاتصال. جرّب مرة ثانية.';}finally{busy=false;}};
 container.textContent='جارٍ تحميل جهات الاتصال…';
 api.allowed().then(async can=>{if(!alive())return;if(!can){container.textContent='قسم الاتصالات غير متاح لهالحساب.';return;}entries=await api.list();if(!alive())return;allowed=true;render();}).catch(()=>{if(alive())container.textContent='تعذّر تحميل جهات الاتصال. جرّب مرة ثانية.';});
}
window.SHAFQ_CONTACTS_DRAFT={view,parsePhone};
})();
