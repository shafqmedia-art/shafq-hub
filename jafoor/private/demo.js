const el=id=>document.getElementById(id), screens=['start','activation','login','desk'];
const initial={clients:[{name:'عميل تجريبي ٠١',on:true},{name:'عميل تجريبي ٠٢',on:true}],appointments:[{name:'مراجعة مونتاج تجريبية',detail:'الخميس · ٤:٣٠ م',on:true},{name:'تسليم نسخة تجريبية',detail:'السبت · ١١:٠٠ ص',on:true}],payments:[{name:'دفعة تجريبية أولى',detail:'٥٠ دولار',on:true},{name:'دفعة تجريبية ثانية',detail:'١٠٠ دولار',on:false}]};
const copy={clients:{title:'العملاء',on:'نشط',off:'مؤرشف',actionOn:'أرشفة مثال',actionOff:'إعادة تنشيط',sample:'عميل تجريبي إضافي',saved:'تغيّرت حالة العميل التجريبي.'},appointments:{title:'المواعيد',on:'محجوز',off:'تم',actionOn:'تحديد كمنجز',actionOff:'إعادة الحجز',sample:'موعد مونتاج إضافي',detail:'الأحد · ٣:٠٠ م',saved:'تغيّرت حالة الموعد التجريبي.'},payments:{title:'الدفعات',on:'مستحقة',off:'مدفوعة',actionOn:'تحديد كمدفوعة',actionOff:'إعادة لاستحقاق',sample:'دفعة تجريبية إضافية',detail:'٧٥ دولار',saved:'تغيّرت حالة الدفعة التجريبية. ما صار أي دفع.'}};
const create=(tag,text='',cls='')=>{const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;};
const number=n=>new Intl.NumberFormat('ar-SY',{numberingSystem:'arab'}).format(n);
let data=structuredClone(initial),consumed=false,step='start',tab='home';
function announce(text){el('notice').textContent=text;}
function screen(id,text=''){
 step=id;for(const s of screens)el(s).hidden=id!==s;
 el('reset').hidden=id==='start';announce(text);
 if(id==='desk')render();el(id).querySelector('h1').focus();
}
function row(section,record){
 const m=copy[section],wrapper=create('div','','data-row'),info=create('div');
 info.append(create('strong',record.name),create('small',[record.detail,record.on?m.on:m.off].filter(Boolean).join(' · ')));
 const control=create('button',record.on?m.actionOn:m.actionOff,'quiet');control.type='button';control.setAttribute('aria-label',`${control.textContent}: ${record.name}`);
 control.onclick=()=>{const pos=[...el('records').querySelectorAll('button')].indexOf(control);record.on=!record.on;render();el('records').querySelectorAll('button')[pos]?.focus();announce(m.saved);};
 wrapper.append(info,control);return wrapper;
}
function render(){
 for(const control of document.querySelectorAll('[data-tab]'))control.setAttribute('aria-current',String(control.dataset.tab===tab));
 el('desk-title').textContent=copy[tab]?.title||'لوحة العمل';el('add').hidden=tab==='home';
 const out=el('records');out.replaceChildren();
 if(tab==='home'){
  const metrics=create('div','','metrics');for(const [key,label] of [['clients','عملاء نشطون'],['appointments','مواعيد محجوزة'],['payments','دفعات مستحقة']]){const m=create('div','','metric');m.append(create('span',label),create('b',number(data[key].filter(r=>r.on).length)));metrics.append(m);}
  out.append(metrics,create('h2','المواعيد التجريبية'));for(const r of data.appointments.filter(r=>r.on))out.append(row('appointments',r));
  if(!data.appointments.some(r=>r.on))out.append(create('p','حالياً ما في مواعيد تجريبية محجوزة.'));return;
 }
 for(const record of data[tab])out.append(row(tab,record));
}
el('open-link').onclick=()=>{if(step==='start'&&!consumed)screen('activation');};
el('activate').onclick=()=>{if(step!=='activation'||consumed)return;consumed=true;screen('login','تمّت محاكاة التفعيل. هالرابط ما عاد بيشتغل ضمن العرض.');};
el('replay').onclick=()=>announce('بهالمحاكاة، رابط التفعيل انستخدم وما بيفتح مرة تانية.');
el('login-btn').onclick=()=>{if(!consumed)return;tab='home';screen('desk');};
el('logout').onclick=()=>screen('login','طلعت من مساحة العمل التجريبية.');
el('reset').onclick=()=>{data=structuredClone(initial);consumed=false;tab='home';screen('start','رجعت البيانات التجريبية متل ما كانت.');};
for(const control of document.querySelectorAll('[data-tab]'))control.onclick=()=>{tab=control.dataset.tab;render();announce('');};
el('add').onclick=()=>{if(!copy[tab])return;if(data[tab].length>=5){announce('وصلت لحد الأمثلة بهالعرض. فيك تبدأ العرض من جديد.');return;}const {sample,detail}=copy[tab];data[tab].push({name:`${sample} ${number(data[tab].length-1)}`,detail,on:true});render();announce('انضاف مثال مؤقت. ما انحفظ على أي حساب.');};
