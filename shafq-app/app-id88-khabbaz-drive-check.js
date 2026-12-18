/* نظام شفق — الخطوة الأولى: الدخول، لوحة اليوم، العملاء، الفريق، المهام، المالية، الملف الشخصي */
/* APPV id87 */
var APPV = 'id87';
function isStandalone() { return window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches); }
function isIOS() { return /iP(hone|ad|od)/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
var fpickTry = null;
(function () {
  'use strict';
  var CFG = window.SHAFQ_CONFIG || { mode: 'local', countryCode: '963' };
  var KEY = 'shafq.db.v1', SKEY = 'shafq.session', TKEY = 'shafq.theme.v2';
  var SRV = window.SHAFQ_SERVER, ONLINE = !!(SRV && SRV.enabled);
  var state = { ready: !ONLINE, needSetup: false, err: '' };
  var LOGO_W = 'icons/logo-white.png', LOGO_B = 'icons/logo-black.png';
  var CATS_IN = ['دفعة عميل', 'دخل آخر'];
  var CATS_OUT = ['أجر فريق', 'تمويل إعلاني', 'إيجار معدات', 'مواصلات', 'مصروف آخر'];
  var ROLES = [['creator', 'كونتنت كريتر'], ['editor', 'إيديتر'], ['designer', 'مصمم'], ['face', 'الوجه الإعلامي']];
  var MEDIA_SPECS = ['مصور فوتوغرافي', 'مصور فيديو', 'فيلم ميكر', 'مونتير', 'كونتنت كريتر', 'كاتب محتوى', 'مصمم جرافيك', 'موشن جرافيك', 'درون بايلوت', 'مدير إعلانات', 'سوشال ميديا ماناجر', 'مدير حسابات', 'وجه إعلامي', 'معلّق صوتي', 'مهندس صوت', 'مخرج', 'منتج', 'مساعد تصوير', 'إضاءة', 'ريتاتش', 'مودل', 'ميك أب أرتيست', 'ستايلست', 'مصمم UI/UX', 'مطوّر مواقع'];
  var TITLES = ['مدير إعلانات', 'مخرج', 'كاتب محتوى', 'مصمم', 'مونتير', 'مصور فيديو', 'مصور فوتوغرافي', 'درون بايلوت', 'وجه إعلامي'];
  var SERVICES = ['إدارة صفحة', 'إدارة إعلانات', 'تصوير', 'مونتاج', 'تصميم', 'وجه إعلامي', 'كتابة محتوى', 'درون', 'تغطية فعالية'];

  /* ---------- أدوات ---------- */
  function h(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid() { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return iso(new Date()); }
  function addDays(s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); }
  function addMonths(s, n) { var d = new Date(s + 'T12:00:00'); d.setMonth(d.getMonth() + n); return iso(d); }
  function num(v) { var n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
  function usd(n) { n = Math.round(n * 100) / 100; var neg = n < 0; n = Math.abs(n); return (neg ? '-' : '') + '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function syp(n) { return Math.round(n).toLocaleString('en-US') + ' ل.س'; }
  function dateAr(s) { try { return new Intl.DateTimeFormat('ar-SY-u-nu-latn', { day: 'numeric', month: 'long' }).format(new Date(s + 'T12:00:00')); } catch (e) { return s; } }
  function longDates() {
    var d = new Date(), g = '', hj = '';
    try { g = new Intl.DateTimeFormat('ar-SY-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) { g = today(); }
    try { hj = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) { hj = ''; }
    return g + (hj ? ' · ' + hj : '');
  }
  function greet() { var hr = new Date().getHours(); return hr < 12 ? 'صباح الخير' : 'مساء الخير'; }
  function toast(t) { var el = document.getElementById('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('show'); }, 2200); }
  var CHEV = '<svg class="chev" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';

  /* ---------- التخزين (الوضع المحلي) ---------- */
  var db;
  function blank() { return { users: [], clients: [], tasks: [], moves: [], debts: [], items: [], rates: {}, settings: { goal: 0 } }; }
  function load() { if (ONLINE) { db = blank(); return; } try { db = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch (e) { db = blank(); } var b = blank(); Object.keys(b).forEach(function (k) { if (db[k] == null) db[k] = b[k]; }); }
  function save() {
    if (!ONLINE) { localStorage.setItem(KEY, JSON.stringify(db)); return; }
    SRV.push(db).catch(function (e) { toast('تعذر الحفظ: ' + e.message); return resync(); });
  }
  function resync() { return SRV.pull().then(function (d) { db = d; if (me() && me().role === 'member' && route().indexOf('#/team-plan/') !== 0) resetTeamPlans(); if (me() && me().role === 'client') { pstate.data = null; praw.data = null; } render(); }).catch(function () { if (!SRV.hasSession()) render(); }); }
  function checkSetup() {
    state.ready = false; render();
    return SRV.hasManager().then(function (b) { state.needSetup = !b; state.err = ''; }, function (e) { state.err = e.message; }).then(function () { state.ready = true; render(); });
  }
  function boot() {
    state.err = ''; state.ready = false; render();
    if (!SRV.hasSession()) return checkSetup();
    return SRV.pull().then(function (d) { db = d; state.ready = true; render(); uqLoad(); }, function (e) {
      if (e.offline) { state.err = e.message; state.ready = true; render(); return; }
      SRV.clear(); return checkSetup();
    });
  }
  function byId(t, id) { return db[t].filter(function (r) { return r.id === id; })[0]; }
  function userName(id) { var u = byId('users', id); return u ? u.name : 'غير محدد'; }
  function clientName(id) { var c = byId('clients', id); return c ? c.name : 'عام'; }

  /* ---------- الدخول ---------- */
  function hash(pass, salt) {
    var s = salt + '|' + pass;
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      });
    }
    var x = 5381; for (var i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) >>> 0;
    return Promise.resolve('f' + x.toString(16));
  }
  function me() { var id = ONLINE ? SRV.uid() : localStorage.getItem(SKEY); var u = id && byId('users', id); return u && u.active !== false ? u : null; }
  function isMgr() { var u = me(); return !!u && u.role === 'manager'; }
  function normPhone(p) { return String(p || '').replace(/[^\d]/g, ''); }
  function waPhone(p) { p = normPhone(p); if (!p) return ''; if (p.indexOf('00') === 0) return p.slice(2); if (p.charAt(0) === '0') return (CFG.countryCode || '963') + p.slice(1); return p; }
  function waLink(u, what) {
    var f = u && u.gender === 'f', msg = 'السلام عليكم ورحمة الله، كيف حالك ' + (f ? 'أستاذة ' : 'أستاذ ') + (u ? u.name : '') + '؟ حبيت أطمّن شو صار ' + (f ? 'معكِ' : 'معك') + ' بشغل ' + (what || 'المهام') + '. ' + (f ? 'يعطيكِ العافية.' : 'يعطيك العافية.');
    return 'https://wa.me/' + waPhone(u && u.phone) + '?text=' + encodeURIComponent(msg);
  }

  /* ---------- الحسابات ---------- */
  function live(m) { return !m.is_void; }
  function sum(arr, f) { return arr.reduce(function (a, r) { return a + f(r); }, 0); }
  function lastRate() { var ks = Object.keys(db.rates).sort(); return ks.length ? { date: ks[ks.length - 1], rate: db.rates[ks[ks.length - 1]] } : null; }
  function monthOf(s) { return s.slice(0, 7); }
  var WITHDRAWAL = 'سحب شخصي';
  var WITHDRAWER = 'عبد الرحمن فتال يبرودي';
  function isWithdrawal(m) { return m.dir === 'out' && m.cat === WITHDRAWAL; }
  function isBusinessExpense(m) { return m.dir === 'out' && !isWithdrawal(m); }
  function cashLocalDay() { return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Damascus',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()); }
  function hasNativeCashRow(m) { return (m.cur==='USD'||m.cur==='SYP') && (m.dir==='in'||m.dir==='out') && m.amount!==null && m.amount!=='' && Number.isFinite(Number(m.amount)) && Number(m.amount)>0 && typeof m.date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(m.date); }
  function box() {
    var r = { USD: 0, SYP: 0, unclear: 0, future:0 }, day=cashLocalDay(), close=db.cashClose || null;
    if (close && close.day===day) {
      r.USD=Number(close.usd); r.SYP=Number(close.syp); r.unclear=Number(close.unclear)||0; r.future=Number(close.future)||0;
    } else db.moves.filter(live).forEach(function (m) { if(m.date>day){r.future++;return;} if(!hasNativeCashRow(m)){r.unclear++;return;} if(m.no_cash)return; r[m.cur]+=(m.dir==='in'?1:-1)*Number(m.amount); });
    var lr = lastRate(); r.total = r.USD + (lr ? r.SYP / lr.rate : 0); return r;
  }
  var financeCurrency='USD';
  function fmtNativeCash(v,c) { return c==='USD'?usd(v):Math.round(v).toLocaleString('en-US')+' ل.س'; }
  function financeSummary(mm,bx) {
    var cur=financeCurrency, native=mm.filter(hasNativeCashRow).filter(function(m){return m.cur===cur;});
    var income=sum(native.filter(function(m){return m.dir==='in';}),function(m){return Number(m.amount);}), exp=sum(native.filter(isBusinessExpense),function(m){return Number(m.amount);});
    var monthlyPartial=mm.some(function(m){return !hasNativeCashRow(m);}), activeDay=db.cashClose && db.cashClose.day===cashLocalDay();
    var operationalRows=[['دخل الشهر',income],['مصاريف الشغل',exp],['صافي الشهر',income-exp],['الصندوق المتاح',bx[cur]]];
    var counts=operationalRows.map(function(x,i){var cashMissing=i===3&&ONLINE&&!activeDay, partial=i===3?bx.unclear:monthlyPartial; return '<div class="fclose-row'+(i===3?' fc-hi':'')+'"><span>'+h(x[0])+(partial?' <small>غير مكتمل</small>':'')+'</span><b>'+(cashMissing?'غير متاح مؤقتاً':'<bdi>'+h(fmtNativeCash(x[1],cur))+'</bdi>')+'</b></div>';}).join('');
    function currencyButton(code,label){return '<button type="button" class="btn sm'+(code===cur?' pri':'')+'" aria-pressed="'+(code===cur)+'" data-act="financeCurrency" data-cur="'+code+'">'+h(label)+'</button>';}
    var last=db.cashClose&&db.cashClose.lastClose, hist='';
    if(last){var expected=cur==='USD'?last.expectedUSD:last.expectedSYP, counted=cur==='USD'?last.countedUSD:last.countedSYP; hist='<p class="mu cash-last">آخر تسكير، '+h(last.day)+' · '+h(cashDiffText(Number(counted),Number(expected),cur))+' · الكاش المعدود: <bdi>'+h(fmtNativeCash(Number(counted),cur))+'</bdi></p>';hist+=btn('تقرير التسكير','cashReport',{},'sm');}
    return '<section class="sbox fclose" aria-label="ملخّص المالية"><div class="acts" role="group" aria-label="عملة الملخّص">'+currencyButton('USD','دولار')+currencyButton('SYP','ليرة سورية')+'</div><h2>ملخّص المالية</h2>'+counts+'<p class="mu">كل مبلغ بعملته الأصلية، بلا تحويل.</p>'+((monthlyPartial||bx.unclear)?'<p class="mu">في حركات ما إلها مبلغ أو عملة أصلية مؤكّدة، وما انحسبت ضمن المجاميع.</p>':'')+hist+btn('تسكير صندوق شفق','cashCloseOpen',{},'pri')+'</section>';
  }
  var cashModalEpoch=0, cashReadEpoch=0;
  function refreshCashState(){
    if(!ONLINE||!isMgr())return;
    var d=db, who=me().id, epoch=++cashReadEpoch;
    return SRV.cashCloseState().then(function(x){if(db===d&&me()&&me().id===who&&epoch===cashReadEpoch){db.cashClose=x;if(route()==='#/finance')render();}},function(){if(db===d&&me()&&me().id===who&&epoch===cashReadEpoch){db.cashClose=null;if(route()==='#/finance')render();}});
  }
  function cashInputValue(el,cur){var t=String(el.value).trim();if(!(cur==='USD'?/^\d+(?:\.\d{1,2})?$/:/^\d+$/).test(t))return null;var n=Number(t);return n>=0&&n<1e12?n:null;}
  function cashCloseMsg(e){var t=String(e&&e.message||'');if(t.indexOf('SHAFQ_CASH_STALE')>=0)return 'تغيّر الرصيد المتوقع. ارجع وافتح التسكير من جديد.';if(t.indexOf('SHAFQ_CASH_DAY_CHANGED')>=0)return 'تغيّر اليوم. افتح التسكير من جديد.';if(t.indexOf('SHAFQ_CASH_ALREADY_CLOSED')>=0)return 'هاليوم مسكّر من قبل. ما تم تسجيل تسكير تاني.';if(t.indexOf('SHAFQ_CASH_UNCLASSIFIED')>=0)return 'ما فينا نسكّر الصندوق قبل التحقق من الحركات اللي عملتها مو واضحة.';return 'ما تأكّد التسكير. راجع حالة اليوم قبل ما تعيد المحاولة.';}
  function openCashClose(){
    if(!isMgr()||route()!=='#/finance')return;
    var owner=me().id, e0=++cashModalEpoch;
    var read=ONLINE?SRV.cashCloseState():Promise.resolve({day:cashLocalDay(),closedDay:null,usd:box().USD,syp:box().SYP,unclear:box().unclear,future:box().future});
    read.then(function(snapshot){
      if(!isMgr()||me().id!==owner||route()!=='#/finance'||e0!==cashModalEpoch)return;
      if(ONLINE){db.cashClose=snapshot;render();}
      if(snapshot.closedDay===snapshot.day){toast('صندوق '+snapshot.day+' مسكّر.');return;}
      if(Number(snapshot.unclear)){toast(cashCloseMsg({message:'SHAFQ_CASH_UNCLASSIFIED'}));return;}
      showCashCount(snapshot,owner);
    }).catch(function(){if(route()==='#/finance'&&e0===cashModalEpoch)toast('تسكير الصندوق غير متاح حالياً. ما تغيّر أي رصيد.');});
  }
  function showCashCount(snapshot,owner){
    var fields=[{k:'cash_usd',label:'الكاش اللي عدّيته بالدولار',type:'number',req:true,wide:true},{k:'cash_syp',label:'الكاش اللي عدّيته بالليرة السورية',type:'number',req:true,wide:true}];
    var note={html:'<small>'+h(snapshot.day)+' · توقيت دمشق</small>'+ (Number(snapshot.future)?'<p class="mu">الحركات المؤرّخة بعد هاليوم مو ضمن رصيد التسكير.</p>':'')};
    openForm('تسكير صندوق شفق',fields,function(){
      var a=cashInputValue(document.getElementById('m_cash_usd'),'USD'), b=cashInputValue(document.getElementById('m_cash_syp'),'SYP');
      if(a===null||b===null)return {err:'اكتب الكاش لكل عملة. للصندوق الفاضي اكتب 0؛ الليرة بدون كسور.'};
      cashCloseReview(snapshot,owner,a,b);
      return {modalHandled:true};
    },note,'راجع التسكير');
    ['USD','SYP'].forEach(function(c){var input=document.getElementById('m_cash_'+c.toLowerCase()), e=Number(snapshot[c.toLowerCase()]), card=input.parentNode, info=document.createElement('p'), d=document.createElement('p'); info.className='mu';info.textContent='المتوقع: '+fmtNativeCash(e,c); card.insertBefore(info,input); d.className='cash-delta'; card.appendChild(d); function show(){var a=cashInputValue(input,c); d.textContent=a===null?'':cashDiffText(a,e,c); d.dataset.tone=a===null||a===e?'match':a<e?'short':'over';} input.addEventListener('input',show);show();});
  }
  function cashDiffText(a,e,c){ var diff=c==='USD'?Math.round((a-e)*100)/100:a-e;return !diff?'مطابق':(diff<0?'عجز: ':'زيادة: ')+fmtNativeCash(Math.abs(diff),c); }
  function cashReportData(last){return {day:last.day,usd:{expected:Number(last.expectedUSD),counted:Number(last.countedUSD)},syp:{expected:Number(last.expectedSYP),counted:Number(last.countedSYP)}};}
  function showCashReport(last){
    var owner=me();
    SHAFQ_DOCS.closeReport(cashReportData(last)).then(function(c){
      return SHAFQ_DOCS.pdf([c],595.28,297.64).then(function(pdf){
        if(!owner||!me()||owner.id!==me().id||!isMgr())return;
        var m=document.getElementById('modal');
        m.innerHTML='<div class="dlg rcp" role="dialog" aria-modal="true" aria-label="تقرير التسكير"><h2>تقرير التسكير جاهز</h2><p class="mu">تقرير داخلي. ما بينبعت لحدا تلقائياً.</p><img class="rcp-img" alt="تقرير التسكير" src="'+c.toDataURL('image/jpeg',0.7)+'"><div class="acts"><button class="btn pri" type="button" data-act="cashReportSave">حفظ PDF</button>'+btn('إغلاق','close')+'</div></div>';
        m.hidden=false;
        m.querySelector('[data-act=cashReportSave]').addEventListener('click',function(){var u=URL.createObjectURL(pdf),a=document.createElement('a');a.href=u;a.download='shafq-cash-close-'+last.day+'.pdf';a.click();setTimeout(function(){URL.revokeObjectURL(u);},4000);});
      });
    }).catch(function(e){toast(e.message||'تعذر تجهيز التقرير');});
  }
  function cashCloseReview(s,owner,usdCount,sypCount){
    var processing=false, summary=[['USD',usdCount,Number(s.usd)],['SYP',sypCount,Number(s.syp)]].map(function(x){return '<div class="fclose-row"><span>'+h(x[0]==='USD'?'دولار':'ليرة سورية')+'<br><small>'+h('المتوقع: '+fmtNativeCash(x[2],x[0]))+'</small></span><b>'+'<bdi>'+h(fmtNativeCash(x[1],x[0]))+'</bdi><br><small>'+h(cashDiffText(x[1],x[2],x[0]))+'</small></b></div>';}).join('');
    openForm('تأكيد تسكير الصندوق',[],function(){
      if(processing)return {modalHandled:true};
      if(!ONLINE)return {err:'وضع تجريبي. ما تمّ تسجيل تسكير.'};
      if(!isMgr()||me().id!==owner||route()!=='#/finance')return {err:'التسكير غير متاح.'};
      processing=true; var form=document.querySelector('#modal form');Array.prototype.forEach.call(form.elements,function(x){x.disabled=true;});
      return SRV.cashCloseCommit({p_day:s.day,p_counted_usd:usdCount,p_counted_syp:sypCount,p_expected_usd:s.usd,p_expected_syp:s.syp}).then(function(result){
        if(isMgr()&&me().id===owner){cashReadEpoch++;db.cashClose=result;closeForm();render();toast('تسكّر الصندوق. الكاش اللي عدّيته صار رصيد البداية.');if(result&&result.lastClose)showCashReport(result.lastClose);}
        return {modalHandled:true};
      }).catch(function(err){if(form.isConnected){Array.prototype.forEach.call(form.elements,function(x){x.disabled=false;});form.querySelector('[type=submit]').disabled=true;}return {err:cashCloseMsg(err)};});
    },{html:summary+'<p>المبلغ اللي عدّيته بيصير بداية اليوم اللي بعده. الفرق بيتسجّل كتسوية صندوق لحالها، والحركات القديمة ما بتتعدّل.</p><p>بعد التأكيد، ما في إضافة أو إلغاء حركة مالية بتاريخ اليوم المسكّر.</p>'},'تأكيد التسكير');
    var cancel=document.querySelector('#modal [data-act="close"]');if(cancel){cancel.textContent='رجوع';cancel.removeAttribute('data-act');cancel.addEventListener('click',function(){showCashCount(s,owner);var u=document.getElementById('m_cash_usd'),y=document.getElementById('m_cash_syp');if(u&&y){u.value=usdCount;y.value=sypCount;u.dispatchEvent(new Event('input'));y.dispatchEvent(new Event('input'));}});}
  }
  function memberDue(u) {
    var paid = sum(db.moves.filter(function (m) { return live(m) && m.dir === 'out' && m.user_id === u.id; }), function (m) { return m.usd; });
    return { contract: u.contract || 0, paid: paid, left: Math.max(0, (u.contract || 0) - paid) };
  }
  function clientEnd(c) { return c.start_date && c.months ? addMonths(c.start_date, num(c.months)) : ''; }
  function daysTo(s) { return Math.round((new Date(s + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 86400000); }

  /* ---------- قطع الواجهة ---------- */
  function kpi(label, val, hi, sub) { return '<div class="kpi' + (hi ? ' hi' : '') + '"><span>' + h(label) + '</span><b' + (/[\u0600-\u06FF]/.test(String(val)) ? ' class="ar"' : '') + '>' + h(val) + '</b>' + (sub ? '<small>' + h(sub) + '</small>' : '') + '</div>'; }
  function tile(title, summ, body, open) { return '<details class="tile"' + (open ? ' open' : '') + '><summary><div><h2>' + h(title) + '</h2><span>' + summ + '</span></div>' + CHEV + '</summary><div class="body">' + body + '</div></details>'; }
  function rows(list) { return list.length ? '<div class="rows">' + list.map(function (r) { return '<div><span>' + r[0] + '</span><span class="mu">' + r[1] + '</span></div>'; }).join('') + '</div>' : '<p class="empty">لا شيء بعد.</p>'; }
  function btn(label, act, data, cls) { var d = ''; Object.keys(data || {}).forEach(function (k) { d += ' data-' + k + '="' + h(data[k]) + '"'; }); return '<button type="button" class="btn ' + (cls || '') + '" data-act="' + act + '"' + d + '>' + h(label) + '</button>'; }
  function avatar(u) { return '<span class="av" aria-hidden="true">' + (u.photo ? '<img src="' + h(u.photo) + '" alt="">' : h((u.name || '؟').charAt(0))) + '</span>'; }

  var NAV = [
    ['الرئيسية', [['لوحة اليوم', '#/'], ['التقويم', '#/calendar'], ['المهام', '#/tasks']]],
    ['العمل', [['العملاء', '#/clients'], ['المشاريع', '#/m/projects'], ['الدرون', '#/m/drone'], ['المعدات', '#/m/gear'], ['التسويق', ''], ['ميتا', ''], ['المراسل', '#/reporter']]],
    ['الناس', [['الفريق', '#/team'], ['الرسائل', '#/inbox'], ['فريلانس', '#/m/talent'], ['بنك المؤثرين', '#/m/influencers'], ['العملاء المحتملون', '#/m/leads'], ['صندوق الطلبات', '#/m/inbox']]],
    ['المال', [['المالية', '#/finance'], ['الأوراق', '#/m/papers'], ['التقارير', '#/reports']]]
  ];
  var rsum = {}, redit = {};
  function roleAccess(role, scope) {
    var plan = scope === 'client' ? 'يشوف خطة المحتوى الخاصة بهالعميل. ' : '';
    if (/وجه|إعلامي/.test(role)) return (scope === 'client' ? plan : '') + 'ما بيشتغل بالمواد، ما بيشوف ملفات.';
    if (/مونتير|مونتاج/.test(role)) return plan + 'بيشوف كل مواد المشروع (خام ونهائي).';
    if (/مصمم/.test(role)) return plan + 'بيشوف مواده ومواد المصورين.';
    if (/كاتب/.test(role)) return (scope === 'client' ? 'لازم يشوف خطة المحتوى (هو بيكتبها). ' : '') + 'من المواد بيشوف اللي رفعه هو.';
    return plan + 'من المواد بيشوف اللي رفعه هو بس.';
  }
  function rolesRecap(rows, scope) {
    var ok = (rows || []).filter(function (r) { return r.user && r.role; });
    if (!ok.length) return '<p class="warn">ما انحفظ أي سطر كامل (دور وشخص).</p>';
    return '<div class="sbox" role="status"><h2>انحفظ ✓ هيك بيشوف كل واحد</h2><div class="slist">' + ok.map(function (r) { var u = byId('users', r.user); return '<div class="sline"><span class="s-main"><b>' + h(u ? u.name : '') + ' <span class="type">' + h(r.role) + '</span></b><small>' + h(roleAccess(r.role, scope)) + '</small></span></div>'; }).join('') + '</div><p class="mu">العميل ما بيشوف المواد الخام أبداً، وبيشوف النهائي اللي بترسله إلو بس.</p></div>';
  }
  function faceOnly() { var u = me(), t = (u && u.title) || ''; return !!u && u.role === 'member' && /وجه|إعلامي/.test(t) && !/مصور|مونتير|مصمم|كاتب|مخرج|درون|بايلوت|مدير/.test(t); }
  var MNAV = [['اليوم', '#/'], ['مهامي', '#/tasks'], ['العملاء', '#/clients'], ['مالي', '#/money'], ['المشاريع', '#/crew'], ['ملفي', '#/profile']];
  var TI = {"bell": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z\"/><path d=\"M10 20.5a2 2 0 0 0 4 0\"/></svg>", "cal": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"4\" y=\"5\" width=\"16\" height=\"15\" rx=\"2\"/><path d=\"M4 10h16M9 3v4M15 3v4\"/></svg>", "send": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20.5 3.5 3.5 10.6l6.8 2.6 2.6 6.8z\"/><path d=\"m10.3 13.2 4.4-4.4\"/></svg>", "sun": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4\"/></svg>", "moon": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z\"/></svg>", "home": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z\"/></svg>", "tasks": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><path d=\"m8 12 3 3 5-6\"/></svg>", "users": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"9\" r=\"3.2\"/><path d=\"M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6\"/><path d=\"M15.5 6.2a3 3 0 0 1 0 5.6M17.5 14.6c1.6.6 2.7 2 3 4.4\"/></svg>", "money": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"6\" width=\"18\" height=\"12\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2.6\"/><path d=\"M6.5 9.5v5M17.5 9.5v5\"/></svg>", "more": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 7h16M4 12h16M4 17h16\"/></svg>", "user": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8.5\" r=\"3.6\"/><path d=\"M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6\"/></svg>", "x": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6 6 18\"/></svg>"};
  var TABS = [['اليوم', '#/', 'home'], ['المهام', '#/tasks', 'tasks'], ['العملاء', '#/clients', 'users'], ['الفريق', '#/team', 'user'], ['المالية', '#/finance', 'money']];
  var CTABS = [['الرئيسية', '#/', 'home'], ['المحتوى', '#/content', 'cal'], ['الخطة', '#/plan', 'tasks'], ['حسابي', '#/account', 'money']];
  var MTABS = [['اليوم', '#/', 'home'], ['مهامي', '#/tasks', 'tasks'], ['العملاء', '#/clients', 'users'], ['مالي', '#/money', 'money'], ['ملفي', '#/profile', 'user']];
  function tabbar() {
    var r = route(), base = (r.indexOf('#/client/') === 0 || r.indexOf('#/mc/') === 0) ? '#/clients' : r === '#/full' ? '#/' : r, list = isMgr() ? TABS : (me() && me().role === 'client') ? CTABS : MTABS;
    var out = '<nav class="tabbar" aria-label="التنقل السريع">' + list.map(function (t) { var on = base === t[1]; return '<a href="' + t[1] + '" class="tab' + (on ? ' on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + TI[t[2]] + '<span>' + t[0] + '</span></a>'; }).join('');
    if (isMgr()) out += '<button type="button" class="tab" data-act="moreNav" aria-label="كل الأقسام">' + TI.more + '<span>المزيد</span></button>';
    else if (me() && me().role === 'client') out += '<button type="button" class="tab" data-act="msgAdmin" aria-label="راسل الإدارة">' + TI.send + '<span>راسلنا</span></button>';
    return out + '</nav>';
  }
  function moreSheet() {
    if (!isMgr()) return '';
    var skip = ['#/', '#/tasks', '#/clients', '#/finance', '#/m/influencers'], r = route();
    var body = '', opened = false;
    NAV.forEach(function (g) {
      var ts = g[1].filter(function (i) { return i[1] && skip.indexOf(i[1]) < 0; }); if (g[0] === 'المال') ts = ts.concat([['مستحقات الشغل', '#/work']]);
      if (!ts.length) return;
      var hasOn = ts.some(function (t) { return r === t[1]; }), op = hasOn || (!opened && g[0] === 'العمل');
      if (op) opened = true;
      body += '<details class="mg"' + (op ? ' open' : '') + '><summary><span>' + h(g[0]) + '</span><small>' + ts.length + '</small>' + CHEV + '</summary><div class="mg-l">' + ts.map(function (t) { return '<a href="' + t[1] + '" class="' + (r === t[1] ? 'on' : '') + '">' + h(t[0]) + '</a>'; }).join('') + '</div></details>';
    });
    body += '<details class="mg"><summary><span>حسابي</span><small>1</small>' + CHEV + '</summary><div class="mg-l"><a href="#/profile" class="' + (r === '#/profile' ? 'on' : '') + '">ملفي</a></div></details>';
    return '<div class="more" role="dialog" aria-label="كل الأقسام"><div class="more-h"><h2>كل الأقسام</h2><button type="button" class="nav-x" data-act="moreNav" aria-label="إغلاق">' + TI.x + '</button></div><div class="more-g mg-wrap">' + body + '</div></div>';
  }
  function appbar() { var rt = route(); return '<header class="appbar">' + (rt === '#/' || rt === '#' || rt === '' ? '' : '<button type="button" class="ab-ic ab-back" data-act="goBack" aria-label="رجوع"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>') + '<a class="ab-brand" href="#/" aria-label="الرئيسية"><img class="lg-w" src="' + LOGO_W + '" alt=""><img class="lg-b" src="' + LOGO_B + '" alt=""><b>شفق</b></a><span class="ab-acts">' + (isMgr() || me().role === 'client' ? '' : '<button type="button" class="ab-ic" data-act="msgAdmin" aria-label="راسل الإدارة">' + TI.send + '</button>') + bellBtn('ab-ic') + '<button type="button" class="ab-ic" data-act="theme" aria-label="تبديل الثيم">' + (document.body.classList.contains('t-light') ? TI.moon : TI.sun) + '</button><a class="ab-who" href="' + (me().role === 'client' ? '#/account' : '#/profile') + '" aria-label="حسابي">' + avatar(me()) + '</a></span></header>'; }
  function isPhone() { return window.matchMedia && window.matchMedia('(max-width:900px)').matches; }
  function route() { return location.hash || '#/'; }
  function navHtml() {
    var r = route(), base = r.indexOf('#/client/') === 0 ? '#/clients' : r.indexOf('#/crew/') === 0 ? '#/crew' : r, out = '';
    if (isMgr()) out += '<a class="brand" href="/" title="ارجع لموقع شفق ميديا"><img class="lg-w" src="' + LOGO_W + '" alt="شعار شفق"><img class="lg-b" src="' + LOGO_B + '" alt="شعار شفق"><div><b>شفق ميديا</b><span>' + (isMgr() ? 'نظام إدارة الأعمال' : 'واجهة الفريق') + '</span></div></a>';
    if (!isMgr()) { return out + MNAV.filter(function (i) { return !(i[1] === '#/crew' && faceOnly()); }).map(function (i) { return '<a href="' + i[1] + '" class="' + (base === i[1] ? 'on' : '') + '">' + i[0] + '</a>'; }).join('') + timeBox(); }
    var cur = secOf(r);
    NAV.forEach(function (g, gi) {
      out += '<a class="sec' + (gi === cur ? ' on' : '') + '" href="' + secHref(g) + '"' + (gi === cur ? ' aria-current="page"' : '') + '>' + g[0] + '</a>';
    });
    return out + timeBox();
  }
  function secHref(g) { for (var k = 0; k < g[1].length; k++) if (g[1][k][1]) return g[1][k][1]; return '#/soon/' + encodeURIComponent(g[1][0][0]); }
  function secOf(r) {
    var base = r.indexOf('#/client/') === 0 ? '#/clients' : r === '#/full' ? '#/' : r;
    for (var a = 0; a < NAV.length; a++) for (var b = 0; b < NAV[a][1].length; b++) { var i = NAV[a][1][b]; if ((i[1] && i[1] === base) || (!i[1] && r === '#/soon/' + encodeURIComponent(i[0]))) return a; }
    return -1;
  }
  function secTabs() {
    if (!isMgr()) return '';
    var r = route(), g = secOf(r); if (g < 0) return '';
    var base = r.indexOf('#/client/') === 0 ? '#/clients' : r === '#/full' ? '#/' : r;
    return '<nav class="stabs" aria-label="' + h(NAV[g][0]) + '">' + NAV[g][1].map(function (i) {
      var href = i[1] || '#/soon/' + encodeURIComponent(i[0]), on = href === base || href === r;
      return '<a href="' + href + '" class="' + (on ? 'on' : '') + (i[1] ? '' : ' soon') + '"' + (on ? ' aria-current="page"' : '') + '>' + h(i[0]) + '</a>';
    }).join('') + '</nav>';
  }
  function timeBox() { return '<div class="timebox"><span class="clock" id="clock"></span><span>' + h(longDates()).replace(' · ', '</span><span>') + '</span></div>'; }
  function topHtml() {
    var u = me(), out = '<div class="top">';
    if (isMgr()) {
      out += '<details class="menu"><summary><span>العملاء</span>' + CHEV + '</summary><div class="pop">' +
        db.clients.map(function (c) { return '<a href="#/client/' + h(c.id) + '">' + h(c.name) + '</a>'; }).join('') +
        '<a href="#/clients" class="mu">+ إضافة عميل</a></div></details>';
      var r = db.rates[today()];
      if (rateSug()) out += rateSugHtml('side');
      out += '<div class="pill"><label for="rate">سعر الصرف اليوم</label><input id="rate" inputmode="numeric" data-chg="rate" placeholder="أدخل السعر" value="' + (r ? h(r) : '') + '"><span>ل.س</span></div>';
    }
    out += '<div class="grow"></div>' + bellBtn('btn ic') + '<button type="button" class="btn ic" data-act="theme" aria-label="تبديل الثيم" title="تبديل الثيم">' + (document.body.classList.contains('t-light') ? TI.moon : TI.sun) + '</button>';
    out += '<a class="who" href="#/profile" aria-label="الملف الشخصي">' + avatar(u) + '<span><b>' + h(u.name) + '</b><small>' + h(u.title || (isMgr() ? 'المدير' : 'عضو الفريق')) + ' · ملفي</small></span></a></div>';
    return out;
  }
  /* ---------- الشريط الجانبي الزجاجي (المدير) ---------- */
  var GI = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    dot: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/></svg>'
  };
  var RI = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z"/></svg>',
    work: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1"/><path d="M3 13c3 1.5 6 2 9 2s6-.5 9-2"/></svg>',
    team: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 19c0-3 2.7-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4.5 1.6 4.5 4"/></svg>',
    money: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V6.5A2.5 2.5 0 0 1 6.5 4H17"/><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M21 12h-4a2 2 0 0 0 0 4h4"/><circle cx="17.2" cy="14" r=".8" fill="currentColor" stroke="none"/></svg>'
  };
  var gsbOpen = (function () { try { var v = localStorage.getItem('shafq_gsb'); if (v !== null) return v === '1'; } catch (e) { } return !isPhone(); })();
  function gsbSet(v) {
    v = !!v;
    clearTimeout(gsbSet.t);
    if (!v && gsbOpen) {
      gsbOpen = false;
      try { localStorage.setItem('shafq_gsb', '0'); } catch (e) { }
      document.body.classList.remove('gsb-open');
      document.body.classList.add('gsb-cls');
      gsbSet.t = setTimeout(function () { document.body.classList.remove('gsb-cls'); }, 300);
      return;
    }
    document.body.classList.remove('gsb-cls');
    gsbOpen = v;
    try { localStorage.setItem('shafq_gsb', gsbOpen ? '1' : '0'); } catch (e) { }
    document.body.classList.toggle('gsb-open', gsbOpen);
  }
  function gsbLogo(cls) { return '<span class="gsb-logo ' + (cls || '') + '"><img src="' + LOGO_B + '" alt="شعار شفق"></span>'; }
  function gsbHtml() {
    var r = route(), gm = isMgr(), u = me(), isC = u.role === 'client';
    var base = (r.indexOf('#/client/') === 0 || r.indexOf('#/mc/') === 0) ? '#/clients' : r === '#/full' ? '#/' : r;
    if (isC) base = (r === '#/content' || r === '#/plan' || r === '#/account') ? r : '#/';
    var openT = db.tasks.filter(function (t) { return !t.done; }).length;
    var rail;
    if (gm) rail = [['الرئيسية', '#/', RI.home], ['العمل', '#/clients', RI.work], ['الفريق', '#/team', RI.team], ['المالية', '#/finance', RI.money]];
    else if (isC) rail = [['الرئيسية', '#/', TI.home], ['المحتوى', '#/content', TI.cal], ['الخطة', '#/plan', TI.tasks], ['حسابي', '#/account', TI.money], ['راسلنا', 'msgAdmin', TI.send]];
    else rail = [['اليوم', '#/', TI.home], ['مهامي', '#/tasks', TI.tasks], ['العملاء', '#/clients', TI.users], ['مالي', '#/money', TI.money], ['ملفي', '#/profile', TI.user]];
    var out = '<aside class="gsb" aria-label="القائمة الجانبية">';
    out += '<nav class="gsb-rail" aria-label="تنقل سريع">' + (gm ? '<button type="button" class="gsb-i gsb-lg" data-act="gsbToggle" aria-label="فتح القائمة">' + gsbLogo() + '</button>' : '<a href="#/" class="gsb-i gsb-lg" aria-label="الرئيسية">' + gsbLogo() + '</a>');
    rail.forEach(function (x) {
      if (x[1].charAt(0) === '#') out += '<a href="' + x[1] + '" class="gsb-i' + (base === x[1] ? ' on' : '') + '" aria-label="' + h(x[0]) + '" title="' + h(x[0]) + '">' + x[2] + '</a>';
      else out += '<button type="button" class="gsb-i" data-act="' + x[1] + '" aria-label="' + h(x[0]) + '" title="' + h(x[0]) + '">' + x[2] + '</button>';
    });
    if (!gm) out += '<button type="button" class="gsb-i gsb-th" data-act="theme" aria-label="تبديل الثيم" title="تبديل الثيم">' + (document.body.classList.contains('t-light') ? TI.moon : TI.sun) + '</button>';
    out += '</nav>';
    if (gm && (r === '#/' || r === '' || r === '#')) out += rateChipHtml();
    if (!gm) return out + '</aside>';
    out += '<div class="gsb-pan" role="dialog" aria-label="كل الأقسام"><div class="gsb-ph">' + gsbLogo('gsb-lg2') + '<div><b>شفق ميديا</b><small>نظام إدارة الأعمال</small></div><button type="button" class="gsb-x" data-act="gsbToggle" aria-label="طي القائمة">' + GI.chev + '</button></div>';
    out += '<label class="gsb-s">' + GI.search + '<input type="search" class="gsb-q" placeholder="بحث بكل الأقسام…" aria-label="بحث بكل الأقسام" autocomplete="off"></label><div class="gsb-sc">';
    var compactRoutes = ['#/','#/calendar','#/tasks','#/clients','#/m/projects','#/m/drone','#/inbox','#/finance','#/my-accounts'];
    function sidebarGroups(secondary) {
    NAV.forEach(function (g) {
      var ts = g[1].filter(function (i) { return i[1]; });
      if (g[0] === 'المال') ts = ts.concat([['حساباتي', '#/my-accounts'], ['مستحقات الشغل', '#/work']]);
      ts = ts.filter(function(t){return (compactRoutes.indexOf(t[1])<0) === secondary;});
      if (!ts.length) return;
      out += '<div class="gsb-g"><div class="gsb-t">' + h(g[0]) + '</div>' + ts.map(function (t) {
        return '<a href="' + t[1] + '" class="gsb-it' + (base === t[1] ? ' on' : '') + '"' + (base === t[1] ? ' aria-current="page"' : '') + '><span>' + h(t[0]) + '</span>' + (t[1] === '#/tasks' && openT ? '<em>' + openT + '</em>' : '') + '</a>';
      }).join('') + '</div>';
    });
    }
    sidebarGroups(false);
    out += '<details class="gsb-more"><summary class="gsb-it">المزيد ' + GI.chev + '</summary>'; sidebarGroups(true); out += '</details>';
    out += '</div><div class="gsb-ft"><a href="#/profile" class="gsb-who">' + avatar(u) + '<span><b>' + h(u.name) + '</b><small>' + h(u.title || 'المدير') + '</small></span></a><button type="button" class="gsb-i" data-act="theme" aria-label="تبديل الثيم">' + (document.body.classList.contains('t-light') ? TI.moon : TI.sun) + '</button></div></div>';
    return out + '<div class="gsb-scrim" data-act="gsbToggle"></div></aside>';
  }
  function shell(content) { var gm = isMgr(); document.body.classList.add('gsb-on'); document.body.classList.toggle('gsb-mgr', gm); document.body.classList.toggle('gsb-open', gm && gsbOpen); return appbar() + gsbHtml() + '<div class="shell"><nav class="nav" aria-label="أقسام النظام"><button type="button" class="nav-x" data-act="moreNav" aria-label="إغلاق القائمة">' + TI.x + '</button>' + navHtml() + '</nav>' + moreSheet() + '<main' + (route() === '#/finance' ? ' class="show-top"' : '') + '>' + topHtml() + secTabs() + content + '</main></div>' + tabbar(); }
  function head(h1, sub, acts) { return '<div class="head"><div><h1>' + h(h1) + '</h1><p>' + h(sub) + '</p></div><div class="acts">' + (acts || '') + '</div></div>'; }

  /* ---------- الشاشات ---------- */
  function matUrl(t) { var u = t && t.mat_url ? String(t.mat_url) : ''; return /^https:\/\/drive\.google\.com\//.test(u) ? u : ''; }
  var MATFOLDER = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
  function matBtn(t) { var u = matUrl(t); return u ? '<a class="btn pri mat-b" target="_blank" rel="noopener" href="' + h(u) + '">' + MATFOLDER + '<span>المواد الخام</span></a>' : ''; }
  function taskRow(t, showWho) {
    var meta = (showWho ? h(userName(t.user_id)) + ' · ' : '') + h(t.client_name || clientName(t.client_id)) + ' · ' + h(dateAr(t.due));
    return '<div><label class="chk"><input type="checkbox" data-chg="task" data-id="' + h(t.id) + '"' + (t.done ? ' checked' : '') + '><span class="' + (t.done ? 'done' : '') + '">' + h(t.title) + '</span></label><span class="mu">' + meta + (isMgr() ? ' ' + btn(matUrl(t) ? 'تعديل رابط المواد' : '+ رابط المواد', 'taskMat', { id: t.id }, 'sm') + ' ' + btn('حذف', 'delTask', { id: t.id }, 'sm') : '') + '</span>' + (matUrl(t) ? '<div class="mat-r">' + matBtn(t) + '</div>' : '') + '</div>';
  }
  function taskList(list, showWho) { return list.length ? '<div class="rows">' + list.map(function (t) { return taskRow(t, showWho); }).join('') + '</div>' : '<p class="empty">لا مهام.</p>'; }

  function vDash() {
    var t = today(), tm = addDays(t, 1), mv = db.moves.filter(live);
    var inT = sum(mv.filter(function (m) { return m.date === t && m.dir === 'in'; }), function (m) { return m.usd; });
    var outT = sum(mv.filter(function (m) { return m.date === t && m.dir === 'out'; }), function (m) { return m.usd; });
    var owe = db.debts.filter(function (d) { return !d.settled && d.dir === 'owe' && !isWork(d); }), owed = db.debts.filter(function (d) { return !d.settled && d.dir === 'owed' && !isWork(d); });
    var open = db.tasks.filter(function (x) { return !x.done; });
    var tToday = open.filter(function (x) { return x.due === t; }), tTom = open.filter(function (x) { return x.due === tm; }), late = open.filter(function (x) { return x.due < t; });
    var alerts = [];
    if (!db.rates[t]) alerts.push(rateSug() ? ['سعر الليرة اليوم: <span class="ltr">' + h(Number(rateSug().rate).toLocaleString('en-US')) + '</span> ل.س', btn('اعتماد', 'rateOk', {}, 'pri sm')] : ['سعر الصرف لم يُدخل اليوم', 'أدخله من الأعلى']);
    if (late.length) alerts.push(['مهام تجاوزت موعدها', String(late.length)]);
    db.debts.filter(function (d) { return !d.settled && d.due && daysTo(d.due) <= 7; }).forEach(function (d) { alerts.push([(d.dir === 'owe' ? 'دين عليّ: ' : 'دين لي: ') + h(dName(d)), daysTo(d.due) < 0 ? 'فات موعده' : 'خلال ' + daysTo(d.due) + ' يوم']); });
    db.clients.forEach(function (c) { var e = clientEnd(c); if (e && daysTo(e) >= 0 && daysTo(e) <= 30) alerts.push(['عقد ' + h(c.name) + ' ينتهي', 'خلال ' + daysTo(e) + ' يوم']); });
    alerts = alerts.concat(modAlerts());
    var mInc = sum(mv.filter(function (m) { return m.dir === 'in' && monthOf(m.date) === monthOf(t); }), function (m) { return m.usd; });
    var goal = num(db.settings.goal), pct = goal ? Math.min(100, Math.round(mInc / goal * 100)) : 0, bx = box();
    var team = db.users.filter(function (u) { return u.role === 'member' && u.active !== false; });
    var dues = team.map(function (u) { return [u, memberDue(u)]; }).filter(function (x) { return x[1].left > 0; });
    var c = '<div class="head" style="border-bottom:1px solid var(--ln);padding-bottom:20px"><div><h1>' + greet() + '، ' + h(me().name) + '</h1></div></div>';
    c += '<div class="kpis">' + kpi('الصندوق', usd(bx.total), false, 'دولار ' + usd(bx.USD) + ' · ليرة ' + syp(bx.SYP)) + '</div>';
    c += '<div class="tiles">' +
      tile('اليوم', tToday.length + ' مهام', taskList(tToday, true)) +
      tile('غداً', tTom.length + ' مهام', taskList(tTom, true)) +
      tile('المراسل', alerts.length + ' تنبيهات', rows(alerts)) +
      tile('هدف الشهر', goal ? pct + '% من ' + h(usd(goal)) : 'لم يُحدد هدف', (goal ? '<div><b class="ltr">' + h(usd(mInc)) + '</b> <span class="mu">من <span class="ltr">' + h(usd(goal)) + '</span></span></div><div class="bar" role="img" aria-label="تحقق ' + pct + ' بالمئة"><i style="width:' + pct + '%"></i></div>' : '') + btn('تحديد الهدف', 'goal')) +
      tile('الصندوق', 'المجموع <span class="ltr">' + h(usd(bx.total)) + '</span>', rows([['رصيد الدولار', '<span class="ltr">' + h(usd(bx.USD)) + '</span>'], ['رصيد الليرة', h(syp(bx.SYP))], ['المجموع بالدولار', '<span class="ltr">' + h(usd(bx.total)) + '</span>']])) +
      tile('مستحقات الفريق', '<span class="ltr">' + h(usd(sum(dues, function (x) { return x[1].left; }))) + '</span> · ' + dues.length + ' أعضاء', rows(dues.map(function (x) { return [h(x[0].name) + ' · ' + h(x[0].title || ''), '<span class="ltr">' + h(usd(x[1].left)) + '</span>']; }))) +
      dashExtra() + '</div>';
    return shell(c);
  }

  function simpleList(list, empty) { return list.length ? '<div class="slist">' + list.join('') + '</div>' : '<p class="empty">' + empty + '</p>'; }
  function taskLine(t, who) {
    var t0 = today(), late = t.due < t0;
    return '<label class="sline"><input type="checkbox" data-chg="task" data-id="' + h(t.id) + '"' + (t.done ? ' checked' : '') + '><span class="s-main"><b class="' + (t.done ? 'done' : '') + '">' + h(t.title) + '</b><small>' + (who ? h(userName(t.user_id)) + ' · ' : '') + h(t.client_name || clientName(t.client_id)) + (late ? ' · <em class="late">متأخرة</em>' : t.due === t0 ? '' : ' · ' + h(dateAr(t.due))) + '</small></span></label>' + (matUrl(t) ? '<span class="mat-r">' + matBtn(t) + '</span>' : '');
  }
  var DI = {
    money: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M8 7h6.5a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7"/></svg>',
    chart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V9m5.5 10V5M15 19v-8m5 8V7"/></svg>',
    msg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v10H8l-4 3z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>'
  };
  function dcell(icon, title, sub, num, href, action) {
    var inner = '<span class="dtx"><b><span class="dic">' + icon + '</span>' + h(title) + '</b><small>' + sub + '</small></span><span class="dnum ltr">' + h(num) + '</span>';
    if (action) return '<button type="button" class="dcell dcell-action" data-act="' + action + '">' + inner + '</button>';
    return href ? '<a class="dcell" href="' + href + '">' + inner + '</a>' : '<div class="dcell">' + inner + '</div>';
  }
  function donePhrase(n) { return n === 0 ? 'ولا وحدة منجزة' : n === 1 ? 'وحدة منجزة' : '<span class="ltr">' + n + '</span> منجزة'; }
  function rateChipHtml() {
    var a = rateSug(), r = db.rates[today()];
    var v = r ? Number(r).toLocaleString('en-US') : a ? Number(a.rate).toLocaleString('en-US') : '—';
    return '<button type="button" class="gsb-rate' + (a ? ' pend' : '') + '" data-act="rateChip" aria-label="سعر الصرف اليوم"><span class="v">' + v + '</span><span class="u">ل.س</span><span class="c">' + (a ? 'اعتماد ‹' : r ? 'معتمد' : 'أدخل ‹') + '</span></button>';
  }
  function vDashSimple() {
    var t = today(), mv = db.moves.filter(live);
    var inT = sum(mv.filter(function (m) { return m.date === t && m.dir === 'in'; }), function (m) { return m.usd; });
    var mInc = sum(mv.filter(function (m) { return m.dir === 'in' && monthOf(m.date) === monthOf(t); }), function (m) { return m.usd; });
    var mOut = sum(mv.filter(function (m) { return isBusinessExpense(m) && monthOf(m.date) === monthOf(t); }), function (m) { return m.usd; });
    var outT = sum(mv.filter(function (m) { return m.date === t && m.dir === 'out'; }), function (m) { return m.usd; });
    var dueT = db.tasks.filter(function (x) { return x.due <= t; });
    var openT = dueT.filter(function (x) { return !x.done; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
    var reqN = items('request').filter(function (x) { return x.status === 'جديد'; }).length;
    var c = '<div class="hello dh"><div class="dh-tx"><h1>' + greet() + '، ' + h(me().name) + '</h1><p class="mu">' + h(longDates().split(' · ')[0]) + '</p></div><div class="dh-acts">' + bellBtn('dbell') + '<button type="button" class="dbell dth" data-act="theme" aria-label="تبديل الثيم" title="تبديل الثيم">' + (document.body.classList.contains('t-light') ? TI.moon : TI.sun) + '</button></div></div>';
    c += '<div class="dslide" id="dslide"><div class="dpage"><h2 class="dsec">ملخص اليوم</h2><div class="dgrid">';
    c += dcell(DI.money, 'دخل اليوم', 'اضغط لتسجيل حركة', usd(inT), '', 'todayIncome');
    c += dcell(DI.money, 'خرج اليوم', 'اضغط لتسجيل مصروف', usd(outT), '', 'todayExpense');
    c += dcell(DI.chart, 'صافي الشهر', 'حتى ' + h(dateAr(t)), usd(mInc - mOut));
    c += dcell(DI.msg, 'طلبات بلا رد', reqN ? 'افتح البانيل للرد' : 'كل الطلبات مجابة', String(reqN), '#/m/inbox');
    c += dcell(DI.check, 'مهام اليوم', donePhrase(dueT.length - openT.length), String(openT.length));
    c += '</div></div><div class="dpage"><h2 class="dsec">مهام اليوم <span class="mu">' + openT.length + '</span></h2>';
    c += simpleList(openT.slice(0, 8).map(function (x) { return taskLine(x, true); }), 'ما في مهام لليوم.') + (openT.length > 8 ? '<a class="btn sm" href="#/tasks" style="margin-top:10px">كل المهام</a>' : '');
    c += '</div></div>';
    if (isMgr()) c += '<div class="dvoice"><button type="button" class="vz-mic" data-act="voiceOpen" aria-label="أمر صوتي"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><span>اضغط واحكي</span></div>';
    c += '<div class="ddots" id="ddots" data-act="dpage" role="button" aria-label="التبديل بين الملخص والمهام"><i class="on"></i><i></i><span id="dhint">اسحب للمهام</span></div>';
    c += '<div class="dfoot"><a class="dfull" href="#/full">اللوحة الكاملة</a><img src="' + LOGO_B + '" alt="">شفق ميديا · <span class="ltr">' + new Date().getFullYear() + '</span></div>';
    return shell(c);
  }
  function myTasks() { var u = me(); return db.tasks.filter(function (x) { return x.user_id === u.id; }); }
  function mcKey(t) { return t.client_id || ('n:' + (t.client_name || 'عام')); }
  var teamPlan = { user: '', list: undefined, detail: undefined, key: '', requests: {} };
  function resetTeamPlans() {
    teamPlan = { user: '', list: undefined, detail: undefined, key: '', requests: {} };
  }
  function teamPlanData(key) {
    var user = me();
    if (teamPlan.user !== user.id) { resetTeamPlans(); teamPlan.user = user.id; }
    var field = key ? 'detail' : 'list';
    if (key && teamPlan.key !== key) {
      teamPlan.key = key; teamPlan.detail = undefined; delete teamPlan.requests.detail;
    }
    if (!ONLINE) {
      return db.clients.filter(function (c) { return !key || c.id === key; }).map(function (c) {
        var roles = normRoles(c).filter(function (r) { return r.user === user.id; }).map(function (r) { return r.role; });
        var saved = db.settings['plan_' + c.id];
        if (!roles.length || !saved || saved.active === false || !saved.data) return null;
        return { id: c.id, name: c.name, roles: roles, title: saved.data.title, date: saved.data.date, plan: key ? saved.data : null };
      }).filter(Boolean);
    }
    if (teamPlan[field] === undefined && !teamPlan.requests[field]) {
      var request = {}, current = teamPlan;
      current.requests[field] = request;
      SRV.rpc('team_content_plans', { p_client: key || null }).then(function (rows) {
        return Array.isArray(rows) ? rows : [];
      }, function () { return { error: true }; }).then(function (result) {
        if (teamPlan !== current || current.requests[field] !== request || !me() || me().id !== user.id) return;
        delete current.requests[field]; current[field] = result;
        if (route() === '#/' || route() === '#/team-plans' || route().indexOf('#/team-plan/') === 0) render();
      });
    }
    return teamPlan[field];
  }
  function teamPlanStatus(rows) {
    if (rows === undefined) return '<p class="empty" role="status">جارٍ تحميل الخطط…</p>';
    if (rows.error) return '<p class="warn">تعذر تحميل الخطط.</p>' + btn('إعادة المحاولة', 'teamPlanRefresh', {}, 'sm');
    return '<p class="empty">ما في خطة مفعّلة متاحة إلك هون. راجع مدير المشروع إذا كانت الخطة جاهزة.</p>';
  }
  function teamPlanRows(rows) {
    return rows && rows.length ? simpleList(rows.map(function (x) {
      var meta = (x.roles || []).filter(Boolean).join('، ');
      return '<a class="sline link" href="#/team-plan/' + encodeURIComponent(x.id) + '"><span class="s-main"><b>' + h(x.name) + '</b><small>' + h([meta, x.date].filter(Boolean).join(' · ')) + '</small></span>' + CHEV + '</a>';
    })) : teamPlanStatus(rows);
  }
  function vTeamPlans() {
    return shell(head('خطط المحتوى', 'خطط العملاء اللي إلك دور معهم', '<a class="btn" href="#/">رجوع لليوم</a>') + teamPlanRows(teamPlanData()));
  }
  function vTeamPlan(key) {
    var rows = teamPlanData(key), item = rows && rows[0], back = '<a class="btn" href="#/team-plans">كل الخطط</a>';
    if (!item) return shell(head('خطة المحتوى', '', back) + teamPlanStatus(rows));
    var tasks = myTasks().filter(function (t) { return t.client_id === key && !t.done; });
    var roles = (item.roles || []).filter(Boolean).join('، ');
    var header = head(item.name, item.title || 'خطة المحتوى', back + '<a class="btn" href="#/crew">المواد والمونتاج</a>' + btn('تحديث الخطة', 'teamPlanRefresh', {}, 'sm'));
    return shell(header + '<section class="sbox"><h2>دوري بالخطة</h2>' + (roles ? '<p class="mu">' + h(roles) + '</p>' : '') +
      simpleList(tasks.map(function (t) { return taskLine(t, false); }), 'ما في مهام مفتوحة.') +
      '</section>' + privatePlanFrame(key));
  }
  function privatePlanForFrame(key) {
    var user = me(), r = route();
    var allowed = user && (
      (user.role === 'client' && key === 'own' && r === '#/plan') ||
      (user.role === 'member' && r === '#/team-plan/' + key) ||
      (user.role === 'manager' && r === '#/preview-plan/' + key)
    );
    if (!allowed) return Promise.resolve(null);
    if (!ONLINE) {
      var saved = db.settings['plan_' + (key === 'own' ? user.client_id : key)];
      if (user.role === 'member') {
        var assigned = teamPlanData(key);
        return Promise.resolve(assigned[0] ? assigned[0].plan : null);
      }
      return Promise.resolve(saved && (user.role === 'manager' || saved.active !== false) ? saved.data : null);
    }

    return SRV.rpc('private_content_plan', { p_client: key === 'own' ? null : key }).then(function (plan) {
      if (!plan || !me() || me().id !== user.id || route() !== r) return null;
      var assets = [[plan, 'pdf'], [plan.client || {}, 'logo']];
      return Promise.all(assets.map(function (asset) {
        var src = asset[0][asset[1]];
        if (!src) return;
        return SRV.planAssetUrl(src).then(function (url) { asset[0][asset[1]] = url; }, function () {
          delete asset[0][asset[1]];
          plan.asset_error = true;
        });
      })).then(function () {
        return me() && me().id === user.id && route() === r ? plan : null;
      });
    });
  }
  function privatePlanFrame(key) {
    return '<iframe class="team-plan-frame" title="خطة المحتوى" src="../p/?embed=1&amp;private=' + encodeURIComponent(key) + '" referrerpolicy="no-referrer"></iframe>';
  }
  function isEditor() { var u = me(); return !!u && u.role === 'member' && /مونتير|مونتاج/.test(u.title || ''); }
  function editorReels() {
    if (!ONLINE) return '<section class="sbox"><h2>الريلات</h2><p class="empty">يحتاج اتصال.</p></section>';
    if (crewState.projects === null) { crewLoad(); return '<section class="sbox"><h2>الريلات</h2><p class="empty">جارٍ التحميل…</p></section>'; }
    var l = crewState.projects || [];
    return '<section class="sbox"><h2>ريلاتي <span class="mu">' + l.length + '</span></h2>' + (l.length ? '<div class="slist">' + l.map(function (p) {
      return '<a class="sline link" href="#/crew/' + h(p.id) + '"><span class="s-main"><b>' + h(p.name) + '</b><small>' + h([p.client_name || 'بدون عميل', (p.files || 0) + ' ملف'].join(' · ')) + '</small></span>' + CHEV + '</a>';
    }).join('') + '</div>' : '<p class="empty">ما في ريلات مسندة إلك بعد.</p>') + '</section>';
  }
  function vMemberHome() {
    var u = me(), t = today(), open = myTasks().filter(function (x) { return !x.done; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
    var now = open.filter(function (x) { return x.due <= t; }), next = open.filter(function (x) { return x.due > t; })[0];
    var c = '<div class="hello"><h1>' + greet() + '، ' + h(u.name) + '</h1><p class="mu">' + h(longDates()) + '</p></div>';
    if (isEditor()) { c += editorReels(); } else {
    var plans = teamPlanData();
    c += '<section class="sbox"><h2>خطط المحتوى</h2>' + teamPlanRows(plans && plans.length ? plans.slice(0, 3) : plans) + (plans && plans.length > 3 ? '<a class="btn sm" href="#/team-plans">كل الخطط</a>' : '') + '</section>'; }
    c += '<section class="sbox"><h2>مهام اليوم <span class="mu">' + now.length + '</span></h2>' + simpleList(now.map(function (x) { return taskLine(x, false); }), 'ما عندك مهام لليوم.') + '</section>';
    c += '<section class="sbox"><h2>أقرب موعد</h2>' + (next ? '<div class="slist"><div class="sline"><span class="s-main"><b>' + h(next.title) + '</b><small>' + h(next.client_name || 'عام') + ' · ' + h(dateAr(next.due)) + '</small></span></div></div>' : '<p class="empty">ما في مواعيد قادمة.</p>') + '</section>';
    return shell(c);
  }
  function vMemberTasks() {
    var all = myTasks(), open = all.filter(function (x) { return !x.done; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; }), done = all.filter(function (x) { return x.done; }).slice(-10).reverse();
    var c = head('مهامي', open.length + ' مهام مفتوحة');
    c += '<section class="sbox"><h2>المفتوحة</h2>' + simpleList(open.map(function (x) { return taskLine(x, false); }), 'ما عندك مهام مفتوحة.') + '</section>';
    c += '<section class="sbox"><h2>آخر المنجز</h2>' + simpleList(done.map(function (x) { return taskLine(x, false); }), 'ما في مهام منجزة بعد.') + '</section>';
    return shell(c);
  }
  function memberClients() {
    var g = {}, t = today();
    myTasks().forEach(function (x) { var k = mcKey(x); if (!g[k]) g[k] = { key: k, name: x.client_name || clientName(x.client_id) || 'عام', open: 0, next: '' }; if (!x.done) { g[k].open++; if (!g[k].next || x.due < g[k].next) g[k].next = x.due; } });
    return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.open - a.open; });
  }
  function vMemberClients() {
    var list = memberClients();
    var c = head('العملاء', list.length + ' عملاء مرتبطين بمهامك', (isEditor() ? '' : '<a class="btn" href="#/team-plans">خطط المحتوى</a>'));
    c += simpleList(list.map(function (x) { return '<a class="sline link" href="#/mc/' + encodeURIComponent(x.key) + '"><span class="s-main"><b>' + h(x.name) + '</b><small>' + (x.open ? x.open + ' مهام مفتوحة' + (x.next ? ' · أقرب موعد ' + h(dateAr(x.next)) : '') : 'ما في مهام مفتوحة') + '</small></span>' + CHEV + '</a>'; }), 'لسا ما في عملاء مرتبطين بمهامك.');
    return shell(c);
  }
  function vMemberClient(key) {
    var x = memberClients().filter(function (c) { return c.key === key; })[0];
    if (!x) return shell(head('العميل غير موجود', '', '<a class="btn" href="#/clients">رجوع</a>'));
    var ts = myTasks().filter(function (t) { return mcKey(t) === key; }), open = ts.filter(function (t) { return !t.done; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
    var c = head(x.name, open.length + ' مهام مفتوحة معه', '<a class="btn" href="#/clients">رجوع</a>');
    c += '<section class="sbox"><h2>مهامي مع ' + h(x.name) + '</h2>' + simpleList(open.map(function (t) { return taskLine(t, false); }), 'ما في مهام مفتوحة.') + '</section>';
    return shell(c);
  }
  function vMemberMoney() {
    var u = me(), d = memberDue(u), pays = db.moves.filter(function (m) { return live(m) && m.dir === 'out' && m.user_id === u.id; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var c = head('مالي', 'حسابك مع شفق ميديا');
    c += '<div class="kpis">' + kpi('المتبقي لك', usd(d.left), true) + kpi('المدفوع لك', usd(d.paid), false, pays.length + ' دفعات') + kpi('قيمة العقد', usd(d.contract)) + '</div>';
    c += '<section class="sbox"><h2>الدفعات اللي استلمتها</h2>' + simpleList(pays.map(function (m) { return '<div class="sline"><span class="s-main"><b class="ltr" style="text-align:right">' + h(usd(m.usd)) + '</b><small>' + h(dateAr(m.date)) + (m.note ? ' · ' + h(m.note) : '') + '</small></span></div>'; }), 'لسا ما في دفعات مسجلة.') + '</section>';
    c += '<section class="sbox"><h2>اشتغلت شي ما انحسب؟</h2><p class="mu" style="font-size:14px">ابعت للإدارة طلب محاسبة على شغل إضافي، أو تذكير بدفعة متأخرة.</p><div class="acts">' + btn('طلب محاسبة على شغل', 'msgAdmin', { kind: 'pay' }, 'pri') + btn('تذكير بدفعة', 'msgAdmin', { kind: 'remind' }) + '</div></section>';
    return shell(c);
  }
  var MSG_KINDS = [['remind', 'تذكير'], ['request', 'طلب'], ['note', 'ملاحظة'], ['pay', 'طلب محاسبة على شغل']];
  function msgAdminForm(kind) {
    var u = me(), isC = u.role === 'client', cname = isC && pstate.data && pstate.data.client ? pstate.data.client.name : '';
    var kinds = isC ? MSG_KINDS.filter(function (k) { return k[0] !== 'pay'; }) : MSG_KINDS;
    openForm('راسل الإدارة', [
      { k: 'kind', label: 'نوع الرسالة', type: 'select', options: kinds, value: kind || 'remind', wide: true },
      { k: 'amount', label: 'المبلغ بالدولار (للمحاسبة، اختياري)', type: 'number', wide: true },
      { k: 'text', label: 'الرسالة', type: 'area', wide: true, req: true }
    ], function (v) {
      var body = String(v.text || '').trim(), k = kinds.filter(function (x) { return x[0] === v.kind; })[0] || kinds[0], amt = num(v.amount);
      if (!body) return { err: 'اكتب نص الرسالة.' };
      if (body.length > 280) return { err: 'الرسالة طويلة. خليها أقل من 280 حرف.' };
      if (!ONLINE) return 'هذه نسخة تجريبية: الرسالة ما بتنبعت فعلياً.';
      var who = (cname || u.name) + (isC ? ' (عميل)' : '');
      return SRV.notify([{ to: 'managers', title: k[1] + ' من ' + who, body: (amt > 0 && v.kind === 'pay' ? 'المبلغ: ' + usd(amt) + ' · ' : '') + body, tag: 'msg-' + u.id, url: './#/inbox/' + u.id }]).then(function (r) {
        if (r && r.sent) return 'وصلت رسالتك للإدارة';
        return { err: r ? 'انبعتت، بس الإدارة لسا ما فعّلت الإشعارات على جهازها. ابعتها على واتساب كمان لتتأكد.' : 'ما قدرنا نبعت الرسالة. تأكد من الإنترنت وجرّب مرة تانية.' };
      });
    }, 'الرسالة بتوصل للإدارة كإشعار على الجوال.', 'إرسال');
  }
  /* ---------- جرس الإشعارات (محفوظة على هذا الجهاز) ---------- */
  var NKEY = 'shafq.notes.seen', nstate = { list: null, seen: 0 };
  function noteDb() { return new Promise(function (res, rej) { var r = indexedDB.open('shafq-notes', 1); r.onupgradeneeded = function () { r.result.createObjectStore('notes', { keyPath: 'at' }); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function notesAll() {
    if (!window.indexedDB) return Promise.resolve([]);
    return noteDb().then(function (d) { return new Promise(function (res) { var tx = d.transaction('notes', 'readonly'), q = tx.objectStore('notes').getAll(); q.onsuccess = function () { d.close(); res((q.result || []).sort(function (a, b) { return b.at - a.at; })); }; q.onerror = function () { d.close(); res([]); }; }); }).catch(function () { return []; });
  }
  function demoNotes() {
    if (ONLINE) return [];
    var n = Date.now(), role = me() ? me().role : '';
    if (role === 'client') return [{ at: n - 36e5, title: 'نزل منشور جديد على صفحتك', body: 'ريل تحضير الحلويات صار منشور.', url: '#/content' }, { at: n - 864e5, title: 'تذكير بالدفعة', body: 'دفعة الشهر الحالي مستحقة.', url: '#/account' }];
    if (role === 'member') return [{ at: n - 18e5, title: 'مهمة جديدة', body: 'مونتاج ريل الطبق الجديد · مطعم الياسمين', url: '#/tasks' }, { at: n - 72e5, title: 'صباح الخير يزن', body: 'عندك اليوم 3 مهام.', url: '#/' }];
    return [{ at: n - 3e5, title: 'ملاحظة من يزن', body: 'خلصت مونتاج ريل الطبق الجديد، رفعته بمجلد المونتاج. بحاجة ملاحظاتك قبل ما أسلّم.', url: '#/inbox/u2' }, { at: n - 7e5, title: 'تذكير من يزن', body: 'لسا ما وصلتني لقطات يوم الخميس.', url: '#/inbox/u2' }, { at: n - 1e6, title: 'طلب من عيادة النور للأسنان (عميل)', body: 'بدنا نعدّل موعد التصوير لبكرة الصبح إذا ممكن.', url: '#/inbox/cu2' }, { at: n - 9e5, title: 'طلب محاسبة على شغل من يزن', body: 'المبلغ: $50 · تصوير إضافي يوم الخميس', url: '#/team' }, { at: n - 54e5, title: 'دفعة اشتراك جديدة', body: 'باقة النمو (3 أشهر) · $1,755 · مطعم الياسمين', url: '#/m/inbox' }, { at: n - 1728e5, title: 'أنجز يزن مهمة', body: 'تعديل الريل حسب ملاحظات العميل', url: '#/tasks' }];
  }
  function updateBadge() {
    notesAll().then(function (list) {
      if (!list.length) list = demoNotes();
      var seen = +(localStorage.getItem(NKEY) || 0), n = list.filter(function (x) { return x.at > seen; }).length;
      Array.prototype.forEach.call(document.querySelectorAll('.nbadge'), function (el) { el.hidden = !n; el.textContent = n > 9 ? '9+' : String(n); });
    });
  }
  function bellBtn(cls) { return '<a class="' + cls + ' bell" href="#/notes" aria-label="الإشعارات">' + TI.bell + '<i class="nbadge" hidden></i></a>'; }
  function ago(at) { var m = Math.round((Date.now() - at) / 6e4); if (m < 1) return 'هلّق'; if (m < 60) return 'قبل ' + m + ' دقيقة'; var hh = Math.round(m / 60); if (hh < 24) return 'قبل ' + hh + ' ساعة'; var dd = Math.round(hh / 24); return dd === 1 ? 'مبارح' : 'قبل ' + dd + ' يوم'; }
  function hashOf(u) { var x = String(u || ''), i = x.indexOf('#'); return i >= 0 ? x.slice(i) : '#/'; }
  var IKEY = 'shafq.inbox.seen.';
  function msgInfo(x) {
    var m = /#\/inbox\/([\w-]+)/.exec(x.url || ''), t = String(x.title || ''), mm = / من (.+)$/.exec(t), nm = mm ? mm[1].replace(/\s*\(عميل\)\s*$/, '').trim() : '', kind = mm ? t.slice(0, t.length - mm[0].length).trim() : t, u = null, key = '';
    if (m) { key = m[1]; u = byId('users', key) || null; }
    else if (mm && /#\/team$/.test(x.url || '')) { u = db.users.filter(function (z) { return z.name === nm; })[0] || null; key = u ? u.id : 'n:' + nm; }
    else return null;
    if (u && !nm) nm = u.name;
    return { key: key, user: u, name: nm || (u ? u.name : 'غير معروف'), kind: kind, client: /\(عميل\)\s*$/.test(t) || (u && u.role === 'client') };
  }
  function inboxThreads(list) {
    var th = {}, order = [];
    list.slice().sort(function (a, b) { return a.at - b.at; }).forEach(function (x) { var i = msgInfo(x); if (!i) return; if (!th[i.key]) { th[i.key] = { key: i.key, user: i.user, name: i.name, client: i.client, msgs: [] }; order.push(i.key); } th[i.key].msgs.push({ at: x.at, kind: i.kind, body: x.body || '' }); });
    return order.map(function (k) { return th[k]; }).sort(function (a, b) { return b.msgs[b.msgs.length - 1].at - a.msgs[a.msgs.length - 1].at; });
  }
  function inbUnread(t) { var seen = +(localStorage.getItem(IKEY + t.key) || 0); return t.msgs.filter(function (m) { return m.at > seen; }).length; }
  function inbAv(t) { return t.user ? avatar(t.user) : '<span class="av" aria-hidden="true">' + h((t.name || '؟').charAt(0)) + '</span>'; }
  function vInbox(r) {
    if (!isMgr()) { location.hash = '#/notes'; return ''; }
    if (nstate.list === null) { notesAll().then(function (l) { nstate.seen = +(localStorage.getItem(NKEY) || 0); nstate.list = l.length ? l : demoNotes(); render(); }); return shell('<div class="hello"><h1>الرسائل</h1></div><p class="empty">جارٍ التحميل…</p>'); }
    var ths = inboxThreads(nstate.list), key = r.length > 8 ? decodeURIComponent(r.slice(8)) : '';
    var tabs = '<div class="inb-tabs"><a href="#/notes">كل الإشعارات</a><a class="on" href="#/inbox">الرسائل</a></div>';
    if (!key) {
      return shell('<div class="hello"><h1>الرسائل</h1><p class="mu">رسائل الفريق والعملاء للإدارة</p></div>' + tabs + (ths.length ? '<div class="slist">' + ths.map(function (t) {
        var last = t.msgs[t.msgs.length - 1], un = inbUnread(t);
        return '<a class="sline link inb-row' + (un ? ' unread' : '') + '" style="--i:' + ths.indexOf(t) + '" href="#/inbox/' + h(encodeURIComponent(t.key)) + '">' + inbAv(t) + '<span class="s-main"><b>' + h(t.name) + (t.client ? ' <span class="type">عميل</span>' : '') + '</b><small>' + h(last.body) + '</small></span><span class="inb-meta"><em>' + h(ago(last.at)) + '</em>' + (un ? '<i class="inb-n">' + un + '</i>' : '') + '</span></a>';
      }).join('') + '</div>' : '<p class="empty">ما وصلتك رسائل على هالجهاز لسا. رسائل الفريق والعملاء بتظهر هون.</p>'));
    }
    var t = ths.filter(function (z) { return z.key === key; })[0];
    if (!t) return shell(head('الرسائل', '', '<a class="btn" href="#/inbox">رجوع</a>') + '<p class="empty">ما في رسائل من هالشخص على هالجهاز.</p>');
    try { localStorage.setItem(IKEY + key, String(Date.now())); } catch (e) {}
    var wa = t.user && t.user.phone ? 'https://wa.me/' + waPhone(t.user.phone) : '';
    var bubbles = t.msgs.map(function (m, mi) { return '<div class="inb-msg" style="--i:' + mi + '"><div class="inb-bub"><span class="type">' + h(m.kind) + '</span><p>' + h(m.body) + '</p></div><small>' + h(ago(m.at)) + '</small></div>'; }).join('');
    return shell('<div class="inb-top"><a class="btn sm inb-back" href="#/inbox">رجوع</a>' + inbAv(t) + '<div><h1>' + h(t.name) + '</h1><p class="mu">' + (t.client ? 'عميل' : (t.user && t.user.title) || 'الفريق') + ' · ' + t.msgs.length + ' رسائل</p></div></div><div class="inb-thread">' + bubbles + '</div>' +
      '<div class="acts">' + (wa ? '<a class="btn pri" target="_blank" rel="noopener" href="' + h(wa) + '">رد على واتساب</a>' : '') + (t.user && !t.client ? '<a class="btn" href="#/team">صفحة الفريق</a>' : '') + '</div>');
  }
  function vNotes() {
    var isC = me().role === 'client', c = '<div class="hello"><h1>الإشعارات</h1><p class="mu">آخر اللي وصلك على هالجهاز</p></div>';
    if (isMgr()) c += '<div class="inb-tabs"><a class="on" href="#/notes">كل الإشعارات</a><a href="#/inbox">الرسائل</a></div>';
    if (nstate.list === null) {
      notesAll().then(function (l) { nstate.seen = +(localStorage.getItem(NKEY) || 0); nstate.list = l.length ? l : demoNotes(); try { localStorage.setItem(NKEY, String(Date.now())); } catch (e) {} render(); });
      c += '<p class="empty">جارٍ التحميل…</p>';
    } else {
      c += simpleList(nstate.list.map(function (x, xi) { var u = x.at > nstate.seen; return '<a class="sline link nt-row' + (u ? ' unread' : '') + '" style="--i:' + xi + '" href="' + h(hashOf(x.url)) + '"><span class="s-main"><b>' + h(x.title) + '</b><small>' + (x.body ? h(x.body) + ' · ' : '') + h(ago(x.at)) + '</small></span>' + CHEV + '</a>'; }), 'ما وصلك إشعارات لسا. فعّل الإشعارات من ' + (isC ? 'الصفحة الرئيسية' : 'ملفك') + ' لتوصلك هون.');
    }
    if (isC) { document.body.classList.add('gsb-on'); document.body.classList.remove('gsb-mgr'); document.body.classList.remove('gsb-open'); return appbar() + gsbHtml() + '<div class="portal">' + c + '</div>'; }
    return shell(c);
  }
  function vMember() {
    var u = me(), t = today(), mine = db.tasks.filter(function (x) { return x.user_id === u.id; }), open = mine.filter(function (x) { return !x.done; });
    var d = memberDue(u), wk = addDays(t, 7);
    var c = head('أهلاً، ' + u.name, (u.title || 'عضو الفريق') + ' · ' + longDates());
    c += '<div class="kpis">' + kpi('مهام اليوم', String(open.filter(function (x) { return x.due === t; }).length), true) + kpi('هذا الأسبوع', String(open.filter(function (x) { return x.due > t && x.due <= wk; }).length)) + kpi('متأخرة', String(open.filter(function (x) { return x.due < t; }).length)) + kpi('المتبقي لي', usd(d.left)) + '</div>';
    c += tile('مهامي', open.length + ' مهام مفتوحة', taskList(open.sort(function (a, b) { return a.due < b.due ? -1 : 1; }), false), true);
    c += '<div class="tiles">' + tile('مستحقاتي', 'المتبقي <span class="ltr">' + h(usd(d.left)) + '</span>', rows([['قيمة العقد', '<span class="ltr">' + h(usd(d.contract)) + '</span>'], ['المدفوع', '<span class="ltr">' + h(usd(d.paid)) + '</span>'], ['المتبقي', '<span class="ltr">' + h(usd(d.left)) + '</span>']])) +
      tile('دفعاتي', memberPays(u).length + ' دفعات', memberPays(u).length ? '<div class="paylog">' + memberPays(u).slice(0, 10).map(function (m) { return '<div><span>' + h(dateAr(m.date)) + (m.note ? ' · ' + h(m.note) : '') + '</span><span><b class="ltr">' + h(usd(m.usd)) + '</b> <em class="paid">تم القبض</em></span></div>'; }).join('') + '</div>' : '<p class="empty">ما في دفعات بعد.</p>') +
      tile('المنجز', mine.filter(function (x) { return x.done; }).length + ' مهام', taskList(mine.filter(function (x) { return x.done; }).slice(-10).reverse(), false)) + '</div>';
    return shell(c);
  }

  function vClients() {
    var c = head('العملاء', db.clients.length + ' عملاء', btn('+ عميل جديد', 'addClient', {}, 'pri'));
    c += db.clients.length ? '<div class="tiles">' + db.clients.map(function (cl) {
      var e = clientEnd(cl);
      return tile(cl.name, (cl.kind === 'project' ? 'مشروع' : 'إدارة صفحات') + ' · <span class="ltr">' + h(usd(num(cl.value))) + '</span>', rows([['النوع', cl.kind === 'project' ? 'مشروع' : 'إدارة صفحات'], ['القيمة', '<span class="ltr">' + h(usd(num(cl.value))) + '</span>'], ['ينتهي', e ? h(dateAr(e)) : 'غير محدد']]) + '<div class="acts"><a class="btn pri" href="#/client/' + h(cl.id) + '">فتح المساحة</a></div>');
    }).join('') + '</div>' : '<p class="empty">لا عملاء بعد. أضف أول عميل من الزر في الأعلى.</p>';
    return shell(c);
  }

  var DAYS7 = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  function monthName(ym) { try { return new Intl.DateTimeFormat('ar-SY-u-nu-latn', { month: 'long', year: 'numeric' }).format(new Date(ym + '-15T12:00:00')); } catch (x) { return ym; } }
  function planMonth(list) { var t = today(), up = list.filter(function (p) { return (p.date || '') >= t.slice(0, 7); }).map(function (p) { return p.date; }).sort(); return up.length && up[0].slice(0, 7) > t.slice(0, 7) && !list.some(function (p) { return (p.date || '').slice(0, 7) === t.slice(0, 7); }) ? up[0].slice(0, 7) : t.slice(0, 7); }
  function monthCal(list, ym, opt) {
    opt = opt || {};
    var first = new Date(ym + '-01T12:00:00'), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), lead = (first.getDay() + 1) % 7, t = today(), by = {};
    list.forEach(function (p) { if ((p.date || '').slice(0, 7) === ym) (by[p.date] = by[p.date] || []).push(p); });
    Object.keys(by).forEach(function (k) { by[k].sort(function (a, b) { return (a.time || '') < (b.time || '') ? -1 : 1; }); });
    function ev(p) {
      var s = pst(p.status), k = isReel(p) ? 'reel' : /كاروسيل/.test(p.type || '') ? 'car' : 'post', st = opt.client ? (s === 'منشور' ? 'نزل' : '') : pStage(p, s);
      var inner = '<b>' + h(p.name || p.type || 'منشور') + '</b><small>' + h([p.type, p.time, st].filter(Boolean).join(' · ')) + '</small>';
      return opt.client ? '<div class="pc-e ' + k + (s === 'منشور' ? ' done' : '') + '">' + inner + '</div>' : '<button type="button" class="pc-e ' + k + (s === 'منشور' ? ' done' : '') + '" data-act="editItem" data-mod="content" data-id="' + h(p.id) + '" title="تعديل">' + inner + '</button>';
    }
    var g = '', ag = '', n = 0, cells = Math.ceil((lead + days) / 7) * 7;
    for (var i = 0; i < cells; i++) {
      var dn = i - lead + 1;
      if (dn < 1 || dn > days) { g += '<div class="pc-d out" aria-hidden="true"></div>'; continue; }
      var ds = ym + '-' + pad(dn), l = by[ds] || []; n += l.length;
      g += '<div class="pc-d' + (ds === t ? ' now' : '') + (l.length ? ' has' : '') + '"><span class="pc-n">' + dn + '</span>' + l.map(ev).join('') + '</div>';
      if (l.length) ag += '<div class="pc-ag' + (ds === t ? ' now' : '') + '"><div class="pc-agh"><b>' + dn + '</b><span>' + DAYS7[(lead + dn - 1) % 7] + (ds === t ? ' · اليوم' : '') + '</span></div><div class="pc-agl">' + l.map(ev).join('') + '</div></div>';
    }
    return '<div class="pcal"><div class="pc-h">' + DAYS7.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><div class="pc-g">' + g + '</div></div>' +
      '<div class="pc-agenda">' + (ag || '<p class="empty">ما في منشورات بهالشهر.</p>') + '</div>' +
      '<div class="pc-leg"><span><i class="reel"></i>ريل</span><span><i class="post"></i>بوست</span><span><i class="car"></i>كاروسيل</span>' + (n ? '<span class="mu">' + n + ' منشور بالشهر</span>' : '') + '</div>';
  }
  function vClientPlan(id) {
    var cl = byId('clients', id); if (!cl) return shell(head('العميل غير موجود', '', '<a class="btn" href="#/clients">رجوع</a>'));
    var all = items('post').filter(function (x) { return x.client_id === id; }), ym = mstate.pm[id] || (mstate.pm[id] = planMonth(all));
    var c = head('خطة المحتوى', cl.name, btn('+ منشور', 'addPost', { client: id }, 'pri') + '<details class="menu opts"><summary><span>خيارات</span>' + CHEV + '</summary><div class="pop"><a class="btn" href="#/client/' + h(id) + '">رجوع للعميل</a><label class="btn" for="xlfile">رفع ملف إكسل</label>' + btn('تحميل قالب إكسل', 'xlTemplate') + '</div></details><input id="xlfile" type="file" accept=".xlsx" data-chg="xlfile" hidden>');
    c += planBox(cl);
    c += flowView('c' + id, MODS.content, all, { noClient: true });
    c += '<section class="pc-sec"><div class="pc-top"><h2>' + h(monthName(ym)) + '</h2><div class="acts">' + btn('الشهر السابق', 'pmMonth', { id: id, d: -1 }) + btn('الشهر التالي', 'pmMonth', { id: id, d: 1 }) + '</div></div>' + monthCal(all, ym) + '</section>';
    return shell(c);
  }
  function rateSug() { var a = db.settings && db.settings.rate_auto; return a && a.day === today() && Number(a.rate) > 0 && !db.rates[today()] ? a : null; }
  function rateSugHtml(cls) { var a = rateSug(); return a ? '<div class="ratesug' + (cls ? ' ' + cls : '') + '"><span>سعر الليرة اليوم</span><b class="ltr">' + h(Number(a.rate).toLocaleString('en-US')) + '</b><span>ل.س</span>' + btn('اعتماد', 'rateOk', {}, 'pri sm') + '</div>' : ''; }

  function vClient(id) {
    var cl = byId('clients', id); if (!cl) return shell(head('العميل غير موجود', '', '<a class="btn" href="#/clients">رجوع</a>'));
    var mon = monthOf(today()), mv = db.moves.filter(function (m) { return live(m) && m.client_id === id; }), mm = mv.filter(function (m) { return monthOf(m.date) === mon; });
    var inc = sum(mm.filter(function (m) { return m.dir === 'in'; }), function (m) { return m.usd; }), out = sum(mm.filter(isBusinessExpense), function (m) { return m.usd; });
    var team = db.users.filter(function (u) { return u.active !== false; }), e = clientEnd(cl), tasks = db.tasks.filter(function (t) { return t.client_id === id && !t.done; });
    var roles = normRoles(cl), rl = roleList();
    var SS = 'min-height:44px;background:var(--p2);border:1px solid var(--ln);border-radius:5px;padding:0 8px;min-width:0;flex:1 1 120px';
    var IC = { edit: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>', wa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.5A8.4 8.4 0 1 1 21 11.5z"/></svg>' };
    var rolesHtml = '<div class="rows">' + roles.map(function (r, i) {
      var u = byId('users', r.user), editing = redit[id + ':' + i] || !r.user || !r.role;
      if (editing) {
        var opts = TITLES.slice(); if (r.role && opts.indexOf(r.role) < 0) opts.push(r.role);
        var nm = '<select aria-label="الدور" data-chg="rolename" data-id="' + h(id) + '" data-i="' + i + '" style="' + SS + '"><option value="">اختر الدور</option>' + opts.map(function (x) { return '<option value="' + h(x) + '"' + (r.role === x ? ' selected' : '') + '>' + h(x) + '</option>'; }).join('') + '</select>';
        var sel = '<select aria-label="الشخص" data-chg="roleuser" data-id="' + h(id) + '" data-i="' + i + '" style="' + SS + '"><option value="">اختر الشخص</option>' + team.filter(function (x) { return x.role !== 'client'; }).map(function (x) { return '<option value="' + h(x.id) + '"' + (r.user === x.id ? ' selected' : '') + '>' + h(x.name) + '</option>'; }).join('') + '</select>';
        return '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;width:100%">' + sel + nm + '<span class="acts">' + btn('تم', 'roleEdit', { id: id, i: i, off: 1 }, 'sm') + btn('حذف', 'delRole', { id: id, i: i }, 'sm danger') + '</span></div>';
      }
      return '<div style="display:flex;gap:8px;align-items:center;width:100%"><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + h(u ? u.name : '') + '</b><span class="type">' + h(r.role) + '</span>' +
        (u ? '<a class="btn sm" aria-label="واتساب: شو صار معك؟" title="شو صار معك؟ · واتساب" target="_blank" rel="noopener" href="' + h(waLink(u, cl.name)) + '" style="min-width:40px;min-height:40px;padding:0;display:inline-grid;place-items:center">' + IC.wa + '</a>' : '') +
        '<button type="button" class="btn sm" aria-label="تعديل" data-act="roleEdit" data-id="' + h(id) + '" data-i="' + i + '" style="min-width:40px;min-height:40px;padding:0;display:inline-grid;place-items:center">' + IC.edit + '</button></div>';
    }).join('') + '</div>' + btn('+ إضافة دور', 'addRole', { id: id }, 'sm') + ' ' + btn('حفظ الأدوار', 'saveRoles', { id: id }, 'pri sm') + (rsum['c' + id] ? rolesRecap(rsum['c' + id], 'client') : '');
    var c = head(cl.name, (cl.kind === 'project' ? 'مشروع' : 'إدارة صفحات') + (e ? ' · ينتهي ' + dateAr(e) : ''), '<a class="btn pri" href="#/client/' + h(id) + '/plan">خطة المحتوى</a>' + (ONLINE && isMgr() ? btn('رفع مواد', 'clientUpload', { id: id }) : '') + '<details class="menu opts"><summary><span>خيارات</span>' + CHEV + '</summary><div class="pop">' + btn('+ دفعة من العميل', 'addMove', { client: id }) + btn('تعديل بيانات العميل', 'editClient', { id: id }) + (ONLINE && clientUser(cl) ? btn('إرسال إشعار', 'sendNote', { client: id }) : '') + (ONLINE && isMgr() ? btn(db.settings['raw_ok_' + id] ? 'إخفاء المواد الخام عن العميل ✓' : 'إظهار المواد الخام للعميل', 'rawToggle', { id: id }) : '') + clientLoginBtn(cl) + (isMgr() ? btn('حذف العميل', 'delClient', { id: id }, 'danger') : '') + '</div></details>');
    var allIn = sum(mv.filter(function (m) { return m.dir === 'in'; }), function (m) { return m.usd; }), mths = num(cl.months);
    var total = cl.kind === 'project' ? num(cl.value) : (mths ? num(cl.value) * mths : 0);
    c += '<div class="kpis">' + kpi('قيمة العقد', usd(total || num(cl.value)), false, cl.kind === 'project' ? 'للمشروع' : (mths ? usd(num(cl.value)) + ' شهرياً × ' + mths + ' أشهر' : 'شهرياً · المدة غير محددة')) +
      kpi('المقبوض من العميل', usd(allIn), false, 'منه هذا الشهر ' + usd(inc)) +
      kpi('الباقي على العميل', total ? usd(Math.max(0, total - allIn)) : 'غير محدد', true, total ? 'من كامل العقد' : 'حدّد مدة العقد من زر التعديل') +
      kpi('الصافي هذا الشهر', usd(inc)) + '</div>';
    var planLeft = db.items.filter(function (x) { return x.kind === 'post' && x.client_id === id && pst(x.status) !== 'منشور'; }).sort(function (a, b) { return (a.date || '9999') < (b.date || '9999') ? -1 : 1; });
    var planHtml = '';
    if (planLeft.length) {
      var byS = {}; planLeft.forEach(function (x) { var k = pst(x.status); byS[k] = (byS[k] || 0) + 1; });
      var byT = {}; planLeft.forEach(function (x) { var k = x.type || 'منشور'; byT[k] = (byT[k] || 0) + 1; });
      planHtml = '<p class="mu">' + Object.keys(byT).map(function (k) { return h(k) + ': ' + byT[k]; }).join(' · ') + '</p><p class="mu">' + PSTEPS.filter(function (k) { return byS[k]; }).map(function (k) { return h(k) + ': ' + byS[k]; }).join(' · ') + '</p>' +
        '<div class="rows">' + planLeft.slice(0, 8).map(function (x) {
          var up = ONLINE && isMgr() ? '<button type="button" class="btn sm" aria-label="رفع المواد" title="رفع المواد" data-act="clientUpload" data-id="' + h(id) + '" data-item="' + h(x.id) + '" style="min-width:40px;min-height:40px;padding:0;display:inline-grid;place-items:center;flex:none"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 20h16"/></svg></button>' : '';
          return '<div style="display:flex;gap:8px;align-items:center;width:100%"><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + h(x.name) + '">' + h(x.name) + '</b><span class="type" style="flex:none">' + h(pst(x.status)) + '</span><small class="mu" style="flex:none">' + h(x.date ? dateAr(x.date) : '') + '</small>' + up + '</div>';
        }).join('') + '</div>' +
        (planLeft.length > 8 ? '<p class="mu">و ' + (planLeft.length - 8) + ' كمان</p>' : '') + '<a class="btn sm" href="#/client/' + h(id) + '/plan">فتح خطة المحتوى</a>';
    } else if (db.items.some(function (x) { return x.kind === 'post' && x.client_id === id; })) planHtml = '<p class="empty">كل منشورات الخطة اننشرت ✓</p>';
    else planHtml = '<p class="empty">ما في منشورات بخطة المحتوى بعد.</p>';
    c += driveBar(cl) + '<div class="tiles">' + tile('الأدوار', 'من يعمل على العميل', rolesHtml, Object.keys(redit).some(function (k) { return k.indexOf(id + ':') === 0; }) || !!rsum['c' + id] || roles.some(function (r) { return !r.user || !r.role; })) +
      tile('المهام المفتوحة', planLeft.length ? planLeft.length + ' متبقي من الخطة' : tasks.length + ' مهام', planHtml + (tasks.length ? '<h3 class="mu" style="margin:14px 0 6px">مهام يدوية</h3>' + taskList(tasks, true) : '') + btn('+ مهمة', 'addTask', { client: id })) +
      tile('آخر الحركات', mv.length + ' حركة', rows(mv.slice(-8).reverse().map(function (m) { return [h(dateAr(m.date)) + ' · ' + h(m.cat) + (m.note ? ' · ' + h(m.note) : ''), '<span class="ltr">' + (m.dir === 'in' ? '+' : '-') + h(usd(m.usd)) + '</span>']; }))) +
'</div>';
    return shell(c);
  }

  function memberPays(u) { return db.moves.filter(function (m) { return live(m) && m.dir === 'out' && m.user_id === u.id; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }); }
  function memberRow(u) {
    var d = memberDue(u), open = db.tasks.filter(function (t) { return t.user_id === u.id && !t.done; }).length, pays = memberPays(u);
    var body = rows([['الهاتف', '<span class="ltr">' + h(u.phone || '') + '</span>'], ['شام كاش', u.shamcash ? '<span class="ltr">' + h(u.shamcash) + '</span>' : 'غير محدد'], ['قيمة العقد', '<span class="ltr">' + h(usd(d.contract)) + '</span>'], ['المدفوع', '<span class="ltr">' + h(usd(d.paid)) + '</span>'], ['المتبقي', '<span class="ltr">' + h(usd(d.left)) + '</span>'], ['مهام مفتوحة', String(open)]]);
    if (pays.length) body += '<div class="paylog"><h3>الدفعات</h3>' + pays.slice(0, 6).map(function (m) { return '<div><span>' + h(dateAr(m.date)) + (m.note ? ' · ' + h(m.note) : '') + '</span><span><b class="ltr">' + h(usd(m.usd)) + '</b> <em class="paid">تم القبض</em></span></div>'; }).join('') + '</div>';
    body += '<div class="acts">' + btn('دفع له', 'addMove', { user: u.id }, 'sm pri') + '<a class="btn sm" target="_blank" rel="noopener" href="' + h(waLink(u)) + '">واتساب</a>' + (ONLINE ? btn('إشعار', 'sendNote', { uid: u.id }, 'sm') : '') + btn('تعديل', 'editMember', { id: u.id }, 'sm') + btn(u.active === false ? 'تفعيل' : 'إيقاف', 'toggleMember', { id: u.id }, 'sm') + '</div>';
    return '<details class="mrow' + (u.active === false ? ' off' : '') + '"><summary>' + avatar(u) + '<span class="mr-main"><b>' + h(u.name) + '</b><small>' + h(tags(u.title).join(' · ') || 'بدون اختصاص') + (u.active === false ? ' · موقوف' : '') + '</small></span><span class="mr-due' + (d.left > 0.005 ? ' has' : '') + '"><small>المتبقي</small><b class="ltr">' + h(usd(d.left)) + '</b></span>' + CHEV + '</summary><div class="mr-body">' + body + '</div></details>';
  }
  function vTeam() {
    var all = db.users.filter(function (u) { return u.role === 'member'; }), act = all.filter(function (u) { return u.active !== false; }), sp = mstate.teamSpec || '';
    var specs = {}; all.forEach(function (u) { tags(u.title).forEach(function (t) { specs[t] = (specs[t] || 0) + 1; }); });
    var c = head('الفريق', act.length + ' أشخاص', btn('+ عضو جديد', 'addMember', {}, 'pri'));
    c += '<div class="kpis">' + kpi('موظفون', String(act.filter(function (u) { return u.kind === 'employee'; }).length)) + kpi('فريلانس', String(act.filter(function (u) { return u.kind !== 'employee'; }).length)) + kpi('مستحقات الفريق', usd(sum(act, function (u) { return memberDue(u).left; })), true).replace('<div class="kpi hi">', '<a class="kpi hi klink" href="#/work">').replace(/<\/div>$/, '</a>') + '</div>';
    if (!all.length) return shell(c + '<p class="empty">لا أعضاء بعد. أضف أول عضو من الزر في الأعلى.</p>');
    c += '<div class="tfilter"><label for="teamspec">الاختصاص</label><select id="teamspec" data-chg="teamspec"><option value="">كل الاختصاصات</option>' + Object.keys(specs).sort().map(function (k) { return '<option value="' + h(k) + '"' + (k === sp ? ' selected' : '') + '>' + h(k) + ' (' + specs[k] + ')</option>'; }).join('') + '</select></div>';
    var fl = all.filter(function (u) { return !sp || tags(u.title).indexOf(sp) >= 0; });
    [['employee', 'الموظفون'], ['freelancer', 'الفريلانس']].forEach(function (g) {
      var l = fl.filter(function (u) { return g[0] === 'employee' ? u.kind === 'employee' : u.kind !== 'employee'; }).sort(function (a, b) { return (a.active === false) - (b.active === false) || (a.name < b.name ? -1 : 1); });
      c += '<details class="tile tgroup"><summary><div><h2>' + g[1] + '</h2><span>' + l.length + ' · المتبقي <span class="ltr">' + h(usd(sum(l.filter(function (u) { return u.active !== false; }), function (u) { return memberDue(u).left; }))) + '</span></span></div>' + CHEV + '</summary><div class="body">' + (l.length ? '<div class="mlist">' + l.map(memberRow).join('') + '</div>' : '<p class="empty">ما في حدا' + (sp ? ' بهالاختصاص' : '') + '.</p>') + '</div></details>';
    });
    return shell(c);
  }

  function vTasks() {
    var t = today(), all = db.tasks.slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; }), open = all.filter(function (x) { return !x.done; });
    var late = open.filter(function (x) { return x.due < t; }), td = open.filter(function (x) { return x.due === t; }), nx = open.filter(function (x) { return x.due > t; }), dn = all.filter(function (x) { return x.done; });
    var c = head('المهام', open.length + ' مهمة مفتوحة · ' + late.length + ' متأخرة', btn('+ مهمة جديدة', 'addTask', {}, 'pri'));
    var tf = mstate.tf || 'open', cats = [['open', 'مفتوحة', open, false], ['today', 'اليوم', td, true], ['late', 'متأخرة', late, false], ['done', 'منجزة', dn, false]];
    c += '<div class="tkd"><div class="kpis k4">' + kpi('مفتوحة', String(open.length)) + kpi('اليوم', String(td.length), true) + kpi('متأخرة', String(late.length)) + kpi('منجزة', String(dn.length)) + '</div>';
    c += tile('متأخرة', late.length + ' مهام', taskList(late, true), late.length > 0) + tile('اليوم', td.length + ' مهام', taskList(td, true), true) + tile('قادمة', nx.length + ' مهام', taskList(nx, true)) + tile('منجزة', dn.length + ' مهام', taskList(dn.slice(-15).reverse(), true)) + '</div>';
    var cur = cats.filter(function (k) { return k[0] === tf; })[0] || cats[0], curList = cur[0] === 'done' ? dn.slice().reverse() : cur[2];
    c += '<div class="tkm"><div class="kpis k4 kbtn" role="tablist" aria-label="تصنيف المهام">' + cats.map(function (k) { return '<button type="button" role="tab" aria-selected="' + (k[0] === cur[0]) + '" class="kpi' + (k[0] === cur[0] ? ' hi' : '') + '" data-act="taskFilter" data-f="' + k[0] + '"><span>' + k[1] + '</span><b>' + k[2].length + '</b></button>'; }).join('') + '</div>';
    c += '<section class="sbox tkl"><h2>' + h(cur[1]) + ' <small>' + curList.length + '</small></h2>' + taskList(curList, true) + '</section></div>';
    return shell(c);
  }

  function vFinance() {
    var t = today(), mon = monthOf(t), mv = db.moves.filter(live), mm = mv.filter(function (m) { return monthOf(m.date) === mon; });
    var inc = sum(mm.filter(function (m) { return m.dir === 'in'; }), function (m) { return m.usd; }), out = sum(mm.filter(isBusinessExpense), function (m) { return m.usd; }), bx = box(), lr = lastRate();
    var c = head('المالية', 'ملخّص الشهر والصندوق', btn('+ دين', 'addDebt') + btn('+ حركة جديدة', 'addMove', {}, 'pri'));
    var rc = db.rates[t] ? '<span>سعر الصرف اليوم</span><b class="ltr">' + h(Number(db.rates[t]).toLocaleString('en-US')) + '</b><small>ل.س للدولار · معتمد</small>' : rateSug() ? '<span>سعر مقترح لليوم (غير معتمد)</span><b class="ltr">' + h(Number(rateSug().rate).toLocaleString('en-US')) + '</b><small>ل.س للدولار · ما رح يتطبق قبل ما تضغط اعتماد</small>' + btn('اعتماد السعر', 'rateOk', {}, 'pri') : '<span>سعر الصرف اليوم</span><b>لم يُدخل</b><small>' + (lr ? 'الحركات بالليرة تُحسب على آخر سعر: ' + h(lr.rate) + ' (' + h(dateAr(lr.date)) + ')' : 'أدخله من الأعلى قبل تسجيل حركة بالليرة') + '</small>';
    c += '<section class="ratecard mo' + (!db.rates[t] ? ' warnc' : '') + '" aria-label="سعر الصرف">' + rc + '</section><div class="rated">';
    if (!db.rates[t] && rateSug()) c += rateSugHtml();
    else if (!db.rates[t]) c += '<p class="warn">سعر الصرف لم يُدخل اليوم.' + (lr ? ' الحركات بالليرة ستُحسب على آخر سعر: ' + h(lr.rate) + ' (' + h(dateAr(lr.date)) + ').' : ' أدخله من الأعلى قبل تسجيل أي حركة بالليرة.') + '</p>';
    c += '</div>';
    c += financeSummary(mm, bx);
    var list = db.moves.slice().sort(function (a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
    var tbd = list.length ? '<div class="tbl"><table><thead><tr><th>التاريخ</th><th>البيان</th><th>المبلغ</th><th>بالدولار</th><th></th></tr></thead><tbody>' + list.map(function (m) {
      var who = (isWithdrawal(m) ? ' · ' + h(WITHDRAWER) : '') + (m.client_id ? ' · ' + h(clientName(m.client_id)) : '') + (m.user_id ? ' · ' + h(userName(m.user_id)) : '');
      return '<tr class="' + (m.is_void ? 'done' : '') + '"><td>' + h(dateAr(m.date)) + '</td><td>' + h(m.cat) + (m.no_cash ? ' <span class="tag-doc">توثيق فقط</span>' : '') + (m.service ? ' · ' + h(m.service) : '') + (m.receipt ? ' · ' + h(m.receipt) : '') + (m.note ? ' · ' + h(m.note) : '') + who + (m.is_void ? ' · ملغاة' : '') + '</td><td>' + (m.cur === 'USD' ? '<span class="ltr">' + h(usd(m.amount)) + '</span>' : h(syp(m.amount)) + ' <span class="mu">@' + h(m.rate) + '</span>') + '</td><td><b class="ltr">' + (m.dir === 'in' ? '+' : '-') + h(usd(m.usd)) + '</b></td><td>' + (m.is_void ? btn('حذف نهائي', 'delMove', { id: m.id }, 'sm') : btn('سند', 'rcpMove', { id:m.id }, 'sm') + btn('إلغاء', 'voidMove', { id: m.id }, 'sm')) + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="empty">لا حركات بعد.</p>';
    var tbm = list.length ? '<div class="mvlist">' + list.map(function (m) {
      var who = (isWithdrawal(m) ? ' · ' + h(WITHDRAWER) : '') + (m.client_id ? ' · ' + h(clientName(m.client_id)) : '') + (m.user_id ? ' · ' + h(userName(m.user_id)) : '');
      var orig = m.cur === 'USD' ? '' : '<small>' + h(syp(m.amount)) + ' @' + h(m.rate) + '</small>';
      return '<div class="mv' + (m.is_void ? ' done' : '') + '"><div class="mv-t"><b>' + h(m.cat) + (m.no_cash ? ' <span class="tag-doc">توثيق فقط</span>' : '') + (m.service ? ' · ' + h(m.service) : '') + '</b><small>' + h(dateAr(m.date)) + (m.receipt ? ' · ' + h(m.receipt) : '') + (m.note ? ' · ' + h(m.note) : '') + who + (m.is_void ? ' · ملغاة' : '') + '</small></div>' +
        '<div class="mv-a"><b class="ltr ' + (m.dir === 'in' ? 'in' : 'out') + '">' + (m.dir === 'in' ? '+' : '-') + h(usd(m.usd)) + '</b>' + orig + (m.is_void ? btn('حذف نهائي', 'delMove', { id: m.id }, 'sm') : btn('سند', 'rcpMove', { id: m.id }, 'sm') + (isWithdrawal(m) ? '' : btn('الطرف', 'editPayee', { id: m.id }, 'sm')) + btn('إلغاء', 'voidMove', { id: m.id }, 'sm')) + '</div></div>';
    }).join('') + '</div>' : '<p class="empty">لا حركات بعد.</p>';
    var tb = '<div class="mvd">' + tbd + '</div><div class="mvm">' + tbm + '</div>';
    c += tile('الحركات', db.moves.length + ' حركة', tb, false);
    c += '<div class="tiles">' +
      tile('الصندوق', 'دولار وليرة', rows([['رصيد الدولار', '<span class="ltr">' + h(usd(bx.USD)) + '</span>'], ['رصيد الليرة', h(syp(bx.SYP))], ['آخر سعر صرف', lr ? h(lr.rate) + ' · ' + h(dateAr(lr.date)) : 'لم يُدخل']])) + '</div>';
    c += '<a class="sbox mo dlink" href="#/work"><b>مستحقات الشغل</b><span>غير مسددة ومسددة</span></a>';
    return shell(c);
  }

  function vMyAccounts() {
    if (!isMgr()) return shell(head('حساباتي', 'منفصل عن مالية شفق', '') + '<p class="empty">هالصفحة بتنفتح بس بحساب عبد الرحمن.</p>');
    var all = db.debts.map(function (d) { return { d: d, m: dMeta(d) }; }).filter(function (x) { return x.m.grp === 'personal'; });
    var oweOpen = all.filter(function (x) { return !x.d.settled && x.d.dir === 'owe'; }), owedOpen = all.filter(function (x) { return !x.d.settled && x.d.dir === 'owed'; }), done = all.filter(function (x) { return x.d.settled; });
    function remOf(x) { return Math.max(0, x.m.tot - x.m.paid); }
    function totOf(list, cur) { return list.filter(function (x) { return x.m.cur === cur; }).reduce(function (a, x) { return a + remOf(x); }, 0); }
    function openRow(x) {
      var d = x.d, m = x.m, rem = remOf(x);
      var amt = debtLocked() ? '<b class="dr-r">•••</b>' : m.paid > 0 ? '<span class="dr-p">تم دفع <b>' + h(dAmt(m.cur, m.paid)) + '</b> من ' + h(dAmt(m.cur, m.tot)) + '</span><span class="dr-r">الباقي <b>' + h(dAmt(m.cur, rem)) + '</b></span>' : '<b class="dr-r">' + h(dAmt(m.cur, m.tot)) + '</b>';
      return '<div class="dr"><div class="dr-t"><b>' + h(m.name) + '</b>' + (d.dir === 'owed' ? '<em>لي</em>' : '') + (m.note ? '<small>' + h(m.note) + '</small>' : '') + (d.due ? '<small>استحقاق ' + h(dateAr(d.due)) + '</small>' : '') + '</div><div class="dr-a">' + amt + '</div><div class="dr-b">' + btn('دفعة', 'payDebt', { id: d.id }, 'sm') + btn('تسديد كامل', 'settle', { id: d.id }, 'sm pri') + btn('نقل إلى مستحقات الشغل', 'moveDebt', { id: d.id }, 'sm dr-mv') + '</div></div>';
    }
    var pending = '<p class="mu">الرصيد الافتتاحي غير محدد بعد. مستحقات الشغل بقيت بمحلها ضمن مالية شفق.</p>';
    var c = head('حساباتي', 'عبد الرحمن فتال يبرودي · منفصل عن مالية شفق', debtLockBtn() + btn('+ دين', 'addDebt', { g: 'personal' }, 'pri'));
    c += '<div class="kpis">' + kpi('الرصيد الحالي', 'غير محدد') + kpi('الرصيد بعد الديون', 'غير محدد') + kpi('عليّ بالدولار', debtShow(usd(totOf(oweOpen, 'USD'))), true) + kpi('عليّ بالليرة', debtShow(syp(totOf(oweOpen, 'SYP')))) + '</div>' + pending;
    c += '<section class="sbox dbt"><h2>ديون عليّ <small>' + oweOpen.length + '</small></h2>' + (oweOpen.length ? '<div class="dl">' + oweOpen.map(openRow).join('') + '</div>' : '<p class="empty">لا ديون عليك.</p>') + '</section>';
    c += '<section class="sbox dbt"><h2>ديون لي <small>' + owedOpen.length + '</small></h2>' + (owedOpen.length ? '<div class="dl">' + owedOpen.map(openRow).join('') + '</div>' : '<p class="empty">لا ديون إلك.</p>') + '</section>';
    c += '<section class="sbox dbt"><h2>مسددة <small>' + done.length + '</small></h2>' + (done.length ? '<div class="dl dn">' + done.map(function (x) {
      var m = x.m; return '<div class="dr"><div class="dr-t"><b>' + h(m.name) + '</b>' + (x.d.dir === 'owed' ? '<em>لي</em>' : '') + (m.at ? '<small>سُدد ' + h(dateAr(m.at)) + '</small>' : '') + '</div><div class="dr-a"><span class="dr-r">' + h(debtShow(dAmt(m.cur, m.tot))) + '</span></div></div>';
    }).join('') + '</div>' : '<p class="empty">لا ديون مسددة بعد.</p>') + '</section>';
    c += '<div class="tiles">' + tile('حركاتي الشخصية', 'الدخل والمصاريف', '<p class="empty">ما في حركات مربوطة بهالحساب بعد.</p>') + '</div>';
    return shell(c);
  }
  function vProfile() {
    var u = me();
    function f(k, label, type, wide) { return '<div class="fld' + (wide ? ' wide' : '') + '"><label for="p_' + k + '">' + label + '</label>' + (type === 'area' ? '<textarea id="p_' + k + '" name="' + k + '">' + h(u[k]) + '</textarea>' : '<input id="p_' + k + '" name="' + k + '" type="' + (type || 'text') + '" value="' + h(u[k]) + '">') + '</div>'; }
    var c = head('الملف الشخصي', isMgr() ? 'المدير · يرى كل شيء' : 'عضو الفريق', btn('تسجيل الخروج', 'logout'));
    c += '<div class="tiles"><section class="tile" style="padding:24px;display:flex;flex-direction:column;align-items:center;gap:12px"><span class="av" style="width:140px;height:140px;font-size:56px;border-width:3px">' + (u.photo ? '<img src="' + h(u.photo) + '" alt="صورة الملف الشخصي">' : h((u.name || '؟').charAt(0))) + '</span><b style="font-size:20px">' + h(u.name) + '</b><span class="mu">' + h(u.title || '') + '</span><div class="acts"><label class="btn pri" for="photo">رفع صورة</label><input id="photo" type="file" accept="image/*" data-chg="photo" hidden>' + (u.photo ? btn('حذف الصورة', 'delPhoto') : '') + '</div></section>';
    c += '<section class="tile" style="padding:24px;grid-column:span 2;min-width:0"><form class="form" data-form="profile">' + f('name', 'الاسم') + f('title', 'الصفة أو العنوان') + '<div class="fld"><label for="p_gender">الجنس</label><select id="p_gender" name="gender"><option value="m"' + (u.gender !== 'f' ? ' selected' : '') + '>ذكر</option><option value="f"' + (u.gender === 'f' ? ' selected' : '') + '>أنثى</option></select></div>' + f('phone', 'رقم التواصل' + (ONLINE && u.login_phone ? ' (رقم الدخول: ' + u.login_phone + ')' : ''), 'tel') + f('email', 'الإيميل', 'email') + f('city', 'المدينة') + f('insta', 'حساب إنستغرام') + f('bio', 'نبذة', 'area', true) + '<div class="fld wide"><p class="err" id="perr"></p><div class="acts"><button class="btn pri" type="submit">حفظ التعديلات</button>' + btn('تغيير كلمة السر', 'chPass') + '</div></div></form></section></div>';
    c += pushTile();
    if (isMgr() && ONLINE) c += tile('سجل النشاط', 'مين غيّر شو ومتى', '<p class="mu">كل إضافة أو تعديل أو حذف على المال والعملاء والفريق بينسجل هون، وما حدا بيقدر يمسحه من التطبيق.</p><div class="acts">' + btn('عرض آخر 60 نشاط', 'auditShow', {}, 'pri') + '</div>');
    if (isMgr()) c += tile('بوابة العملاء', 'رقم الواتساب: ' + h(db.settings.shafq_phone || me().phone || 'غير محدد'), '<p class="mu">زر «شو صار معكم؟» عند المنشور المتأخر، وزر «تواصل مع شفق» في بوابة العميل، يفتحان واتساب على هذا الرقم.</p><div class="acts"><label for="shafqph" class="mu">رقم شفق</label><input id="shafqph" type="tel" data-chg="shafqph" value="' + h(db.settings.shafq_phone || me().phone || '') + '" style="min-height:44px;padding:0 16px;background:var(--p2);border:1px solid var(--ln);border-radius:999px"></div>');
    c += '<p class="mu" style="text-align:center;font-size:12px">نسخة التطبيق: ' + APPV + '</p>';
    if (isMgr() && !ONLINE) c += tile('النسخ الاحتياطي', 'البيانات محفوظة على هذا الجهاز', '<p class="mu">في هذه النسخة البيانات محفوظة في متصفح هذا الجهاز فقط. نزّل نسخة احتياطية بانتظام.</p><div class="acts">' + btn('تنزيل نسخة احتياطية', 'backup') + '<label class="btn" for="restore">استرجاع نسخة</label><input id="restore" type="file" accept="application/json" data-chg="restore" hidden></div>');
    return shell(c);
  }

  function vSoon(name) { return shell(head(name, 'هذا القسم لم يُبنَ بعد', '') + '<p class="empty">القسم مصمم على لوحة التصميم، وسيُبنى في خطوة قادمة.</p>'); }

  function vLoading() { return '<div class="loading"><div class="l-ring"><img class="lg-w" src="' + LOGO_W + '" alt="شعار شفق"><img class="lg-b" src="' + LOGO_B + '" alt="شعار شفق"></div><p>جارٍ تجهيز مكتبك<span class="dots"><i>.</i><i>.</i><i>.</i></span></p></div>'; }
  function authTime() { return ''; }
  function authCard(inner) { return '<div class="auth"><div class="a-bg"><i></i><i></i></div><div class="card"><div class="a-logo"><img class="lg-w" src="' + LOGO_W + '" alt="شعار شفق"><img class="lg-b" src="' + LOGO_B + '" alt="شعار شفق"></div>' + authTime() + inner + '</div></div>'; }
  function vSetup() { return authCard('<h1>إعداد نظام شفق</h1><p>أول دخول: أنشئ حساب المدير.</p><form class="fld" data-form="setup" style="gap:14px"><div class="fld"><label for="s_name">الاسم</label><input id="s_name" name="name" required></div><div class="fld"><label for="s_phone">رقم الموبايل</label><input id="s_phone" name="phone" type="tel" required></div><div class="fld"><label for="s_pass">كلمة السر</label><input id="s_pass" name="pass" type="password" minlength="6" required></div><p class="err" id="aerr"></p><button class="btn pri" type="submit">إنشاء الحساب والدخول</button></form>'); }
  function vLogin() { return authCard('<h1>تسجيل الدخول</h1><p>شفق ميديا · نظام إدارة الأعمال</p><form class="fld" data-form="login" style="gap:14px"><div class="fld"><label for="l_phone">الإيميل أو رقم الموبايل</label><input id="l_phone" name="phone" type="text" inputmode="email" autocapitalize="none" autocomplete="username" dir="ltr" required></div><div class="fld"><label for="l_pass">كلمة السر</label><input id="l_pass" name="pass" type="password" required></div><p class="err" id="aerr"></p><button class="btn pri" type="submit">دخول</button></form>' + (ONLINE ? '<button class="linkbtn" type="button" data-act="forgotOpen">نسيت كلمة السر؟</button>' : '<p>نسيت كلمة السر؟ اطلب من المدير إعادة تعيينها.</p>')); }
  var fstate = { open: false, sent: false, phone: '', wa: '', step: '', who: '' };
  function vForgot() {
    if (fstate.sent) return authCard('<h1>وصل طلبك ✓</h1><p>انبعت إشعار للإدارة. ولتتأكد إنه وصل، ابعت الرسالة على واتساب كمان:</p>' + (fstate.wa ? '<a class="btn pri wa-big" target="_blank" rel="noopener" href="' + h(fstate.wa) + '">إرسال واتساب</a>' : '<p class="warn">ما قدرت أجيب رقم شفق. تواصل مع المدير مباشرة.</p>') + '<button class="linkbtn" type="button" data-act="forgotClose">رجوع لتسجيل الدخول</button>');
    if (fstate.step === 'code') return authCard('<h1>اكتب الكود</h1><p>بعتنا كود من 6 أرقام لإيميلك (' + h(fstate.who) + '). صالح 10 دقائق.</p><form class="fld" data-form="forgotcode" style="gap:14px"><div class="fld"><label for="f_code">الكود</label><input id="f_code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" dir="ltr" required></div><div class="fld"><label for="f_p1">كلمة سر جديدة</label><input id="f_p1" name="p1" type="password" autocomplete="new-password" required></div><div class="fld"><label for="f_p2">كرّرها</label><input id="f_p2" name="p2" type="password" autocomplete="new-password" required></div><p class="err" id="aerr"></p><button class="btn pri" type="submit">حفظ كلمة السر</button></form><button class="linkbtn" type="button" data-act="forgotClose">رجوع لتسجيل الدخول</button>');
    return authCard('<h1>نسيت كلمة السر</h1><p>اكتب إيميلك وبنبعتلك كود بالإيميل. أو اكتب رقمك ومنبعت للإدارة طلب تعيد ضبطها.</p><form class="fld" data-form="forgot" style="gap:14px"><div class="fld"><label for="f_phone">الإيميل أو رقم الموبايل</label><input id="f_phone" name="phone" type="text" inputmode="email" autocapitalize="none" dir="ltr" required value="' + h(fstate.phone) + '"></div><p class="err" id="aerr"></p><button class="btn pri" type="submit">متابعة</button></form><button class="linkbtn" type="button" data-act="forgotClose">رجوع لتسجيل الدخول</button>');
  }

  /* ---------- النوافذ ---------- */
  function renderSelectOptions(options, selected) {
    return options.map(function (o) {
      if (o[2]) return o[2].length ? '<optgroup label="' + h(o[1]) + '">' + renderSelectOptions(o[2], selected) + '</optgroup>' : '';
      return '<option value="' + h(o[0]) + '"' + (String(selected) === String(o[0]) ? ' selected' : '') + '>' + h(o[1]) + '</option>';
    }).join('');
  }
  var formCb = null;
  function openForm(title, fields, cb, note, okLabel) {
    formCb = cb;
    var out = '<div class="dlg" role="dialog" aria-modal="true" aria-label="' + h(title) + '"><h2>' + h(title) + '</h2>' + (note ? (note.html ? '<div class="mu">' + note.html + '</div>' : '<p class="mu">' + h(note) + '</p>') : '') + '<form class="form" data-form="modal">';
    fields.forEach(function (f) {
      var id = 'm_' + f.k, el;
      if (f.type === 'select') el = '<select id="' + id + '" name="' + f.k + '">' + renderSelectOptions(f.options, f.value) + '</select>';
      else if (f.type === 'checks') { var cv = tags(f.value), opts = f.options.concat(cv.filter(function (x) { return f.options.indexOf(x) < 0; })); el = '<div class="checks" id="' + id + '" role="group">' + opts.map(function (o) { return '<label class="chk"><input type="checkbox" name="' + f.k + '" value="' + h(o) + '"' + (cv.indexOf(o) >= 0 ? ' checked' : '') + '><span>' + h(o) + '</span></label>'; }).join('') + '</div>'; }
      else if (f.type === 'file') el = '<input id="' + id + '" name="' + f.k + '" type="file"' + (f.accept ? ' accept="' + h(f.accept) + '"' : '') + (f.multiple ? ' multiple' : '') + ' data-chg="fpick" hidden><label class="btn fpick-b" for="' + id + '">' + (f.multiple ? 'اختيار الملفات' : 'اختيار ملف') + '</label> <span class="mu fpick-n" id="' + id + '_n">ما في شي مختار</span>';
      else if (f.type === 'area') el = '<textarea id="' + id + '" name="' + f.k + '">' + h(f.value) + '</textarea>';
      else if (f.type === 'check') el = null;
      else el = '<input id="' + id + '" name="' + f.k + '" type="' + (f.type || 'text') + '" value="' + h(f.value == null ? '' : f.value) + '"' + (f.req ? ' required' : '') + (f.ph ? ' placeholder="' + h(f.ph) + '"' : '') + (f.type === 'number' ? ' step="any" min="0" inputmode="decimal"' : '') + (f.accept ? ' accept="' + h(f.accept) + '"' : '') + (f.multiple ? ' multiple' : '') + (f.list ? ' list="dl_' + f.k + '" autocomplete="off"' : '') + '>' + (f.list ? '<datalist id="dl_' + f.k + '">' + f.list.map(function (o) { return '<option value="' + h(o) + '">'; }).join('') + '</datalist>' : '');
      if (f.type === 'check') { out += '<div class="fld wide"><label class="doc-check" for="' + id + '"><input id="' + id + '" name="' + f.k + '" type="checkbox"' + (f.value ? ' checked' : '') + '><span><b>' + h(f.label) + '</b>' + (f.hint ? '<small>' + h(f.hint) + '</small>' : '') + '</span></label></div>'; return; }
      out += '<div class="fld' + (f.wide ? ' wide' : '') + '"><label for="' + id + '">' + h(f.label) + '</label>' + el + '</div>';
    });
    out += '<div class="fld wide"><p class="err" id="merr"></p><div class="acts"><button class="btn pri" type="submit">' + h(okLabel || 'حفظ') + '</button>' + btn('إلغاء', 'close') + '</div></div></form></div>';
    var m = document.getElementById('modal'); m.innerHTML = out; m.hidden = false;
    var first = m.querySelector('input,select,textarea'); if (first) first.focus();
  }
  function closeForm() { var m = document.getElementById('modal'); m.hidden = true; m.innerHTML = ''; formCb = null; }
  function memberOpts(none) { return (none ? [['', none]] : []).concat(db.users.filter(function (u) { return u.active !== false && u.role !== 'client'; }).map(function (u) { return [u.id, u.name]; })); }
  function titleList() { return TITLES.slice(); }
  function roleList(raw) { var o = {}; db.clients.forEach(function (c) { normRoles(c).forEach(function (r) { if (r.role) o[r.role] = 1; }); }); return raw ? Object.keys(o) : TITLES.concat(Object.keys(o)).filter(function (x, i, a) { return a.indexOf(x) === i; }); }
  function serviceList() { var o = {}; SERVICES.concat(db.settings.services || []).concat(db.moves.filter(function (m) { var i = m.item_id && byId('items',m.item_id); return !((m.dir === 'in' && m.cat === 'دخل آخر' && !m.client_id && !m.item_id) || (i && i.kind === 'drone' && /^دفعة (قبل|بعد) التصوير/.test(m.service || ''))); }).map(function (m) { return m.service; })).forEach(function (t) { if (t) o[t] = 1; }); return Object.keys(o); }
  function normRoles(c) { if (Array.isArray(c.roles)) return c.roles; var out = []; var r = c.roles || {}; ROLES.forEach(function (x) { if (r[x[0]]) out.push({ role: x[1], user: r[x[0]] }); }); return out; }
  function clientOpts() { return [['', 'عام (بدون عميل)']].concat(db.clients.map(function (c) { return [c.id, c.name]; })); }

  function openTodayMove(dir, draft) {
    if (!isMgr()) return;
    var incoming = dir === 'in'; draft = draft || {};
    var pending = false;
    var members = db.users.filter(function (u) { return u.role === 'member' && u.active !== false; });
    var fields = [
      { k: 'today_dir', label: 'النوع', type: 'select', options: [['in', 'قبض (دخل)'], ['out', 'دفع / سحب']], value: dir, wide: true },
      { k: 'amount', label: 'المبلغ', type: 'number', req: true, ph: '0', value: draft.amount },
      { k: 'cur', label: 'العملة', type: 'select', options: [['USD', 'دولار'], ['SYP', 'ليرة سورية']], value: draft.cur || 'USD' },
      { k: 'date', label: 'التاريخ', type: 'date', value: draft.date == null ? today() : draft.date, req: true, wide: true }
    ];
    if (incoming) {
      fields.push({ k: 'today_source', label: 'عن شو؟', type: 'select', wide: true, value: draft.today_source || '', options: [
        ['', 'اختار مصدر الحركة'],
        ['', 'المشاريع', items('project').map(function (it) { return ['p:' + it.id, it.name]; })],
        ['', 'العملاء الموجودون', db.clients.map(function (c) { return ['c:' + c.id, c.name]; })],
        ['', 'طلبات الدرون الموجودة', items('drone').map(function (it) { return ['d:' + it.id, [it.name, it.area, it.date].filter(Boolean).join(' · ')]; })],
        ['other', 'أخرى']
      ] });
      fields.push({ k: 'today_other', label: 'اسم الدخل', value: draft.today_other, wide: true });
      fields.push({ k: 'today_phase', label: 'عن أي دفعة؟', type: 'select', value: draft.today_phase || '', wide: true, options: [['', 'بدون تحديد'], ['before', 'قبل التصوير'], ['after', 'بعد التصوير / التسليم']] });
    } else {
      fields.push({ k: 'today_purpose', label: 'عن شو؟', type: 'select', wide: true, value: draft.today_purpose || '', options: [['', 'اختار نوع الدفع'], ['team', 'أجر الفريق'], ['personal', WITHDRAWAL]] });
      fields.push({ k: 'today_member', label: 'لمين من الفريق؟', type: 'select', wide: true, value: draft.today_member || '', options: [['', 'اختار عضو من الفريق']].concat(members.map(function (u) { return [u.id, u.name]; })) });
    }
    fields.push({ k: 'note', label: 'ملاحظة داخلية', ph: 'اختياري', value: draft.note, wide: true });
    fields.push({ k: 'no_cash', label: 'توثيق فقط', type: 'check', hint: 'لحركة قديمة الكاش تبعها انعدّ ضمن تسكير سابق. بتنحسب بالدخل وبدفعات العميل، وما بتغيّر الصندوق ولا التسكير.', value: draft.no_cash, wide: true });
    openForm(incoming ? 'حركة مالية جديدة' : 'خرج اليوم', fields, function (v) {
      if (pending) return {modalHandled:true};
      if (!isMgr()) return { err: 'تسجيل الحركة متاح للمدير فقط.' };
      if (db.cashClose && db.cashClose.closedDay && v.date <= db.cashClose.closedDay) return {err:'هاليوم مسكّر. اختار تاريخ يوم مفتوح.'};
      if (!v.date || !/^\d{4}-\d{2}-\d{2}$/.test(v.date) || ['USD', 'SYP'].indexOf(v.cur) < 0) return { err: 'تأكد من التاريخ والعملة.' };
      v.dir = dir; v.client_id = ''; v.item_id = ''; v.user_id = '';
      if (incoming) {
        var source = v.today_source || '', id = source.slice(2), item = /^(d|p):/.test(source) && byId('items', id);
        if (source.indexOf('c:') === 0 && byId('clients', id)) {
          v.cat = 'دفعة عميل'; v.client_id = id;
        } else if (item && ((item.kind === 'drone' && source.indexOf('d:') === 0) || (item.kind === 'project' && source.indexOf('p:') === 0))) {
          v.cat = 'دفعة عميل'; v.item_id = item.id;
          if (item.kind === 'drone') v.service = v.today_phase === 'before' ? 'دفعة قبل التصوير' : v.today_phase === 'after' ? 'دفعة بعد التصوير / التسليم' : '';
        } else if (source === 'other' && String(v.today_other || '').trim()) {
          v.cat = 'دخل آخر'; v.service = String(v.today_other).trim();
        } else return { err: 'اختار مشروع أو عميل أو طلب درون، أو اكتب اسم الدخل.' };
        v.oneOff = true;
      } else if (v.today_purpose === 'personal') {
        v.cat = WITHDRAWAL;
      } else {
        if (v.today_purpose !== 'team') return { err: 'اختار نوع المصروف.' };
        var member = byId('users', v.today_member);
        if (!member || member.role !== 'member' || member.active === false) return { err: 'اختار عضو نشط من الفريق.' };
        v.cat = 'أجر فريق'; v.user_id = member.id;
      }
      var before=db.moves.length, message=saveMove(Object.assign(v,{quiet:true}));
      if (typeof message !== 'string') return message;
      var row=db.moves[before], owner=me().id;
      pending=true;
      var f=document.querySelector('#modal form'); if(f) Array.prototype.forEach.call(f.elements,function(x){x.disabled=true;});
      return Promise.resolve().then(function(){return ONLINE?SRV.push(db):save();}).then(function(){
        if(!isMgr()||me().id!==owner)return {modalHandled:true};
        closeForm();render();toast(message);refreshCashState();
        if (!row.no_cash && row.client_id) notify([{to:{client:row.client_id},title:'وصلتنا دفعتكم',body:amountTxt(row.amount,row.cur)+(row.service?' · '+row.service:'')+(row.receipt?' · وصل '+row.receipt:'')+'. شكراً لثقتكم',tag:'pay'}]);
        if (!row.no_cash && row.user_id && row.user_id!==owner) { var pu=byId('users',row.user_id)||{}; notify([{to:[row.user_id],title:'سجّلنا دفعة '+(pu.gender==='f'?'إلكِ':'إلك'),body:amountTxt(row.amount,row.cur)+(row.note?' · '+row.note:''),tag:'pay'}]); }
        if(!row.no_cash && isMob())receiptForMove(row,true);
        return {modalHandled:true};
      },function(){
        if (ONLINE) { closeForm(); toast('ما تأكد الحفظ. راجع الحركات قبل ما تعيد التسجيل.'); resync(); }
        else { db.moves=db.moves.filter(function(x){return x.id!==row.id;}); db.items=db.items.filter(function(x){return x.move_id!==row.id;}); closeForm(); toast('تعذّر الحفظ.'); }
        return {modalHandled:true};
      });
    }, null, incoming ? 'سجّل الحركة' : 'سجّل الدفع');
    var direction = document.getElementById('m_today_dir');
    direction.closest('.dlg').classList.add('td-dialog');
    direction.addEventListener('change', function () { openTodayMove(direction.value, formVals(direction.form)); });
    var source = document.getElementById('m_today_source'), purpose = document.getElementById('m_today_purpose');
    var err = document.getElementById('merr');
    if (source) {
      var relation = document.createElement('small'); relation.className = 'td-relation'; relation.hidden = true;
      relation.setAttribute('role', 'status'); source.parentNode.appendChild(relation);
      var other = document.getElementById('m_today_other'), phase = document.getElementById('m_today_phase');
      source.parentNode.insertAdjacentHTML('beforeend', btn('+ طلب درون', 'todayNewDrone', {}, 'sm'));
      function syncSource() {
        var option = source.options[source.selectedIndex];
        other.parentNode.hidden = source.value !== 'other'; phase.parentNode.hidden = source.value.indexOf('d:') !== 0;
        relation.hidden = !source.value;
        relation.textContent = !source.value ? '' : (source.value.indexOf('d:') === 0 ? 'الدفعة لطلب درون: ' : source.value.indexOf('p:') === 0 ? 'الدفعة للمشروع: ' : source.value.indexOf('c:') === 0 ? 'الدفعة لحساب عميل: ' : '') + option.textContent;
        err.textContent = '';
      }
      source.addEventListener('change', syncSource); syncSource();
    }
    if (purpose) {
      var select = document.getElementById('m_today_member');
      var named = document.createElement('small'); named.className = 'td-relation'; named.textContent = 'السحب باسم ' + WITHDRAWER; purpose.parentNode.appendChild(named);
      function syncPurpose() {
        named.hidden = purpose.value !== 'personal';
        purpose.form.querySelector('[type=submit]').textContent = named.hidden ? 'سجّل الدفع' : 'سجّل السحب';
        var show = purpose.value === 'team';
        select.parentNode.hidden = !show; select.disabled = !show;
        if (!show) select.value = '';
        err.textContent = '';
      }
      select.addEventListener('change', function () { err.textContent = ''; });
      purpose.addEventListener('change', syncPurpose); syncPurpose();
    }
  }

  function quickDroneFromToday() {
    if (!isMgr()) return;
    if (ONLINE && !SRV.itemsAvailable()) { toast('ربط طلبات الدرون غير متاح حالياً.'); return; }
    var f = document.querySelector('#modal form'); if (!f) return;
    var draft = formVals(f), spec = MODS.drone, saving = false, managerId = me().id;
    openForm('طلب درون جديد', [{k:'name',label:'اسم العميل',req:true,wide:true},{k:'phone',label:'رقم العميل',type:'tel'},{k:'area',label:'المنطقة'},{k:'date',label:'تاريخ الطيران',type:'date'}], function (v) {
      if (saving) return {modalHandled:true};
      if (!isMgr() || me().id !== managerId || !String(v.name || '').trim()) return {err:'اسم العميل مطلوب.'};
      var item = {id:uid(),kind:'drone',status:spec.statuses[0],created:today(),name:v.name.trim(),phone:v.phone.trim(),area:v.area.trim(),date:v.date};
      db.items.push(item); saving = true;
      var curr = document.querySelector('#modal form'), actions = curr.querySelectorAll('button'); Array.prototype.forEach.call(actions,function(x){x.disabled=true;});
      return Promise.resolve().then(function(){ return ONLINE ? SRV.push(db) : save(); }).then(function(){
        if (isMgr() && me().id === managerId) { draft.today_source = 'd:' + item.id; openTodayMove('in', draft); toast('انحفظ طلب الدرون. تسجيل الدفعة لسه ما تم.'); }
        return {modalHandled:true};
      },function(e){ db.items=db.items.filter(function(x){return x.id!==item.id;}); if (isMgr() && me().id===managerId) openTodayMove('in',draft); if(ONLINE)resync(); return {err:'ما تأكد حفظ طلب الدرون. افحص الطلبات قبل إعادة المحاولة.'}; });
    }, 'الطلب بينحفظ أول، وبترجع لنفس مسودة الدفعة.', 'احفظ الطلب');
    var cancel = document.querySelector('#modal [data-act="close"]'); if (cancel) { cancel.removeAttribute('data-act'); cancel.addEventListener('click',function(){openTodayMove('in',draft);}); }
  }
  function saveMove(v) {
        if (!isMgr()) return {err:'تسجيل الحركة متاح للمدير فقط.'};
        if (db.cashClose && db.cashClose.closedDay && v.date <= db.cashClose.closedDay) return {err:'هاليوم مسكّر. اختار تاريخ يوم مفتوح.'};
        if (v.no_cash && !String(v.note || '').trim()) return {err:'اكتب بالملاحظة التاريخ الأصلي للحركة.'};
        if (v.item_id && ONLINE && !SRV.itemsAvailable()) return {err:'ربط المشاريع والطلبات غير متاح حالياً.'};
        var amt = num(v.amount); if (amt <= 0) return { err: 'أدخل مبلغاً أكبر من صفر.' };
        if (CATS_IN.indexOf(v.cat) >= 0 && v.dir !== 'in') return { err: 'هذا التصنيف للقبض. غيّر النوع أو التصنيف.' };
        if (CATS_OUT.indexOf(v.cat) >= 0 && v.dir !== 'out') return { err: 'هذا التصنيف للدفع. غيّر النوع أو التصنيف.' };
        var rate = 1;
        if (v.cur === 'SYP') { rate = db.rates[v.date] || (lastRate() || {}).rate; if (!rate) return { err: 'أدخل سعر الصرف من أعلى الشاشة أولاً.' }; }
        var svc = (v.service || '').trim(), mid = uid(), rcv = ''; v.note = v.note || '';
        if (svc && !v.oneOff && serviceList().indexOf(svc) < 0) { db.settings.services = (db.settings.services || []).concat([svc]); }
        if (v.dir === 'in' && v.client_id) { rcv = nextNo('RCV', v.date); db.items.push({ id: uid(), kind: 'paper', status: 'سارية', created: today(), code: 'RCV', no: rcv, name: clientName(v.client_id), amount: amt, cur: v.cur, date: v.date, move_id: mid, notes: svc }); }
        db.moves.push({ id: mid, date: v.date, dir: v.dir, cat: v.cat, amount: amt, cur: v.cur, rate: rate, usd: v.cur === 'USD' ? amt : amt / rate, note: v.note.trim(), service: svc, receipt: rcv, client_id: v.client_id, user_id: v.user_id, item_id: v.item_id || '', created_by: me().id, is_void: false, no_cash: !!v.no_cash });
        if (!v.no_cash && !v.quiet && v.dir === 'in' && v.client_id) notify([{ to: { client: v.client_id }, title: 'وصلتنا دفعتكم', body: amountTxt(amt, v.cur) + (svc ? ' عن ' + svc : '') + (rcv ? ' · وصل ' + rcv : '') + '. شكراً لثقتكم', tag: 'pay' }]);
        if (!v.no_cash && !v.quiet && v.dir === 'out' && v.user_id && v.user_id !== me().id) { var pu = byId('users', v.user_id) || {}; notify([{ to: [v.user_id], title: 'سجّلنا دفعة ' + (pu.gender === 'f' ? 'إلكِ' : 'إلك') + '', body: amountTxt(amt, v.cur) + (v.note.trim() ? ' · ' + v.note.trim() : ''), tag: 'pay' }]); }
        if (!v.no_cash && !v.quiet && isMob()) { var mvN = db.moves[db.moves.length - 1]; setTimeout(function () { receiptForMove(mvN,true); }, 80); }
        return rcv ? 'سُجّلت الدفعة · وصل ' + rcv : v.user_id && v.dir === 'out' ? 'سُجّلت · تم القبض لـ ' + userName(v.user_id) : 'سُجّلت الحركة';
  }
  /* ---------- سند رسمي PDF (موبايل) ---------- */
  var rcpCur = null;
  function isMob() { return !!(window.matchMedia && matchMedia('(max-width:900px)').matches); }
  /* ---------- الديون ---------- */
  var DSEP = '\u2063';
  function dMeta(d) {
    var p = String(d.party || ''), i = p.indexOf(DSEP), m = { name: p, cur: 'USD', tot: Number(d.usd) || 0, paid: 0, at: '', grp: '', note: '' };
    if (i >= 0) { m.name = p.slice(0, i); p.slice(i + 1).split(';').forEach(function (kv) { var a = kv.split('='); if (a[0] === 'cur') m.cur = a[1] === 'SYP' ? 'SYP' : 'USD'; else if (a[0] === 'tot') m.tot = Number(a[1]) || 0; else if (a[0] === 'paid') m.paid = Number(a[1]) || 0; else if (a[0] === 'at') m.at = a[1] || ''; else if (a[0] === 'g') m.grp = a[1] === 'work' ? 'work' : (a[1] === 'personal' ? 'personal' : ''); else if (a[0] === 'n') { try { m.note = decodeURIComponent(a[1] || ''); } catch (e) { m.note = ''; } } }); }
    return m;
  }
  function dName(d) { return dMeta(d).name; }
  function dPack(name, cur, tot, paid, at, grp, note) { return name + DSEP + 'cur=' + cur + ';tot=' + tot + ';paid=' + paid + (at ? ';at=' + at : '') + (grp ? ';g=' + grp : '') + (note ? ';n=' + encodeURIComponent(note) : ''); }
  function isWork(d) { return dMeta(d).grp === 'work'; }
  function dRate() { var r = db.rates[today()] || (rateSug() || {}).rate || (lastRate() || {}).rate; return Number(r) > 0 ? Number(r) : 0; }
  function dAmt(cur, n) { return cur === 'SYP' ? syp(n) : usd(n); }
  var debtUnlocked = false;
  function debtLocked() { return !!db.settings.debt_pass && !debtUnlocked; }
  function debtShow(x) { return debtLocked() ? '•••' : x; }
  function debtLockBtn() { return db.settings.debt_pass ? (debtLocked() ? btn('فتح القفل', 'debtUnlock', {}, 'pri') + ' ' : btn('قفل المبالغ', 'debtLock') + ' ') : btn('قفل الديون بكلمة سر', 'debtPass') + ' '; }
  function debtTotalsHtml(l) { if (debtLocked()) return '<b>•••</b>'; var u = 0, s = 0; l.forEach(function (d) { var m = dMeta(d), r = Math.max(0, m.tot - m.paid); if (m.cur === 'SYP') s += r; else u += r; }); var out = []; if (u || !s) out.push('<span class="ltr">' + h(usd(u)) + '</span>'); if (s) out.push(h(syp(s))); return out.join(' + '); }
  function dApply(d, m, paid, at) {
    var rem = Math.max(0, m.tot - paid);
    d.party = dPack(m.name, m.cur, m.tot, paid, at || '', m.grp, m.note);
    var base = rem > 0.0001 ? rem : m.tot; d.usd = m.cur === 'SYP' ? (dRate() ? Math.round(base / dRate() * 100) / 100 : 0.01) : base;
    if (rem <= 0.0001) d.settled = true;
  }
  function vDebts(g) {
    g = g === 'work' ? 'work' : '';
    var all = db.debts.map(function (d) { return { d: d, m: dMeta(d) }; }).filter(function (x) { return x.m.grp === g; });
    var open = all.filter(function (x) { return !x.d.settled; }), done = all.filter(function (x) { return x.d.settled; });
    function remOf(x) { return Math.max(0, x.m.tot - x.m.paid); }
    function totOf(dir, cur) { return open.filter(function (x) { return x.d.dir === dir && x.m.cur === cur; }).reduce(function (a, x) { return a + remOf(x); }, 0); }
    var c = head(g ? 'مستحقات الشغل' : 'الديون', 'غير مسددة ومسددة', debtLockBtn() + btn(g ? '+ مستحق' : '+ دين', 'addDebt', { g: g }, 'pri'));
    c += '<div class="kpis">' + (g ? kpi('مستحقات بالدولار', debtShow(usd(totOf('owe', 'USD'))), true) + kpi('مستحقات بالليرة', debtShow(syp(totOf('owe', 'SYP')))) : kpi('عليّ بالدولار', debtShow(usd(totOf('owe', 'USD'))), true) + kpi('عليّ بالليرة', debtShow(syp(totOf('owe', 'SYP')))) + kpi('لي بالدولار', debtShow(usd(totOf('owed', 'USD')))) + kpi('لي بالليرة', debtShow(syp(totOf('owed', 'SYP'))))) + '</div>';
    c += '<section class="sbox dbt"><h2>' + (g ? 'مستحقات الشغل غير المسددة' : 'غير مسددة') + ' <small>' + open.length + '</small></h2>' + (open.length ? '<div class="dl">' + open.map(function (x) {
      var d = x.d, m = x.m, rem = remOf(x);
      var amt = debtLocked() ? '<b class="dr-r">•••</b>' : m.paid > 0 ? '<span class="dr-p">تم دفع <b>' + h(dAmt(m.cur, m.paid)) + '</b> من ' + h(dAmt(m.cur, m.tot)) + '</span><span class="dr-r">الباقي <b>' + h(dAmt(m.cur, rem)) + '</b></span>' : '<b class="dr-r">' + h(dAmt(m.cur, m.tot)) + '</b>';
      return '<div class="dr"><div class="dr-t"><b>' + h(m.name) + '</b>' + (d.dir === 'owed' ? '<em>لي</em>' : '') + (m.note ? '<small>' + h(m.note) + '</small>' : '') + (d.due ? '<small>استحقاق ' + h(dateAr(d.due)) + '</small>' : '') + '</div><div class="dr-a">' + amt + '</div><div class="dr-b">' + btn('دفعة', 'payDebt', { id: d.id }, 'sm') + btn('تسديد كامل', 'settle', { id: d.id }, 'sm pri') + btn(g ? 'نقل إلى الديون' : 'نقل إلى مستحقات الشغل', 'moveDebt', { id: d.id }, 'sm dr-mv') + '</div></div>';
    }).join('') + '</div>' : '<p class="empty">' + (g ? 'لا مستحقات مفتوحة.' : 'لا ديون مفتوحة.') + '</p>') + '</section>';
    c += '<section class="sbox dbt"><h2>مسددة <small>' + done.length + '</small></h2>' + (done.length ? '<div class="dl dn">' + done.map(function (x) {
      var m = x.m; return '<div class="dr"><div class="dr-t"><b>' + h(m.name) + '</b>' + (m.at ? '<small>سُدد ' + h(dateAr(m.at)) + '</small>' : '') + '</div><div class="dr-a"><span class="dr-r">' + h(debtShow(dAmt(m.cur, m.tot))) + '</span></div></div>';
    }).join('') + '</div>' : '<p class="empty">لا ديون مسددة بعد.</p>') + '</section>';
    return shell(c);
  }
  
  var PAY_ROLES={designer:'مصمّم جرافيك',editor:'مونتير',dev:'مطوّر',photo:'مصوّر',marketer:'مسوّق',accountant:'محاسب'};
  function receiptForMove(m, newlyPosted){
    var r=rcpOf(m);
    if(r.kind==='out'){
      if(!isMgr()||!live(m))return;
      if(isWithdrawal(m)){showReceipt(Object.assign({},r,{party:WITHDRAWER,role:'',purpose:WITHDRAWAL}));return;}
      var team=db.users.filter(function(u){return u.role==='member'&&u.active!==false;});
      var chosen=team.some(function(u){return u.id===m.user_id;})?m.user_id:'';
      openForm('وصل دفع',[
        {k:'payee',label:'دُفع إلى',type:'select',value:chosen,wide:true,options:[['','اسم من خارج الفريق']].concat(team.map(function(u){return [u.id,u.name+(u.phone?' · '+String(u.phone).slice(-4):'')];}))},
        {k:'party',label:'اسم المستلم إذا من خارج الفريق',wide:true},
        {k:'role',label:'الصفة',type:'select',options:[['','اختار الصفة'],['designer','مصمّم جرافيك'],['editor','مونتير'],['dev','مطوّر'],['photo','مصوّر'],['marketer','مسوّق'],['accountant','محاسب'],['other','أخرى']]},
        {k:'roleOther',label:'الصفة إذا أخرى'},
        {k:'purpose',label:'وذلك عن',value:r.purpose,req:true,wide:true}
      ],function(v){
        if(!isMgr()||!live(m))return {err:'الحركة مو متاحة.'};
        var role=v.role==='other'?(v.roleOther||'').trim():PAY_ROLES[v.role]||'';
        var selected=v.payee?byId('users',v.payee):null;
        if(v.payee&&(!selected||selected.active===false||selected.role!=='member'))return {err:'اختار عضو فريق متاح.'};
        var party=selected?selected.name:String(v.party||'').trim();
        if(!party||!role||!v.purpose.trim())return {err:'اكتب اسم المستلم والصفة وسبب الدفع.'};
        closeForm();showReceipt(Object.assign({},r,{party:party,role:role,purpose:v.purpose.trim()}));return {modalHandled:true};
      },'معاينة من حركة الصرف المحفوظة. تعبئة الوصل ما بتضيف حركة جديدة.','معاينة PDF');
      return;
    }
    if(r.kind!=='in'){showReceipt(r);return;}
    var linked=m.item_id&&byId('items',m.item_id);
    if (!r.party && linked) r.party = linked.kind==='project' ? (linked.client_id ? clientName(linked.client_id) : linked.party || '') : linked.kind==='drone' ? linked.name || '' : '';
    if(!isMgr()||!live(m))return;
    openForm('وصل قبض',[
      {k:'recipient',label:'مين استلم الدفعة؟',type:'select',value:newlyPosted?'owner':'',options:[['','أكد المستلم'],['owner',WITHDRAWER],['other','آخر']],wide:true},
      {k:'recipientOther',label:'اسم المستلم الفعلي',wide:true},
      {k:'purpose',label:'وذلك عن',value:r.purpose,req:true,wide:true},
      {k:'party',label:'استلمنا من',value:r.party,req:true,wide:true},
      {k:'company',label:'الجهة / الشركة',value:r.company},
      {k:'phone',label:'رقم الهاتف',type:'tel'},
      {k:'installment',label:'عن دفعة / شهر',wide:true},
      {k:'method',label:'طريقة الدفع',type:'select',options:[['','غير محدّدة'],['cash','نقداً'],['transfer','تحويل']]}
    ],function(v){
      if(!isMgr()||!live(m))return {err:'الحركة مو متاحة.'};
      var recipient=v.recipient==='owner'?WITHDRAWER:v.recipient==='other'?String(v.recipientOther||'').trim():'';
      if(!recipient||!v.purpose.trim()||!v.party.trim())return {err:'أكد اسم المستلم وسبب القبض والطرف اللي دفع.'};
      closeForm();showReceipt(Object.assign({},r,v,{recipient:recipient}));return {modalHandled:true};
    },'معاينة من حركة الدخل المحفوظة. تعبئة الوصل ما بتضيف حركة جديدة.','معاينة PDF');
    var recv=document.getElementById('m_recipient'), recvOther=document.getElementById('m_recipientOther');
    function syncRecipient(){recvOther.parentNode.hidden=recv.value!=='other';}
    recv.addEventListener('change',syncRecipient); syncRecipient();
  }

  function rcpOf(m) {
    var asPay = m.dir !== 'in' && m.user_id, party = asPay ? userName(m.user_id) : m.client_id ? clientName(m.client_id) : m.user_id ? userName(m.user_id) : '';
    var item=m.item_id&&byId('items',m.item_id), purpose=[item&&item.name,m.service].filter(Boolean).join(' · ') || m.cat || '';
    return { purpose:purpose, kind: m.dir === 'in' ? 'in' : 'out', no: m.receipt || ('SND-' + String(m.date).replace(/-/g, '') + '-' + String(m.id).slice(-4).toUpperCase()), date: m.date, party: party, desc: [m.cat, m.service, asPay && m.client_id ? clientName(m.client_id) : ''].filter(Boolean).join(' · '), amount: m.amount, cur: m.cur, rate: m.rate, usd: m.usd, company: m.client_id ? clientName(m.client_id) : '' };
  }
  function rcpOfDebt(d, amt, cur) {
    var m = dMeta(d), c = cur || m.cur, am = amt || m.tot;
    return { kind: d.dir === 'owe' ? 'debtout' : 'debtin', no: 'SND-' + today().replace(/-/g, '') + '-' + String(d.id).slice(-4).toUpperCase(), date: today(), party: m.name, desc: d.dir === 'owe' ? 'تسديد دين' : 'استلام دين', amount: am, cur: c, rate: dRate() || 1, usd: c === 'SYP' ? (dRate() ? am / dRate() : 0) : am };
  }
  function rcpDraw(r) {
    var v = 'B';
    var W = 1240, H = 1748, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    var KIND = { 'in': ['سند قبض', 'استلمنا من'], out: ['سند صرف', 'دفعنا إلى'], debtout: ['سند تسديد دين', 'دُفع إلى'], debtin: ['سند استلام دين', 'استلمنا من'] }[r.kind];
    var fonts = Promise.all([document.fonts.load('900 40px Cairo'), document.fonts.load('700 40px Cairo'), document.fonts.load('400 40px Cairo')]);
    var logo = new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = 'icons/logo-white.png'; });
    var logoB = new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = 'icons/logo-black.png'; });
    return Promise.all([fonts, logo, logoB]).then(function (res) {
      var lw = res[1], lb = res[2], LIME = '#C3FA4F', INK = '#121211', CREAM = '#F4F2EA';
      function T(s, px, X, Y, w, col, al, dir) { x.font = (w || 400) + ' ' + px + 'px Cairo, sans-serif'; x.fillStyle = col; x.direction = dir || 'rtl'; x.textAlign = al || 'right'; x.textBaseline = 'alphabetic'; x.fillText(s, X, Y); }
      function RR(X, Y, w, h, rad, fill, stroke, lw2) { x.beginPath(); x.moveTo(X + rad, Y); x.arcTo(X + w, Y, X + w, Y + h, rad); x.arcTo(X + w, Y + h, X, Y + h, rad); x.arcTo(X, Y + h, X, Y, rad); x.arcTo(X, Y, X + w, Y, rad); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw2 || 2; x.stroke(); } }
      function seal(cx, cy, rad, col, bg) {
        x.save(); x.translate(cx, cy); x.rotate(-0.2); x.strokeStyle = col; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, rad, 0, 7); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, rad - 14, 0, 7); x.stroke();
        for (var i = 0; i < 48; i++) { var a = i / 48 * 6.2832; x.beginPath(); x.arc(Math.cos(a) * (rad - 28), Math.sin(a) * (rad - 28), 2.6, 0, 7); x.fillStyle = col; x.fill(); }
        x.textAlign = 'center'; T('شفق', 50, 0, -16, 900, col, 'center'); T('ميديا', 32, 0, 24, 700, col, 'center'); T('سند رسمي', 20, 0, 62, 400, col, 'center'); x.restore();
      }
      var money = r.cur === 'USD' ? usd(r.amount) : syp(r.amount), sub = r.cur !== 'USD' && r.kind !== 'debtout' && r.kind !== 'debtin' ? 'المعادل \u2066' + usd(r.usd) + '\u2069 · سعر الصرف \u2066' + Number(r.rate).toLocaleString('en-US') + '\u2069' : '';
      var rows = [['رقم السند', r.no, 1], ['التاريخ', r.date, 1]]; if (r.party) rows.push([KIND[1], r.party]); if (r.desc) rows.push(['البيان', r.desc]);
      if (v === 'B') {
        x.fillStyle = '#F8F6EF'; x.fillRect(0, 0, W, H);
        x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(36, 36, W - 72, H - 72); x.strokeStyle = 'rgba(18,18,17,.28)'; x.lineWidth = 1.5; x.strokeRect(52, 52, W - 104, H - 104);
        x.fillStyle = INK; x.fillRect(36, 36, W - 72, 290); x.fillStyle = LIME; x.fillRect(36, 326, W - 72, 10);
        var R = W - 100, tx = R;
        if (lw) { var lh = 120, lww = lw.width / lw.height * lh; x.drawImage(lw, R - lww, 86, lww, lh); tx = R - lww - 32; }
        T('شفق ميديا', 70, tx, 200, 900, '#fff', 'right');
        T('رقم السند', 24, 100, 126, 400, '#A3A39C', 'left'); T(r.no, 38, 100, 176, 700, LIME, 'left', 'ltr');
        T('التاريخ', 24, 100, 232, 400, '#A3A39C', 'left'); T(r.date, 32, 100, 276, 700, '#fff', 'left', 'ltr');
        T(KIND[0], 92, R, 500, 900, INK, 'right'); x.fillStyle = LIME; x.fillRect(R - 150, 530, 150, 12);
        var y = 640;
        rows.slice(2).forEach(function (rw) { T(rw[0], 28, R, y, 400, '#6B6B64'); T(rw[1], 50, R, y + 66, 700, INK); y += 104; x.fillStyle = 'rgba(18,18,17,.16)'; x.fillRect(100, y - 18, W - 200, 2); y += 34; });
        y += 10; var bh = sub ? 290 : 230; RR(100, y, W - 200, bh, 18, INK);
        x.fillStyle = LIME; x.fillRect(W - 100 - 10, y + 26, 10, bh - 52);
        T('المبلغ', 28, W - 140, y + 62, 700, '#A3A39C', 'right'); T(money, 112, W / 2 - 10, y + 176, 900, LIME, 'center', r.cur === 'USD' ? 'ltr' : 'rtl'); if (sub) T(sub, 30, W / 2 - 10, y + 238, 400, CREAM, 'center');
        if (lb) { var sh = 250, sw = lb.width / lb.height * sh; x.drawImage(lb, 250 - sw / 2, H - 330 - sh / 2, sw, sh); } else seal(250, H - 330, 120, INK); x.globalAlpha = 1;
        var sy = H - 270; x.fillStyle = INK; x.fillRect(W - 100 - 440, sy, 440, 3); T('عبد الرحمن فتال يبرودي', 42, W - 100 - 220, sy - 24, 900, INK, 'center'); T('التوقيع', 26, W - 100 - 220, sy + 50, 400, '#6B6B64', 'center');
        x.fillStyle = LIME; x.fillRect(36, H - 36 - 22, W - 72, 22); T('صادر عن شفق ميديا', 24, W / 2, H - 100, 400, '#6B6B64', 'center');
      }
      return c;
    });
  }
  function rcpPdf(c) {
    return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.92); }).then(function (b) { return b.arrayBuffer(); }).then(function (ab) {
      var enc = function (s) { return new TextEncoder().encode(s); }, parts = [], offs = [], len = 0, jp = new Uint8Array(ab);
      function add(u) { parts.push(u); len += u.length; } function obj(s) { offs.push(len); add(enc(s)); }
      add(enc('%PDF-1.4\n'));
      obj('1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n'); obj('2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n');
      obj('3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 419.53 595.28]/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>endobj\n');
      offs.push(len); add(enc('4 0 obj<</Type/XObject/Subtype/Image/Width ' + c.width + '/Height ' + c.height + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + jp.length + '>>stream\n')); add(jp); add(enc('\nendstream endobj\n'));
      var ct = 'q 419.53 0 0 595.28 0 0 cm /Im0 Do Q'; obj('5 0 obj<</Length ' + ct.length + '>>stream\n' + ct + '\nendstream endobj\n');
      var xr = len, s = 'xref\n0 6\n0000000000 65535 f \n'; offs.forEach(function (o) { s += ('0000000000' + o).slice(-10) + ' 00000 n \n'; });
      add(enc(s + 'trailer<</Size 6/Root 1 0 R>>\nstartxref\n' + xr + '\n%%EOF'));
      return new Blob(parts, { type: 'application/pdf' });
    });
  }
  function showReceipt(r) {
    var owner=me();
    var job = r.kind === 'in' || r.kind === 'out' ? SHAFQ_DOCS.voucher(r).then(function (cs) { return { c: cs[0], internal: cs[1], pdf: SHAFQ_DOCS.pdf([cs[0]],595.28,297.64) }; })
      : rcpDraw(r).then(function (c) { return { c: c, pdf: rcpPdf(c) }; });
    job.then(function (o) {
      return o.pdf.then(function (pdf) { var c = o.c;
        if(!owner||!me()||owner.id!==me().id||((r.kind==='out'||r.kind==='in')&&!isMgr()))return;
        rcpCur = { blob: pdf, name: 'سند-' + r.no + '.pdf', file: new File([pdf], 'shafq-' + r.no + '.pdf', { type: 'application/pdf' }), title: 'سند ' + r.no, internal: o.internal || null };
        var m = document.getElementById('modal');
        m.innerHTML = '<div class="dlg rcp" role="dialog" aria-modal="true" aria-label="سند"><h2>السند جاهز</h2><img class="rcp-img" alt="السند" src="' + c.toDataURL('image/jpeg', 0.7) + '"><div class="acts"><button class="btn pri" type="button" data-act="rcpShare">مشاركة PDF للعميل</button><button class="btn" type="button" data-act="rcpSave">' + (o.internal ? 'حفظ نسخة المستلم' : 'حفظ PDF') + '</button>' + (o.internal ? btn('حفظ نسخة الأرشيف مع الكعب', 'rcpSaveInternal') : '') + btn('إغلاق', 'close') + '</div></div>';
        m.hidden = false;
      });
    }).catch(function (e) { toast(e.message || 'تعذر تجهيز السند'); });
  }
  var acts = Object.assign(crewActs(), {
    planCopy: function (d) { var u = d.u || ''; function ok() { toast('اننسخ الرابط'); } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function () { window.prompt('انسخ الرابط', u); }); else { var t = document.createElement('textarea'); t.value = u; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { window.prompt('انسخ الرابط', u); } t.remove(); } },
    teamPlanRefresh: function () { resetTeamPlans(); render(); },
    financeCurrency: function (d) { if (d.cur === 'USD' || d.cur === 'SYP') { financeCurrency = d.cur; render(); } },
    cashCloseOpen: openCashClose,
    cashReport: function () { var last = db.cashClose && db.cashClose.lastClose; if (last && isMgr()) showCashReport(last); },
    close: function() { closeForm(); },
    openReceipt: function (d) { var it = byId('items', d.id); if (!it || !it.receipt || !isMgr()) return; var w = window.open('', '_blank'); SRV.receiptUrl(it.receipt).then(function (u) { if (w) w.location = u; else location.href = u; }, function () { if (w) w.close(); toast('تعذر فتح الوصل'); }); },
    theme: function () {
      var go = function () { var l = document.body.classList.toggle('t-light'); document.body.classList.toggle('t-dark', !l); localStorage.setItem(TKEY, l ? 'light' : 'dark'); themeMeta(); render(); };
      if (document.startViewTransition && !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) document.startViewTransition(go); else go();
    },    voiceOpen: function () { voiceOpen(); }, goBack: function () { if (history.length > 1 && document.referrer !== undefined && window.__navd) history.back(); else location.hash = '#/'; }, moreNav: function () { document.body.classList.toggle('navopen'); }, gsbToggle: function () { gsbSet(!gsbOpen); }, gsbSearch: function () { gsbSet(true); var q = document.querySelector('.gsb-q'); if (q) setTimeout(function () { q.focus(); }, 60); },
    msgAdmin: function (d) { if (isMgr()) return; msgAdminForm(d.kind); },
    logout: function () { rcpCur=null;closeForm();resetTeamPlans(); try { localStorage.removeItem(NKEY); if (window.indexedDB) indexedDB.deleteDatabase('shafq-notes'); } catch (e) {} pstate.data = null; pstate.month = ''; if (ONLINE) { SRV.idle().then(pushOff).then(function () { return SRV.signOut(); }).then(function () { db = blank(); location.hash = '#/'; checkSetup(); }); return; } localStorage.removeItem(SKEY); location.hash = '#/'; render(); },
    retry: function () { boot(); },
    addClient: function () { clientForm(null); },
    editClient: function (d) { clientForm(byId('clients', d.id)); },
    delClient: function (d) {
      var cl = byId('clients', d.id); if (!cl) return;
      var mv = db.moves.filter(function (m) { return m.client_id === cl.id; }), tk = db.tasks.filter(function (t) { return t.client_id === cl.id; });
      var msg = 'حذف العميل «' + cl.name + '» نهائياً؟ لا يمكن التراجع.';
      if (tk.length) msg += '\n\nرح تنحذف معه ' + tk.length + ' مهمة.';
      if (mv.length) msg += '\n\nوعنده ' + mv.length + ' حركة مالية: رح تنحذف كمان من المالية.';
      if (clientUser(cl)) msg += '\n\nملاحظة: حساب دخول العميل بيضل، وقّفه من الفريق إذا بدك.';
      if (!confirm(msg)) return;
      var mids = mv.map(function (m) { return m.id; });
      db.moves = db.moves.filter(function (m) { return m.client_id !== cl.id; });
      db.tasks = db.tasks.filter(function (t) { return t.client_id !== cl.id; });
      db.items.forEach(function (x) { if (x.client_done === cl.id) delete x.client_done; if (x.kind === 'paper' && mids.indexOf(x.move_id) >= 0) x.status = 'ملغاة'; });
      db.clients = db.clients.filter(function (c) { return c.id !== cl.id; });
      save(); location.hash = '#/clients'; render();
    },
    addMember: function () { memberForm(null); },
    editMember: function (d) { memberForm(byId('users', d.id)); },
    toggleMember: function (d) { var u = byId('users', d.id); u.active = u.active === false; save(); render(); toast(u.active ? 'تم التفعيل' : 'تم الإيقاف'); },
    addTask: function (d) {
      openForm('مهمة جديدة', [{ k: 'title', label: 'المهمة', req: true, wide: true }, { k: 'user_id', label: 'لمن', type: 'select', options: memberOpts(), value: me().id }, { k: 'client_id', label: 'العميل', type: 'select', options: clientOpts(), value: d.client || '' }, { k: 'due', label: 'موعد التسليم', type: 'date', value: today(), req: true }, { k: 'mat', label: 'رابط مجلد المواد بالدرايف (اختياري)', wide: true, ph: 'https://drive.google.com/drive/folders/...' }], function (v) {
        var mu = String(v.mat || '').trim(); if (mu && !/^https:\/\/drive\.google\.com\/drive\/folders\/[\w-]{10,}/.test(mu)) return { err: 'الرابط لازم يكون رابط مجلد درايف.' };
        var nid = uid(); db.tasks.push({ id: nid, title: v.title.trim(), user_id: v.user_id, client_id: v.client_id, client_name: v.client_id ? clientName(v.client_id) : '', due: v.due, done: false, done_at: '', mat_url: mu });
        if (v.user_id && v.user_id !== me().id) notify([{ to: [v.user_id], title: 'مهمة جديدة', body: v.title.trim() + ' · التسليم ' + dateAr(v.due), tag: 'task' }]);
        return 'أُضيفت المهمة';
      });
    },
    taskMat: function (d) {
      var t = db.tasks.filter(function (x) { return x.id === d.id; })[0]; if (!t || !isMgr()) return;
      openForm('رابط مواد المهمة', [{ k: 'u', label: 'رابط مجلد المواد الخام بالدرايف', wide: true, value: matUrl(t), ph: 'https://drive.google.com/drive/folders/...' }], function (v) {
        var u = String(v.u || '').trim();
        if (u && !/^https:\/\/drive\.google\.com\/drive\/folders\/[\w-]{10,}/.test(u)) return { err: 'الرابط لازم يكون رابط مجلد درايف.' };
        t.mat_url = u; return u ? 'انحفظ الرابط' : 'انشال الرابط';
      }, 'الزر بيظهر على المهمة لكل مين بيشوفها.');
    },
    dpage: function () {
      var ds = document.getElementById('dslide'); if (!ds) return;
      var on = Math.abs(ds.scrollLeft) > ds.clientWidth / 2;
      ds.scrollTo({ left: on ? 0 : -ds.clientWidth, behavior: 'smooth' });
    },
    delTask: function (d) { if (!confirm('حذف المهمة؟')) return; db.tasks = db.tasks.filter(function (t) { return t.id !== d.id; }); save(); render(); },
    todayIncome: function () { openTodayMove('in'); },
    todayExpense: function () { openTodayMove('out'); },
    todayNewDrone: function () { quickDroneFromToday(); },
    addMove: function (d) {
      var item = d.item && byId('items',d.item);
      if (item && (item.kind === 'project' || item.kind === 'drone')) { openTodayMove('in', {today_source:(item.kind === 'project' ? 'p:' : 'd:') + item.id}); return; }
      var isPay = !!d.user, isCl = !!d.client;
      if (isCl) {
        openForm('دفعة من ' + clientName(d.client), [
          { k: 'cat', label: 'التصنيف', type: 'select', options: CATS_IN.map(function (c) { return [c, c]; }), value: 'دفعة عميل' },
          { k: 'amount', label: 'المبلغ', type: 'number', req: true }, { k: 'cur', label: 'العملة', type: 'select', options: [['USD', 'دولار'], ['SYP', 'ليرة سورية']], value: 'USD' },
          { k: 'date', label: 'التاريخ', type: 'date', value: today(), req: true }, { k: 'service', label: 'عن شو', ph: 'اختر أو اكتب خدمة جديدة', list: serviceList() }, { k: 'note', label: 'ملاحظة داخلية (لا تظهر للعميل)', wide: true }, { k: 'no_cash', label: 'توثيق فقط', type: 'check', hint: 'لحركة قديمة الكاش تبعها انعدّ ضمن تسكير سابق. بتنحسب بالدخل وبدفعات العميل، وما بتغيّر الصندوق ولا التسكير.', wide: true }
        ], function (v) { v.dir = 'in'; v.client_id = d.client; v.user_id = ''; v.item_id = ''; return saveMove(v); }, 'الحركة بالليرة تُحوَّل إلى الدولار بسعر يومها.');
        return;
      }
      openForm(isPay ? 'دفع لعضو الفريق' : 'حركة مالية جديدة', [
        { k: 'dir', label: 'النوع', type: 'select', options: [['in', 'قبض (دخل)'], ['out', 'دفع (مصروف)']], value: isPay ? 'out' : 'in' },
        { k: 'cat', label: 'التصنيف', type: 'select', options: CATS_IN.concat(CATS_OUT).map(function (c) { return [c, c]; }), value: isPay ? 'أجر فريق' : 'دفعة عميل' },
        { k: 'amount', label: 'المبلغ', type: 'number', req: true }, { k: 'cur', label: 'العملة', type: 'select', options: [['USD', 'دولار'], ['SYP', 'ليرة سورية']], value: 'USD' },
        { k: 'date', label: 'التاريخ', type: 'date', value: today(), req: true }, { k: 'client_id', label: 'العميل', type: 'select', options: clientOpts(), value: d.client || '' },
        { k: 'user_id', label: 'عضو الفريق', type: 'select', options: memberOpts('لا أحد'), value: d.user || '' }, { k: 'item_id', label: 'مربوط بمشروع أو طلب درون', type: 'select', options: itemOpts(), value: d.item || '' }, { k: 'service', label: 'عن شو', ph: 'اختر أو اكتب خدمة جديدة', list: serviceList() }, { k: 'note', label: 'ملاحظة داخلية (لا تظهر للعميل)', wide: true }
      ], function (v) {
        if (v.cat === 'أجر فريق' && !v.user_id) return { err: 'اختار عضو الفريق اللي قبض الأجر.' };
        if (v.user_id && v.dir === 'in') return { err: 'الدفع لعضو الفريق نوعه دفع (مصروف).' };
        return saveMove(v);
      }, 'الحركة بالليرة تُحوَّل إلى الدولار بسعر يومها، ويُحفظ السعر معها.');
    },
    voidMove: function (d) { if (!confirm('إلغاء الحركة؟ تبقى في السجل ولا تُحسب.')) return; var mv0 = byId('moves', d.id); mv0.is_void = true; db.items.forEach(function (p) { if (p.kind === 'paper' && p.move_id === mv0.id) p.status = 'ملغاة'; }); save(); render(); toast('أُلغيت الحركة'); },
    saveRoles: function (d) { var c = byId('clients', d.id); if (!confirm('موافق؟ بتنحفظ أدوار ' + c.name + ' وبتظهر للفريق.')) return; if (!ONLINE) { save(); rsum['c' + d.id] = normRoles(c); render(); toast('انحفظت الأدوار'); return; } SRV.push(db).then(function () { rsum['c' + d.id] = normRoles(c).map(function (r) { return { user: r.user, role: r.role }; }); toast('انحفظت الأدوار ✓'); render(); }, function (e) { toast('تعذر الحفظ: ' + e.message); }); },
    roleEdit: function (d) { if (d.off) delete redit[d.id + ':' + d.i]; else redit[d.id + ':' + d.i] = 1; render(); },
    addRole: function (d) { var c = byId('clients', d.id); c.roles = normRoles(c).concat([{ role: '', user: '' }]); save(); render(); },
    delRole: function (d) { redit = {}; var c = byId('clients', d.id), rs = normRoles(c).slice(); rs.splice(+d.i, 1); c.roles = rs; save(); render(); },
    auditShow: function () {
      SRV.auditLog().then(function (rows) {
        var T = { moves: 'المال', profiles: 'الفريق', clients: 'العملاء', settings: 'الإعدادات', items: 'الأقسام' }, O = { insert: 'إضافة', update: 'تعديل', 'delete': 'حذف' };
        var html = rows && rows.length ? '<div class="tbl"><table><thead><tr><th>الوقت</th><th>مين</th><th>شو</th><th>التفاصيل</th></tr></thead><tbody>' + rows.map(function (r) { var d = new Date(r.at); return '<tr><td class="ltr">' + h(d.toISOString().slice(0, 10) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes())) + '</td><td>' + h(r.actor_name || 'النظام') + '</td><td>' + h((O[r.op] || r.op) + ' · ' + (T[r.tbl] || r.tbl)) + '</td><td>' + h(r.summary || '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p>لسا ما في نشاط مسجّل.</p>';
        alertBox('سجل النشاط', { html: html });
      }, function (e) { toast(/audit_log/.test(e.message) ? 'شغّل schema6.sql بـ Supabase أول' : 'تعذر التحميل: ' + e.message); });
    },
    clientLogin: function (d) { clientLoginForm(byId('clients', d.id)); },
    clientPass: function (d) {
      var u = byId('users', d.uid);
      openForm('كلمة سر جديدة لـ ' + u.name, [{ k: 'pass', label: 'كلمة السر الجديدة', type: 'password', req: true }], function (v) {
        if (v.pass.length < 8) return { err: 'كلمة السر 8 أحرف على الأقل.' };
        return SRV.rpc('admin_set_password', { p_user: u.id, p_pass: v.pass }).then(function () { return 'تغيّرت كلمة سر العميل'; }, function (e) { return { err: /admin_set_password|function/i.test(e.message) ? 'شغّل ملف schema5.sql بـ Supabase مرة وحدة.' : e.message }; });
      }, (u.email ? 'الدخول بالإيميل: ' + u.email : 'رقم الدخول: ' + (u.login_phone || u.phone)));
    },
    rawToggle: function (d) {
      if (!isMgr()) return;
      var k = 'raw_ok_' + d.id, on = !!db.settings[k];
      if (on) delete db.settings[k]; else db.settings[k] = '1';
      save(); render(); toast(on ? 'انحجبت المواد الخام عن العميل' : 'العميل صار يشوف المواد الخام');
    },
    toggleClientLogin: function (d) { var u = byId('users', d.uid); u.active = u.active === false; save(); render(); toast(u.active ? 'فُعّل دخول العميل' : 'أُوقف دخول العميل'); },
    delMove: function (d) { if (!confirm('حذف الحركة نهائياً من السجل؟ لا يمكن التراجع.')) return; db.moves = db.moves.filter(function (m) { return m.id !== d.id; }); save(); render(); toast('حُذفت الحركة'); },
    addDebt: function (a) {
      var g0 = (a && a.g) || '';
      var f = [{ k: 'dir', label: 'النوع', type: 'select', options: [['owe', 'دين عليّ'], ['owed', 'دين لي']] }, { k: 'party', label: 'الطرف', req: true }, { k: 'usd', label: 'المبلغ', type: 'number', req: true }];
      if (isMob()) { f.push({ k: 'cur', label: 'العملة', type: 'select', options: [['USD', 'دولار'], ['SYP', 'ليرة سورية']], value: 'USD' }); f.push({ k: 'grp', label: 'التصنيف', type: 'select', options: [['personal', 'دين شخصي'], ['work', 'مستحقات الشغل']], value: g0 === 'work' ? 'work' : 'personal' }); f.push({ k: 'note', label: 'ملاحظة (اختياري)' }); }
      f.push({ k: 'due', label: 'موعد الاستحقاق', type: 'date' });
      openForm('دين جديد', f, function (v) {
        if (num(v.usd) <= 0) return { err: 'أدخل مبلغاً أكبر من صفر.' };
        var d = { id: uid(), dir: v.dir, party: v.party.trim(), usd: num(v.usd), due: v.due, settled: false };
        var grp = (isMob() && v.grp) || g0; grp = grp === 'work' ? 'work' : (grp === 'personal' ? 'personal' : '');
        if (v.cur === 'SYP' || grp || (v.note && v.note.trim())) dApply(d, { name: v.party.trim(), cur: v.cur === 'SYP' ? 'SYP' : 'USD', tot: num(v.usd), grp: grp, note: String(v.note || '').trim() }, 0, '');
        db.debts.push(d); return 'أُضيف الدين';
      });
    },
    debtUnlock: function () {
      if (!db.settings.debt_pass) { acts.debtPass(); return; }
      openForm('فتح الديون', [{ k: 'pass', label: 'كلمة سر الديون', type: 'password', req: true }], function (v) { if (String(v.pass) !== String(db.settings.debt_pass)) return { err: 'كلمة السر غلط.' }; debtUnlocked = true; return 'انفتحت مبالغ الديون'; }, { html: '<button type="button" class="linkbtn" data-act="debtForgot">نسيت كلمة السر؟</button>' });
    },
    debtForgot: function () {
      if (!isMgr()) return;
      openForm('نسيت كلمة سر الديون', [{ k: 'lp', label: 'كلمة سر دخولك للتطبيق', type: 'password', req: true }], function (v) {
        if (!ONLINE) return { err: 'هاي الخاصية للنسخة المتصلة بس.' };
        return SRV.verifyPass(v.lp).then(function (ok) {
          if (!ok) return { err: 'كلمة سر الدخول غلط.' };
          db.settings.debt_pass = ''; debtUnlocked = true; setTimeout(function () { acts.debtPass(); }, 350); return 'انشال القفل. الديون ما انمسّ منها شي، حط كلمة سر جديدة';
        });
      }, 'اكتب كلمة سر دخولك للتطبيق لتأكيد إنك أنت. بينشال القفل والديون بتضل متل ما هي، وبعدها بتحط كلمة سر جديدة.', 'تأكيد');
    },
    debtLock: function () { debtUnlocked = false; render(); },
    debtPass: function () {
      var has = !!db.settings.debt_pass, f = [];
      if (has) f.push({ k: 'cur', label: 'كلمة السر الحالية', type: 'password', req: true });
      f.push({ k: 'p1', label: has ? 'كلمة السر الجديدة' : 'كلمة سر لقفل الديون', type: 'password', req: true }, { k: 'p2', label: 'تأكيدها', type: 'password', req: true });
      openForm('قفل الديون بكلمة سر', f, function (v) {
        if (has && String(v.cur) !== String(db.settings.debt_pass)) return { err: 'كلمة السر الحالية غلط.' };
        if (String(v.p1).length < 4) return { err: 'كلمة السر 4 أحرف على الأقل.' };
        if (v.p1 !== v.p2) return { err: 'الكلمتان غير متطابقتين.' };
        db.settings.debt_pass = String(v.p1); debtUnlocked = true; return 'انحفظت كلمة سر الديون';
      }, 'كلمة السر هاي خاصة بقسم الديون بس. المبالغ بتنحجب (•••) وما بتنفتح إلا بالسر.');
    },
    moveDebt: function (d) {
      var dd = byId('debts', d.id); if (!dd) return; var m = dMeta(dd), to = m.grp === 'work' ? 'personal' : 'work';
      dd.party = dPack(m.name, m.cur, m.tot, m.paid, m.at, to, m.note); save(); render(); toast(to === 'work' ? 'نُقل إلى مستحقات الشغل' : 'رجع إلى حساباتي');
    },
    settle: function (d) {
      if (debtLocked()) { acts.debtUnlock(); return; }
      var dd = byId('debts', d.id); if (!dd || !confirm('تسديد الدين كامل؟')) return; var m = dMeta(dd), rem = Math.max(0, m.tot - m.paid);
      dApply(dd, m, m.tot, today()); dd.settled = true; save(); render(); toast('تم التسديد'); if (isMob()) showReceipt(rcpOfDebt(dd, rem, m.cur));
    },
    payDebt: function (d) {
      if (debtLocked()) { acts.debtUnlock(); return; }
      var dd = byId('debts', d.id); if (!dd) return; var m = dMeta(dd), rem = Math.max(0, m.tot - m.paid);
      openForm('دفعة على دين ' + m.name, [{ k: 'amt', label: 'المبلغ المدفوع (' + (m.cur === 'SYP' ? 'ل.س' : 'دولار') + ')', type: 'number', req: true }], function (v) {
        var a = num(v.amt); if (a <= 0) return { err: 'أدخل مبلغاً أكبر من صفر.' };
        if (a > rem + 0.0001) return { err: 'المبلغ أكبر من الباقي (' + dAmt(m.cur, rem) + ').' };
        dApply(dd, m, m.paid + a, today()); if (!dd.settled) { var m2 = dMeta(dd); dd.party = dPack(m2.name, m2.cur, m2.tot, m2.paid, '', m2.grp, m2.note); }
        if (isMob()) setTimeout(function () { showReceipt(rcpOfDebt(dd, a, m.cur)); }, 80);
        return dd.settled ? 'سُدد الدين كامل' : 'سُجلت الدفعة · الباقي ' + dAmt(m.cur, Math.max(0, m.tot - m.paid - a));
      }, 'الباقي: ' + dAmt(m.cur, rem));
    },
    editPayee: function (d) {
      var m = byId('moves', d.id); if (!m || isWithdrawal(m)) return;
      openForm('تغيير الطرف', [{ k: 'user_id', label: 'عضو الفريق', type: 'select', options: memberOpts('لا أحد'), value: m.user_id || '' }, { k: 'client_id', label: 'العميل (مرجع)', type: 'select', options: clientOpts(), value: m.client_id || '' }], function (v) {
        if (m.dir === 'in' && v.user_id) return { err: 'الدفع لعضو الفريق نوعه دفع (مصروف).' };
        m.user_id = v.user_id || ''; m.client_id = v.client_id || ''; return 'تغيّر الطرف';
      }, 'السند بيعرض عضو الفريق كمستلم، والعميل بيظهر ببند البيان كمرجع.');
    },
    rcpMove: function (d) { var m = byId('moves', d.id); if (m && live(m) && isMgr()) receiptForMove(m); },
    rcpShare: function () {
      if (!rcpCur) return; var f = rcpCur.file || new File([rcpCur.blob], 'shafq-receipt.pdf', { type: 'application/pdf' });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [f] }))) { navigator.share({ files: [f], title: rcpCur.title || 'سند' }).catch(function (e) { if (e && e.name !== 'AbortError') acts.rcpSave(); }); return; }
      toast('المشاركة غير مدعومة هون، عم أحفظ الملف'); acts.rcpSave();
    },
    rcpSaveInternal: function () {
      var snapshot=rcpCur;if(!isMgr()||!snapshot||!snapshot.internal)return;
      SHAFQ_DOCS.pdf([snapshot.internal],595.28,419.53).then(function(blob){
        if(!isMgr()||rcpCur!==snapshot)return;
        var u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download='داخلي-'+snapshot.name;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(u);},4000);
      }).catch(function(e){toast(e.message||'تعذّر حفظ النسخة الداخلية');});
    },
    rcpSave: function () { if (!rcpCur) return; var u = URL.createObjectURL(rcpCur.blob), a = document.createElement('a'); a.href = u; a.download = rcpCur.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); },
    goal: function () { openForm('هدف الشهر', [{ k: 'goal', label: 'هدف الدخل بالدولار', type: 'number', value: db.settings.goal || '', wide: true }], function (v) { db.settings.goal = num(v.goal); return 'حُفظ الهدف'; }); },
    delPhoto: function () { me().photo = ''; save(); render(); },
    chPass: function () {
      openForm('تغيير كلمة السر', [{ k: 'p1', label: 'كلمة السر الجديدة', type: 'password', req: true }, { k: 'p2', label: 'تأكيدها', type: 'password', req: true }], function (v) {
        if (v.p1.length < 8) return { err: 'كلمة السر 8 أحرف على الأقل.' }; if (v.p1 !== v.p2) return { err: 'الكلمتان غير متطابقتين.' };
        if (ONLINE) return SRV.setPassword(v.p1).then(function () { return 'تغيّرت كلمة السر'; });
        var u = me(); return hash(v.p1, u.salt).then(function (hh) { u.pass = hh; return 'تغيّرت كلمة السر'; });
      });
    },
    backup: function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(db)], { type: 'application/json' })); a.download = 'shafq-backup-' + today() + '.json'; a.click(); }
  });
  function clientForm(c) {
    c = c || {};
    openForm(c.id ? 'تعديل العميل' : 'عميل جديد', [{ k: 'name', label: 'اسم العميل', req: true, value: c.name }, { k: 'kind', label: 'النوع', type: 'select', options: [['page', 'إدارة صفحات (عقد مستمر)'], ['project', 'مشروع']], value: c.kind || 'page' }, { k: 'value', label: 'قيمة العقد بالدولار', type: 'number', value: c.value }, { k: 'months', label: 'المدة بالأشهر', type: 'number', value: c.months }, { k: 'start_date', label: 'تاريخ البدء', type: 'date', value: c.start_date || today() }, { k: 'notes', label: 'ملاحظات', type: 'area', wide: true, value: c.notes }], function (v) {
      var o = { name: v.name.trim(), kind: v.kind, value: num(v.value), months: num(v.months), start_date: v.start_date, notes: v.notes.trim() };
      if (c.id) { Object.assign(c, o); db.tasks.forEach(function (t) { if (t.client_id === c.id) t.client_name = o.name; }); } else { o.id = uid(); o.roles = [{ role: '', user: '' }]; db.clients.push(o); driveQueue(o.id); }
      return 'حُفظ العميل';
    });
  }
  var shamTmp = '';
  function pickedImg(id) { var fi = document.getElementById(id); return (fpicked[id] && fpicked[id][0]) || (fi && fi.files && fi.files[0]) || null; }
  function okImg(f) { return /^image\/(png|jpe?g|webp|gif|heic|heif)$/i.test(f.type) && f.size <= 15 * 1024 * 1024; }
  function readImg(f, max, square) {
    return new Promise(function (res, rej) {
      var rd = new FileReader(); rd.onerror = function () { rej(new Error('تعذر قراءة الصورة.')); };
      rd.onload = function () { var img = new Image(); img.onerror = function () { rej(new Error('تعذر فتح الصورة.')); }; img.onload = function () {
        var cv = document.createElement('canvas'), w, hh, sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (square) { var m = Math.min(img.width, img.height); sx = (img.width - m) / 2; sy = (img.height - m) / 2; sw = sh = m; w = hh = max; }
        else { var k = Math.min(1, max / Math.max(img.width, img.height)); w = Math.round(img.width * k); hh = Math.round(img.height * k); }
        cv.width = w; cv.height = hh; cv.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, w, hh); res(cv.toDataURL('image/jpeg', 0.85));
      }; img.src = rd.result; };
      rd.readAsDataURL(f);
    });
  }
  function linkTalent(u) {
    if (!u) return; var t = db.items.filter(function (x) { return x.kind === 'talent' && x.user_id === u.id; })[0];
    if (u.kind === 'employee') return;
    var o = { name: u.name, phone: u.phone || '', skills: u.title || '', shamcash: u.shamcash || '', user_id: u.id };
    if (shamTmp) { o.shamcash_img = shamTmp; shamTmp = ''; }
    if (t) Object.assign(t, o); else db.items.push(Object.assign({ id: uid(), kind: 'talent', status: 'اشتغل معنا', created: today(), account: '', city: '', rate: '', rating: '', notes: 'من الفريق' }, o));
  }
  function memberForm(u) {
    var edit = !!u; u = u || {};
    var fields = [{ k: 'mphoto', label: 'صورة العضو (اختيارية)', type: 'file', accept: 'image/*', wide: true }, { k: 'name', label: 'الاسم', req: true, value: u.name }, { k: 'title', label: 'الدور', type: 'checks', options: TITLES, value: u.title, wide: true }, { k: 'gender', label: 'الجنس', type: 'select', options: [['m', 'ذكر'], ['f', 'أنثى']], value: u.gender || 'm' }, { k: 'phone', label: 'رقم الموبايل (واتساب)', type: 'tel', req: true, value: u.phone }, { k: 'email', label: 'إيميل الدخول (Gmail)', type: 'email', req: !edit, value: u.email, ph: 'name@gmail.com', wide: true }, { k: 'kind', label: 'نوع العقد', type: 'select', options: [['freelancer', 'فريلانسر'], ['employee', 'موظف']], value: u.kind || 'freelancer' }, { k: 'contract', label: 'قيمة العقد بالدولار', type: 'number', value: u.contract }, { k: 'shamimg', label: 'شام كاش: صورة الكود (اختيارية)', type: 'file', accept: 'image/*', wide: true }, { k: 'pass', label: edit ? 'كلمة سر جديدة (اتركها فارغة للإبقاء)' : 'كلمة سر مؤقتة', type: 'password', req: !edit }];
    openForm(edit ? 'تعديل العضو' : 'عضو جديد', fields, function (v) {
      var ph = normPhone(v.phone); if (!ph) return { err: 'أدخل رقم موبايل صحيحاً.' };
      if (db.users.some(function (x) { return x.id !== u.id && (normPhone(x.phone) === ph || (!edit && ph && normPhone(x.login_phone) === ph)); })) return { err: 'هذا الرقم مسجل لعضو آخر.' };
      if (v.pass && v.pass.length < 8) return { err: 'كلمة السر 8 أحرف على الأقل.' };
      var em = (v.email || '').trim().toLowerCase();
      if (!edit && !em) return { err: 'أدخل إيميل الدخول.' };
      if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return { err: 'الإيميل غير صحيح.' };
      if (em && db.users.some(function (x) { return x.id !== u.id && String(x.email || '').toLowerCase() === em; })) return { err: 'هذا الإيميل مسجل لعضو آخر.' };
      var pf = pickedImg('m_mphoto'), sf = pickedImg('m_shamimg');
      if ((pf && !okImg(pf)) || (sf && !okImg(sf))) return { err: 'ارفع صورة (JPG أو PNG) حجمها أقل من 15 ميغا.' };
      return Promise.all([pf ? readImg(pf, 256, true) : null, sf ? readImg(sf, 900, false) : null]).then(function (im) { return memberSave(v, em, im[0], im[1]); });
    }, edit ? '' : 'العضو يدخل بإيميله وكلمة السر المؤقتة، وبيغيّرها بأول دخول.');
    function memberSave(v, em, photo, shamimg) {
      var ph = normPhone(v.phone);
      var o = { name: v.name.trim(), title: (v.title || '').trim(), gender: v.gender, phone: v.phone.trim(), kind: v.kind, contract: num(v.contract), shamcash: u.shamcash || '' };
      if (em) o.email = em; if (photo) o.photo = photo; shamTmp = shamimg || '';
      if (ONLINE) {
        if (edit) { Object.assign(u, o); linkTalent(u); if (!v.pass) return 'حُفظ العضو'; return SRV.rpc('admin_set_password', { p_user: u.id, p_pass: v.pass }).then(function () { if (u.id !== me().id) u.must_change = true;  return 'حُفظ العضو وتغيّرت كلمة السر'; }, function (e) { return { err: /admin_set_password|function/i.test(e.message) ? 'لتغيير كلمة السر شغّل ملف schema5.sql بـ Supabase مرة وحدة.' : e.message }; }); }
        return (em ? SRV.createUserEmail(em, v.pass) : SRV.createUser(v.phone, v.pass)).then(function (id) {
          db.users.push(Object.assign({ id: id, role: 'member', active: true, must_change: true, login_phone: ph, email: em, city: '', insta: '', bio: '', photo: '' }, o)); linkTalent(byId('users', id)); return 'حُفظ العضو';
        });
      }
      var salt = u.salt || uid();
      return (v.pass ? hash(v.pass, salt) : Promise.resolve(u.pass)).then(function (hh) {
        var nu; if (edit) { Object.assign(u, o, { pass: hh, salt: salt }); nu = u; } else { nu = Object.assign({ id: uid(), role: 'member', active: true, pass: hh, salt: salt }, o); db.users.push(nu); }
        linkTalent(nu); return 'حُفظ العضو';
      });
    }
  }


  /* ---------- الأقسام العامة (مشاريع، درون، محتوى، فريلانس، مؤثرون، محتملون، طلبات، أوراق، معدات) ---------- */
  var mstate = { filter: {}, tag: {}, cal: '', stage: {}, pm: {}, teamSpec: '', pinfo: {}, pload: {}, ftype: {} };
  var PSTEPS = ['تحضير', 'تصوير ومونتاج', 'مراجعة المدير', 'موافقة العميل', 'مجدول', 'منشور'], POLD = { 'فكرة': 'تحضير', 'كتابة': 'تحضير', 'تصميم أو مونتاج': 'تصوير ومونتاج' };
  var PNEXT = { 'تحضير': 'جاهز للتصوير', 'تصوير ومونتاج': 'جاهز، للجدولة', 'مجدول': 'نزل' };
  var CSTEPS = ['عم نحضّر', 'جاهز', 'نزل'];
  var PTAB = { 'تصوير ومونتاج': 'تصوير وتصميم', 'مراجعة المدير': 'مراجعتي', 'موافقة العميل': 'عند العميل' };
  function isReel(it) { return /ريل|فيديو/.test(it.type || ''); }
  function isReady(it) { return /جاهز/.test(it.type || '') || /^الريل الجاهز/.test(it.name || ''); }
  function pLabel(it, s) { if (s === 'مراجعة المدير') return 'بانتظار اعتمادك'; if (s === 'موافقة العميل') return 'عند العميل للموافقة'; return s === 'تصوير ومونتاج' ? (isReady(it) ? 'بالمونتاج' : isReel(it) ? 'بالتصوير والمونتاج' : 'بالتصميم') : s; }
  function pStage(it, s) { return s === 'تصوير ومونتاج' ? (isReady(it) ? 'مونتاج' : isReel(it) ? 'تصوير ومونتاج' : 'تصميم') : s; }
  function pNext(it, s) { if (s === 'مراجعة المدير') return 'اعتماد وإرسال للعميل'; if (s === 'موافقة العميل') return 'تخطّي موافقة العميل'; if (s === 'تحضير') return isReady(it) ? 'جاهز للمونتاج' : isReel(it) ? 'جاهز للتصوير' : 'تم التحضير، للتصميم'; if (s === 'تصوير ومونتاج') return isReel(it) ? 'أرسل للمراجعة' : 'جاهز، للجدولة'; return PNEXT[s]; }
  function pst(s) { return POLD[s] || (PSTEPS.indexOf(s) >= 0 ? s : 'تحضير'); }
  function cstep(s) { s = pst(s); return s === 'منشور' ? 2 : s === 'مجدول' ? 1 : 0; }
  function track(i, labels, mini) { return '<ol class="track' + (mini ? ' mini' : '') + '" aria-label="المرحلة: ' + h(labels[i]) + '">' + labels.map(function (l, j) { return '<li class="' + (j < i ? 'done' : j === i ? 'cur' : '') + '"><i></i><span>' + h(l) + '</span></li>'; }).join('') + '</ol>'; }
  function safeLink(u) { u = String(u || '').trim(); return /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : ''; }
  function flowView(key, m, all, opt) {
    var cnt = {}; PSTEPS.forEach(function (s) { cnt[s] = 0; }); all.forEach(function (x) { cnt[pst(x.status)]++; });
    var cur = mstate.stage[key] || PSTEPS.filter(function (s) { return s !== 'منشور' && cnt[s]; })[0] || PSTEPS[0];
    var c = '<div class="fhead"><nav class="ftabs" role="tablist" aria-label="المراحل">' + PSTEPS.map(function (s) { var on = s === cur; return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-act="fstage" data-mod="' + key + '" data-v="' + h(s) + '"><span>' + h(PTAB[s] || s) + '</span><b>' + cnt[s] + '</b></button>'; }).join('') + '</nav>';
    var inStage = all.filter(function (x) { return pst(x.status) === cur; }), types = {};
    inStage.forEach(function (x) { var t = x.type || 'منشور'; types[t] = (types[t] || 0) + 1; });
    var ft = mstate.ftype[key] || ''; if (ft && !types[ft]) ft = '';
    var tk = Object.keys(types);
    if (tk.length > 1) c += '<div class="ftypes">' + [['', 'الكل', inStage.length]].concat(tk.map(function (t) { return [t, t, types[t]]; })).map(function (t) { return '<button type="button" class="' + (t[0] === ft ? 'on' : '') + '" data-act="ftype" data-mod="' + key + '" data-v="' + h(t[0]) + '">' + h(t[1]) + ' <small>' + t[2] + '</small></button>'; }).join('') + '</div>';
    c += '</div>';
    var list = inStage.filter(function (x) { return !ft || (x.type || 'منشور') === ft; }).sort(function (a, b) { return ((a.date || '9') + (a.time || '')) < ((b.date || '9') + (b.time || '')) ? -1 : 1; });
    if (cur === 'منشور') list.reverse();
    if (!list.length) return c + '<p class="empty">ما في شي بهالمرحلة.</p>';
    var groups = [], gi = {};
    list.forEach(function (x) { var k = weekKey(x.date); if (!(k in gi)) { gi[k] = groups.length; groups.push([k, []]); } groups[gi[k]][1].push(x); });
    return c + '<div class="frows">' + groups.map(function (g) { return '<section class="fweek"><h3>' + h(weekLabel(g[0])) + '<small>' + g[1].length + '</small></h3><div class="flist">' + g[1].map(function (x) { return flowRow(x, opt); }).join('') + '</div></section>'; }).join('') + '</div>';
  }
  function weekKey(d) { if (!d) return ''; var dt = new Date(d + 'T12:00:00'); dt.setDate(dt.getDate() - (dt.getDay() + 1) % 7); return dt.toISOString().slice(0, 10); }
  function weekLabel(k) {
    if (!k) return 'بدون تاريخ';
    var e = addDays(k, 6), t = today(), tk = weekKey(t), m0 = dateAr(k).split(' ').slice(1).join(' '), m1 = dateAr(e).split(' ').slice(1).join(' ');
    var rng = +k.slice(8, 10) + (m0 === m1 ? '' : ' ' + m0) + ' – ' + +e.slice(8, 10) + ' ' + m1;
    return (k === tk ? 'هالأسبوع · ' : k === addDays(tk, 7) ? 'الأسبوع الجاي · ' : '') + rng;
  }
  var NEXT_SHORT = { 'مجدول': 'نزل' };
  function nextShort(it, s) { if (s === 'مراجعة المدير') return 'اعتماد وإرسال للعميل'; if (s === 'موافقة العميل') return ''; if (s === 'تحضير') return isReady(it) ? 'للمونتاج' : isReel(it) ? 'للتصوير' : 'للتصميم'; if (s === 'تصوير ومونتاج') return isReel(it) ? 'للمراجعة' : 'للجدولة'; return NEXT_SHORT[s] || ''; }
  function flowRow(it, opt) {
    var s = pst(it.status), i = PSTEPS.indexOf(s), nx = nextShort(it, s), dt = it.date ? new Date(it.date + 'T12:00:00') : null;
    var meta = [it.type, it.time, it.client_id && !(opt && opt.noClient) ? clientName(it.client_id) : '', s === 'تصوير ومونتاج' ? pLabel(it, s) : ''].filter(Boolean).join(' · ');
    return '<div class="frow' + (s === 'منشور' ? ' done' : '') + (it.video && (s === 'مراجعة المدير' || s === 'موافقة العميل') ? ' hasv' : '') + '">' +
      '<button type="button" class="fr-main" data-act="editPost" data-id="' + h(it.id) + '" title="تعديل">' +
        '<span class="fr-date">' + (dt ? '<b>' + dt.getDate() + '</b><small>' + DAYS7[(dt.getDay() + 1) % 7].replace('ال', '') + '</small>' : '<b>—</b>') + '</span>' +
        '<span class="fr-txt"><b>' + h(it.name) + '</b><small>' + h(meta) + '</small>' + (it.review_note && s === 'تصوير ومونتاج' ? '<em>ملاحظة: ' + h(it.review_note) + '</em>' : '') + '</span>' +
      '</button>' +
      '<span class="fr-acts">' + (safeLink(it.video) && (s === 'مراجعة المدير' || s === 'موافقة العميل') ? '<a class="fr-go" target="_blank" rel="noopener noreferrer" href="' + h(safeLink(it.video)) + '">شوف الفيديو</a>' : '') + (i > 0 ? '<button type="button" class="fr-back" data-act="pstep" data-id="' + h(it.id) + '" data-d="-1" title="رجوع خطوة" aria-label="رجوع خطوة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-1"/></svg></button>' : '') +
      (nx ? '<button type="button" class="fr-go" data-act="pstep" data-id="' + h(it.id) + '" data-d="1">' + h(nx) + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>' : '') + '</span></div>';
  }
  function flowCard(it, opt) {
    var s = pst(it.status), i = PSTEPS.indexOf(s), nx = pNext(it, s), meta = [it.type, it.client_id && !(opt && opt.noClient) ? clientName(it.client_id) : '', it.date ? dateAr(it.date) + (it.time ? ' ' + it.time : '') : ''].filter(Boolean).join(' · ');
    var note = s === 'موافقة العميل' ? '<p class="fnote wait">بانتظار رد العميل' + (it.sent_at ? ' من ' + h(dateAr(it.sent_at)) : '') + '</p>' : (it.review_note && s === 'تصوير ومونتاج' ? '<p class="fnote"><b>ملاحظة العميل:</b> ' + h(it.review_note) + '</p>' : '');
    return '<article class="fcard"><b class="ft">' + h(it.name) + '</b><span class="mu">' + h(meta) + '</span>' + track(i, PSTEPS, true) + note +
      (s === 'تصوير ومونتاج' ? '<span class="fnote">' + h(pLabel(it, s)) + '</span>' : '') + (nx ? btn(nx, 'pstep', { id: it.id, d: 1 }, 'pri fgo') : '') +
      '<div class="flinks">' + (i > 0 ? btn('رجوع خطوة', 'pstep', { id: it.id, d: -1 }, 'lnk') : '') + btn('تعديل', 'editItem', { mod: 'content', id: it.id }, 'lnk') + btn('حذف', 'delItem', { id: it.id }, 'lnk') + '</div></article>';
  }
  function driveId(u) { u = String(u || ''); var m = u.match(/drive\.google\.com\/file\/d\/([\w-]{10,})/) || u.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]{10,})/); return m ? m[1] : ''; }
  function videoSrc(u) { var id = driveId(u); return id ? 'https://drive.usercontent.google.com/download?export=download&confirm=t&id=' + id : ''; }
  var VPI = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1" fill="currentColor"/><rect x="13.8" y="5" width="4.2" height="14" rx="1" fill="currentColor"/></svg>', fs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>' };
  function playerHtml(p) {
    var src = videoSrc(p.video), ext = safeLink(p.video);
    if (!src) return ext ? '<a class="btn pri rprev" target="_blank" rel="noopener noreferrer" href="' + h(ext) + '">شوف الفيديو</a>' : '';
    return '<div class="vp" data-state="idle" data-did="' + h(driveId(p.video)) + '"><div class="vp-stage"><video class="vp-v" playsinline webkit-playsinline preload="metadata" src="' + h(src) + '"></video>' +
      '<button type="button" class="vp-big" data-vp="toggle" aria-label="تشغيل">' + VPI.play + '</button><div class="vp-load" aria-hidden="true"></div>' +
      '<div class="vp-err" hidden><p>تعذّر تشغيل الفيديو هون.</p><a class="btn pri" target="_blank" rel="noopener noreferrer" href="' + h(ext) + '">افتحه من الرابط</a></div>' +
      '<div class="vp-bar"><button type="button" class="vp-pp" data-vp="toggle" aria-label="تشغيل أو إيقاف">' + VPI.play + '</button><input type="range" class="vp-seek" min="0" max="1000" value="0" step="1" aria-label="موضع الفيديو" dir="ltr"><span class="vp-t ltr">0:00</span><button type="button" class="vp-fs" data-vp="full" aria-label="ملء الشاشة">' + VPI.fs + '</button></div></div><div class="vp-brand">شفق ميديا</div></div>';
  }
  function reviewCard(p) {
    var link = safeLink(p.preview);
    return '<article class="rcard"><div><b>' + h(p.name || 'منشور') + '</b><span class="mu">' + h([p.type, p.date ? 'ينزل ' + dateAr(p.date) : ''].filter(Boolean).join(' · ')) + '</span></div>' +
      playerHtml(p) +
      (link && link !== safeLink(p.video) ? '<a class="btn rprev" target="_blank" rel="noopener noreferrer" href="' + h(link) + '">شوف المعاينة</a>' : '') + (p.caption ? '<p class="rcap">' + h(p.caption) + '</p>' : '') +
      '<div class="racts">' + btn('موافق', 'review', { id: p.id }, 'pri') + btn('بدي تعديل', 'reviewEdit', { id: p.id }) + '</div></article>';
  }
  function portalPost(id) { var d = ONLINE ? pstate.data : portalLocal(me().client_id); return d ? (d.posts || []).filter(function (p) { return p.id === id; })[0] : null; }
  function clientReview(id, ok, note) {
    var p = portalPost(id) || {}, msg = ok ? 'وصلت موافقتك، شكراً' : 'وصلت ملاحظتك، رح نعدّل ونرجعلك';
    if (!ONLINE) { var it = byId('items', id); if (it) { it.status = ok ? 'مجدول' : 'تصوير ومونتاج'; it.review_note = note || ''; save(); } render(); if (ok) toast(msg); return msg; }
    return SRV.rpc('client_review', { p_id: id, p_ok: ok, p_note: note || null }).then(function () {
      var cname = pstate.data && pstate.data.client ? pstate.data.client.name : me().name;
      SRV.notify([{ to: 'managers', title: (ok ? 'وافق ' : 'طلب تعديل من ') + cname, body: '«' + (p.name || '') + '»' + (note ? ' · ' + note : ''), tag: 'review-' + id, url: './#/m/content' }]);
      pstate.data = null; render(); if (ok) toast(msg); return msg;
    }, function (e) { var m = /client_review|function/i.test(e.message || '') ? 'الموافقة لسا ما تفعّلت على السيرفر.' : 'ما قدرنا نبعت، جرّب مرة تانية.'; if (ok) { toast(m); return; } return { err: m }; });
  }

  function items(kind) { return db.items.filter(function (x) { return x.kind === kind; }); }
  function itemMoney(id) { var mv = db.moves.filter(function (m) { return live(m) && m.item_id === id; }); return { inc: sum(mv.filter(function (m) { return m.dir === 'in'; }), function (m) { return m.usd; }), out: sum(mv.filter(function (m) { return m.dir === 'out'; }), function (m) { return m.usd; }) }; }
  function itemOpts() { return [['', 'غير مربوط']].concat(db.items.filter(function (x) { return (x.kind === 'project' || x.kind === 'drone') && x.status !== 'منتهٍ'; }).map(function (x) { return [x.id, (x.kind === 'drone' ? 'درون: ' : 'مشروع: ') + x.name]; })); }
  function tags(v) { return String(v || '').split(/[,،·]/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function L(v) { return '<span class="ltr">' + h(v) + '</span>'; }
  function sel(list) { return list.map(function (x) { return [x, x]; }); }
  function waTo(phone, msg) { return 'https://wa.me/' + waPhone(phone) + '?text=' + encodeURIComponent(msg); }
  var CODES = [['INV', 'فاتورة'], ['QUO', 'عرض سعر'], ['RCV', 'وصل قبض'], ['PAY', 'وصل دفع'], ['DLV', 'وصل استلام مواد'], ['LOG', 'سجل فرز الداتا'], ['FRL', 'عقد فريلانس'], ['EMP', 'عقد موظف'], ['CLT', 'عقد عميل']];
  function nextNo(code, date) {
    var y = (date || today()).slice(0, 4), pre = code + '-' + y + '-', mx = 0;
    items('paper').forEach(function (p) { if (String(p.no || '').indexOf(pre) === 0) mx = Math.max(mx, parseInt(p.no.slice(pre.length), 10) || 0); });
    return pre + ('00' + (mx + 1)).slice(-3);
  }
  function moneyRows(it) { var m = itemMoney(it.id), price = num(it.price); return [['السعر', L(usd(price))], ['المقبوض', L(usd(m.inc))], ['المتبقي على العميل', L(usd(Math.max(0, price - m.inc)))], ['المصاريف والأجور', L(usd(m.out))], ['الربح حتى الآن', L(usd(m.inc - m.out))]]; }
  var MODS = {
    projects: { title: 'المشاريع', sub: 'معارض، مؤتمرات، وثائقيات، وأعمال صغيرة', kind: 'project', add: '+ مشروع جديد',
      statuses: ['قادم', 'تصوير', 'فرز داتا', 'مونتاج', 'تسليم', 'منتهٍ'],
      fields: function () { return [{ k: 'name', label: 'اسم المشروع', req: true }, { k: 'type', label: 'النوع', type: 'select', options: sel(['مؤتمر', 'معرض', 'فيلم وثائقي', 'عرس أو فعالية', 'عمل صغير', 'آخر']) }, { k: 'client_id', label: 'العميل', type: 'select', options: clientOpts() }, { k: 'party', label: 'اسم الجهة (إن لم يكن عميلاً مسجلاً)' }, { k: 'date', label: 'التاريخ', type: 'date' }, { k: 'place', label: 'المكان' }, { k: 'team', label: 'الفريق المشارك', type: 'checks', wide: true, options: crewLabels() }, { k: 'price', label: 'السعر بالدولار', type: 'number' }, { k: 'notes', label: 'ملاحظات', type: 'area', wide: true }]; },
      summary: function (it) { return h(it.status) + (it.date ? ' · ' + h(dateAr(it.date)) : ''); },
      rows: function (it) { return [['النوع', h(it.type)], ['العميل', h(it.client_id ? clientName(it.client_id) : (it.party || 'غير محدد'))], ['المكان', h(it.place || 'غير محدد')], ['الفريق', h(it.team || 'لم يُحدد')]].concat(moneyRows(it)); },
      acts: function (it) { return (ONLINE ? '<a class="btn sm pri" href="#/crew/item:' + h(it.id) + '">المواد والفريق</a>' : '') + btn('+ حركة مالية', 'addMove', { item: it.id, client: it.client_id || '' }, 'sm'); },
      kpis: function (l) { var act = l.filter(function (x) { return x.status !== 'منتهٍ' && x.status !== 'قادم'; }), due = sum(l, function (x) { return Math.max(0, num(x.price) - itemMoney(x.id).inc); }), mon = monthOf(today()); var prof = sum(db.moves.filter(function (m) { return live(m) && m.item_id && monthOf(m.date) === mon && (byId('items', m.item_id) || {}).kind === 'project'; }), function (m) { return m.dir === 'in' ? m.usd : -m.usd; }); return kpi('جارية', String(act.length)) + kpi('قادمة', String(l.filter(function (x) { return x.status === 'قادم'; }).length)) + kpi('بانتظار الدفع', usd(due)) + kpi('ربح هذا الشهر', usd(prof), true); } },
    drone: { title: 'الدرون', sub: 'طلبات الدرون وجدول الطيران', kind: 'drone', add: '+ طلب درون',
      statuses: ['طلب جديد', 'تسعير وتأكيد', 'التصريح', 'موعد الطيران', 'تصوير', 'مونتاج', 'تسليم ودفع', 'منتهٍ'],
      fields: function () { return [{ k: 'name', label: 'اسم العميل', req: true }, { k: 'phone', label: 'رقم العميل', type: 'tel' }, { k: 'pack', label: 'الباقة', type: 'select', options: sel(['صور جوية', 'فيديو قصير', 'تصوير لوكيشن كامل']) }, { k: 'area', label: 'المنطقة' }, { k: 'date', label: 'تاريخ الطيران', type: 'date' }, { k: 'time', label: 'الساعة', type: 'time' }, { k: 'pilot', label: 'الطيار', type: 'select', options: memberOpts('غير محدد') }, { k: 'model', label: 'الدرون' }, { k: 'permit', label: 'التصريح', type: 'select', options: sel(['لا يلزم', 'بانتظار الموافقة', 'جاهز']) }, { k: 'price', label: 'السعر بالدولار', type: 'number' }, { k: 'notes', label: 'ملاحظات', type: 'area', wide: true }]; },
      summary: function (it) { return h(it.status) + ' · ' + h(it.pack || '') + (it.date ? ' · ' + h(dateAr(it.date)) + (it.time ? ' ' + h(it.time) : '') : ''); },
      rows: function (it) { return [['المنطقة', h(it.area || 'غير محددة')], ['الطيار', h(it.pilot ? userName(it.pilot) : 'غير محدد')], ['الدرون', h(it.model || 'غير محددة')], ['التصريح', h(it.permit || 'لا يلزم')]].concat(moneyRows(it)); },
      acts: function (it) { return (it.phone ? '<a class="btn sm" target="_blank" rel="noopener" href="' + h(waTo(it.phone, 'السلام عليكم ورحمة الله، معكم شفق ميديا بخصوص طلب تصوير الدرون.')) + '">واتساب العميل</a>' : '') + btn('+ حركة مالية', 'addMove', { item: it.id }, 'sm'); },
      kpis: function (l) { var mon = monthOf(today()), t = today(), ml = l.filter(function (x) { return monthOf(x.created || x.date || '') === mon; }); var inc = sum(db.moves.filter(function (m) { return live(m) && m.dir === 'in' && monthOf(m.date) === mon && m.item_id && (byId('items', m.item_id) || {}).kind === 'drone'; }), function (m) { return m.usd; }); return kpi('طلبات الشهر', String(ml.length), true, 'الهدف 100') + kpi('طلعات اليوم', String(l.filter(function (x) { return x.date === t && x.status !== 'منتهٍ'; }).length)) + kpi('بانتظار التصريح', String(l.filter(function (x) { return x.permit === 'بانتظار الموافقة' && x.status !== 'منتهٍ'; }).length)) + kpi('دخل الدرون', usd(inc), false, 'هذا الشهر'); } },
    content: { title: 'خط إنتاج المحتوى', sub: 'كل منشور من الفكرة إلى النشر', kind: 'post', add: '+ منشور جديد', flow: true,
      statuses: PSTEPS,
      fields: function () { return [{ k: 'name', label: 'عنوان المنشور', req: true }, { k: 'client_id', label: 'العميل', type: 'select', options: clientOpts() }, { k: 'type', label: 'النوع', type: 'select', options: sel(['بوست', 'ريل', 'ريل جاهز', 'كاروسيل', 'ستوري', 'منشور الجمعة']) }, { k: 'owner', label: 'المسؤول', type: 'select', options: memberOpts('غير محدد') }, { k: 'date', label: 'موعد النشر', type: 'date' }, { k: 'time', label: 'ساعة النشر', type: 'time' }, { k: 'video', label: 'رابط الفيديو (Google Drive، مشاركة: أي شخص معه الرابط)', ph: 'https://drive.google.com/file/d/…', wide: true }, { k: 'caption', label: 'الكابشن', type: 'area', wide: true }, { k: 'notes', label: 'ملاحظات داخلية (ما بيشوفها العميل)', type: 'area', wide: true }]; },
      summary: function (it) { return h(it.type || '') + ' · ' + h(it.client_id ? clientName(it.client_id) : 'عام') + (it.date ? ' · ' + h(dateAr(it.date)) : ''); },
      kpis: function (l) { return kpi('قيد العمل', String(l.filter(function (x) { return x.status !== 'منشور'; }).length)) + kpi('بانتظار موافقة العميل', String(l.filter(function (x) { return x.status === 'موافقة العميل'; }).length), true) + kpi('مجدول', String(l.filter(function (x) { return x.status === 'مجدول'; }).length)) + kpi('نُشر هذا الشهر', String(l.filter(function (x) { return x.status === 'منشور' && monthOf(x.date || '') === monthOf(today()); }).length)); } },
    talent: { title: 'فريلانس', sub: 'قاعدة بيانات الفريلانسرز للمشاريع القادمة', kind: 'talent', add: '+ فريلانسر', tagField: 'skills', tagLabel: 'الاختصاص',
      statuses: ['محفوظ', 'تواصلت معه', 'اشتغل معنا'],
      fields: function () { return [{ k: 'name', label: 'الاسم', req: true }, { k: 'account', label: 'حساب إنستغرام', ph: '@username' }, { k: 'skills', label: 'الاختصاصات', type: 'checks', options: MEDIA_SPECS, wide: true }, { k: 'shamcash', label: 'حساب شام كاش', ph: 'رقم أو اسم الحساب' }, { k: 'city', label: 'المدينة' }, { k: 'phone', label: 'رقم التواصل', type: 'tel' }, { k: 'rate', label: 'السعر التقريبي' }, { k: 'rating', label: 'تقييمي', type: 'select', options: [['', 'بدون']].concat(sel(['5', '4', '3', '2', '1'])) }, { k: 'notes', label: 'ملاحظات', type: 'area', wide: true }]; },
      summary: function (it) { return h(tags(it.skills).join(' · ') || 'بدون اختصاص') + ' · ' + h(it.status); },
      rows: function (it) { return [['الحساب', L(it.account || 'غير محدد')], ['شام كاش', it.shamcash ? '<span class="ltr">' + h(it.shamcash) + '</span>' : 'غير محدد'], ['المدينة', h(it.city || 'غير مذكورة')], ['السعر', h(it.rate || 'غير محدد')], ['تقييمي', it.rating ? h(it.rating) + ' من 5' : 'بدون']]; },
      acts: function (it) { return personActs(it); },
      kpis: function (l) { return kpi('محفوظون', String(l.length)) + kpi('تواصلت معهم', String(l.filter(function (x) { return x.status === 'تواصلت معه'; }).length)) + kpi('اشتغلوا معنا', String(l.filter(function (x) { return x.status === 'اشتغل معنا'; }).length), true) + kpi('اختصاصات', String(allTags(l, 'skills').length)); } },
    influencers: { title: 'بنك المؤثرين', sub: 'بلوجرز مفروزون حسب مجال المحتوى', kind: 'influencer', add: '+ مؤثر', tagField: 'niches', tagLabel: 'المجال',
      statuses: ['محفوظ', 'تواصلت معه', 'اشتغل معنا'],
      fields: function () { return [{ k: 'name', label: 'الاسم', req: true }, { k: 'account', label: 'الحساب', ph: '@username' }, { k: 'platform', label: 'المنصة', type: 'select', options: sel(['إنستغرام', 'تيك توك', 'يوتيوب', 'فيسبوك']) }, { k: 'niches', label: 'المجالات (افصل بفاصلة)', ph: 'طبخ ومطاعم، لايف ستايل' }, { k: 'city', label: 'المدينة' }, { k: 'followers', label: 'عدد المتابعين', type: 'number' }, { k: 'reel', label: 'سعر الريل' }, { k: 'story', label: 'سعر الستوري' }, { k: 'phone', label: 'رقم التواصل أو مدير الأعمال', type: 'tel' }, { k: 'fits', label: 'مناسب لمعايير شفق', type: 'select', options: sel(['نعم', 'لا']) }, { k: 'rating', label: 'تقييمي', type: 'select', options: [['', 'بدون']].concat(sel(['5', '4', '3', '2', '1'])) }, { k: 'notes', label: 'ملاحظات ونتائج الحملات', type: 'area', wide: true }]; },
      summary: function (it) { return h(tags(it.niches).join(' · ') || 'بدون مجال') + (it.fits === 'لا' ? ' · غير مناسب' : ''); },
      rows: function (it) { return [['الحساب', L(it.account || 'غير محدد')], ['المنصة', h(it.platform || '')], ['المدينة', h(it.city || 'غير مذكورة')], ['المتابعون', it.followers ? L(num(it.followers).toLocaleString('en-US')) : 'غير محدد'], ['سعر الريل', h(it.reel || 'غير محدد')], ['سعر الستوري', h(it.story || 'غير محدد')], ['مناسب لمعايير شفق', h(it.fits || 'نعم')]]; },
      acts: function (it) { return personActs(it); },
      kpis: function (l) { return kpi('مؤثرون محفوظون', String(l.length)) + kpi('مجالات', String(allTags(l, 'niches').length)) + kpi('اشتغلوا معنا', String(l.filter(function (x) { return x.status === 'اشتغل معنا'; }).length), true) + kpi('غير مناسبين', String(l.filter(function (x) { return x.fits === 'لا'; }).length)); } },
    leads: { title: 'العملاء المحتملون', sub: 'من أُرسل له عرض، من ردّ، ومن يحتاج متابعة', kind: 'lead', add: '+ عميل محتمل', board: true,
      statuses: ['جديد', 'تم التواصل', 'أُرسل عرض', 'تفاوض', 'صار عميلاً', 'ضاع'],
      fields: function () { return [{ k: 'name', label: 'الاسم أو الجهة', req: true }, { k: 'activity', label: 'النشاط', ph: 'مطعم، عيادة، محل...' }, { k: 'phone', label: 'رقم التواصل', type: 'tel' }, { k: 'source', label: 'المصدر', type: 'select', options: sel(['إحالة من عميل', 'نموذج الموقع', 'إنستغرام', 'واتساب', 'معرفة شخصية', 'آخر']) }, { k: 'ref', label: 'من دلّه علينا' }, { k: 'value', label: 'قيمة العرض بالدولار', type: 'number' }, { k: 'next', label: 'موعد المتابعة القادمة', type: 'date' }, { k: 'notes', label: 'ملاحظات', type: 'area', wide: true }]; },
      summary: function (it) { return h(it.activity || '') + (it.value ? ' · ' + usd(num(it.value)) : '') + (it.next ? ' · متابعة ' + h(dateAr(it.next)) : ''); },
      acts: function (it) { return (it.phone ? '<a class="btn sm" target="_blank" rel="noopener" href="' + h(waTo(it.phone, 'السلام عليكم ورحمة الله، معكم شفق ميديا. حبيت أتابع معكم بخصوص العرض.')) + '">واتساب</a>' : '') + (it.status !== 'صار عميلاً' ? btn('حوّله إلى عميل', 'lead2client', { id: it.id }, 'sm') : ''); },
      kpis: function (l) { var op = l.filter(function (x) { return x.status !== 'صار عميلاً' && x.status !== 'ضاع'; }), t = today(); return kpi('في المتابعة', String(op.length)) + kpi('عروض مُرسلة', String(l.filter(function (x) { return x.status === 'أُرسل عرض'; }).length)) + kpi('يحتاجون متابعة', String(op.filter(function (x) { return x.next && x.next <= t; }).length), true) + kpi('قيمة العروض', usd(sum(op, function (x) { return num(x.value); }))); } },
    inbox: { title: 'صندوق الطلبات', sub: 'كل الطلبات الواردة في قائمة واحدة', kind: 'request', add: '+ طلب سريع',
      statuses: ['جديد', 'تم الرد', 'بانتظار العميل', 'حُجز', 'ضاع'],
      fields: function () { return [{ k: 'name', label: 'الاسم', req: true }, { k: 'phone', label: 'الرقم', type: 'tel' }, { k: 'service', label: 'الخدمة المطلوبة', type: 'select', options: sel(['درون', 'إدارة صفحة', 'تغطية فعالية', 'فيلم وثائقي', 'أخرى']) }, { k: 'source', label: 'المصدر', type: 'select', options: sel(['واتساب', 'إنستغرام', 'نموذج الموقع', 'اتصال', 'إحالة']) }, { k: 'date', label: 'تاريخ الطلب', type: 'date', def: function () { return today(); } }, { k: 'owner', label: 'من يتابعه', type: 'select', options: memberOpts('غير محدد') }, { k: 'lost', label: 'سبب الضياع (إن ضاع)', type: 'select', options: [['', 'لا ينطبق']].concat(sel(['السعر', 'التأخر في الرد', 'الموعد', 'آخر'])) }, { k: 'notes', label: 'ملاحظات', type: 'area', wide: true }]; },
      summary: function (it) { return h(it.service || '') + ' · ' + h(it.source || '') + ' · ' + h(it.status); },
      rows: function (it) { var r = [['الرقم', L(it.phone || 'غير محدد')], ['تاريخ الطلب', it.date ? h(dateAr(it.date)) : 'غير محدد'], ['يتابعه', h(it.owner ? userName(it.owner) : 'غير محدد')], ['سبب الضياع', h(it.lost || 'لا ينطبق')]]; if (it.sub_no) r = [['رقم الاشتراك', L(it.sub_no)], ['الباقة', h((it.plan || '') + ' · ' + (it.term || ''))], ['المبلغ', L(usd(num(it.amount)))], ['طريقة الدفع', h(it.method || '')], ['حالة الدفع', h(it.paid || 'بانتظار التأكيد')], ['تاريخ الدفع', it.pay_date ? h(dateAr(it.pay_date)) : 'غير محدد'], ['المسؤول عن الميديا', h(it.contact || '')]].concat(it.note ? [['ملاحظة', h(it.note)]] : [], r);
        else if (it.req_no) r = [['رقم الطلب', L(it.req_no)], ['الخدمة', h(it.service || '')], ['المسؤول', h(it.contact || '')], ['الهدف', h(it.purpose || '')], ['التفاصيل', h(it.details || 'لا يوجد')], ['متى يحتاجها', h(it.when || 'غير محدد')]].concat(r);
        return r; },
      acts: function (it) { return (it.sub_no && isMgr() && !it.client_done ? btn(it.receipt ? 'تأكيد الدفع وتحويله لعميل' : 'تحويله لعميل', 'sub2client', { id: it.id }, 'sm pri') : '') + (it.client_done ? '<a class="btn sm" href="#/client/' + h(it.client_done) + '">فتح العميل</a>' : '') + (it.receipt && ONLINE ? btn('عرض وصل الدفع', 'openReceipt', { id: it.id }, 'sm') : '') + (it.phone ? '<a class="btn sm" target="_blank" rel="noopener" href="' + h(waTo(it.phone, it.sub_no ? 'السلام عليكم ورحمة الله، أهلاً بكم في شفق ميديا. وصلنا وصل دفع اشتراككم رقم ' + it.sub_no + '، وسنتواصل معكم لبدء العمل.' : it.req_no ? 'السلام عليكم ورحمة الله، أهلاً بكم في شفق ميديا. وصلنا طلبكم رقم ' + it.req_no + ' بخصوص ' + (it.service || 'خدماتنا') + '، وهذا عرض السعر حسب التفاصيل:' : 'السلام عليكم ورحمة الله، أهلاً بكم في شفق ميديا. وصلنا طلبكم بخصوص ' + (it.service || 'خدماتنا') + '، ويسعدنا خدمتكم.')) + '">رد جاهز · واتساب</a>' : ''); },
      kpis: function (l) { var mon = monthOf(today()), ml = l.filter(function (x) { return monthOf(x.date || '') === mon; }), bk = ml.filter(function (x) { return x.status === 'حُجز'; }).length; return kpi('لم يُرد عليها', String(l.filter(function (x) { return x.status === 'جديد'; }).length), true) + kpi('بانتظار العميل', String(l.filter(function (x) { return x.status === 'بانتظار العميل'; }).length)) + kpi('حُجز هذا الشهر', String(bk)) + kpi('نسبة التحويل', (ml.length ? Math.round(bk / ml.length * 100) : 0) + '%', false, 'من ' + ml.length + ' طلب'); } },
    papers: { title: 'الأوراق', sub: 'كل ورقة لها رمز ورقم · لا حذف: الورقة الخطأ تُلغى', kind: 'paper', add: '+ ورقة جديدة', noEdit: true, noDelete: true,
      statuses: ['سارية', 'ملغاة'],
      fields: function () { return [{ k: 'code', label: 'نوع الورقة', type: 'select', options: CODES.map(function (c) { return [c[0], c[1] + ' (' + c[0] + ')']; }) }, { k: 'name', label: 'الطرف الثاني', req: true }, { k: 'amount', label: 'المبلغ', type: 'number' }, { k: 'cur', label: 'العملة', type: 'select', options: [['USD', 'دولار'], ['SYP', 'ليرة سورية']] }, { k: 'date', label: 'التاريخ', type: 'date', def: function () { return today(); } }, { k: 'notes', label: 'البيان', type: 'area', wide: true }]; },
      title_: function (it) { return (it.no || '') + ' · ' + it.name; },
      summary: function (it) { var c = CODES.filter(function (x) { return x[0] === it.code; })[0]; return h(c ? c[1] : it.code) + ' · ' + h(it.status) + (it.date ? ' · ' + h(dateAr(it.date)) : ''); },
      rows: function (it) { return [['الرقم', L(it.no)], ['المبلغ', it.amount ? (it.cur === 'SYP' ? h(syp(num(it.amount))) : L(usd(num(it.amount)))) : 'بدون مبلغ'], ['البيان', h(it.notes || '')]]; },
      acts: function (it) { return it.status === 'سارية' ? btn('إلغاء الورقة', 'voidPaper', { id: it.id }, 'sm') : ''; },
      kpis: function (l) { var mon = monthOf(today()); return kpi('أوراق هذا الشهر', String(l.filter(function (x) { return monthOf(x.date || '') === mon; }).length), true) + kpi('سارية', String(l.filter(function (x) { return x.status === 'سارية'; }).length)) + kpi('ملغاة', String(l.filter(function (x) { return x.status === 'ملغاة'; }).length)) + kpi('فواتير', String(l.filter(function (x) { return x.code === 'INV'; }).length)); } },
    gear: { title: 'المعدات', sub: 'معدات مستأجرة: من أين، بكم، لأي مشروع، ومتى تُعاد', kind: 'gear', add: '+ استئجار قطعة', tagField: 'cat', tagLabel: 'التصنيف',
      statuses: ['مستأجرة', 'أُعيدت'],
      fields: function () { return [{ k: 'name', label: 'اسم القطعة', req: true }, { k: 'cat', label: 'التصنيف', type: 'select', options: sel(['كاميرات', 'عدسات', 'درونات', 'جيمبال', 'ترايبود', 'إضاءة', 'صوت', 'بطاريات', 'تخزين', 'شاشات', 'إكسسوارات', 'شنط']) }, { k: 'model', label: 'الموديل' }, { k: 'shop', label: 'محل التأجير' }, { k: 'phone', label: 'هاتف المحل', type: 'tel' }, { k: 'cost', label: 'كلفة الإيجار الكلية بالدولار', type: 'number' }, { k: 'from', label: 'من تاريخ', type: 'date', def: function () { return today(); } }, { k: 'to', label: 'موعد الإعادة', type: 'date' }, { k: 'holder', label: 'مع من', type: 'select', options: memberOpts('غير محدد') }, { k: 'item', label: 'تُحسب على', type: 'select', options: itemOpts() }, { k: 'notes', label: 'ملاحظات', type: 'area', wide: true }]; },
      summary: function (it) { return h(it.cat || '') + ' · ' + h(it.status) + (it.to ? ' · تُعاد ' + h(dateAr(it.to)) : ''); },
      rows: function (it) { var ref = byId('items', it.item); return [['الموديل', h(it.model || 'غير محدد')], ['محل التأجير', h(it.shop || 'غير محدد') + (it.phone ? ' · ' + L(it.phone) : '')], ['الكلفة', L(usd(num(it.cost)))], ['المدة', (it.from ? h(dateAr(it.from)) : '؟') + ' إلى ' + (it.to ? h(dateAr(it.to)) : '؟')], ['مع من', h(it.holder ? userName(it.holder) : 'غير محدد')], ['تُحسب على', h(ref ? ref.name : 'غير مربوطة')]]; },
      kpis: function (l) { var t = today(), out = l.filter(function (x) { return x.status === 'مستأجرة'; }), mon = monthOf(t); return kpi('مستأجرة الآن', String(out.length), true) + kpi('تُعاد اليوم', String(out.filter(function (x) { return x.to === t; }).length)) + kpi('متأخرة عن الإعادة', String(out.filter(function (x) { return x.to && x.to < t; }).length)) + kpi('كلفة الإيجار', usd(sum(l.filter(function (x) { return monthOf(x.from || '') === mon; }), function (x) { return num(x.cost); })), false, 'هذا الشهر'); } }
  };
  function allTags(l, f) { var o = {}; l.forEach(function (x) { tags(x[f]).forEach(function (t) { o[t] = 1; }); }); return Object.keys(o); }
  function personActs(it) { var acc = String(it.account || '').replace(/^@/, '').trim(); return (acc ? '<a class="btn sm" target="_blank" rel="noopener" href="https://instagram.com/' + encodeURIComponent(acc) + '">فتح الحساب</a>' : '') + (it.phone ? '<a class="btn sm" target="_blank" rel="noopener" href="' + h(waTo(it.phone, 'السلام عليكم ورحمة الله، معك عبد الرحمن من شفق ميديا. شفت شغلك وحبيت نتعاون.')) + '">واتساب</a>' : ''); }
  function chipRow(label, list, cur, act, mod) { return '<div class="chips" role="group" aria-label="' + h(label) + '">' + list.map(function (x) { var on = (cur || '') === x[0]; return '<button type="button" class="btn sm' + (on ? ' pri' : '') + '" aria-pressed="' + on + '" data-act="' + act + '" data-mod="' + mod + '" data-v="' + h(x[0]) + '">' + h(x[1]) + '</button>'; }).join('') + '</div>'; }
  function statusSel(m, it) { return '<select aria-label="الحالة" data-chg="istatus" data-id="' + h(it.id) + '" style="min-height:36px;background:var(--p2);border:1px solid var(--ln);border-radius:5px;padding:0 8px;font-size:13px">' + m.statuses.map(function (s) { return '<option' + (s === it.status ? ' selected' : '') + '>' + h(s) + '</option>'; }).join('') + '</select>'; }
  function itemActs(key, m, it) { return '<div class="acts">' + (m.noEdit && it.status ? '' : statusSel(m, it)) + (m.acts ? m.acts(it) : '') + (m.noEdit ? '' : btn('تعديل', 'editItem', { mod: key, id: it.id }, 'sm')) + (m.noDelete ? '' : btn('حذف', 'delItem', { id: it.id }, 'sm')) + '</div>'; }
  function ensureTalent() {
    var added = false;
    db.users.forEach(function (u) { if (u.kind === 'freelancer' && u.role !== 'client' && !(mstate.tAuto = mstate.tAuto || {})[u.id] && !db.items.some(function (x) { return x.kind === 'talent' && x.user_id === u.id; })) { mstate.tAuto[u.id] = 1; linkTalent(u); added = true; } });
    if (added && isMgr()) save();
  }
  function vMod(key) {
    if (key === 'talent') ensureTalent();
    var m = MODS[key], all = items(m.kind), f = mstate.filter[key] || '', tg = mstate.tag[key] || '';
    if (key === 'talent') all = all.slice().sort(function (a, b) { var wa = a.status === 'اشتغل معنا' ? 0 : 1, wb = b.status === 'اشتغل معنا' ? 0 : 1; return wa - wb || String(a.name).localeCompare(String(b.name), 'ar'); });
    var c = head(m.title, m.sub, (key === 'content' ? btn('تحميل قالب إكسل', 'xlTemplate') + '<label class="btn" for="xlfile">رفع ملف إكسل</label><input id="xlfile" type="file" accept=".xlsx" data-chg="xlfile" hidden>' : '') + btn(m.add, 'addItem', { mod: key }, 'pri'));
    if (ONLINE && SRV.itemsMissing && SRV.itemsMissing()) c += '<p class="warn">هذا القسم يحتاج تحديث قاعدة البيانات: شغّل ملف schema2.sql في Supabase (SQL Editor) مرة واحدة ثم أعد فتح التطبيق.</p>';
    if (m.flow) return shell(c + flowView(key, m, all));
    c += '<div class="kpis">' + m.kpis(all) + '</div>';
    var list = all.filter(function (x) { return (!f || x.status === f) && (!tg || tags(x[m.tagField]).indexOf(tg) >= 0); });
    if (m.tagField) c += chipRow(m.tagLabel, [['', 'الكل']].concat(allTags(all, m.tagField).map(function (t) { return [t, t]; })), tg, 'mtag', key);
    if (m.board) {
      c += '<div class="tbl"><div class="board" style="grid-template-columns:repeat(' + m.statuses.length + ',minmax(170px,1fr));min-width:' + (m.statuses.length * 180) + 'px">' + m.statuses.map(function (s) {
        var col = list.filter(function (x) { return x.status === s; });
        return '<div class="col"><span class="colh">' + h(s) + ' · ' + col.length + '</span>' + col.map(function (it) { return '<div class="card"><b>' + h(it.name) + '</b><span class="mu">' + m.summary(it) + '</span>' + itemActs(key, m, it) + '</div>'; }).join('') + '</div>';
      }).join('') + '</div></div>';
    } else {
      c += chipRow('الحالة', [['', 'الكل']].concat(m.statuses.map(function (s) { return [s, s]; })), f, 'mfilter', key);
      c += list.length ? '<div class="tiles">' + list.map(function (it) { return tile(m.title_ ? m.title_(it) : it.name, m.summary(it), rows(m.rows(it)) + (it.notes && !m.noEdit ? '<p class="mu">' + h(it.notes) + '</p>' : '') + itemActs(key, m, it)); }).join('') + '</div>' : '<p class="empty">لا شيء هنا بعد. أضف من الزر في الأعلى.</p>';
    }
    if (key === 'talent') c += '<p class="mu">اللي بتشتغل معهم من الفريق (فريلانس) بينضافوا هون تلقائياً. الإضافة اليدوية لباقي الأسماء.</p>';
    if (key === 'influencers') c += '<p class="mu">الإضافة يدوية الآن. التعبئة التلقائية من سكرين شوت تحتاج ربط خدمة ذكاء اصطناعي، وهي خطوة قادمة.</p>';
    return shell(c);
  }
  function itemForm(key, it, preset) {
    var m = MODS[key], edit = !!it; it = it || {};
    var fields = m.fields().map(function (f) { return Object.assign({}, f, { value: it[f.k] != null && it[f.k] !== '' ? it[f.k] : preset && preset[f.k] != null ? preset[f.k] : (f.def ? f.def() : (f.type === 'select' && f.options.length ? f.options[0][0] : '')) }); });
    openForm(edit ? 'تعديل' : m.add.replace('+ ', ''), fields, function (v) {
      var o = {}; m.fields().forEach(function (f) { o[f.k] = f.type === 'number' ? num(v[f.k]) : String(v[f.k] || '').trim(); });
      if (!o.name) return { err: 'الاسم مطلوب.' };
      if (edit) Object.assign(it, o);
      else { o.id = uid(); o.kind = m.kind; o.status = m.statuses[0]; o.created = today(); if (m.kind === 'paper') o.no = nextNo(o.code, o.date); db.items.push(o); }
      if (key === 'projects') crewSync(edit ? it : o);
      return 'تم الحفظ';
    });
  }
  Object.assign(acts, {
    addItem: function (d) { itemForm(d.mod, null); },
    editItem: function (d) { itemForm(d.mod, byId('items', d.id)); },
    delItem: function (d) { if (!confirm('حذف نهائي؟')) return; db.items = db.items.filter(function (x) { return x.id !== d.id; }); db.moves.forEach(function (m) { if (m.item_id === d.id) m.item_id = ''; }); save(); render(); },
    voidPaper: function (d) { if (!confirm('إلغاء الورقة؟ تبقى في السجل برقمها.')) return; byId('items', d.id).status = 'ملغاة'; save(); render(); toast('أُلغيت الورقة'); },
    mfilter: function (d) { mstate.filter[d.mod] = d.v; render(); },
    mtag: function (d) { mstate.tag[d.mod] = d.v; render(); },
    fstage: function (d) { mstate.stage[d.mod] = d.v; render(); },
    pstep: function (d) {
      var it = byId('items', d.id); if (!it) return;
      var s = pst(it.status), fw = +d.d > 0, i = PSTEPS.indexOf(s) + (fw ? 1 : -1); if (i < 0 || i >= PSTEPS.length) return;
      var to = PSTEPS[i];
      if (fw && s === 'تصوير ومونتاج' && isReel(it) && !safeLink(it.video)) { toast('ضيف رابط الفيديو أول (افتح المنشور > رابط الفيديو)'); return; }
      if (fw && s === 'مراجعة المدير' && !isMgr()) { toast('الاعتماد للمدير فقط'); return; }
      if (fw && to === 'موافقة العميل') { if (!it.client_id) { toast('اربط المنشور بعميل أول'); return; } it.sent_at = today(); it.review_note = ''; }
      it.status = to;
      save(); render(); toast(to === 'موافقة العميل' ? 'انبعت للعميل للموافقة' : 'صار: ' + pLabel(it, to));
      if (fw && it.client_id && to === 'موافقة العميل') notify([{ to: { client: it.client_id }, title: 'محتوى بانتظار موافقتك', body: '«' + (it.name || '') + '»', tag: 'approve-' + it.id }]);
      if (fw && it.client_id && to === 'منشور') notify([{ to: { client: it.client_id }, title: 'نزل منشور جديد', body: '«' + (it.name || '') + '»' + (it.type ? ' · ' + it.type : ''), tag: 'post' }]);
    },
    planMake: function (d) { makePlan(d.id); },
    planToggle: function (d) {
      var pi = mstate.pinfo[d.id]; if (!pi) return; var on = !pi.active;
      if (!on && !confirm('توقف الخطة؟ العميل وأعضاء الفريق المعيّنون ما رح يقدروا يفتحوها.')) return;
      if (!ONLINE) { var s0 = db.settings['plan_' + d.id]; if (s0) { s0.active = on; save(); } pi.active = on; render(); return; }
      SRV.rpc('set_plan_active', { p_client: d.id, p_on: on }).then(function () { pi.active = on; render(); toast(on ? 'الخطة رجعت متاحة' : 'انوقفت الخطة'); }, function (e) { toast(e.message); });
    },
    ftype: function (d) { mstate.ftype[d.mod] = d.v; render(); },
    editPost: function (d) { var it = byId('items', d.id); if (!it) return; itemForm('content', it); var a = document.querySelector('#modal .acts'); if (a) a.insertAdjacentHTML('beforeend', btn('حذف المنشور', 'delPost', { id: d.id }, 'lnk danger')); },
    delPost: function (d) { if (!confirm('حذف المنشور نهائياً؟')) return; db.items = db.items.filter(function (x) { return x.id !== d.id; }); closeForm(); save(); render(); toast('انحذف المنشور'); },
    pmMonth: function (d) { mstate.pm[d.id] = addMonths(((mstate.pm[d.id]) || today().slice(0, 7)) + '-15', +d.d).slice(0, 7); render(); },
    addPost: function (d) { itemForm('content', null, { client_id: d.client }); },
    rateOk: function () { var a = rateSug(); if (!a || !isMgr()) return; db.rates[today()] = Number(a.rate); save(); render(); toast('اعتمدت سعر اليوم'); },
    rateChip: function () {
      if (!isMgr()) return;
      var a = rateSug(), r = db.rates[today()];
      if (a) openForm('سعر الليرة اليوم', [], function () { db.rates[today()] = Number(a.rate); return 'اعتمدت سعر اليوم'; }, { html: 'السعر المقترح: <b class="ltr">' + h(Number(a.rate).toLocaleString('en-US')) + '</b> ل.س للدولار. ما رح يتطبق قبل ما تعتمده.' }, 'اعتماد');
      else openForm('سعر الصرف اليوم', [{ k: 'rate', label: 'السعر (ل.س للدولار)', type: 'number', value: r || '', req: true, ph: 'أدخل السعر' }], function (v) { var n = num(v.rate); if (!(n > 0)) return { err: 'أدخل سعراً صحيحاً.' }; db.rates[today()] = n; return 'حُفظ سعر الصرف'; }, r ? 'السعر المعتمد لليوم. عدّله إذا تغيّر.' : 'ما انحط سعر لليوم بعد.', 'حفظ');
    },
    review: function (d) { if (me().role !== 'client') return; clientReview(d.id, true, ''); },
    reviewEdit: function (d) {
      if (me().role !== 'client') return; var p = portalPost(d.id);
      openForm('بدك تعديل؟', [{ k: 'note', label: 'شو بدك نعدّل؟', type: 'area', wide: true, req: true }], function (v) {
        var n = String(v.note || '').trim(); if (!n) return { err: 'اكتب شو بدك نعدّل.' }; if (n.length > 500) return { err: 'خليها أقصر من 500 حرف.' };
        return clientReview(d.id, false, n);
      }, p ? '«' + (p.name || '') + '»' : '', 'ابعت الملاحظة');
    },
    sub2client: function (d) {
      var it = byId('items', d.id); if (!it || !isMgr() || it.client_done) return;
      var cash = !it.receipt;
      if (!confirm((cash ? 'تحويل «' : 'تأكيد دفع وتحويل «') + it.name + '» إلى عميل؟\n' + (cash ? 'الدفع كاش، فما رح تنسجّل دفعة. سجّلها من المالية لما تستلم المبلغ.' : 'رح تنسجّل دفعة بقيمة ' + usd(num(it.amount)) + ' بالمالية.'))) return;
      var months = { 'شهري': 1, '3 أشهر': 3, '6 أشهر': 6, 'سنوي': 12 }[it.term] || 1;
      var cid = uid();
      db.clients.push({ id: cid, name: it.name, kind: 'page', value: Math.round(num(it.amount) / months), months: months, start_date: today(), notes: 'اشتراك من الموقع · ' + (it.sub_no || '') + ' · باقة ' + (it.plan || '') + ' (' + (it.term || '') + ')' + (it.contact ? ' · المسؤول: ' + it.contact : '') + (it.phone ? ' · ' + it.phone : ''), roles: [{ role: '', user: '' }] }); driveQueue(cid);
      if (!cash) db.moves.push({ id: uid(), date: it.pay_date || today(), dir: 'in', cat: 'دفعة عميل', amount: num(it.amount), cur: 'USD', rate: 1, usd: num(it.amount), note: 'اشتراك من الموقع ' + (it.sub_no || '') + ' · ' + (it.method || ''), service: 'اشتراك باقة ' + (it.plan || '') + ' (' + (it.term || '') + ')', receipt: it.sub_no || '', client_id: cid, user_id: '', item_id: '', created_by: me().id, is_void: false });
      it.status = 'حُجز'; it.client_done = cid; it.paid = cash ? 'كاش · لم يُدفع بعد' : 'تم التأكيد';
      save(); render(); toast(cash ? 'صار عميلاً' : 'تم تأكيد الدفع وصار عميلاً');
    },
    lead2client: function (d) { var l = byId('items', d.id); if (!confirm('تحويل «' + l.name + '» إلى عميل؟')) return; db.clients.push({ id: uid(), name: l.name, kind: 'page', value: num(l.value), months: 0, start_date: today(), notes: l.notes || '', roles: [{ role: '', user: '' }] }); driveQueue(db.clients[db.clients.length - 1].id); l.status = 'صار عميلاً'; save(); render(); toast('صار عميلاً'); },
    planShare: function (d) {
      if (d.a === 'rotate' && !confirm('تجديد الرابط بيلغي الرابط القديم. متأكد؟')) return;
      if (d.a === 'off' && !confirm('إيقاف الرابط العام؟ الرابط الحالي ما رح يفتح.')) return;
      mstate.pshare = mstate.pshare || {};
      SRV.rpc('plan_share', { p_client: d.id, p_action: d.a }).then(function (t) { mstate.pshare[d.id] = { t: t || null }; render(); toast(d.a === 'off' ? 'انوقف الرابط العام' : d.a === 'rotate' ? 'انجدد الرابط' : 'انعمل الرابط العام'); }, function () { toast('تعذر تنفيذ الطلب. تأكد إن ملف SQL الخاص بالرابط العام انشغّل.'); });
    },
    taskFilter: function (d) { mstate.tf = d.f || 'open'; render(); },
    calDay: function (d) {
      if (!window.matchMedia || !matchMedia('(max-width:900px)').matches) return;
      var ds = d.d, l = calEntries()[ds] || [], dt = new Date(ds + 'T12:00:00'), wd = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][dt.getDay()];
      var out = '<div class="dlg daydlg" role="dialog" aria-modal="true" aria-label="مواعيد اليوم"><h2>' + h(wd + ' · ' + dateAr(ds)) + '</h2>' + (l.length ? '<ul class="dlist">' + l.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ul>' : '<p class="mu">ما في مواعيد بهاليوم.</p>') + '<div class="acts">' + btn('+ موعد جديد', 'addEventOn', { d: ds }, 'pri') + btn('إغلاق', 'close') + '</div></div>';
      var m = document.getElementById('modal'); m.innerHTML = out; m.hidden = false;
    },
    addEventOn: function (d) { acts.addEvent(d); },
    calPrev: function () { mstate.cal = addMonths(calMonth() + '-15', -1).slice(0, 7); render(); },
    calNext: function () { mstate.cal = addMonths(calMonth() + '-15', 1).slice(0, 7); render(); },
    addEvent: function (d) { openForm('موعد جديد', [{ k: 'name', label: 'الموعد', req: true, wide: true }, { k: 'date', label: 'التاريخ', type: 'date', value: (d && d.d) || today(), req: true }, { k: 'time', label: 'الساعة', type: 'time' }], function (v) { db.items.push({ id: uid(), kind: 'event', status: '', name: v.name.trim(), date: v.date, time: v.time }); return 'أُضيف الموعد'; }); }
  });

  /* ---------- التقويم ---------- */
  function calMonth() { return mstate.cal || today().slice(0, 7); }
  function calEntries() {
    var e = {}; function put(d, t) { if (!d) return; (e[d] = e[d] || []).push(t); }
    db.tasks.forEach(function (t) { if (!t.done) put(t.due, 'مهمة: ' + t.title); });
    db.items.forEach(function (x) {
      if (x.kind === 'project' && x.status !== 'منتهٍ') put(x.date, 'مشروع: ' + x.name);
      if (x.kind === 'drone' && x.status !== 'منتهٍ') put(x.date, 'درون' + (x.time ? ' ' + x.time : '') + ': ' + x.name);
      if (x.kind === 'post' && x.status !== 'منشور') put(x.date, 'نشر: ' + x.name);
      if (x.kind === 'event') put(x.date, (x.time ? x.time + ' ' : '') + x.name);
      if (x.kind === 'lead' && x.status !== 'صار عميلاً' && x.status !== 'ضاع') put(x.next, 'متابعة: ' + x.name);
      if (x.kind === 'gear' && x.status === 'مستأجرة') put(x.to, 'إعادة: ' + x.name);
    });
    db.debts.forEach(function (d) { if (!d.settled) put(d.due, (d.dir === 'owe' ? 'دين عليّ: ' : 'دين لي: ') + dName(d)); });
    db.clients.forEach(function (c) { put(clientEnd(c), 'نهاية عقد: ' + c.name); });
    return e;
  }
  function vCalendar() {
    var ym = calMonth(), first = new Date(ym + '-01T12:00:00'), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), lead = (first.getDay() + 1) % 7, e = calEntries(), t = today(), title;
    try { title = new Intl.DateTimeFormat('ar-SY-u-nu-latn', { month: 'long', year: 'numeric' }).format(first); } catch (x) { title = ym; }
    var c = head(title, 'المهام، المشاريع، الطلعات، النشر، الدفعات، ونهايات العقود', btn('الشهر السابق', 'calPrev') + btn('الشهر التالي', 'calNext') + btn('+ موعد جديد', 'addEvent', {}, 'pri'));
    var g = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map(function (d) { return '<div class="calh">' + d + '</div>'; }).join('');
    for (var i = 0; i < lead; i++) g += '<div aria-hidden="true"></div>';
    var monthList = [], ag = '', WD = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
    for (var d = 1; d <= days; d++) {
      var ds = ym + '-' + pad(d), l = e[ds] || [];
      l.forEach(function (x) { monthList.push([h(x), h(dateAr(ds))]); });
      g += '<div class="cald' + (ds === t ? ' now' : '') + '" data-act="calDay" data-d="' + ds + '"><b>' + d + '</b>' + l.slice(0, 3).map(function (x) { return '<span>' + h(x) + '</span>'; }).join('') + (l.length > 3 ? '<span class="mu">+' + (l.length - 3) + '</span>' : '') + (l.length ? '<i class="cd-dots" aria-hidden="true">' + l.slice(0, 3).map(function () { return '<u></u>'; }).join('') + '</i>' : '') + '</div>';
      if (l.length) ag += '<div class="cag' + (ds === t ? ' now' : '') + '" data-act="calDay" data-d="' + ds + '"><div class="cag-h"><b>' + d + '</b><span>' + WD[(lead + d - 1) % 7] + (ds === t ? ' · اليوم' : '') + '</span></div><div class="cag-l">' + l.map(function (x) { return '<div>' + h(x) + '</div>'; }).join('') + '</div></div>';
    }
    c += '<div class="tbl calwrap"><div class="cal">' + g + '</div></div><section class="cagenda"><h2>مواعيد الشهر <small>' + monthList.length + '</small></h2>' + (ag || '<p class="empty">ما في مواعيد بهالشهر.</p>') + '</section><div class="caltile">' + tile('كل مواعيد الشهر', monthList.length + ' موعد', rows(monthList), monthList.length > 0 && monthList.length <= 12) + '</div>';
    return shell(c);
  }

  /* ---------- التقارير ---------- */
  function hbar(label, val, pct) { return '<div><div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:6px"><span>' + h(label) + '</span><span class="mu ltr">' + h(val) + '</span></div><div class="bar" role="img" aria-label="' + h(label) + ': ' + h(val) + '"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div></div>'; }
  function bars(pairs, fmt) { var mx = Math.max.apply(null, pairs.map(function (p) { return Math.abs(p[1]); }).concat([1])); return pairs.length ? pairs.map(function (p) { return hbar(p[0], fmt(p[1]), Math.abs(p[1]) / mx * 100); }).join('') : '<p class="empty">لا بيانات بعد.</p>'; }
  function vReports() {
    var t = today(), mon = monthOf(t), mv = db.moves.filter(live), mm = mv.filter(function (m) { return monthOf(m.date) === mon; });
    var inc = sum(mm.filter(function (m) { return m.dir === 'in'; }), function (m) { return m.usd; }), out = sum(mm.filter(isBusinessExpense), function (m) { return m.usd; });
    var byClient = db.clients.map(function (c) { return [c.name, sum(mm.filter(function (m) { return m.client_id === c.id; }), function (m) { return m.dir === 'in' ? m.usd : -m.usd; })]; }).filter(function (p) { return p[1] !== 0; }).sort(function (a, b) { return b[1] - a[1]; });
    var svc = { 'الدرون': 0, 'المشاريع': 0, 'إدارة الصفحات': 0, 'أخرى': 0 };
    mm.filter(function (m) { return m.dir === 'in'; }).forEach(function (m) { var it = byId('items', m.item_id); svc[it && it.kind === 'drone' ? 'الدرون' : it && it.kind === 'project' ? 'المشاريع' : m.client_id ? 'إدارة الصفحات' : 'أخرى'] += m.usd; });
    var months = []; for (var i = 5; i >= 0; i--) { var k = addMonths(mon + '-15', -i).slice(0, 7), lab; try { lab = new Intl.DateTimeFormat('ar-SY-u-nu-latn', { month: 'long' }).format(new Date(k + '-15T12:00:00')); } catch (x) { lab = k; } months.push([lab, sum(mv.filter(function (m) { return monthOf(m.date) === k && !isWithdrawal(m); }), function (m) { return m.dir === 'in' ? m.usd : -m.usd; })]); }
    var team = db.users.filter(function (u) { return u.role === 'member'; }).map(function (u) { var dn = db.tasks.filter(function (x) { return x.user_id === u.id && x.done; }), on = dn.filter(function (x) { return x.done_at && x.done_at <= x.due; }).length; return [u.name, on, dn.length]; }).filter(function (p) { return p[2] > 0; });
    var c = head('التقارير', 'الشهر الحالي');
    c += '<div class="kpis">' + kpi('الدخل', usd(inc)) + kpi('المصاريف', usd(out)) + kpi('الصافي', usd(inc - out), true) + kpi('هامش الربح', (inc ? Math.round((inc - out) / inc * 100) : 0) + '%') + '</div>';
    c += '<div class="tiles">' + tile('صافي كل عميل', byClient.length + ' عملاء', bars(byClient, usd), true) + tile('الدخل حسب الخدمة', 'هذا الشهر', bars(Object.keys(svc).map(function (k) { return [k, svc[k]]; }).filter(function (p) { return p[1] > 0; }), usd), true) + tile('الصافي آخر 6 أشهر', 'مقارنة الأشهر', bars(months, usd), true) +
      tile('أداء الفريق', 'المهام المسلّمة في وقتها', team.length ? team.map(function (p) { return hbar(p[0], p[1] + ' من ' + p[2], p[1] / p[2] * 100); }).join('') : '<p class="empty">لا مهام منجزة بعد.</p>') + '</div>';
    return shell(c);
  }

  /* ---------- المراسل والتنبيهات ---------- */
  function modAlerts() {
    var a = [], t = today(), n;
    n = items('request').filter(function (x) { return x.status === 'جديد'; }).length; if (n) a.push(['طلبات لم يُرد عليها', String(n)]);
    items('lead').forEach(function (x) { if (x.next && x.next <= t && x.status !== 'صار عميلاً' && x.status !== 'ضاع') a.push(['متابعة عميل محتمل: ' + h(x.name), x.next < t ? 'فات موعدها' : 'اليوم']); });
    items('gear').forEach(function (x) { if (x.status === 'مستأجرة' && x.to && x.to <= t) a.push(['إعادة معدات: ' + h(x.name), x.to < t ? 'متأخرة' : 'اليوم']); });
    items('drone').forEach(function (x) { if (x.status !== 'منتهٍ' && x.permit === 'بانتظار الموافقة' && x.date && daysTo(x.date) <= 3 && daysTo(x.date) >= 0) a.push(['طلعة درون بلا تصريح: ' + h(x.name), 'خلال ' + daysTo(x.date) + ' يوم']); });
    n = items('post').filter(function (x) { return x.status === 'موافقة العميل'; }).length; if (n) a.push(['منشورات بانتظار موافقة العميل', String(n)]);
    return a;
  }
  function dashExtra() {
    var mon = monthOf(today()), dr = items('drone'), rq = items('request');
    return tile('الدرون هذا الشهر', dr.filter(function (x) { return monthOf(x.created || x.date || '') === mon; }).length + ' طلباً من 100', rows([['طلعات اليوم', String(dr.filter(function (x) { return x.date === today() && x.status !== 'منتهٍ'; }).length)], ['بانتظار التصريح', String(dr.filter(function (x) { return x.permit === 'بانتظار الموافقة' && x.status !== 'منتهٍ'; }).length)]]) + '<div class="acts"><a class="btn sm" href="#/m/drone">فتح الدرون</a></div>') +
      tile('صندوق الطلبات', rq.filter(function (x) { return x.status === 'جديد'; }).length + ' طلبات لم يُرد عليها', rows([['بانتظار العميل', String(rq.filter(function (x) { return x.status === 'بانتظار العميل'; }).length)], ['حُجز هذا الشهر', String(rq.filter(function (x) { return x.status === 'حُجز' && monthOf(x.date || '') === mon; }).length)]]) + '<div class="acts"><a class="btn sm" href="#/m/inbox">فتح الصندوق</a></div>');
  }
  function vReporter() {
    var t = today(), e = calEntries(), mv = db.moves.filter(live), td = mv.filter(function (m) { return m.date === t; });
    var morning = (e[t] || []).map(function (x) { return [h(x), 'اليوم']; });
    if (!db.rates[t]) morning.push(['سعر الصرف', 'لم يُدخل بعد']);
    var evening = [['المقبوض اليوم', L(usd(sum(td.filter(function (m) { return m.dir === 'in'; }), function (m) { return m.usd; })))], ['المصروف اليوم', L(usd(sum(td.filter(isBusinessExpense), function (m) { return m.usd; })))], ['مهام أُنجزت اليوم', String(db.tasks.filter(function (x) { return x.done && x.done_at === t; }).length)], ['مهام متأخرة', String(db.tasks.filter(function (x) { return !x.done && x.due < t; }).length)]];
    var al = modAlerts(); db.debts.filter(function (d) { return !d.settled && d.due && daysTo(d.due) <= 7; }).forEach(function (d) { al.push([(d.dir === 'owe' ? 'دين عليّ: ' : 'دين لي: ') + h(dName(d)), daysTo(d.due) < 0 ? 'فات موعده' : 'خلال ' + daysTo(d.due) + ' يوم']); });
    db.clients.forEach(function (c) { var en = clientEnd(c); if (en && daysTo(en) >= 0 && daysTo(en) <= 30) al.push(['عقد ' + h(c.name) + ' ينتهي', 'خلال ' + daysTo(en) + ' يوم']); });
    var c = head('المراسل', 'ملخص اليوم من بيانات النظام');
    c += '<div class="tiles">' + tile('نشرة الصباح', morning.length + ' بنود اليوم', rows(morning), true) + tile('نشرة المساء', 'ما حدث اليوم', rows(evening), true) + tile('التنبيهات', al.length + ' تنبيهات', rows(al), true) + '</div>';
    c += '<p class="mu">المراسل يلخص ما سُجّل في النظام فقط. الإشعارات على الموبايل وسؤال المساعد بالعربية يحتاجان ربط خدمات خارجية، وهما خطوة قادمة.</p>';
    return shell(c);
  }


  /* ---------- المحاسبة ---------- */
  function vAcc() {
    var t = today(), mon = monthOf(t), mv = db.moves.filter(live);
    var inT = mv.filter(function (m) { return m.date === t && m.dir === 'in'; }), outT = mv.filter(function (m) { return m.date === t && m.dir === 'out'; });
    var inM = mv.filter(function (m) { return monthOf(m.date) === mon && m.dir === 'in'; }), outM = mv.filter(function (m) { return monthOf(m.date) === mon && m.dir === 'out'; });
    function cs(l) { var u = 0, y = 0; l.forEach(function (m) { if (m.cur === 'SYP') y += Number(m.amount) || 0; else u += Number(m.amount) || 0; }); return [u, y]; }
    function ctTxt(p) { return usd(p[0]) + (p[1] ? ' + ' + syp(p[1]) : ''); }
    function ctHtml(p) { var o = []; if (p[0] || !p[1]) o.push('<span class="ltr">' + h(usd(p[0])) + '</span>'); if (p[1]) o.push(h(syp(p[1]))); return o.join(' + '); }
    function mRow(m) { var who = (m.client_id ? ' · ' + h(clientName(m.client_id)) : '') + (m.user_id ? ' · ' + h(userName(m.user_id)) : ''); return '<div><span>' + h(m.cat) + (m.service ? ' · ' + h(m.service) : '') + who + '</span><span class="acts"><b>' + (m.cur === 'SYP' ? h(syp(m.amount)) : '<span class="ltr">' + h(usd(m.amount)) + '</span>') + '</b></span></div>'; }
    function dRow(d) { var m = dMeta(d), rem = Math.max(0, m.tot - m.paid); return '<div><span>' + h(m.name) + (d.due ? ' · ' + h(dateAr(d.due)) : '') + '</span><span class="acts"><b>' + h(dAmt(m.cur, rem)) + '</b>' + btn('دفعة', 'payDebt', { id: d.id }, 'sm') + btn('تسديد', 'settle', { id: d.id }, 'sm') + '</span></div>'; }
    if (!debtUnlocked) {
      var lockInner = db.settings.debt_pass ? '<p class="mu">كل أرقام المحاسبة مخفية. بتنفتح بكلمة سر الديون، وبتنقفل لحالها مع أول تحديث للصفحة.</p>' + btn('فتح بالسر', 'debtUnlock', {}, 'pri') : '<p class="mu">قسم المحاسبة بينقفل بكلمة سر خاصة فيه. حط كلمة السر أول مرة، وبعدها الأرقام ما بتنفتح إلا فيها.</p>' + btn('حط كلمة سر', 'debtPass', {}, 'pri');
      return shell(head('المحاسبة', 'إيرادات ومصاريف وديون', '') + '<section class="sbox" style="text-align:center;padding:44px 20px"><b style="font-size:34px;letter-spacing:6px" class="ltr">•••</b><h2 style="margin:10px 0 6px">المحاسبة مقفلة</h2>' + lockInner + '</section>');
    }
    var bx = box(), iT = cs(inT), oT = cs(outT), iM = cs(inM), oM = cs(outM);
    var oweL = db.debts.filter(function (d) { return !d.settled && d.dir === 'owe' && !isWork(d); }), owedL = db.debts.filter(function (d) { return !d.settled && d.dir === 'owed' && !isWork(d); }), workL = db.debts.filter(function (d) { return !d.settled && isWork(d); });
    var c = head('المحاسبة', 'كل الأرقام بعملتها الأصلية · بلا تحويل', btn('قفل المبالغ', 'debtLock') + btn('+ دين', 'addDebt') + btn('+ حركة جديدة', 'addMove', {}, 'pri'));
    c += '<div class="kpis">' + kpi('إيرادات اليوم', ctTxt(iT), true) + kpi('مصاريف اليوم', ctTxt(oT)) + kpi('صافي اليوم', ctTxt([iT[0] - oT[0], iT[1] - oT[1]])) + kpi('الصندوق', usd(bx.USD) + ' + ' + syp(bx.SYP)) + '</div>';
    c += '<div class="tiles">' +
      tile('إيرادات اليوم', inT.length + ' حركة · ' + ctHtml(iT), inT.length ? '<div class="rows">' + inT.map(mRow).join('') + '</div>' : '<p class="empty">لا إيرادات اليوم.</p>', true) +
      tile('مصاريف اليوم', outT.length + ' حركة · ' + ctHtml(oT), outT.length ? '<div class="rows">' + outT.map(mRow).join('') + '</div>' : '<p class="empty">لا مصاريف اليوم.</p>', true) +
      tile('الديون عليّ', oweL.length + ' دين · الباقي ' + debtTotalsHtml(oweL), oweL.length ? '<div class="rows">' + oweL.map(dRow).join('') + '</div>' : '<p class="empty">لا ديون عليك.</p>') +
      tile('الديون إلي', owedL.length + ' دين · الباقي ' + debtTotalsHtml(owedL), owedL.length ? '<div class="rows">' + owedL.map(dRow).join('') + '</div>' : '<p class="empty">لا ديون إلك.</p>') +
      tile('ملخص الشهر', 'الصافي ' + ctHtml([iM[0] - oM[0], iM[1] - oM[1]]), rows([['دخل الشهر', ctHtml(iM)], ['مصاريف الشهر', ctHtml(oM)], ['صافي الشهر', '<b>' + ctHtml([iM[0] - oM[0], iM[1] - oM[1]]) + '</b>'], ['مستحقات الشغل غير المسددة', debtTotalsHtml(workL)], ['الصندوق', 'دولار <span class="ltr">' + h(usd(bx.USD)) + '</span> · ليرة ' + h(syp(bx.SYP))]])) +
      tile('آخر الحركات', mv.length + ' حركة', mv.length ? '<div class="rows">' + mv.slice().sort(function (a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); }).slice(0, 12).map(function (m) { return '<div><span>' + h(dateAr(m.date)) + ' · ' + h(m.cat) + '</span><span class="acts"><b class="' + (m.dir === 'in' ? 'in' : '') + '">' + (m.dir === 'in' ? '+' : '-') + ' ' + (m.cur === 'SYP' ? h(syp(m.amount)) : '<span class="ltr">' + h(usd(m.amount)) + '</span>') + '</b></span></div>'; }).join('') + '</div>' : '<p class="empty">لا حركات بعد.</p>') +
      '</div>';
    c += '<div class="acts" style="margin-top:14px"><a class="btn sm" href="#/work">مستحقات الشغل</a> <a class="btn sm" href="#/finance">المالية</a> <a class="btn sm" href="#/reports">التقارير</a></div>';
    return shell(c);
  }

  /* ---------- بوابة العميل ---------- */
  function clientUser(cl) { return db.users.filter(function (u) { return u.role === 'client' && u.client_id === cl.id; })[0]; }
  function clientLoginBtn(cl) { var u = clientUser(cl); return u ? btn(u.active === false ? 'تفعيل دخول العميل' : 'إيقاف دخول العميل', 'toggleClientLogin', { uid: u.id }) + (ONLINE ? btn('كلمة سر العميل', 'clientPass', { uid: u.id }) : '') : btn('إنشاء دخول للعميل', 'clientLogin', { id: cl.id }); }
  function clientLoginForm(cl) {
    openForm('دخول العميل: ' + cl.name, [{ k: 'phone', label: 'رقم موبايل العميل (اسم المستخدم)', type: 'tel', req: true }, { k: 'pass', label: 'كلمة السر', type: 'password', req: true }], function (v) {
      var ph = normPhone(v.phone); if (!ph) return { err: 'أدخل رقم موبايل صحيحاً.' };
      if (v.pass.length < 8) return { err: 'كلمة السر 8 أحرف على الأقل.' };
      if (db.users.some(function (x) { return normPhone(x.phone) === ph || normPhone(x.login_phone) === ph; })) return { err: 'هذا الرقم مسجل لحساب آخر.' };
      var o = { role: 'client', client_id: cl.id, name: cl.name, title: 'عميل', phone: v.phone.trim(), login_phone: ph, active: true, kind: '', contract: 0 };
      if (ONLINE) return SRV.createUser(v.phone, v.pass).then(function (id) { db.users.push(Object.assign({ id: id }, o)); return 'أُنشئ دخول العميل'; });
      var salt = uid(); return hash(v.pass, salt).then(function (hh) { db.users.push(Object.assign({ id: uid(), pass: hh, salt: salt }, o)); return 'أُنشئ دخول العميل'; });
    }, 'العميل يدخل من رابط النظام نفسه برقمه وكلمة السر، ويرى بوابته فقط: خطة النشر وحسابه ودفعاته.');
  }
  function portalLocal(cid) {
    var c = byId('clients', cid) || {};
    return { client: { name: c.name, kind: c.kind, value: c.value, months: c.months, start_date: c.start_date },
      payments: db.moves.filter(function (m) { return live(m) && m.client_id === cid && m.dir === 'in'; }).map(function (m) { return { date: m.date, service: m.service, usd: m.usd, amount: m.amount, cur: m.cur, receipt: m.receipt }; }),
      posts: db.items.filter(function (x) { return x.kind === 'post' && x.client_id === cid; }).map(function (x) { return { id: x.id, name: x.name, type: x.type, date: x.date, time: x.time, status: pst(x.status), preview: x.preview, caption: x.caption, video: x.video, note: x.review_note }; }),
      plan_token: db.settings['plan_' + cid] && db.settings['plan_' + cid].active !== false ? 'demo' : null,
      phone: db.settings.shafq_phone || (db.users.filter(function (u) { return u.role === 'manager'; })[0] || {}).phone || '' };
  }
  var pstate = { data: null, loading: false, err: '', month: '' };
  function portalData() {
    if (!ONLINE) return portalLocal(me().client_id);
    if (!pstate.data && !pstate.loading) {
      pstate.loading = true; pstate.err = '';
      SRV.rpc('client_portal').then(function (d) { pstate.data = d; }, function (e) { pstate.err = e.message; }).then(function () { pstate.loading = false; render(); });
    }
    return pstate.data;
  }
  function postState(p, now) {
    if (p.status === 'منشور') return ['done', 'نزل'];
    if (pst(p.status) === 'موافقة العميل') return ['wait', 'بانتظار موافقتك'];
    var due = p.date ? new Date(p.date + 'T' + (p.time || '23:59') + ':00') : null;
    if (due && due < now) { var dd = Math.floor((now - due) / 86400000); return ['late', dd >= 1 ? 'متأخر ' + (dd === 1 ? 'يوم' : dd === 2 ? 'يومين' : dd + ' أيام') : 'متأخر']; }
    if (p.status === 'مجدول') return ['ready', 'جاهز للنشر'];
    return ['plan', 'قيد التحضير'];
  }
  function schedule(cl, paid) {
    var v = num(cl.value), n = cl.kind === 'project' ? 1 : num(cl.months), start = cl.start_date || today(), rows = [], left = paid;
    for (var i = 0; i < n; i++) { var due = addMonths(start, i), cov = Math.min(v, left); left -= cov; if (cov < v - 0.005) rows.push({ date: due, usd: v - cov }); }
    return rows;
  }
  function vPortal() {
    var d = portalData(), now = new Date(), t = today();
    var top = '<div class="ptop"><a class="brand" href="/" title="ارجع لموقع شفق ميديا"><img class="lg-w" src="' + LOGO_W + '" alt="شعار شفق"><img class="lg-b" src="' + LOGO_B + '" alt="شعار شفق"><div><b>شفق ميديا</b><span>بوابة العميل</span></div></a><div class="acts">' + bellBtn('btn ic') + btn('راسل الإدارة', 'msgAdmin', {}, 'pri') + btn(document.body.classList.contains('t-light') ? 'الثيم الغامق' : 'الثيم الفاتح', 'theme') + btn('تسجيل الخروج', 'logout') + '</div></div>';
    if (!d) return '<div class="portal">' + top + (pstate.err ? '<p class="warn">تعذر تحميل البوابة: ' + h(pstate.err) + '</p>' + btn('إعادة المحاولة', 'portalRefresh', {}, 'pri') : '<p class="empty">جارٍ التحميل…</p>') + '</div>';
    var cl = d.client || {}, ym = pstate.month || t.slice(0, 7), mname;
    try { mname = new Intl.DateTimeFormat('ar-SY-u-nu-latn', { month: 'long', year: 'numeric' }).format(new Date(ym + '-15T12:00:00')); } catch (x) { mname = ym; }
    var c = top + pushBanner() + '<div class="hello"><h1>' + greet() + '، ' + h(cl.name || '') + '</h1><p class="mu">' + h(longDates()) + '</p></div>';
    var cPlan = c.length;
    // plan
    var posts = (d.posts || []).filter(function (p) { return (p.date || '').slice(0, 7) === ym; }).sort(function (a, b) { return ((a.date || '') + (a.time || '')) < ((b.date || '') + (b.time || '')) ? -1 : 1; });
    var done = posts.filter(function (p) { return p.status === 'منشور'; }).length, types = {};
    posts.forEach(function (p) { var k = p.type || 'منشور'; types[k] = types[k] || [0, 0]; types[k][1]++; if (p.status === 'منشور') types[k][0]++; });
    c += '<div class="head"><div><h1 style="font-size:26px">خطة النشر الشهرية</h1><p>' + h(mname) + ' · نزل ' + done + ' من ' + posts.length + '</p></div><div class="acts">' + btn('الشهر السابق', 'portalMonth', { d: -1 }) + btn('الشهر التالي', 'portalMonth', { d: 1 }) + '</div></div>';
    if (posts.length) c += '<div class="tile ptypes" style="padding:16px 20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px">' + Object.keys(types).map(function (k) { var x = types[k]; return '<div><div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:6px"><span>' + h(k) + '</span><span class="mu">' + x[0] + ' من ' + x[1] + '</span></div><div class="bar"><i style="width:' + Math.round(x[0] / x[1] * 100) + '%"></i></div></div>'; }).join('') + '</div>';
    c += '<section class="pc-sec">' + monthCal(posts, ym, { client: true }) + '</section>';
    var phone = d.phone;
    var cAcc = c.length;
    // account
    var pays = (d.payments || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }), paid = sum(pays, function (p) { return num(p.usd); });
    var n = cl.kind === 'project' ? 1 : num(cl.months), total = num(cl.value) * (n || 1), sch = schedule(cl, paid), next = sch[0];
    c += '<div class="head"><div><h1 style="font-size:26px">حسابك</h1></div></div><div class="kpis">' + kpi('قيمة العقد', usd(total), false, cl.kind === 'project' ? 'للمشروع' : (n ? usd(num(cl.value)) + ' شهرياً × ' + n + ' أشهر' : 'شهرياً')) + kpi('المدفوع', usd(paid), false, pays.length + ' دفعات') + kpi('الباقي', usd(Math.max(0, total - paid)), false, sch.length ? sch.length + ' دفعات' : 'لا شيء') + kpi('الدفعة الجاية', next ? dateAr(next.date) : 'لا يوجد', true, next ? usd(next.usd) + (daysTo(next.date) > 0 ? ' · بعد ' + daysTo(next.date) + ' يوم' : daysTo(next.date) === 0 ? ' · اليوم' : ' · متأخرة') : 'الحساب مسدد') + '</div>';
    // payments table
    var tr = pays.map(function (p) { return '<tr><td>' + h(dateAr(p.date)) + '</td><td>' + (p.service ? '<span class="type">' + h(p.service) + '</span>' : '<span class="mu">—</span>') + '</td><td>' + (p.cur === 'SYP' ? h(syp(num(p.amount))) + ' <span class="mu">(<span class="ltr">' + h(usd(num(p.usd))) + '</span>)</span>' : '<span class="ltr">' + h(usd(num(p.usd))) + '</span>') + '</td><td><span class="ltr">' + h(p.receipt || '—') + '</span></td><td><b class="paid">مدفوعة</b></td></tr>'; }).join('') +
      sch.map(function (s0) { return '<tr><td>' + h(dateAr(s0.date)) + '</td><td><span class="mu">—</span></td><td><span class="ltr">' + h(usd(s0.usd)) + '</span></td><td><span class="mu">—</span></td><td><b class="due">' + (daysTo(s0.date) < 0 ? 'متأخرة' : 'مستحقة') + '</b></td></tr>'; }).join('');
    c += tile('الدفعات', pays.length + ' مدفوعة · ' + sch.length + ' مستحقة', tr ? '<div class="tbl"><table><thead><tr><th>التاريخ</th><th>عن شو</th><th>المبلغ</th><th>رقم الوصل</th><th>الحالة</th></tr></thead><tbody>' + tr + '</tbody></table></div>' : '<p class="empty">لا دفعات بعد.</p>', true);
    c += crewOutputsHtml();
    c += '<div class="foot">' + (phone ? '<a class="btn pri" target="_blank" rel="noopener" href="' + h(waTo(phone, 'السلام عليكم، معكم ' + (cl.name || '') + '.')) + '">تواصل مع شفق · واتساب</a>' : '') + '<span class="mu">شفق ميديا</span></div>';
    var helloHtml = c.slice(top.length, cPlan), planHtml = c.slice(cPlan, cAcc), accHtml = c.slice(cAcc), r = route(), sec;
    if (r === '#/content') sec = planHtml;
    else if (r === '#/plan') sec = privatePlanFrame('own');
    else if (r === '#/account') {
      var left = Math.max(0, total - paid);
      sec = '<div class="hello"><h1>حسابي</h1><p class="mu">' + h(cl.name || '') + '</p></div>';
      sec += '<div class="kpis">' + kpi('الباقي عليك', usd(left), true) + kpi('دفعت', usd(paid)) + '</div>';
      var lines = sch.map(function (s0) { var late = daysTo(s0.date) < 0; return '<div class="sline"><span class="s-main"><b class="ltr" style="text-align:right">' + h(usd(s0.usd)) + '</b><small>' + h(dateAr(s0.date)) + ' · ' + (late ? '<em class="late">متأخرة</em>' : 'مستحقة') + '</small></span></div>'; })
        .concat(pays.slice().reverse().map(function (p0) { return '<div class="sline"><span class="s-main"><b class="ltr" style="text-align:right">' + h(usd(num(p0.usd))) + '</b><small>' + h(dateAr(p0.date)) + ' · مدفوعة' + (p0.service ? ' · ' + h(p0.service) : '') + '</small></span></div>'; }));
      sec += '<section class="sbox"><h2>الدفعات</h2>' + simpleList(lines, 'ما في دفعات.') + '</section>';
      sec += '<div class="acts">' + btn('تسجيل الخروج', 'logout') + '</div>';
    }
    else {
      var allP = d.posts || [], upc = allP.filter(function (p) { return (p.date || '') >= t && p.status !== 'منشور' && pst(p.status) !== 'موافقة العميل'; }).sort(function (a, b) { return ((a.date || '') + (a.time || '')) < ((b.date || '') + (b.time || '')) ? -1 : 1; }).slice(0, 3);
      var dayName; try { dayName = new Intl.DateTimeFormat('ar-SY-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()); } catch (x) { dayName = dateAr(t); }
      sec = pushBanner() + '<div class="hello"><h1>' + greet() + '، ' + h(cl.name || '') + '</h1><p class="mu">' + h(dayName) + '</p></div>';
      var waitP = allP.filter(function (p) { return pst(p.status) === 'موافقة العميل'; });
      if (waitP.length) sec += '<section class="sbox review"><h2>بانتظار موافقتك <b class="cnt">' + waitP.length + '</b></h2>' + waitP.map(reviewCard).join('') + '</section>';
      sec += '<section class="sbox"><h2>الجاي على صفحتك</h2>' + simpleList(upc.map(function (p) { var rel = p.date === t ? 'اليوم' : p.date === addDays(t, 1) ? 'بكرة' : dateAr(p.date); return '<div class="sline"><span class="s-main"><b>' + h(p.name || p.type || 'منشور') + '</b><small>' + h(rel) + (p.time ? ' · ' + h(p.time) : '') + '</small>' + track(cstep(p.status), CSTEPS) + '</span></div>'; }), 'ما في منشورات قادمة.') + '</section>';
      sec += clientRawHtml();
      if (next) sec += '<div class="slist"><a class="sline link" href="#/account"><span class="s-main"><b>الدفعة الجاية</b><small>' + h(dateAr(next.date)) + ' · <span class="ltr">' + h(usd(next.usd)) + '</span>' + (daysTo(next.date) < 0 ? ' · <em class="late">متأخرة</em>' : '') + '</small></span>' + CHEV + '</a></div>';
    }
    document.body.classList.add('gsb-on'); document.body.classList.remove('gsb-mgr'); document.body.classList.remove('gsb-open');
    return appbar() + gsbHtml() + '<div class="portal">' + top + sec + '</div>';
  }
  Object.assign(acts, {
    portalMonth: function (d) { pstate.month = addMonths((pstate.month || today().slice(0, 7)) + '-15', +d.d).slice(0, 7); render(); },
    portalRefresh: function () { pstate.data = null; praw.data = null; render(); }
  });


  /* ---------- إشعارات الجوال ---------- */
  var PUSH_KEY = CFG.pushKey || '', pushSynced = false;
  function isIOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent); }
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  function pushOK() { return ONLINE && !!PUSH_KEY && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function pushStatus() {
    if (!ONLINE || !PUSH_KEY) return 'off';
    if (isIOS() && !standalone()) return 'ios';
    if (!pushOK()) return 'unsupported';
    return Notification.permission; // default | granted | denied
  }
  function keyBytes(b) { b = b.replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '='; var r = atob(b), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  function pushSub(create) {
    return swReg().then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        if (s && s.options && s.options.applicationServerKey) { var a = new Uint8Array(s.options.applicationServerKey), b = keyBytes(PUSH_KEY), same = a.length === b.length && a.every(function (x, i) { return x === b[i]; }); if (!same) return s.unsubscribe().then(function () { return null; }); }
        return s;
      }).then(function (s) { return s || (create ? reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(PUSH_KEY) }) : null); });
    }).then(function (s) { if (!s) return null; var j = s.toJSON(); return SRV.rpc('save_push_sub', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth }).then(function () { return s; }); });
  }
  function swReg() { return navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) return reg; return navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; }); }); }
  function pushSync() { if (pushSynced || pushStatus() !== 'granted') return; pushSynced = true; pushSub(true).catch(function () { pushSynced = false; }); }
  function pushOff() {
    pushSynced = false;
    if (!pushOK() || !SRV.hasSession()) return Promise.resolve();
    return navigator.serviceWorker.getRegistration().then(function (reg) { return reg ? reg.pushManager.getSubscription() : null; }).then(function (s) {
      if (!s) return; return SRV.rpc('delete_push_sub', { p_endpoint: s.endpoint }).catch(function () {}).then(function () { return s.unsubscribe(); });
    }).catch(function () {});
  }
  function pushBanner() {
    var st = pushStatus();
    try { if (localStorage.getItem('shafq_push_later') === today()) return ''; } catch (e) {}
    if (st === 'default') return '<div class="pushbar"><span> فعّل الإشعارات لتوصلك المهام والدفعات وتحية الصبح والمسا على جهازك.</span><span class="acts">' + btn('تفعيل الإشعارات', 'pushOn', {}, 'pri') + btn('لاحقاً', 'pushLater') + '</span></div>';
    if (st === 'ios') return '<div class="pushbar"><span> على الآيفون: من زر المشاركة اختر «إضافة إلى الشاشة الرئيسية»، وافتح النظام من الأيقونة لتقدر تفعّل الإشعارات.</span><span class="acts">' + btn('تمام', 'pushLater') + '</span></div>';
    return '';
  }
  function pushTile() {
    var st = pushStatus(), txt = { granted: 'مفعّلة على هذا الجهاز ✓', 'default': 'غير مفعّلة على هذا الجهاز', denied: 'محظورة من المتصفح. افتح إعدادات الموقع (القفل جنب الرابط) واسمح بالإشعارات.', ios: 'على الآيفون لازم تضيف النظام للشاشة الرئيسية أولاً، وتفتحه من الأيقونة.', unsupported: 'هذا المتصفح لا يدعم الإشعارات. جرّب كروم.', off: 'الإشعارات تشتغل بعد ربط النظام بالسيرفر.' }[st];
    return tile('الإشعارات', txt, '<p class="mu">بتوصلك إشعارات المهام والدفعات والمنشورات، وتحية الصبح والمسا باسمك.</p><div class="acts">' + (st === 'default' ? btn('تفعيل الإشعارات', 'pushOn', {}, 'pri') : '') + (st === 'granted' ? btn('إرسال إشعار تجريبي', 'pushTest', {}, 'pri') : '') + '</div>');
  }
  function alertBox(t, msg) { openForm(t, [], function () { return ''; }, msg, 'تمام'); }
  /* voice command (manager): speak -> confirm -> send notification to a team member */
  function voiceParse(t) {
    var s = String(t || '').trim(), team = db.users.filter(function (u) { return u.role === 'member' && u.active !== false; }), hit = null, ns = s.replace(/[\u064B-\u065F]/g, '');
    team.forEach(function (u) { var n = String(u.name || '').replace(/[\u064B-\u065F]/g, '').trim(), first = n.split(/\s+/)[0]; if (!hit && n && (ns.indexOf(n) > -1 || (first && ns.indexOf(first) > -1))) hit = u; });
    var body = s.replace(/^(?:يا\s+)?(?:ابعت|ابعتي|بعت|أرسل|ارسل)\s+(?:له\s+|لـ?\s*)?(?:إشعار|اشعار|رسالة|رسالتك)?\s*(?:ل|الى|إلى)?\s*/, '');
    if (hit) { var fn = String(hit.name || '').split(/\s+/)[0]; body = body.replace(new RegExp('^(?:ل)?' + fn + '\\s*(?:ال(?:مونتير|مصور|مصمم|كاتب))?[:：،,\\s]*'), '').replace(/^(?:اسأله|قله|قلّه|قل له|خبره)\s*/, '').trim(); }
    if (hit && body) body = (/^(?:شو|ليش|وين|متى|كيف|هل|أي|اي)\s/.test(body) ? hit.name.split(/\s+/)[0] + '، ' + body + (/[؟?]$/.test(body) ? '' : '؟') : body);
    return { user: hit, text: body || s, raw: s };
  }
  var voiceSt = null;
  function voiceClose() { if (voiceSt && voiceSt.rec) { try { voiceSt.rec.abort(); } catch (e) {} } var o = document.getElementById('vz'); if (o) o.remove(); voiceSt = null; }
  function voiceView() {
    var o = document.getElementById('vz'); if (!o) { o = document.createElement('div'); o.id = 'vz'; o.className = 'vz'; document.body.appendChild(o); }
    var st = voiceSt, x = '<button type="button" class="vz-x" data-v="close" aria-label="إغلاق">×</button>', mic = '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
    if (st.step === 'listen') {
      o.innerHTML = x + '<h2>' + (st.live ? 'عم أسمعك…' : 'احكي أو اكتب طلبك') + '</h2><p class="vz-sub">' + (st.live ? 'احكي طلبك بشكل عادي' : 'التعرف على الصوت مو متوفر هون. اكتب، أو استخدم المايك الموجود بكيبورد الآيفون') + '</p>' +
        '<div class="vz-ring' + (st.live ? ' on' : '') + '">' + (st.live ? '<span class="vz-rad">' + Array.apply(null, Array(20)).map(function (_, i) { return '<i style="--a:' + (i * 18) + 'deg;--d:' + ((i * 83) % 700) + 'ms"></i>'; }).join('') + '</span>' : '') + '<button type="button" class="vz-mic" data-v="mic" aria-label="مايك">' + mic + '</button></div>' +
        '<textarea class="vz-tx" id="vz-t" rows="3" placeholder="مثال: ابعت إشعار لخالد، اسأله شو صار بالفيديو">' + h(st.text || '') + '</textarea>' +
        (st.err ? '<p class="vz-err">' + h(st.err) + '</p>' : '') +
        '<div class="vz-btns"><button type="button" class="vz-b" data-v="close">إلغاء</button><button type="button" class="vz-b p" data-v="done">تم</button></div>';
    } else if (st.step === 'confirm') {
      var p = st.p, team = db.users.filter(function (u) { return u.role === 'member' && u.active !== false; });
      o.innerHTML = x + '<h2>راجع قبل الإرسال</h2><p class="vz-sub">ما بينبعت شي قبل ما تأكد</p>' +
        '<div class="vz-card"><small>لمين</small><select id="vz-to" class="vz-sel"><option value="">اختار الشخص</option>' + team.map(function (u) { return '<option value="' + h(u.id) + '"' + (p.user && p.user.id === u.id ? ' selected' : '') + '>' + h(u.name) + (u.title ? ' · ' + h(u.title) : '') + '</option>'; }).join('') + '</select></div>' +
        '<div class="vz-card"><small>نص الإشعار</small><textarea class="vz-tx s" id="vz-m" rows="3">' + h(p.text) + '</textarea></div>' +
        '<div class="vz-card dash"><small>اللي قلته</small><div>' + h(p.raw) + '</div></div>' + (st.err ? '<p class="vz-err">' + h(st.err) + '</p>' : '') +
        '<div class="vz-btns"><button type="button" class="vz-b" data-v="back">تعديل</button><button type="button" class="vz-b p" data-v="send"' + (st.busy ? ' disabled' : '') + '>' + (st.busy ? '…' : 'إرسال') + '</button></div>';
    } else {
      o.innerHTML = '<div class="vz-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h2>تم الإرسال</h2><p class="vz-sub">' + h(st.msg || '') + '</p><div class="vz-btns"><button type="button" class="vz-b p" data-v="close">تمام</button></div>';
    }
  }
  function voiceOpen() {
    if (!isMgr()) return;
    voiceClose(); voiceSt = { step: 'listen', text: '', live: false };
    voiceView();
    var o = document.getElementById('vz');
    o.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-v]') : null; if (!b || !voiceSt) return; var a = b.getAttribute('data-v'), t = document.getElementById('vz-t');
      if (a === 'close') voiceClose();
      else if (a === 'mic') voiceMic();
      else if (a === 'done') { var tx = ((t && t.value) || voiceSt.text || '').trim(); if (voiceSt.rec) { try { voiceSt.rec.stop(); } catch (e2) {} } if (!tx) { voiceSt.err = 'احكي أو اكتب طلبك أول.'; voiceView(); return; } voiceSt.p = voiceParse(tx); voiceSt.step = 'confirm'; voiceSt.err = ''; voiceView(); }
      else if (a === 'back') { voiceSt.step = 'listen'; voiceSt.text = voiceSt.p.raw; voiceSt.err = ''; voiceView(); }
      else if (a === 'send') voiceSend();
    });
    setTimeout(voiceMic, 120);
  }
  function voiceMic() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR || !voiceSt) { if (voiceSt) { voiceSt.live = false; voiceSt.err = ''; voiceView(); var tt = document.getElementById('vz-t'); if (tt) setTimeout(function () { tt.focus(); }, 50); } return; }
    if (voiceSt.live && voiceSt.rec) { try { voiceSt.rec.stop(); } catch (e) {} return; }
    var r = new SR(), base = (document.getElementById('vz-t') || {}).value || ''; r.lang = 'ar-SA'; r.interimResults = true; r.continuous = true; voiceSt.rec = r;
    r.onresult = function (ev) { var s = ''; for (var i = 0; i < ev.results.length; i++) s += ev.results[i][0].transcript; var t = document.getElementById('vz-t'); if (t) t.value = (base ? base + ' ' : '') + s; if (voiceSt) voiceSt.text = t ? t.value : s; };
    r.onerror = function (ev) { if (voiceSt) { voiceSt.live = false; var er = ev && ev.error; voiceSt.err = er === 'not-allowed' || er === 'service-not-allowed' ? 'الآيفون ما سمح بالمايك لهالتطبيق. اكتب، أو استخدم مايك الكيبورد.' : er === 'no-speech' ? 'ما سمعت شي. اضغط المايك وجرّب تاني.' : er === 'aborted' ? '' : 'التعرف على الصوت ما اشتغل (' + (er || 'خطأ') + '). اكتب، أو استخدم مايك الكيبورد.'; var t = document.getElementById('vz-t'); voiceSt.text = t ? t.value : ''; voiceView(); } };
    r.onend = function () { if (voiceSt && voiceSt.step === 'listen') { voiceSt.live = false; var t = document.getElementById('vz-t'); voiceSt.text = t ? t.value : ''; voiceView(); } };
    try { r.start(); voiceSt.live = true; voiceView(); var t2 = document.getElementById('vz-t'); if (t2) t2.value = base; } catch (e) { voiceSt.live = false; voiceView(); }
  }
  function voiceSend() {
    var st = voiceSt, to = document.getElementById('vz-to').value, m = (document.getElementById('vz-m').value || '').trim(), u = db.users.filter(function (x) { return x.id === to; })[0];
    if (!u) { st.p.text = m; st.err = 'اختار لمين الإشعار.'; voiceView(); return; }
    if (!m) { st.err = 'نص الإشعار فاضي.'; voiceView(); return; }
    if (m.length > 280) { st.p.text = m; st.err = 'النص طويل. خليه أقل من 280 حرف.'; voiceView(); return; }
    st.p.user = u; st.p.text = m;
    if (!ONLINE) { st.step = 'done'; st.msg = 'نسخة تجريبية: ما انبعت شي فعلياً.'; voiceView(); return; }
    st.busy = true; voiceView();
    SRV.notify([{ to: [u.id], title: 'رسالة من الإدارة', body: m, tag: 'vc-' + Date.now(), url: './#/notes' }]).then(function (r) {
      if (!voiceSt) return; voiceSt.busy = false;
      if (r && r.sent) { voiceSt.step = 'done'; voiceSt.msg = 'وصل الإشعار لـ ' + u.name; }
      else { voiceSt.err = r ? 'انبعت، بس ' + u.name + ' ما فعّل الإشعارات على جهازه.' : 'ما قدرنا نبعت. تأكد من الإنترنت وجرّب مرة تانية.'; }
      voiceView();
    }, function () { if (voiceSt) { voiceSt.busy = false; voiceSt.err = 'ما قدرنا نبعت. جرّب مرة تانية.'; voiceView(); } });
  }
  function notify(items) { if (ONLINE && SRV.notify) SRV.notify(items); }
  function amountTxt(amt, cur) { return cur === 'USD' ? usd(amt) : syp(amt); }
  Object.assign(acts, {
    pushOn: function () {
      if (pushStatus() !== 'default') { render(); return; }
      Notification.requestPermission().then(function (p) {
        if (p !== 'granted') { toast('ما انسمح بالإشعارات'); render(); return; }
        return pushSub(true).then(function () { pushSynced = true; toast('تفعّلت الإشعارات'); render(); });
      }).catch(function (e) { toast('تعذر تفعيل الإشعارات: ' + (e && e.message || e)); render(); });
    },
    pushLater: function () { try { localStorage.setItem('shafq_push_later', today()); } catch (e) {} render(); },
    pushTest: function () { pushSub(true).then(function () { return SRV.notify([{ to: [me().id], title: 'أهلاً ' + (me().gender === 'f' ? 'أستاذة ' : 'أستاذ ') + me().name + '', body: 'الإشعارات شغالة على هذا الجهاز.' }]); }).then(function (r) {
        if (r && r.sent) return toast('انبعت الإشعار ✓');
        var why = !r ? 'ما قدرت أوصل لدالة push بـ Supabase.' : r.errors && r.errors.length ? 'السبب: ' + r.errors.join(' | ') : !r.subs ? 'هالجهاز مو محفوظ بقاعدة البيانات. تأكد إنك شغّلت schema4.sql، وبعدين اكبس تفعيل من جديد.' : 'ما وصل لسبب مو معروف.';
        if (r && r.key && PUSH_KEY.slice(0, 12) !== r.key) why = 'المفتاح VAPID_PUBLIC بـ Supabase مو نفس مفتاح النظام. انسخه من جديد من push-secrets.txt.';
        alertBox('ما وصل الإشعار', why);
      }, function (e) { alertBox('ما وصل الإشعار', 'تعذر الإرسال: ' + e.message); }); }
  });


  /* ---------- إرسال إشعار يدوي برسائل جاهزة ---------- */
  function notePresets(u, cl) {
    var f = u && u.gender === 'f', sr = (f ? 'أستاذة ' : 'أستاذ ') + (u ? u.name : ''), k = f ? 'كِ' : 'ك';
    if (cl) {
      var paid = sum(db.moves.filter(function (m) { return live(m) && m.client_id === cl.id && m.dir === 'in'; }), function (m) { return m.usd; }), nx = schedule(cl, paid)[0];
      return [
        ['what', 'شو صار معكم؟', 'شو صار معكم؟', 'السلام عليكم ' + sr + '، حبينا نطمّن عليكم ونشوف إذا في شي بدكم ياه منا.'],
        ['due', 'تذكير بالدفعة الجاية', 'تذكير بالدفعة', sr + '، تذكير لطيف: الدفعة الجاية' + (nx ? ' بتاريخ ' + dateAr(nx.date) + ' بقيمة ' + usd(nx.usd) : '') + '. شكراً لتعاونكم.'],
        ['got', 'وصلتنا دفعتكم', 'وصلتنا دفعتكم', sr + '، وصلتنا الدفعة، شكراً لثقتكم.'],
        ['approve', 'محتوى بانتظار موافقتكم', 'بانتظار موافقتكم', sr + '، في محتوى جاهز وبانتظار موافقتكم. فوتوا على البوابة وشوفوه.'],
        ['plan', 'خطة الشهر جاهزة', 'خطة النشر جاهزة', sr + '، خطة النشر لهالشهر صارت جاهزة على البوابة.']
      ];
    }
    return [
      ['what', 'شو صار مع' + k + '؟', 'شو صار مع' + k + '؟', 'السلام عليكم ' + sr + '، حبيت أطمّن شو صار مع' + k + ' بالشغل. يعطي' + k + ' العافية.'],
      ['paid', 'وصل' + k + ' الدفع؟', 'وصل' + k + ' الدفع؟', sr + '، سجّلنا دفعة إل' + k + '. طمّني إذا وصلت' + k + '.'],
      ['task', 'عند' + k + ' مهمة جديدة', 'مهمة جديدة', sr + '، في مهمة جديدة إل' + k + ' على النظام، فوت' + (f ? 'ي' : '') + ' شوفها.'],
      ['due', 'تذكير بموعد التسليم', 'تذكير بالتسليم', sr + '، تذكير بموعد تسليم مهام' + k + '. إذا في شي معطّل' + k + ' خبّرني.'],
      ['thanks', 'يعطي' + k + ' العافية', 'يعطي' + k + ' العافية', sr + '، شكراً على شغل' + k + '، يعطي' + k + ' العافية.']
    ];
  }
  function sendNoteForm(u, cl) {
    var ps = notePresets(u, cl), to = cl ? { client: cl.id } : [u.id];
    openForm('إرسال إشعار إلى ' + (cl ? cl.name : u.name), [
      { k: 'kind', label: 'الرسالة', type: 'select', options: ps.map(function (p) { return [p[0], p[1]]; }).concat([['other', 'رسالة أخرى…']]), value: ps[0][0], wide: true },
      { k: 'text', label: 'نص الإشعار (فيك تعدّله)', type: 'area', value: ps[0][3], wide: true, req: true }
    ], function (v) {
      var p = ps.filter(function (x) { return x[0] === v.kind; })[0], body = String(v.text || '').trim();
      if (!body) return { err: 'اكتب نص الرسالة.' };
      return SRV.notify([{ to: to, title: p ? p[2] : 'رسالة من شفق ميديا', body: body, tag: 'note' }]).then(function (r) {
        if (r && r.sent) return 'انبعت الإشعار ✓';
        return { err: r ? 'ما وصل: ' + (cl ? 'العميل' : (u.gender === 'f' ? 'هي' : 'هو')) + ' لسا ما فعّل الإشعارات على جهازه. فيك تبعتله واتساب بدالها.' : 'تعذر الإرسال. تأكد من الإنترنت ومن دالة push.' };
      });
    }, 'الإشعار بيوصل على جهاز الشخص إذا كان مفعّل الإشعارات.');
    var sel = document.getElementById('m_kind'), ta = document.getElementById('m_text');
    if (sel && ta) sel.addEventListener('change', function () { var p = ps.filter(function (x) { return x[0] === sel.value; })[0]; ta.value = p ? p[3] : ''; if (!p) ta.focus(); });
  }
  Object.assign(acts, {
    sendNote: function (d) {
      if (d.client) { var cl = byId('clients', d.client); return sendNoteForm(clientUser(cl), cl); }
      sendNoteForm(byId('users', d.uid), null);
    }
  });


  /* ---------- خطة المحتوى من ملف إكسل ---------- */
  var XL_COLS = ['التاريخ', 'الساعة', 'العميل', 'النوع', 'العنوان', 'المسؤول', 'الحالة', 'ملاحظات'];
  var XL_TYPES = ['بوست', 'ريل', 'ريل جاهز', 'كاروسيل', 'ستوري', 'منشور الجمعة'];
  var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipStore(files) { // ملف zip بدون ضغط، يكفي لقالب صغير
    var enc = new TextEncoder(), parts = [], central = [], off = 0;
    function u16(v) { return [v & 255, (v >> 8) & 255]; }
    function u32(v) { return [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = enc.encode(f[0]), data = enc.encode(f[1]), crc = crc32(data);
      var head = [].concat([0x50, 0x4b, 3, 4], u16(20), u16(0x800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      parts.push(new Uint8Array(head), name, data);
      central.push(new Uint8Array([].concat([0x50, 0x4b, 1, 2], u16(20), u16(20), u16(0x800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off))), name);
      off += head.length + name.length + data.length;
    });
    var csize = central.reduce(function (a, b) { return a + b.length; }, 0);
    var end = new Uint8Array([].concat([0x50, 0x4b, 5, 6], u16(0), u16(0), u16(files.length), u16(files.length), u32(csize), u32(off), u16(0)));
    return new Blob(parts.concat(central, [end]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function xesc(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function xlCol(i) { var s = ''; i++; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function xlTemplateFiles() {
    var team = db.users.filter(function (u) { return u.active !== false && u.role !== 'client'; }).map(function (u) { return u.name; });
    var lists = [['العملاء', db.clients.map(function (c) { return c.name; })], ['النوع', XL_TYPES], ['المسؤول', team], ['الحالة', MODS.content.statuses]];
    var cell = function (r, c, v, st) { return '<c r="' + xlCol(c) + r + '" t="inlineStr"' + (st ? ' s="' + st + '"' : '') + '><is><t>' + xesc(v) + '</t></is></c>'; };
    var head = '<row r="1">' + XL_COLS.map(function (t, i) { return cell(1, i, t, 1); }).join('') + '</row>';
    var widths = [14, 10, 22, 14, 40, 18, 16, 36];
    var dv = [[2, 0], [3, 1], [5, 2], [6, 3]].map(function (x) { var L = lists[x[1]], n = Math.max(2, L[1].length + 1); return '<dataValidation type="list" allowBlank="1" showErrorMessage="0" sqref="' + xlCol(x[0]) + '2:' + xlCol(x[0]) + '1000"><formula1>\'القوائم\'!$' + xlCol(x[1]) + '$2:$' + xlCol(x[1]) + '$' + n + '</formula1></dataValidation>'; }).join('');
    var sheet1 = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' + widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"' + (i === 0 ? ' style="2"' : i === 1 ? ' style="3"' : '') + '/>'; }).join('') + '</cols><sheetData>' + head + '</sheetData><dataValidations count="4">' + dv + '</dataValidations></worksheet>';
    var maxL = Math.max.apply(null, lists.map(function (l) { return l[1].length; }));
    var rows = '';
    for (var r = 0; r <= maxL; r++) { rows += '<row r="' + (r + 1) + '">' + lists.map(function (l, i) { var v = r === 0 ? l[0] : l[1][r - 1]; return v == null ? '' : cell(r + 1, i, v, r === 0 ? 1 : 0); }).join('') + '</row>'; }
    var sheet2 = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews><cols><col min="1" max="4" width="24" customWidth="1"/></cols><sheetData>' + rows + '</sheetData></worksheet>';
    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/><numFmt numFmtId="165" formatCode="hh:mm"/></numFmts><fonts count="2"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="12"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFC6F432"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="164" applyNumberFormat="1"/><xf numFmtId="165" applyNumberFormat="1"/></cellXfs></styleSheet>';
    return [
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="الخطة" sheetId="1" r:id="rId1"/><sheet name="القوائم" sheetId="2" r:id="rId2"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', styles], ['xl/worksheets/sheet1.xml', sheet1], ['xl/worksheets/sheet2.xml', sheet2]
    ];
  }
  function xlTemplate() {
    var a = document.createElement('a'); a.href = URL.createObjectURL(zipStore(xlTemplateFiles())); a.download = 'خطة-المحتوى-شفق.xlsx';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  /* قراءة ملف xlsx */
  function unzip(buf) {
    var b = new Uint8Array(buf), dv = new DataView(buf), e = b.length - 22;
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) return Promise.reject(new Error('الملف مو ملف إكسل (xlsx).'));
    var n = dv.getUint16(e + 10, true), p = dv.getUint32(e + 16, true), out = {}, jobs = [], dec = new TextDecoder(), total = 0;
    if (n > 500) return Promise.reject(new Error('الملف فيه أجزاء كتير، مو ملف خطة عادي.'));
    for (var i = 0; i < n; i++) {
      var method = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      var usz = dv.getUint32(p + 24, true), name = dec.decode(b.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
      total += usz; if (total > 40 * 1024 * 1024) return Promise.reject(new Error('محتوى الملف كبير كتير.'));
      if (!/\.(xml|rels)$/.test(name)) continue;
      var start = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), data = b.subarray(start, start + csz);
      jobs.push((function (name, data, method) {
        if (method === 0) { out[name] = dec.decode(data); return Promise.resolve(); }
        if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('المتصفح قديم. افتح النظام بكروم أو إيدج.'));
        return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text().then(function (t) { out[name] = t; });
      })(name, data, method));
    }
    return Promise.all(jobs).then(function () { return out; });
  }
  function xmlDoc(t) { return new DOMParser().parseFromString(t, 'application/xml'); }
  function byTag(d, tag) { return Array.prototype.slice.call(d.getElementsByTagNameNS('*', tag)); }
  function readXlsx(file) {
    return file.arrayBuffer().then(unzip).then(function (z) {
      var wb = xmlDoc(z['xl/workbook.xml'] || '<w/>'), sheets = byTag(wb, 'sheet');
      if (!sheets.length) throw new Error('ما لقيت صفحات بالملف.');
      var rid = sheets[0].getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || sheets[0].getAttribute('r:id');
      var target = 'worksheets/sheet1.xml';
      byTag(xmlDoc(z['xl/_rels/workbook.xml.rels'] || '<r/>'), 'Relationship').forEach(function (r) { if (r.getAttribute('Id') === rid) target = r.getAttribute('Target'); });
      target = target.replace(/^\/?xl\//, '').replace(/^\//, '');
      var ss = z['xl/sharedStrings.xml'] ? byTag(xmlDoc(z['xl/sharedStrings.xml']), 'si').map(function (si) { return byTag(si, 't').map(function (t) { return t.textContent; }).join(''); }) : [];
      var sh = xmlDoc(z['xl/' + target] || '<w/>'), rows = [];
      byTag(sh, 'row').forEach(function (row) {
        var r = [];
        byTag(row, 'c').forEach(function (c) {
          var ref = c.getAttribute('r') || '', col = 0, m = ref.match(/^[A-Z]+/);
          if (m) { for (var i = 0; i < m[0].length; i++) col = col * 26 + m[0].charCodeAt(i) - 64; col--; } else col = r.length;
          var t = c.getAttribute('t'), v = byTag(c, 'v')[0], val;
          if (t === 's') val = ss[+(v ? v.textContent : 0)] || '';
          else if (t === 'inlineStr') val = byTag(c, 't').map(function (x) { return x.textContent; }).join('');
          else val = v ? v.textContent : '';
          if (t !== 's' && t !== 'inlineStr' && t !== 'str' && val !== '' && !isNaN(+val)) val = +val;
          r[col] = val;
        });
        rows.push(r);
      });
      return rows;
    });
  }

  /* ---------- صفحة الخطة للعميل: قالب إكسل + PDF، بدون Claude ---------- */
  function readBook(file) {
    return file.arrayBuffer().then(unzip).then(function (z) {
      var wb = xmlDoc(z['xl/workbook.xml'] || '<w/>'), sheets = byTag(wb, 'sheet'), rels = {}, out = {};
      byTag(xmlDoc(z['xl/_rels/workbook.xml.rels'] || '<r/>'), 'Relationship').forEach(function (r) { rels[r.getAttribute('Id')] = r.getAttribute('Target'); });
      var ss = z['xl/sharedStrings.xml'] ? byTag(xmlDoc(z['xl/sharedStrings.xml']), 'si').map(function (si) { return byTag(si, 't').map(function (t) { return t.textContent; }).join(''); }) : [];
      sheets.forEach(function (s0) {
        var rid = s0.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || s0.getAttribute('r:id');
        var target = String(rels[rid] || '').replace(/^\/?xl\//, '').replace(/^\//, ''), rows = [];
        byTag(xmlDoc(z['xl/' + target] || '<w/>'), 'row').forEach(function (row) {
          var r = [];
          byTag(row, 'c').forEach(function (c) {
            var ref = c.getAttribute('r') || '', col = 0, m = ref.match(/^[A-Z]+/);
            if (m) { for (var i = 0; i < m[0].length; i++) col = col * 26 + m[0].charCodeAt(i) - 64; col--; } else col = r.length;
            var t = c.getAttribute('t'), v = byTag(c, 'v')[0];
            r[col] = t === 's' ? ss[+(v ? v.textContent : 0)] || '' : t === 'inlineStr' ? byTag(c, 't').map(function (x) { return x.textContent; }).join('') : v ? v.textContent : '';
          });
          if (r.some(function (x) { return String(x == null ? '' : x).trim(); })) rows.push(r.map(function (x) { return String(x == null ? '' : x).trim(); }));
        });
        out[normAr(s0.getAttribute('name') || '')] = rows;
      });
      return out;
    });
  }
  function planFromBook(book, cl, posts) {
    var L = function (v) { return String(v || '').split(/\s*[|\n]\s*/).map(function (x) { return x.trim(); }).filter(Boolean); };
    function sheet(name, cols) {
      var rows = book[normAr(name)] || [], hd = (rows[0] || []).map(normAr), idx = cols.map(function (c) { return hd.indexOf(normAr(c)); });
      return rows.slice(1).map(function (r) { var o = {}; cols.forEach(function (c, i) { o[c] = idx[i] >= 0 ? r[idx[i]] || '' : ''; }); return o; }).filter(function (o) { return cols.some(function (c) { return o[c]; }); });
    }
    var info = {}; (book[normAr('معلومات')] || []).forEach(function (r) { if (r[0]) info[normAr(r[0])] = r[1] || ''; });
    var I = function (k) { return info[normAr(k)] || ''; };
    var goals = sheet('الأهداف', ['العنوان', 'الوصف']), reels = sheet('الريلز', ['الرقم', 'المجموعة', 'التصنيف', 'العنوان', 'الخطوات', 'جاهز', 'الكابشن', 'اللقطات']);
    if (!goals.length && !reels.length) throw new Error('الملف مو قالب خطة شفق: ما لقيت صفحة «الأهداف» ولا «الريلز». نزّل القالب من الزر وعبّيه.');
    var script = sheet('السكريبت', ['رقم الريل', 'المشهد', 'الكلام']), byReel = {};
    script.forEach(function (s) { var n = parseInt(s['رقم الريل'], 10); if (n) (byReel[n] = byReel[n] || []).push({ who: s['المشهد'], say: s['الكلام'] }); });
    var groups = [], gi = {};
    var R = reels.map(function (r, i) {
      var n = parseInt(r['الرقم'], 10) || i + 1, g = r['المجموعة'] || '', o = { n: n, tag: r['التصنيف'], title: r['العنوان'] || ('ريل ' + n), steps: L(r['الخطوات']) };
      if (/^(نعم|اي|أي|جاهز|yes|1)$/i.test(String(r['جاهز']).trim())) o.ready = true;
      if (byReel[n]) o.script = { lines: byReel[n], caption: String(r['الكابشن'] || '').split(/\s*\n\s*/).filter(Boolean), shots: L(r['اللقطات']) };
      if (!(g in gi)) { gi[g] = groups.length; groups.push([g, []]); } groups[gi[g]][1].push(n);
      return o;
    });
    if (groups.length === 1 && R.length > 3) { groups = []; for (var k = 0; k < R.length; k += 3) groups.push(['', R.slice(k, k + 3).map(function (r) { return r.n; })]); }
    var sched = sheet('جدول النشر', ['الأسبوع', 'الريل 1', 'الريل 2', 'الريل 3']), dist = sheet('التوزيع', ['الأسبوع', 'المنشورات', 'الكاروسيل']);
    var sess = sheet('التصوير', ['الجلسة', 'البنود']), style = sheet('أسلوب التصوير', ['البند']);
    var d = {
      v: 1, client: { name: cl.name, en: I('الاسم بالإنجليزي') },
      title: I('العنوان') || 'الخطة التسويقية والمحتوى الشهري', kicker: I('عنوان صغير') || 'خطة الشهر الجديد من شفق ميديا',
      date: I('التاريخ'), city: I('المدينة'), intro: I('المقدمة'),
      goals: { items: goals.map(function (g) { return [g['العنوان'], g['الوصف']]; }), result: I('النتيجة') },
      audience: sheet('الجمهور', ['الفئة']).map(function (a) { return a['الفئة']; }),
      numbers: sheet('الأرقام', ['الرقم', 'الاسم', 'التفصيل']).map(function (x) { return [num(x['الرقم']), x['الاسم'], x['التفصيل']]; }),
      reels_note: I('ملاحظة الريلز'), reels: R, reel_groups: groups,
      posts: { note: I('ملاحظة المنشورات') || 'النص يلي رح ينكتب على كل تصميم', items: sheet('المنشورات', ['العنوان', 'النص']).map(function (p) { return [p['العنوان'], p['النص']]; }) },
      carousels: { note: I('ملاحظة الكاروسيلات'), items: sheet('الكاروسيلات', ['العنوان', 'النوع', 'الشرائح']).map(function (c) { return { title: c['العنوان'], sub: c['النوع'], slides: L(c['الشرائح']) }; }) }
    };
    if (I('الوجه الإعلامي')) d.face = { label: 'الوجه الإعلامي', name: I('الوجه الإعلامي'), role: I('دور الوجه الإعلامي'), points: L(I('نقاط الوجه الإعلامي')) };
    if (sched.length) d.schedule = { note: I('ملاحظة الجدول'), days: I('أيام النشر'), time: I('ساعة النشر'), cols: ['الريل الأول', 'الريل الثاني', 'الريل الثالث'], rows: sched.map(function (s) { return [s['الأسبوع'], s['الريل 1'], s['الريل 2'], s['الريل 3']]; }), foot: I('ملاحظة أسفل الجدول') };
    if (dist.length) d.distribution = { note: I('ملاحظة التوزيع'), cols: ['المنشورات الثابتة', 'الكاروسيل'], rows: dist.map(function (s) { return [s['الأسبوع'], s['المنشورات'], s['الكاروسيل']]; }) };
    if (sess.length || style.length) d.shoot = { note: I('ملاحظة التصوير'), sessions: sess.map(function (s) { return [s['الجلسة'], L(s['البنود'])]; }), style: style.map(function (s) { return s['البند']; }) };
    // التقويم من خطة المحتوى بالتطبيق: شهر الخطة + أول أسبوع من الشهر الجاي
    var dated = posts.filter(function (p) { return p.date; });
    if (dated.length) {
      var cnt = {}; dated.forEach(function (p) { var m = p.date.slice(0, 7); cnt[m] = (cnt[m] || 0) + 1; });
      var ym = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a] || (a < b ? -1 : 1); })[0], nx = addMonths(ym + '-15', 1).slice(0, 7);
      d.calendar = { month: ym, title: 'تقويم النشر', note: 'كل يوم شو رح ينزل، ومتى', items: dated.filter(function (p) { return p.date.slice(0, 7) === ym || (p.date.slice(0, 7) === nx && +p.date.slice(8, 10) <= 7); }).sort(function (a, b) { return (a.date + (a.time || '')) < (b.date + (b.time || '')) ? -1 : 1; }).map(function (p) { return { d: p.date, t: p.time || '', type: p.type || 'منشور', title: p.name || '' }; }) };
    }
    return d;
  }
  function rnd(n) { var a = new Uint8Array(n), s = ''; crypto.getRandomValues(a); a.forEach(function (x) { s += ('0' + x.toString(16)).slice(-2); }); return s; }
  function logoBlob(file) {
    return new Promise(function (ok, no) {
      var rd = new FileReader(); rd.onerror = function () { no(new Error('تعذر قراءة الشعار')); };
      rd.onload = function () { var img = new Image(); img.onerror = function () { no(new Error('الشعار مو صورة')); }; img.onload = function () { var s = 320, cv = document.createElement('canvas'); cv.width = cv.height = s; var m = Math.min(img.width, img.height); cv.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, s, s); cv.toBlob(function (b) { b ? ok(b) : no(new Error('تعذر تجهيز الشعار')); }, 'image/webp', .85); }; img.src = rd.result; };
      rd.readAsDataURL(file);
    });
  }
  function loadPlanInfo(id) {
    if (mstate.pinfo[id] !== undefined || mstate.pload[id]) return;
    if (!ONLINE) { var s0 = db.settings['plan_' + id]; mstate.pinfo[id] = s0 ? { token: 'demo', active: s0.active !== false, updated_at: s0.at, pdf: s0.data.pdf, logo: s0.data.client.logo } : null; return; }
    mstate.pload[id] = 1;
    SRV.rpc('plan_info', { p_client: id }).then(function (r) { mstate.pinfo[id] = r || null; }, function (e) { mstate.pinfo[id] = { err: /plan_info|function/i.test(e.message || '') ? 'شغّل ملف 11-plan-pages.sql على Supabase أول.' : e.message }; }).then(function () { mstate.pload[id] = 0; render(); });
  }
  function planUrl(id) { return location.origin + location.pathname + '#/preview-plan/' + encodeURIComponent(id); }
  function loadShare(id) {
    var ps = mstate.pshare = mstate.pshare || {}; if (ps[id] !== undefined) return; ps[id] = 'load';
    SRV.rpc('plan_share', { p_client: id, p_action: 'get' }).then(function (t) { ps[id] = { t: t || null }; render(); }, function () { ps[id] = { err: true }; render(); });
  }
  var IC_COPY = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';
  var IC_OPEN = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
  function shareRow(label, note, u) {
    return '<div class="sh-row"><div class="sh-t"><b>' + label + '</b><small>' + note + '</small></div><div class="sh-l"><span class="ltr">' + h(u.replace(/^https?:\/\//, '')) + '</span>' +
      '<button type="button" class="btn sm ic" data-act="planCopy" data-u="' + h(u) + '" aria-label="نسخ الرابط" title="نسخ">' + IC_COPY + '</button><a class="btn sm ic" target="_blank" rel="noopener" href="' + h(u) + '" aria-label="فتح الرابط" title="فتح">' + IC_OPEN + '</a></div></div>';
  }
  function pubRow(id) {
    if (!ONLINE) return { html: '', opts: '' };
    loadShare(id); var p = mstate.pshare[id], t = 'الرابط العام';
    if (p === 'load' || p === undefined) return { html: '<div class="sh-row"><div class="sh-t"><b>' + t + '</b><small>جارٍ التحقق…</small></div></div>', opts: '' };
    if (p.err) return { html: '<div class="sh-row"><div class="sh-t"><b>' + t + '</b><small>غير مفعّل بعد على السيرفر.</small></div></div>', opts: '' };
    if (!p.t) return { html: '<div class="sh-row"><div class="sh-t"><b>' + t + '</b><small>ما في رابط عام. أنشئ رابط يشوف العميل خطته فقط.</small></div>' + btn('إنشاء رابط عام', 'planShare', { id: id, a: 'create' }, 'sm') + '</div>', opts: '' };
    var u = location.origin + '/p/?k=' + p.t;
    return { html: shareRow(t, 'بدون تسجيل دخول · قراءة فقط · بدون PDF', u), opts: btn('تجديد الرابط', 'planShare', { id: id, a: 'rotate' }) + btn('إيقاف الرابط العام', 'planShare', { id: id, a: 'off' }, 'danger') };
  }
  function planBox(cl) {
    var id = cl.id; loadPlanInfo(id);
    var pi = mstate.pinfo[id], tpl = '<a class="btn" href="plan-template.xlsx" download="قالب-خطة-شفق.xlsx">تحميل قالب الخطة</a>';
    var c = '<section class="planbox"><div class="pb-h"><h2>صفحة الخطة للعميل</h2>';
    if (pi === undefined) return c + '<p class="mu">جارٍ التحقق…</p></div></section>';
    if (pi && pi.err) return c + '<p class="warn">' + h(pi.err) + '</p></div></section>';
    if (!pi) return c + '<p class="mu">عبّي قالب الخطة، وارفعه مع ملف الـ PDF، والخطة بتظهر للعميل والفريق المعيّن بعد تسجيل الدخول.</p></div><div class="acts">' + btn('إنشاء صفحة الخطة', 'planMake', { id: id }, 'pri') + tpl + '</div></section>';
    var st = (pi.active ? 'متاحة للمصرّح لهم' : 'موقوفة') + (pi.updated_at ? ' · آخر تحديث ' + h(dateAr(String(pi.updated_at).slice(0, 10))) : '') + (pi.pdf ? ' · فيها PDF' : '');
    var pr = pubRow(id);
    var menu = '<details class="menu opts"><summary><span>المزيد</span>' + CHEV + '</summary><div class="pop">' + tpl + pr.opts + btn(pi.active ? 'إيقاف الخطة' : 'تفعيل الخطة', 'planToggle', { id: id }, pi.active ? 'danger' : '') + '</div></details>';
    var head = '<div class="pb-h"><span class="pb-dot ' + (pi.active ? 'on' : 'off') + '" aria-hidden="true"></span><div><h2>صفحة الخطة للعميل</h2><p class="mu">' + st + '</p></div></div>';
    var acts = '<div class="pb-act">' + btn('تحديث الخطة', 'planMake', { id: id }, 'pri') + '<a class="btn" href="#/preview-plan/' + encodeURIComponent(id) + '">معاينة الخطة</a>' + menu + '</div>';
    var share = '<div class="sh-card"><div class="sh-h">روابط المشاركة</div>' + shareRow('رابط الفريق والعميل', 'يفتح بعد تسجيل الدخول فقط', planUrl(id)) + pr.html + '</div>';
    return '<section class="planbox pb2">' + head + acts + share + '</section>';
  }
  function makePlan(id) {
    var cl = byId('clients', id), pi = mstate.pinfo[id] || {};
    openForm('صفحة الخطة · ' + cl.name, [
      { k: 'xl', label: 'ملف الخطة (قالب الإكسل)', type: 'file', accept: '.xlsx', wide: true },
      { k: 'pdf', label: 'ملف الخطة PDF' + (pi.pdf ? ' (موجود، ارفع جديد بس إذا بدك تبدّله)' : ' (اختياري)'), type: 'file', accept: 'application/pdf,.pdf', wide: true },
      { k: 'logo', label: 'شعار العميل' + (pi.logo ? ' (موجود)' : ' (اختياري)'), type: 'file', accept: 'image/*', wide: true }
    ], function () {
      var xf = (document.getElementById('m_xl').files || [])[0], pf = (document.getElementById('m_pdf').files || [])[0], lf = (document.getElementById('m_logo').files || [])[0];
      if (!xf) return { err: 'ارفع ملف الخطة (قالب الإكسل).' };
      if (!/\.xlsx$/i.test(xf.name) || xf.size > 5 * 1024 * 1024) return { err: 'ملف الخطة لازم يكون إكسل .xlsx وحجمه أقل من 5 ميغا.' };
      if (pf && (!/\.pdf$/i.test(pf.name) || pf.size > 25 * 1024 * 1024)) return { err: 'ملف الـ PDF لازم يكون .pdf وحجمه أقل من 25 ميغا.' };
      var posts = items('post').filter(function (x) { return x.client_id === id; }), data;
      return readBook(xf).then(function (book) {
        data = planFromBook(book, cl, posts);
        if (pi.pdf && !pf) data.pdf = pi.pdf;
        if (pi.logo && !lf) data.client.logo = pi.logo;
        if (!ONLINE) {
          var jobs = [];
          if (lf) jobs.push(logoBlob(lf).then(function (b) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { data.client.logo = r.result; ok(); }; r.readAsDataURL(b); }); }));
          return Promise.all(jobs).then(function () {
            db.settings['plan_' + id] = { data: data, at: today(), active: true }; try { localStorage.setItem('shafq.demo.plan', JSON.stringify(data)); } catch (e) {}
            mstate.pinfo[id] = undefined; return 'انعملت صفحة الخطة';
          });
        }
        var base = id + '/' + rnd(8), up = [];
        if (pf) up.push(SRV.upload('plan-files', base + '.pdf', pf).then(function (u) { data.pdf = u; }));
        if (lf) up.push(logoBlob(lf).then(function (b) { return SRV.upload('plan-files', base + '-logo.webp', b); }).then(function (u) { data.client.logo = u; }));
        return Promise.all(up).then(function () { return SRV.rpc('save_plan', { p_client: id, p_data: data }); }).then(function (tok) {
          mstate.pinfo[id] = { token: tok, active: true, updated_at: new Date().toISOString(), pdf: data.pdf, logo: data.client.logo };
          notify([{ to: { client: id }, title: 'نزلت خطة الشهر', body: 'فوت على تبويب «الخطة» لتشوفها كاملة', tag: 'plan', url: './#/plan' }]);
          return 'الخطة جاهزة للعميل والفريق المعيّن';
        });
      }).catch(function (e) { return { err: e && e.message ? e.message : 'صار خطأ، جرّب مرة تانية.' }; });
    }, 'التقويم بيتعبّى لحاله من خطة المحتوى تبع العميل بالتطبيق. الأهداف والريلز والسكريبتات والمنشورات من قالب الإكسل.', 'إنشاء الصفحة');
  }
  function normAr(s) { return String(s == null ? '' : s).trim().toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْـ]/g, '').replace(/\s+/g, ' '); }
  function findBy(list, name, get) {
    var n = normAr(name); if (!n) return null;
    return list.filter(function (x) { return normAr(get(x)) === n; })[0] || list.filter(function (x) { var g = normAr(get(x)); return g && (g.indexOf(n) >= 0 || n.indexOf(g) >= 0); })[0] || null;
  }
  function arDigits(s) { return String(s == null ? '' : s).trim().replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }); }
  function xlDate(v) {
    if (typeof v === 'number') return new Date(Math.round((v - 25569) * 864e5)).toISOString().slice(0, 10);
    var s = arDigits(v), m;
    if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/))) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
    if ((m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/))) return (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    return '';
  }
  function xlTime(v) {
    if (typeof v === 'number') { var mins = Math.round((v % 1) * 1440); return ('0' + (Math.floor(mins / 60) % 24)).slice(-2) + ':' + ('0' + (mins % 60)).slice(-2); }
    var s = arDigits(v), m = s.match(/(\d{1,2})(?::(\d{2}))?\s*(ص|م|am|pm)?/i);
    if (!s || !m) return '';
    var hh = +m[1], suf = m[3] || '';
    if (/م|pm/i.test(suf) && hh < 12) hh += 12;
    if (/ص|am/i.test(suf) && hh === 12) hh = 0;
    return ('0' + hh).slice(-2) + ':' + (m[2] || '00');
  }
  function planFromRows(rows) {
    var hi = -1, map = {};
    for (var i = 0; i < Math.min(rows.length, 10) && hi < 0; i++) { if ((rows[i] || []).some(function (x) { return normAr(x) === normAr('العنوان'); })) hi = i; }
    if (hi < 0) throw new Error('ما لقيت عمود «العنوان». استعمل قالب شفق، أو خلّي أول سطر فيه أسماء الأعمدة.');
    (rows[hi] || []).forEach(function (x, i) { XL_COLS.forEach(function (c) { if (normAr(x) === normAr(c)) map[c] = i; }); });
    var team = db.users.filter(function (u) { return u.role !== 'client'; }), ok = [], dup = 0, warn = [], seen = {};
    items('post').forEach(function (p) { seen[(p.client_id || '') + '|' + (p.date || '') + '|' + normAr(p.name)] = 1; });
    if (rows.length > 3000) throw new Error('الملف فيه أكتر من 3000 سطر. قسّمه لملفات أصغر.');
    rows.slice(hi + 1).forEach(function (r, i) {
      r = r || [];
      var g = function (c) { var v = map[c] == null ? '' : r[map[c]]; return v == null ? '' : v; }, line = hi + i + 2;
      var name = String(g('العنوان')).trim(); if (!name) return;
      var cl = findBy(db.clients, g('العميل'), function (x) { return x.name; }), ow = findBy(team, g('المسؤول'), function (x) { return x.name; });
      var type = findBy(XL_TYPES, g('النوع'), function (x) { return x; }) || (String(g('النوع')).trim() || 'بوست');
      var st = findBy(MODS.content.statuses, g('الحالة'), function (x) { return x; }) || 'تحضير';
      var date = xlDate(g('التاريخ')), time = xlTime(g('الساعة'));
      if (g('العميل') !== '' && !cl) warn.push('سطر ' + line + ': العميل «' + g('العميل') + '» مو موجود، انضاف بدون عميل');
      if (g('المسؤول') !== '' && !ow) warn.push('سطر ' + line + ': «' + g('المسؤول') + '» مو من الفريق');
      if (g('التاريخ') !== '' && !date) warn.push('سطر ' + line + ': التاريخ «' + g('التاريخ') + '» مو مفهوم');
      var key = (cl ? cl.id : '') + '|' + date + '|' + normAr(name);
      if (seen[key]) { dup++; return; }
      seen[key] = 1;
      ok.push({ id: uid(), kind: 'post', status: st, created: today(), name: name, client_id: cl ? cl.id : '', type: type, owner: ow ? ow.id : '', date: date, time: time, notes: String(g('ملاحظات')).trim() });
    });
    return { ok: ok, dup: dup, warn: warn };
  }
  function debtsFromRows(rows) {
    var hi = -1, map = {}, H = { dir: 'النوع', party: 'الطرف', usd: 'المبلغ بالدولار', syp: 'المبلغ بالليرة السورية', due: 'تاريخ الاستحقاق' };
    for (var i = 0; i < Math.min(rows.length, 10) && hi < 0; i++) { if ((rows[i] || []).some(function (x) { return normAr(x) === normAr(H.party); })) hi = i; }
    if (hi < 0) throw new Error('ما لقيت عمود «الطرف». استعمل قالب الديون.');
    (rows[hi] || []).forEach(function (x, i) { Object.keys(H).forEach(function (k) { if (normAr(x) === normAr(H[k])) map[k] = i; }); });
    if ((map.usd == null && map.syp == null) || map.dir == null) throw new Error('ناقص عمود «النوع» أو «المبلغ بالدولار». استعمل قالب الديون.');
    if (rows.length > 600) throw new Error('الملف فيه أكتر من 600 سطر. قسّمه.');
    var ok = [], dup = 0, warn = [], seen = {};
    db.debts.forEach(function (d) { if (!d.settled) seen[d.dir + '|' + normAr(d.party) + '|' + d.usd + '|' + (d.due || '')] = 1; });
    rows.slice(hi + 1).forEach(function (r, n) {
      r = r || []; var line = hi + n + 2, g = function (k) { var v = map[k] == null ? '' : r[map[k]]; return v == null ? '' : v; };
      var party = String(g('party')).trim(), raw = String(g('usd')).trim(), rawS = String(g('syp')).trim();
      if (!party && !raw && !rawS) return;
      var t = normAr(g('dir')).replace(/^دين\s+/, ''), dir = t === 'علي' || t === 'owe' ? 'owe' : t === 'لي' || t === 'owed' ? 'owed' : '';
      var usd = typeof g('usd') === 'number' ? g('usd') : num(arDigits(raw).replace(/[$\s]/g, ''));
      var spv = typeof g('syp') === 'number' ? g('syp') : num(arDigits(rawS).replace(/[,٬\s]|ل\.?س/g, '')), isSyp = !(usd > 0) && spv > 0;
      if (isSyp) usd = spv;
      if (!party) { warn.push('سطر ' + line + ': الطرف فاضي'); return; }
      if (!dir) { warn.push('سطر ' + line + ': النوع لازم «عليّ» أو «لي»'); return; }
      if (!(usd > 0)) { warn.push('سطر ' + line + ': المبلغ لازم يكون أكبر من صفر'); return; }
      var due = g('due') === '' ? '' : xlDate(g('due'));
      if (g('due') !== '' && !due) warn.push('سطر ' + line + ': التاريخ غير مفهوم، انضاف الدين بدون استحقاق');
      var key = dir + '|' + normAr(party) + '|' + usd + '|' + due;
      if (seen[key]) { dup++; return; } seen[key] = 1;
      var nd = { id: uid(), dir: dir, party: party, usd: usd, due: due, settled: false }; if (isSyp) dApply(nd, { name: party, cur: 'SYP', tot: spv }, 0, ''); ok.push(nd);
    });
    return { ok: ok, dup: dup, warn: warn };
  }
  function importDebts(file) {
    readXlsx(file).then(function (rows) {
      var res = debtsFromRows(rows), ok = res.ok;
      if (!ok.length && !res.dup) throw new Error('الملف ما فيه ديون صالحة.');
      var owe = ok.filter(function (d) { return d.dir === 'owe'; }), owed = ok.filter(function (d) { return d.dir === 'owed'; });
      var itot = function (l) { var u2 = 0, s2 = 0; l.forEach(function (d) { var m = dMeta(d); if (m.cur === 'SYP') s2 += m.tot; else u2 += m.tot; }); return h(usd(u2)) + (s2 ? ' + ' + h(syp(s2)) : ''); };
      var html = '<p><b>' + ok.length + '</b> دين جاهز للإضافة: ' + owe.length + ' عليّ (' + itot(owe) + ') · ' + owed.length + ' لي (' + itot(owed) + ')' + (res.dup ? ' · <b>' + res.dup + '</b> موجود من قبل وما رح يتكرر' : '') + '</p>' +
        (res.warn.length ? '<p class="warn">' + res.warn.slice(0, 8).map(h).join('<br>') + (res.warn.length > 8 ? '<br>و' + (res.warn.length - 8) + ' ملاحظات تانية' : '') + '</p>' : '');
      openForm('استيراد الديون', [], function () {
        if (!ok.length) return 'ما في شي جديد';
        db.debts = db.debts.concat(ok); return 'انضاف ' + ok.length + ' دين';
      }, { html: html }, ok.length ? 'إضافة ' + ok.length + ' دين' : 'تمام');
    }).catch(function (e) { toast('تعذر قراءة الملف: ' + (e && e.message || e)); });
  }
  function importPlan(file) {
    readXlsx(file).then(function (rows) {
      var res = planFromRows(rows), ok = res.ok;
      if (!ok.length && !res.dup) throw new Error('الملف ما فيه منشورات. عبّي عمود «العنوان» على الأقل.');
      var byC = {}; ok.forEach(function (p) { var n = p.client_id ? clientName(p.client_id) : 'بدون عميل'; byC[n] = (byC[n] || 0) + 1; });
      var html = '<p><b>' + ok.length + '</b> منشور جاهز للإضافة' + (res.dup ? ' · <b>' + res.dup + '</b> موجود من قبل وما رح يتكرر' : '') + '</p>' +
        (ok.length ? '<p>' + Object.keys(byC).map(function (k) { return h(k) + ': ' + byC[k]; }).join(' · ') + '</p>' : '') +
        (res.warn.length ? '<p class="warn">' + res.warn.slice(0, 8).map(h).join('<br>') + (res.warn.length > 8 ? '<br>و' + (res.warn.length - 8) + ' ملاحظات تانية' : '') + '</p>' : '');
      openForm('استيراد خطة المحتوى', [], function () {
        if (!ok.length) return 'ما في شي جديد';
        db.items = db.items.concat(ok); return 'انضاف ' + ok.length + ' منشور للخطة';
      }, { html: html }, ok.length ? 'إضافة ' + ok.length + ' منشور' : 'تمام');
    }).catch(function (e) { toast('تعذر قراءة الملف: ' + (e && e.message || e)); });
  }
  Object.assign(acts, { xlTemplate: function () { xlTemplate(); toast('تنزّل القالب. عبّيه وارجع ارفعه من «رفع ملف إكسل»'); } });

  /* ---------- الأحداث ---------- */
  function formVals(f) { var v = {}; Array.prototype.forEach.call(f.elements, function (e) { if (!e.name) return; if (e.type === 'checkbox') { if (!(e.name in v)) v[e.name] = ''; if (e.checked) v[e.name] = v[e.name] ? v[e.name] + '، ' + e.value : e.value; return; } v[e.name] = e.value; }); return v; }
  document.addEventListener('click', function (e) {
    var lb = e.target.closest && e.target.closest('label[for]');
    if (lb) { var ti = document.getElementById(lb.getAttribute('for')); if (ti && ti.type === 'file') { e.preventDefault(); fpickTry = { id: ti.id, at: Date.now() }; ti.click(); return; } }
    var el = e.target.closest('[data-act]'); if (!el) { var mn = document.querySelector('details.menu[open]'); if (mn && !e.target.closest('details.menu')) mn.removeAttribute('open'); return; }
    var a = el.getAttribute('data-act');
    var omn = el.closest('details.menu'); if (omn) omn.removeAttribute('open');
    if (a === 'forgotOpen') { fstate = { open: true, sent: false, step: '', who: '', phone: (document.getElementById('l_phone') || {}).value || '', wa: '' }; render(); return; }
    if (a === 'forgotClose') { fstate.open = false; fstate.sent = false; fstate.step = ''; render(); return; }
    if (!acts[a]) return;
    if (!isMgr() && ['docOpen', 'docSave', 'docReload', 'teamPlanRefresh', 'close', 'theme', 'logout', 'retry', 'delPhoto', 'chPass', 'portalRefresh', 'portalMonth', 'pushOn', 'pushLater', 'pushTest', 'moreNav', 'msgAdmin', 'review', 'reviewEdit', 'crewFileAdd', 'cutAdd', 'crewFolder', 'crewFilePlay', 'crewFileDel', 'crewNew', 'crewEdit', 'crewDel', 'crewToClient', 'upqShow', 'upqRetry', 'upqDrop'].indexOf(a) < 0) return;
    acts[a](el.dataset);
  });
  document.addEventListener('change', function (e) {
    var el = e.target, k = el.getAttribute && el.getAttribute('data-chg'); if (!k) return;
    if (k === 'fpick') { fpicked[el.id] = el.files && el.files.length ? Array.prototype.slice.call(el.files) : []; var nn = document.getElementById(el.id + '_n'); if (nn) nn.textContent = el.files && el.files.length ? el.files.length + ' ملف مختار' : 'ما في شي مختار'; return; }
    if (k === 'teamspec') { mstate.teamSpec = el.value; render(); return; }
    if (k === 'rate' && isMgr()) { var r = num(el.value); if (r > 0) { db.rates[today()] = r; toast('حُفظ سعر الصرف'); } else delete db.rates[today()]; save(); render(); }
    if (k === 'task') { var t = byId('tasks', el.dataset.id); if (t && (isMgr() || t.user_id === me().id)) { t.done = el.checked; t.done_at = el.checked ? today() : ''; save(); render(); if (el.checked && !isMgr()) notify([{ to: 'managers', title: (me().gender === 'f' ? 'أنجزت ' : 'أنجز ') + me().name + ' مهمة', body: t.title, tag: 'done' }]); } }
    if (k === 'istatus' && isMgr()) { var it = byId('items', el.dataset.id); if (it) { var was = it.status; it.status = el.value; save(); render(); if (it.kind === 'post' && el.value === 'منشور' && was !== 'منشور' && it.client_id) notify([{ to: { client: it.client_id }, title: 'نزل منشور جديد', body: '«' + (it.name || '') + '»' + (it.type ? ' · ' + it.type : ''), tag: 'post' }]); } }
    if ((k === 'prole' || k === 'pperson') && isMgr()) { var pr = crewState.roles[el.dataset.pid]; if (pr && pr[+el.dataset.i]) { pr[+el.dataset.i][k === 'prole' ? 'role' : 'user'] = el.value; } return; }
    if ((k === 'rolename' || k === 'roleuser') && isMgr()) { var c = byId('clients', el.dataset.id), rs = normRoles(c).slice(), i = +el.dataset.i; rs[i] = Object.assign({}, rs[i]); rs[i][k === 'rolename' ? 'role' : 'user'] = k === 'rolename' ? el.value.trim() : el.value; c.roles = rs; save(); render(); }
    if (k === 'shafqph' && isMgr()) { db.settings.shafq_phone = el.value.trim(); save(); render(); toast('حُفظ رقم شفق'); }
    if (k === 'dfile' && isMgr() && el.files[0]) { var df = el.files[0]; el.value = ''; if (!/\.xlsx$/i.test(df.name) || df.size > 5 * 1024 * 1024) { toast('ارفع ملف إكسل .xlsx حجمه أقل من 5 ميغا'); return; } importDebts(df); }
    if (k === 'xlfile' && isMgr() && el.files[0]) { var xf = el.files[0]; el.value = ''; if (!/\.xlsx$/i.test(xf.name) || xf.size > 5 * 1024 * 1024) { toast('ارفع ملف إكسل .xlsx حجمه أقل من 5 ميغا'); return; } importPlan(xf); }
    if (k === 'photo' && el.files[0] && (!/^image\/(png|jpe?g|webp|gif|heic|heif)$/i.test(el.files[0].type) || el.files[0].size > 15 * 1024 * 1024)) { toast('ارفع صورة (JPG أو PNG) حجمها أقل من 15 ميغا'); el.value = ''; return; }
    if (k === 'photo' && el.files[0]) { var rd = new FileReader(); rd.onload = function () { var img = new Image(); img.onload = function () { var s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s; var m = Math.min(img.width, img.height); cv.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, s, s); me().photo = cv.toDataURL('image/jpeg', 0.85); save(); render(); toast('حُفظت الصورة'); }; img.src = rd.result; }; rd.readAsDataURL(el.files[0]); }
    if (k === 'restore' && isMgr() && el.files[0]) { var fr = new FileReader(); fr.onload = function () { try { var d = JSON.parse(fr.result); if (!d.users || !d.moves) throw 0; if (!confirm('استرجاع النسخة يستبدل كل البيانات الحالية. متابعة؟')) return; localStorage.setItem(KEY, JSON.stringify(d)); load(); render(); toast('تم الاسترجاع'); } catch (x) { toast('الملف غير صالح'); } }; fr.readAsText(el.files[0]); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target, kind = f.getAttribute('data-form'); if (!kind) return; e.preventDefault(); var v = formVals(f);
    if (kind === 'modal' && formCb) {
      Promise.resolve().then(function () { return formCb(v); }).then(function (res) { if (res && res.err) { var err=document.getElementById('merr');if(err)err.textContent=res.err; return; } if(res&&res.modalHandled)return; save(); closeForm(); render(); if (typeof res === 'string') toast(res); }, function (e) { var m = document.getElementById('merr'); if (m) m.textContent = e.message || 'حدث خطأ.'; });
    }
    if (kind === 'setup') {
      if (!ONLINE && db.users.length) return; var ph = normPhone(v.phone), er = document.getElementById('aerr');
      if (!ph) { er.textContent = 'أدخل رقم موبايل صحيحاً.'; return; } if (v.pass.length < 8) { er.textContent = 'كلمة السر 8 أحرف على الأقل.'; return; }
      if (ONLINE) {
        er.textContent = 'جارٍ إنشاء الحساب…';
        SRV.signUp(v.phone, v.pass, true).then(function () { return SRV.bootstrap(v.name.trim(), v.phone.trim()); }).then(function () { return SRV.pull(); }).then(function (d) { db = d; state.needSetup = false; location.hash = '#/'; render(); }, function (e) { var x = document.getElementById('aerr'); SRV.clear(); if (x) x.textContent = e.message; });
        return;
      }
      var salt = uid(); hash(v.pass, salt).then(function (hh) { var u = { id: uid(), name: v.name.trim(), phone: v.phone.trim(), role: 'manager', title: 'المدير', active: true, pass: hh, salt: salt }; db.users.push(u); save(); localStorage.setItem(SKEY, u.id); render(); });
    }
    if (kind === 'forgot' && String(v.phone || '').indexOf('@') > 0) {
      var fe = String(v.phone).trim().toLowerCase(), fx = document.getElementById('aerr'); fx.textContent = 'جارٍ الإرسال…';
      SRV.emailCode('send', { who: fe }).then(function () { fstate.step = 'code'; fstate.who = fe; render(); }, function (e) { var x = document.getElementById('aerr'); if (x) x.textContent = e.message; });
      return;
    }
    if (kind === 'mustchange') {
      var mx = document.getElementById('aerr');
      if (v.p1 !== v.p2) { mx.textContent = 'كلمتا السر مو متطابقتين.'; return; }
      if (String(v.p1).length < 8) { mx.textContent = 'كلمة السر 8 أحرف على الأقل.'; return; }
      mx.textContent = 'جارٍ الحفظ…';
      SRV.setPassword(v.p1).then(function () { var mu = me(); if (mu) mu.must_change = false; save(); render(); toast('تغيّرت كلمة السر'); }, function (e) { var x = document.getElementById('aerr'); if (x) x.textContent = e.message; });
      return;
    }
    if (kind === 'forgotcode') {
      var ex = document.getElementById('aerr');
      if (v.p1 !== v.p2) { ex.textContent = 'كلمتا السر مو متطابقتين.'; return; }
      if (String(v.p1).length < 8) { ex.textContent = 'كلمة السر 8 أحرف على الأقل.'; return; }
      ex.textContent = 'جارٍ الحفظ…';
      SRV.emailCode('confirm', { who: fstate.who, code: String(v.code).trim(), pass: v.p1 }).then(function () { fstate.open = false; fstate.step = ''; render(); toast('تغيّرت كلمة السر. سجّل دخولك.'); }, function (e) { var x = document.getElementById('aerr'); if (x) x.textContent = e.message; });
      return;
    }
    if (kind === 'forgot') {
      var fp = String(v.phone || '').trim(); if (!normPhone(fp)) { document.getElementById('aerr').textContent = 'أدخل رقم موبايل صحيحاً.'; return; }
      var fb = e.target.querySelector('button[type=submit]'); fb.disabled = true; fb.textContent = 'جارٍ الإرسال…';
      SRV.forgot(fp).then(function (r) {
        var ph = (r && r.phone) || CFG.shafqPhone || '';
        fstate.phone = fp; fstate.sent = true;
        fstate.wa = ph ? waTo(ph, 'السلام عليكم، نسيت كلمة السر لحسابي بنظام شفق.\nرقمي: ' + fp + '\nبرجاء إعادة تعيين كلمة السر. شكراً') : '';
        render();
      });
      return;
    }
    if (kind === 'login') {
      if (ONLINE) {
        var ee = document.getElementById('aerr'); ee.textContent = 'جارٍ الدخول…';
        SRV.signIn(v.phone, v.pass).then(function () { return SRV.pull(); }).then(function (d) {
          db = d; if (!me()) { return SRV.signOut().then(function () { throw new Error('هذا الحساب غير مفعّل. راجع المدير.'); }); }
          location.hash = '#/'; render(); uqLoad();
        }).catch(function (e) { var x = document.getElementById('aerr'); if (x) x.textContent = e.message; });
        return;
      }
      var lw = String(v.phone || '').trim().toLowerCase(), u = db.users.filter(function (x) { return lw.indexOf('@') > 0 ? String(x.email || '').toLowerCase() === lw : normPhone(x.phone) === normPhone(v.phone); })[0], er2 = document.getElementById('aerr');
      if (!u) { er2.textContent = 'الرقم أو كلمة السر غير صحيحة.'; return; }
      hash(v.pass, u.salt).then(function (hh) { if (hh !== u.pass) { er2.textContent = 'الرقم أو كلمة السر غير صحيحة.'; return; } if (u.active === false) { er2.textContent = 'هذا الحساب موقوف. راجع المدير.'; return; } localStorage.setItem(SKEY, u.id); location.hash = '#/'; render(); });
    }
    if (kind === 'profile') {
      var m = me(), ph2 = normPhone(v.phone);
      if (!v.name.trim() || !ph2) { document.getElementById('perr').textContent = 'الاسم ورقم التواصل مطلوبان.'; return; }
      if (db.users.some(function (x) { return x.id !== m.id && normPhone(x.phone) === ph2; })) { document.getElementById('perr').textContent = 'هذا الرقم مسجل لحساب آخر.'; return; }
      ['name', 'title', 'phone', 'email', 'city', 'insta', 'bio'].forEach(function (k) { m[k] = (v[k] || '').trim(); }); m.gender = v.gender === 'f' ? 'f' : 'm'; save(); render(); toast('حُفظ الملف');
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.getElementById('modal').hidden) closeForm(); });
  document.getElementById('modal').addEventListener('click', function (e) { if (e.target === this && this.querySelector('.dlg.rcp')) closeForm(); });

  /* ---------- التشغيل ---------- */

  /* ---------- مشاريع الفريق (مواد التصوير على درايف) ---------- */
  var crewState = { projects: null, files: {}, err: '', play: '' };
  function crewLoad() {
    if (!ONLINE) { crewState.projects = []; return; }
    crewState.projects = null;
    SRV.rpc('crew_projects_list', {}).then(function (d) { crewState.projects = d || []; crewState.err = ''; }, function (e) { crewState.err = e.message || 'خطأ'; crewState.projects = []; }).then(render);
  }
  function crewFiles(pid) {
    SRV.rpc('crew_files_list', { p_project: pid }).then(function (d) { crewState.files[pid] = d || []; render(); }, function (e) { toast(e.message || 'تعذر تحميل الملفات'); });
  }
  function crewRoles(pid) {
    crewState.roles = crewState.roles || {};
    if (crewState.roles[pid] === undefined) { crewState.roles[pid] = null; SRV.rpc('crew_project_roles_get', { p_id: pid }).then(function (d) { crewState.roles[pid] = d || []; render(); }, function () { crewState.roles[pid] = []; render(); }); }
    return crewState.roles[pid];
  }
  function crewRolesBox(pid) {
    var rows = crewRoles(pid); if (!rows) return '<div class="sbox"><h2>الأدوار بالمشروع</h2><p class="empty">جارٍ التحميل…</p></div>';
    var st = 'min-height:44px;background:var(--p2);border:1px solid var(--ln);border-radius:5px;padding:0 10px';
    var SS = 'min-height:44px;background:var(--p2);border:1px solid var(--ln);border-radius:5px;padding:0 8px;min-width:0;flex:1 1 120px';
    var ICe = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>', ICw = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.5A8.4 8.4 0 1 1 21 11.5z"/></svg>';
    var pp = (crewState.projects || []).filter(function (x) { return x.id === pid; })[0], pname = pp ? pp.name : '';
    var h2 = rows.map(function (r, i) {
      var u = byId('users', r.user), editing = redit['p' + pid + ':' + i] || !r.user || !r.role;
      if (editing) {
        var opts = TITLES.slice(); if (r.role && opts.indexOf(r.role) < 0) opts.push(r.role);
        return '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;width:100%"><select aria-label="الشخص" data-chg="pperson" data-pid="' + h(pid) + '" data-i="' + i + '" style="' + SS + '"><option value="">اختر الشخص</option>' + crewMembers().map(function (m) { return '<option value="' + h(m.id) + '"' + (r.user === m.id ? ' selected' : '') + '>' + h(m.name) + '</option>'; }).join('') + '</select>' +
          '<select aria-label="الدور" data-chg="prole" data-pid="' + h(pid) + '" data-i="' + i + '" style="' + SS + '"><option value="">اختر الدور</option>' + opts.map(function (x) { return '<option value="' + h(x) + '"' + (r.role === x ? ' selected' : '') + '>' + h(x) + '</option>'; }).join('') + '</select><span class="acts">' + btn('تم', 'crewRoleEdit', { pid: pid, i: i, off: 1 }, 'sm') + btn('حذف', 'crewRoleDel', { pid: pid, i: i }, 'sm danger') + '</span></div>';
      }
      return '<div style="display:flex;gap:8px;align-items:center;width:100%"><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + h(u ? u.name : '') + '</b><span class="type">' + h(r.role) + '</span>' +
        (u ? '<a class="btn sm" aria-label="واتساب" title="واتساب" target="_blank" rel="noopener" href="' + h(waLink(u, pname)) + '" style="min-width:40px;min-height:40px;padding:0;display:inline-grid;place-items:center">' + ICw + '</a>' : '') +
        '<button type="button" class="btn sm" aria-label="تعديل" data-act="crewRoleEdit" data-pid="' + h(pid) + '" data-i="' + i + '" style="min-width:40px;min-height:40px;padding:0;display:inline-grid;place-items:center">' + ICe + '</button></div>';
    }).join('');
    return '<div class="sbox"><h2>الأدوار بالمشروع</h2><p class="mu">الأدوار هون لهالمشروع بس.</p><div class="rows">' + h2 + '</div>' + btn('+ إضافة دور', 'crewRoleAdd', { pid: pid }, 'sm') + ' ' + btn('حفظ الأدوار', 'crewRolesSave', { pid: pid }, 'pri sm') + (rsum['p' + pid] ? rolesRecap(rsum['p' + pid], 'project') : '') + '</div>';
  }
  function crewMembers() { return db.users.filter(function (u) { return u.active !== false && u.role === 'member'; }); }
  function crewLabels() { return crewMembers().map(crewMLabel); }
  function crewSync(it) {
    if (!ONLINE || !isMgr() || !it || !it.id) return Promise.resolve();
    var sl = tags(it.team), ids = crewMembers().filter(function (u) { return sl.indexOf(crewMLabel(u)) >= 0; }).map(function (u) { return u.id; });
    return SRV.rpc('crew_project_sync', { p_item: String(it.id), p_name: it.name, p_client: it.client_id || null, p_members: ids }).then(function () { crewState.projects = null; crewState.files = {}; render(); }, function (e) { toast(e.message || 'تعذر ربط الفريق'); });
  }

  /* ---------- رفع مباشر لدرايف ---------- */
  var GCLIENT = '91965803693-mm8ijj67pgs7o17t2s06u24scgv1v1k8.apps.googleusercontent.com', gTok = null, gExp = 0;
  function folderId(u) { var m = String(u || '').match(/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([\w-]{10,})/) || String(u || '').match(/[?&]id=([\w-]{10,})/); return m ? m[1] : ''; }
  function gisLoad() {
    return new Promise(function (ok, no) {
      if (window.google && google.accounts && google.accounts.oauth2) return ok();
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = function () { ok(); }; s.onerror = function () { no(new Error('تعذر تحميل تسجيل دخول جوجل. تأكد من الإنترنت.')); }; document.head.appendChild(s);
    });
  }
  function gToken() {
    if (gTok && Date.now() < gExp) return Promise.resolve(gTok);
    return gisLoad().then(function () {
      return new Promise(function (ok, no) {
        var tc = google.accounts.oauth2.initTokenClient({ client_id: GCLIENT, scope: 'https://www.googleapis.com/auth/drive', callback: function (r) { if (r && r.access_token) { gTok = r.access_token; gExp = Date.now() + (Number(r.expires_in || 3000) - 120) * 1000; ok(gTok); } else no(new Error(r && r.error === 'access_denied' ? 'جوجل رفض الدخول. لازم المدير يضيف جيميلك كمستخدم تجريبي.' : 'ما تم تسجيل الدخول بجوجل.')); }, error_callback: function () { no(new Error('انلغى تسجيل الدخول بجوجل.')); } });
        tc.requestAccessToken({ prompt: gTok ? '' : 'select_account' });
      });
    });
  }
  function driveSub(tok, parent, name) {
    var nm = String(name).replace(/[\\\/]/g, '-').trim().slice(0, 120), q = "mimeType='application/vnd.google-apps.folder' and trashed=false and name='" + nm.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'" + (parent ? " and '" + parent + "' in parents" : " and 'root' in parents");
    var H = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
    return fetch('https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&includeItemsFromAllDrives=true&fields=files(id)&q=' + encodeURIComponent(q), { headers: H }).then(function (r) { if (!r.ok) throw new Error('تعذر قراءة مجلد المشروع بدرايف (' + r.status + ').'); return r.json(); }).then(function (j) {
      if (j.files && j.files[0]) return j.files[0].id;
      var body = { name: nm, mimeType: 'application/vnd.google-apps.folder' }; if (parent) body.parents = [parent];
      return fetch('https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&fields=id', { method: 'POST', headers: H, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error('تعذر إنشاء مجلد «' + nm + '» (' + r.status + ').'); return r.json(); }).then(function (f) { return f.id; });
    });
  }
  function driveUpload(file, folder, say, sub, dname) {
    return gToken().then(function (tok) {
      say('جارٍ بدء الرفع…');
      if (!sub) return folder;
      var path = Array.isArray(sub) ? sub : [sub], cur = Promise.resolve(folder);
      path.forEach(function (n) { cur = cur.then(function (p) { return driveSub(tok, p, n); }); });
      return cur;
    }).then(function (folder2) {
      var tok = gTok; folder = folder2;
      var meta = { name: dname || file.name }; if (folder) meta.parents = [folder];
      return fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': file.type || 'application/octet-stream', 'X-Upload-Content-Length': String(file.size) }, body: JSON.stringify(meta) }).then(function (r) {
        if (!r.ok) throw new Error(r.status === 404 ? 'ما لقيت المجلد أو ما إلك صلاحية عليه.' : r.status === 403 ? 'ما إلك صلاحية تضيف للمجلد. اطلب من المدير يشاركه معك كمحرّر.' : 'تعذر بدء الرفع (' + r.status + ').');
        var loc = r.headers.get('Location'); if (!loc) throw new Error('تعذر بدء الرفع.');
        return new Promise(function (ok, no) {
          var x = new XMLHttpRequest(); x.open('PUT', loc);
          x.upload.onprogress = function (e) { if (e.lengthComputable) say('جارٍ الرفع… ' + Math.round(e.loaded / e.total * 100) + '%'); };
          x.onload = function () { if (x.status >= 200 && x.status < 300) { try { ok(JSON.parse(x.responseText).id); } catch (e) { no(new Error('رد غير متوقع من درايف.')); } } else no(new Error('فشل الرفع (' + x.status + ').')); };
          x.onerror = function () { no(new Error('انقطع الاتصال أثناء الرفع.')); };
          x.send(file);
        });
      }).then(function (id) {
        say('جارٍ تجهيز الرابط…');
        return fetch('https://www.googleapis.com/drive/v3/files/' + id + '/permissions?supportsAllDrives=true', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'reader', type: 'anyone' }) }).then(function (r) {
          if (!r.ok) throw new Error('انرفع الملف بس تعذر تفعيل الرابط. افتح الملف بدرايف وخلي المشاركة «أي شخص معه الرابط» والصق رابطه.');
          return 'https://drive.google.com/file/d/' + id + '/view';
        });
      });
    });
  }
  var DRIVE_SUBS = ['الخطة والمحتوى', 'المواد الخام', 'المونتاج', 'التصاميم', 'النهائي'];
  function dnorm(x) { return String(x || '').replace(/[\u064B-\u065F\u0640]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  /* ---------- طابور الرفع بالخلفية ---------- */
  var fpicked = {};
  var upq = { items: null, busy: false };
  function uqStore(mode, fn) {
    return new Promise(function (ok, no) {
      var r = indexedDB.open('shafq-upq', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('q', { keyPath: 'id' }); };
      r.onsuccess = function () {
        var db = r.result, t;
        try { t = fn(db.transaction('q', mode).objectStore('q')); } catch (e) { db.close(); no(e); return; }
        t.onsuccess = function () { ok(t.result); };
        t.onerror = function () { no(t.error); };
      };
      r.onerror = function () { no(r.error); };
    });
  }
  function uqSave(it) { return uqStore('readwrite', function (s) { return s.put(it); }).then(function () { return true; }, function () { return false; }); }
  function uqLoad() {
    if (upq.items || !window.indexedDB || !ONLINE) return;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    uqStore('readonly', function (s) { return s.getAll(); }).then(function (items) {
      upq.items = (items || []).filter(function (x) { return x && x.blob; });
      upq.items.forEach(function (x) { if (x.status === 'uploading') { x.status = 'pending'; uqSave(x); } });
      uqChip(); uqPump();
    }).catch(function () { upq.items = null; });
  }
  function uqChip() {
    var el = document.getElementById('uqchip'), items = upq.items || [];
    if (!items.length) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'uqchip'; el.className = 'uqchip'; document.body.appendChild(el); }
    var cur = items.filter(function (x) { return x.status === 'uploading'; })[0];
    var pend = items.filter(function (x) { return x.status === 'pending'; }).length;
    var errs = items.filter(function (x) { return x.status === 'error'; });
    var txt = cur ? 'جارٍ الرفع: ' + h(cur.name) + ' ' + (cur.progress || 0) + '%' + (pend ? ' · باقي ' + pend : '') : errs.length ? 'وقف ' + errs.length + (errs.length === 1 ? ' ملف' : ' ملفات') + ' · اضغط للتفاصيل' : 'بالطابور: ' + pend + (pend === 1 ? ' ملف' : ' ملفات');
    var html = '<button type="button" class="uq-sum" data-act="upqShow">' + txt + '</button>';
    if (el.classList.contains('open')) {
      html += '<div class="uq-list">' + items.map(function (x) {
        var st = x.status === 'uploading' ? 'عم ينرفع… ' + (x.progress || 0) + '%' : x.status === 'pending' ? 'بالانتظار' : 'وقف: ' + h(x.err || '');
        var ac = x.status === 'error' ? btn('إعادة', 'upqRetry', { id: x.id }, 'sm') : '';
        ac += x.status === 'uploading' ? '' : ' ' + btn('إلغاء', 'upqDrop', { id: x.id }, 'sm danger');
        return '<div class="sline"><span class="s-main"><b>' + h(x.name) + '</b><small>' + st + '</small></span><span class="acts">' + ac + '</span></div>';
      }).join('') + '</div>';
    }
    el.innerHTML = html;
  }
  function uqPump() {
    if (upq.busy || !upq.items || !ONLINE) return;
    var nxt = upq.items.filter(function (x) { return x.status === 'pending'; })[0];
    if (!nxt) { uqChip(); return; }
    upq.busy = true;
    nxt.status = 'uploading'; nxt.progress = 0; nxt.err = '';
    uqSave(nxt); uqChip();
    var lastP = -1;
    driveUpload(nxt.blob, nxt.root, function (t) {
      var m = /(\d+)%/.exec(t);
      if (m && +m[1] !== lastP) { lastP = +m[1]; nxt.progress = lastP; uqChip(); }
    }, nxt.spath, nxt.name + (nxt.ext || '')).then(function (url) {
      return SRV.rpc('crew_file_add', { p_project: nxt.project, p_name: nxt.name, p_kind: nxt.kind, p_url: url, p_note: nxt.note }).then(function (r) {
        if (nxt.kind === 'cut') { var cp = (crewState.projects || []).filter(function (x) { return x.id === nxt.project; })[0] || {}; notify([{ to: 'managers', title: 'مونتاج جديد بانتظار مراجعتك', body: '«' + (cp.name || nxt.name) + '» · ' + ((me() || {}).name || ''), tag: 'cut-' + nxt.project, url: './#/crew/' + nxt.project }]); crewState.projects = null; }
        return r;
      });
    }).then(function () {
      upq.items.splice(upq.items.indexOf(nxt), 1);
      return uqStore('readwrite', function (s) { return s.delete(nxt.id); }).catch(function () {});
    }).then(function () {
      upq.busy = false;
      delete crewState.files[nxt.project];
      uqChip();
      if (!upq.items.length) {
        toast('خلص رفع الملفات ✓');
        if (document.getElementById('modal').hidden) { var a = document.activeElement; if (!(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) render(); }
      }
      uqPump();
    }, function (e) {
      nxt.status = 'error'; nxt.err = (e && e.message) || 'تعذر الرفع.';
      upq.busy = false;
      uqSave(nxt); uqChip();
      uqPump();
    });
  }
  function uqResume() {
    if (!upq.items || !ONLINE) return;
    var re = upq.items.filter(function (x) { return x.status === 'error' && /انقطع الاتصال/.test(x.err || ''); });
    re.forEach(function (x) { x.status = 'pending'; x.err = ''; uqSave(x); });
    if (re.length) uqChip();
    uqPump();
  }

  function driveFindClient(tok, parent, name) {
    var H = { Authorization: 'Bearer ' + tok }, q = "mimeType='application/vnd.google-apps.folder' and trashed=false and '" + parent + "' in parents";
    return fetch('https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&includeItemsFromAllDrives=true&pageSize=200&fields=files(id,name)&q=' + encodeURIComponent(q), { headers: H }).then(function (r) { if (!r.ok) throw new Error('تعذر قراءة مجلد العملاء (' + r.status + ').'); return r.json(); }).then(function (j) {
      var n = dnorm(name), f = (j.files || []).filter(function (x) { return dnorm(x.name) === n; })[0];
      return f ? f.id : '';
    });
  }
  function driveClientCreate(cl) {
    return gToken().then(function (tok) {
      var cur = Promise.resolve(null);
      ['نظام شفق', 'العملاء'].forEach(function (n) { cur = cur.then(function (p) { return driveSub(tok, p, n); }); });
      return cur.then(function (cid) {
        return driveFindClient(tok, cid, cl.name).then(function (found) {
          if (found) return { fid: found, existing: true };
          return driveSub(tok, cid, cl.name).then(function (fid) {
            var q = Promise.resolve();
            DRIVE_SUBS.forEach(function (n) { q = q.then(function () { return driveSub(tok, fid, n); }); });
            return q.then(function () { return { fid: fid, existing: false }; });
          });
        });
      });
    }).then(function (r) {
      db.settings['drive_' + cl.id] = { s: 'done', folder: r.fid, url: 'https://drive.google.com/drive/folders/' + r.fid };
      save(); render(); toast(r.existing ? 'انربط مجلد العميل الموجود بدرايف ✓' : 'انعمل مجلد درايف للعميل ✓');
    });
  }
  function driveQueue(cid) {
    if (!ONLINE || !isMgr()) return;
    var cl = byId('clients', cid); if (!cl) return;
    db.settings['drive_' + cid] = { s: 'pending' };
    setTimeout(function () { driveClientCreate(cl).catch(function () { toast('مجلد درايف للعميل ما انعمل بعد. افتح صفحة العميل واضغط «ربط أو إنشاء مجلد درايف».'); render(); }); }, 400);
  }
  function driveBar(cl) {
    if (!ONLINE || !isMgr()) return '';
    var d = db.settings['drive_' + cl.id];
    if (d && d.s === 'done' && d.url) return '<p class="mu"><a class="btn sm" target="_blank" rel="noopener" href="' + h(d.url) + '">فتح مجلد درايف للعميل</a></p>';
    return '<p class="mu">' + 'المجلد غير مربوط. ' + btn('ربط أو إنشاء مجلد درايف', 'clientDrive', { id: cl.id }, 'sm') + '</p>';
  }
  function crewMLabel(u) { return u.name + (u.title ? ' - ' + u.title : ''); }
  function crewForm(pid) {
    if (!isMgr()) return;
    var p = pid ? (crewState.projects || []).filter(function (x) { return x.id === pid; })[0] : null;
    var users = db.users.filter(function (u) { return u.active !== false && u.role === 'member'; });
    var cur = p ? (p.members || []).map(function (m) { return m.name + (m.title ? ' - ' + m.title : ''); }) : [];
    openForm(p ? 'تعديل المشروع' : 'مشروع جديد', [
      { k: 'name', label: 'اسم المشروع', req: true, wide: true, value: p ? p.name : '' },
      { k: 'client_id', label: 'العميل', type: 'select', options: clientOpts(), value: p ? (p.client_id || '') : '' },
      { k: 'drive_folder', label: 'رابط مجلد درايف', wide: true, value: p ? (p.drive_folder || '') : '' },
      { k: 'members', label: 'أعضاء الفريق', type: 'checks', options: users.map(crewMLabel), value: cur.join('،') }
    ], function (v) {
      var seln = tags(v.members);
      var ids = users.filter(function (u) { return seln.indexOf(crewMLabel(u)) >= 0; }).map(function (u) { return u.id; });
      return SRV.rpc('crew_project_save', { p_id: pid || null, p_name: v.name, p_client: v.client_id || null, p_folder: v.drive_folder || null, p_members: ids }).then(function () { crewState.projects = null; return 'حُفظ المشروع'; });
    }, 'المواد بتنزل على مجلد المشروع بدرايف، والتطبيق بس بينظّمها وبيتحكم بمين يشوف شو.');
  }
  function vCrew(r) {
    if (!ONLINE) return shell(head('مشاريع الفريق', 'يحتاج اتصال بالإنترنت', '') + '<p class="empty">هذا القسم يشتغل فقط مع الاتصال.</p>');
    if (crewState.projects === null) { crewLoad(); return shell(head('مشاريع الفريق', '', '') + '<p class="empty">جارٍ التحميل…</p>'); }
    if (r === '#/crew') {
      var list = crewState.projects;
      var body = list.length ? '<div class="slist">' + list.map(function (p) {
        var mem = (p.members || []).map(function (m) { return m.name; }).join('، ');
        return '<div class="sline"><span class="s-main"><b><a href="#/crew/' + h(p.id) + '">' + h(p.name) + '</a></b><small>' + h([p.client_name || 'بدون عميل', (p.files || 0) + ' ملف', isMgr() && p.pending_cuts ? 'مونتاج بانتظار مراجعتك' : '', mem].filter(Boolean).join(' · ')) + '</small></span><a class="btn sm" href="#/crew/' + h(p.id) + '">فتح</a></div>';
      }).join('') + '</div>' : '<p class="empty">' + (crewState.err ? 'خطأ: ' + h(crewState.err) : (isMgr() ? 'لا مشاريع بعد. اعمل أول مشروع من الزر فوق.' : 'ما في مشاريع مسندة إلك بعد.')) + '</p>';
      return shell(head('مشاريع الفريق', isMgr() ? 'كل المشاريع والمواد' : 'مشاريعي', '') + body);
    }
    var pid = decodeURIComponent(r.slice(7)), p;
    if (pid.indexOf('item:') === 0) {
      var iid = pid.slice(5); p = crewState.projects.filter(function (x) { return x.item_id === iid; })[0];
      if (!p) { var itm = byId('items', iid); crewState.syncing = crewState.syncing || {}; if (itm && isMgr() && !crewState.syncing[iid]) { crewState.syncing[iid] = 1; crewSync(itm); return shell(head('المواد والفريق', '', '') + '<p class="empty">جارٍ التجهيز…</p>'); } location.hash = '#/crew'; return ''; }
      pid = p.id;
    } else p = crewState.projects.filter(function (x) { return x.id === pid; })[0];
    if (!p) { location.hash = '#/crew'; return ''; }
    if (!crewState.files[pid]) crewFiles(pid);
    var fs = crewState.files[pid] || [];
    var mem2 = (p.members || []).map(function (m) { return h(m.name) + (m.title ? ' <span class="mu">(' + h(m.title) + ')</span>' : ''); }).join('، ');
    var c = head(p.name, p.client_name ? 'العميل: ' + p.client_name : 'بدون عميل', ''); var bottomActs = isMgr() ? '<div class="pg-acts">' + (isMgr() ? btn(p.drive_folder ? 'تغيير مجلد درايف' : 'ربط مجلد درايف', 'crewFolder', { id: pid }) : '') + (isMgr() && p.item_id ? btn('تعديل المشروع', 'editItem', { mod: 'projects', id: p.item_id }) : isMgr() ? btn('تعديل', 'crewEdit', { id: pid }) + btn('حذف المشروع', 'crewDel', { id: pid }, 'danger') : '') + '</div>' : '';
    if (isMgr()) c += crewRolesBox(pid);
    c += khCheckButton(pid);
    c += '<div class="sbox"><h2>الفريق</h2><p>' + (mem2 || 'لا أعضاء') + '</p>' + '</div>';
    var playing = crewState.play && fs.filter(function (f) { return f.id === crewState.play; })[0];
    if (playing) c += '<div class="sbox"><h2>' + h(playing.name) + '</h2>' + playerHtml({ video: playing.url }) + '</div>';
    function fline(f, cutRow) {
      var dl = videoSrc(f.url) || f.url, kind = f.kind === 'final' ? 'نهائي' : f.kind === 'raw' ? 'خام' : f.kind === 'cut' ? 'مونتاج' : 'أخرى', chips = '';
      if (cutRow) chips = '<span class="type cut-' + h(f.status || 'pending') + '">' + (f.status === 'approved' ? 'معتمد' : f.status === 'changes' ? 'مطلوب تعديل' : 'بانتظار المراجعة') + '</span><span class="type">نسخة ' + h(f.version || 1) + '</span>';
      else chips = '<span class="type">' + kind + '</span>';
      var meta = [f.by || '', f.at ? '\u2066' + f.at + '\u2069' : '', f.note || ''].filter(Boolean).join(' · ');
      return '<div class="sline cutrow"><span class="s-main"><b>' + h(f.name) + '</b><span class="cut-chips">' + chips + '</span><small>' + h(meta) + '</small>' +
        (cutRow && f.status === 'changes' && f.review_note ? '<small class="cut-note">ملاحظة المدير: ' + h(f.review_note) + '</small>' : '') + '</span><span class="mu">' +
        (driveId(f.url) ? btn(crewState.play === f.id ? 'إغلاق' : 'تشغيل', 'crewFilePlay', { id: f.id, pid: pid }, 'sm') : '') +
        '<a class="btn sm" target="_blank" rel="noopener" href="' + h(dl) + '">تنزيل</a>' +
        (isMgr() && f.kind === 'final' ? ' ' + btn('إرسال للعميل', 'crewToClient', { id: f.id }, 'sm pri') : '') +
        ((isMgr() || f.mine) ? ' ' + btn('حذف', 'crewFileDel', { id: f.id, pid: pid }, 'sm') : '') + '</span></div>' +
        (cutRow && isMgr() && (f.status || 'pending') === 'pending' ? '<div class="cut-acts">' + btn('اعتماد المونتاج', 'cutOk', { id: f.id, pid: pid }, 'pri') + btn('طلب تعديل', 'cutFix', { id: f.id, pid: pid }) + '</div>' : '');
    }
    var raws = fs.filter(function (f) { return f.kind === 'raw'; }), cuts = fs.filter(function (f) { return f.kind === 'cut'; }), rest = fs.filter(function (f) { return f.kind !== 'raw' && f.kind !== 'cut'; });
    var waiting = cuts.filter(function (f) { return (f.status || 'pending') === 'pending'; }).length;
    if (isMgr() && waiting) c += '<div class="sbox cut-wait-box"><h2>مونتاج بانتظار مراجعتك <span class="mu">' + waiting + '</span></h2><p class="mu">راجع المونتاج تحت، واعتمده أو اطلب تعديل مع ملاحظة.</p></div>';
    var gmap = {}, gord = [];
    raws.forEach(function (f) { var k = String(f.name || '').replace(/\.[A-Za-z0-9]{2,4}$/, '').replace(/[\s\-_.]*[\d\u0660-\u0669]+\s*$/, '').trim() || String(f.name || ''); if (!gmap[k]) { gmap[k] = []; gord.push(k); } gmap[k].push(f); });
    var cutGrp = {}, otherCuts = [];
    cuts.forEach(function (f) { var nm = String(f.name || ''), m = gord.filter(function (k) { return nm === k || nm.indexOf(k + ' ') === 0; })[0]; if (m) (cutGrp[m] = cutGrp[m] || []).push(f); else otherCuts.push(f); });
    function cutBox(f) {
      var st = f.status || 'pending', stx = st === 'approved' ? 'معتمد' : st === 'changes' ? 'مطلوب تعديل' : 'بانتظار المراجعة';
      var meta = [f.by || '', f.at ? '\u2066' + f.at + '\u2069' : '', f.note || ''].filter(Boolean).join(' · ');
      return '<div class="cutbox"><div class="cb-h"><b>' + h(f.name) + '</b><span class="cut-chips"><span class="type cut-' + h(st) + '">' + stx + '</span><span class="type">نسخة ' + h(f.version || 1) + '</span></span></div>' + (meta ? '<small class="mu">' + h(meta) + '</small>' : '') +
        (st === 'changes' && f.review_note ? '<small class="cut-note">ملاحظة المدير: ' + h(f.review_note) + '</small>' : '') +
        (isMgr() ? playerHtml({ video: f.url }) : (driveId(f.url) ? '<div class="cb-p">' + btn(crewState.play === f.id ? 'إغلاق' : 'تشغيل', 'crewFilePlay', { id: f.id, pid: pid }, 'sm') + (f.mine ? btn('حذف', 'crewFileDel', { id: f.id, pid: pid }, 'sm') : '') + '</div>' : '')) +
        (isMgr() && st === 'pending' ? '<div class="cut-acts">' + btn('اعتماد المونتاج', 'cutOk', { id: f.id, pid: pid }, 'pri') + btn('طلب تعديل', 'cutFix', { id: f.id, pid: pid }) + '</div>' : '') + '</div>';
    }
    c += '<div class="sbox"><h2>المواد الخام <span class="mu">' + gord.length + '</span></h2>' + (gord.length ? '<div class="rawgrps">' + gord.map(function (k) {
      var g = gmap[k], last = g[0] || {}, mc = cutGrp[k] || [];
      return '<div class="rawgrp mcard"><div class="mc-h"><span class="s-main"><b>' + h(k) + '</b><small>' + g.length + ' ملف' + (last.at ? ' · \u2066' + h(last.at) + '\u2069' : '') + '</small></span></div>' +
        (isMgr() ? '' : '<div class="mc-acts">' + (p.drive_folder ? '<a class="btn pri" target="_blank" rel="noopener" href="' + h(p.drive_folder) + '">تحميل الكل</a>' : '') + btn('رفع مونتاج', 'cutAdd', { id: pid, item: k }, '') + '</div>' + (p.drive_folder ? '' : '<p class="mu">المجلد مو مربوط بعد. اطلب من المدير يربطه.</p>')) +
        (mc.length ? '<div class="cutboxes">' + mc.map(cutBox).join('') + '</div>' : (isMgr() ? '<p class="mu mc-none">لا مونتاج مرفوع بعد</p>' : '')) +
        (isMgr() ? '<details class="rawmng"><summary>إدارة الملفات</summary><div class="slist">' + g.map(function (f) { return fline(f, false); }).join('') + '</div></details>' : '') + '</div>';
    }).join('') + '</div>' : '<p class="empty">ما في مواد خام لهالريل بعد.</p>') + '</div>';
    if (otherCuts.length) c += '<div class="sbox"><h2>مونتاج آخر <span class="mu">' + otherCuts.length + '</span></h2><div class="cutboxes">' + otherCuts.map(cutBox).join('') + '</div></div>';
    if (rest.length) c += '<div class="sbox"><h2>ملفات أخرى <span class="mu">' + rest.length + '</span></h2><div class="slist">' + rest.map(function (f) { return fline(f, false); }).join('') + '</div></div>';
    c += bottomActs;
    if (!fs.length && !crewState.files[pid]) c += '';
    return shell(c);
  }
  function cutNotify(d, ok, note) {
    var f = ((crewState.files || {})[d.pid] || []).filter(function (x) { return x.id === d.id; })[0], p = (crewState.projects || []).filter(function (x) { return x.id === d.pid; })[0] || {};
    if (!f || !f.uid) return;
    notify([{ to: [f.uid], title: ok ? 'انعتمد المونتاج' : 'طلب تعديل على المونتاج', body: '«' + (p.name || f.name) + '»' + (note ? ' · ' + note : ''), tag: 'cut-r-' + d.id, url: './#/crew/' + d.pid }]);
  }
  var capDraft = '';
  function capFile(d) { return ((crewState.files || {})[d.pid] || []).filter(function (x) { return x.id === d.id; })[0] || {}; }
  function capStep1(d) {
    var f = capFile(d);
    openForm('اعتماد وكتابة الكابشن', [{ k: 'cap', label: 'الكابشن', type: 'area', wide: true, value: capDraft }], function (v) {
      capDraft = (v.cap || '').trim(); setTimeout(function () { capStep2(d); }, 60);
    }, { html: '<b>' + h(f.name || '') + '</b> · الخطوة 1 من 2<div style="margin-top:8px">' + playerHtml({ video: f.url }) + '</div>' }, 'التالي');
  }
  function capStep2(d) {
    var f = capFile(d), pr = (crewState.projects || []).filter(function (x) { return x.id === d.pid; })[0] || {};
    openForm('إرسال للعميل', [], function () {
      return SRV.rpc('crew_cut_approve', { p_id: d.id, p_caption: capDraft || null }).then(function (nid) {
        cutNotify(d, true, ''); delete crewState.files[d.pid]; crewState.projects = null; capDraft = '';
        return nid ? 'انعتمد وانبعت للعميل ✓' : 'انعتمد المونتاج. المشروع بدون عميل فما انبعت لحدا.';
      }, function (e) { return { err: /already approved/.test(e.message || '') ? 'هالمونتاج انعتمد من قبل.' : (e.message || 'تعذر الاعتماد') }; });
    }, { html: '<b>' + h(f.name || '') + '</b> · الخطوة 2 من 2<div style="margin:8px 0">' + playerHtml({ video: f.url }) + '</div>' + (capDraft ? '<p class="rcap">' + h(capDraft).replace(/\n/g, '<br>') + '</p>' : '<p class="mu">بدون كابشن</p>') + '<p class="mu">بينعتمد المونتاج وبينبعت للعميل ' + (pr.client_name ? '(' + h(pr.client_name) + ') ' : '') + 'وبيظهر عنده للموافقة.</p><div style="margin-top:8px">' + btn('تعديل الكابشن', 'capBack', { id: d.id, pid: d.pid }) + '</div>' }, 'اعتماد وإرسال للعميل');
  }
  var khCheckProjects = Object.create(null);
  function khCheckHash(value) {
    if (!window.crypto || !window.crypto.subtle) return Promise.reject(new Error('الفحص بيحتاج اتصال آمن.'));
    return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(value))).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }
  function khCheckButton(pid) {
    if (!ONLINE || !isMgr() || location.hash !== '#/crew/' + pid || !/^[a-f0-9-]{36}$/i.test(pid)) return '';
    if (khCheckProjects[pid] === true) return '<p>' + btn('فحص اتصال درايف للخبّاز', 'khDriveCheck', { pid: pid }, 'sm') + '</p>';
    if (khCheckProjects[pid] === undefined) {
      khCheckProjects[pid] = null;
      khCheckHash(pid).then(function (digest) {
        khCheckProjects[pid] = digest === 'a729ef58ca01835f9eb69d2a9b30c0ed95e4fa728b1e4b0a2c33cced74b3203e';
        if (khCheckProjects[pid] && isMgr() && location.hash === '#/crew/' + pid) render();
      }, function () { khCheckProjects[pid] = false; });
    }
    return '';
  }
  function khCheckDrive(v) {
    var folder = '';
    try {
      var u = new URL(String(v || '').trim());
      if (u.protocol === 'https:' && u.hostname === 'drive.google.com' && !u.port && !u.username && !u.password)
        folder = (u.pathname.match(/^\/drive\/(?:u\/\d+\/)?folders\/([A-Za-z0-9_-]{20,80})\/?$/) || [])[1] || '';
    } catch (_) {}
    if (!folder) return Promise.reject(new Error('حط رابط مجلد النهائي من درايف.'));
    return khCheckHash(folder).then(function (digest) {
      if (digest !== '8c46492b12c4fab5ed0abcc619496657a3cc234c9efbff62073b5c706acb93f7') throw new Error('هاد مو مجلد النهائي للخبّاز.');
      return gToken();
    }).then(function (token) {
      function read(path) {
        return fetch('https://www.googleapis.com/drive/v3/' + path, { method: 'GET', headers: {Authorization: 'Bearer ' + token}, redirect: 'error', cache: 'no-store' }).then(function (res) {
          if (!res.ok) throw new Error('تعذّر فحص درايف (' + res.status + ').');
          return res.json();
        });
      }
      return read('about?fields=user(emailAddress)').then(function (about) {
        return khCheckHash(String((about.user || {}).emailAddress || '').trim().toLowerCase());
      }).then(function (digest) {
        if (digest !== 'f81dd0735ea335bc9550d8f6d1360e5a2144bed955459afbf9818676b5618409') throw new Error('اختار حساب شفق على غوغل.');
        return read('files/' + encodeURIComponent(folder) + '?supportsAllDrives=true&fields=id,mimeType,trashed,capabilities(canAddChildren)');
      });
    }).then(function (f) {
      if (f.id !== folder || f.mimeType !== 'application/vnd.google-apps.folder' || f.trashed || (f.capabilities || {}).canAddChildren !== true) throw new Error('حساب شفق ما عنده صلاحية إضافة داخل مجلد النهائي.');
      return 'تم الفحص: حساب شفق بيقدر يضيف داخل مجلد النهائي.';
    });
  }
  function crewActs() {
    return {
      khDriveCheck: function (d) {
        var pid = d.pid;
        function inScope() { return ONLINE && isMgr() && khCheckProjects[pid] === true && location.hash === '#/crew/' + pid; }
        if (!inScope()) return;
        openForm('فحص اتصال درايف للخبّاز', [{ k: 'folder', label: 'رابط مجلد النهائي', req: true, wide: true }], function (v) {
          if (!inScope()) return { err: 'الفحص لهالمشروع فقط.' };
          return khCheckDrive(v.folder).catch(function (e) { return { err: e.message || 'تعذّر فحص درايف.' }; });
        }, 'الفحص للقراءة فقط. ما بينشئ مجلد أو بيحفظ الرابط.', 'فحص');
      },
      crewNew: function () { crewForm(null); },
      clientDrive: function (d) { var cl = byId('clients', d.id); if (!cl) return; driveClientCreate(cl).catch(function (e) { toast((e && e.message) || 'تعذر إنشاء المجلد'); }); },
      clientUpload: function (d) {
        var cl = byId('clients', d.id); if (!cl) return;
        function go() {
          var ps = (crewState.projects || []).filter(function (x) { return x.client_id === cl.id || (!x.client_id && x.client_name === cl.name) || x.client_name === cl.name; });
          var itn = d.item ? (byId('items', d.item) || {}).name : '';
          if (ps.length === 1) { crewState.files = crewState.files || {}; acts.crewFileAdd({ id: ps[0].id, item: itn, client: cl.name, cid: cl.id }); return; }
          if (!ps.length) {
            if (!confirm('ما في مشروع لـ ' + cl.name + ' بعد. أفتح له مشروع «مواد ' + cl.name + '» وأرفع عليه؟')) return;
            SRV.rpc('crew_project_save', { p_id: null, p_name: 'مواد ' + cl.name, p_client: cl.id, p_folder: null, p_members: [] }).then(function () { crewState.projects = null; return SRV.rpc('crew_projects_list', {}); }).then(function (l) { crewState.projects = l || []; go(); }, function (e) { toast(e.message || 'تعذر فتح المشروع'); });
            return;
          }
          openForm('رفع مواد لـ ' + cl.name, [{ k: 'p', label: 'لأي مشروع؟', type: 'select', options: ps.map(function (x) { return [x.id, x.name]; }) }], function (v) { setTimeout(function () { acts.crewFileAdd({ id: v.p, item: itn, client: cl.name, cid: cl.id }); }, 50); return 'تمام'; }, null, 'التالي');
        }
        if (crewState.projects) go(); else SRV.rpc('crew_projects_list', {}).then(function (l) { crewState.projects = l || []; go(); }, function (e) { toast(e.message || 'تعذر التحميل'); });
      },
      crewRoleAdd: function (d) { (crewState.roles[d.pid] = crewState.roles[d.pid] || []).push({ user: '', role: '' }); render(); },
      crewRoleEdit: function (d) { if (d.off) delete redit['p' + d.pid + ':' + d.i]; else redit['p' + d.pid + ':' + d.i] = 1; render(); },
      crewRoleDel: function (d) { redit = {}; crewState.roles[d.pid].splice(+d.i, 1); render(); },
      crewRolesSave: function (d) { var rows = (crewState.roles[d.pid] || []).filter(function (r) { return r.user; }); if (!confirm('موافق؟ بتنحفظ أدوار المشروع وبتظهر للفريق.')) return; SRV.rpc('crew_project_roles_save', { p_id: d.pid, p_rows: rows }).then(function () { rsum['p' + d.pid] = rows; crewState.projects = null; toast('انحفظت أدوار المشروع ✓'); render(); }, function (e) { toast('تعذر الحفظ: ' + e.message); }); },
      crewEdit: function (d) { crewForm(d.id); },
      crewDel: function (d) { if (!isMgr() || !confirm('حذف المشروع وكل ملفاته من القائمة؟ (ملفات درايف ما بتنحذف)')) return; SRV.rpc('crew_project_delete', { p_id: d.id }).then(function () { crewState.projects = null; location.hash = '#/crew'; toast('انحذف المشروع'); }, function (e) { toast(e.message); }); },
      crewFileAdd: function (d) {
        var pr = (crewState.projects || []).filter(function (x) { return x.id === d.id; })[0] || {};
        var itm = d.item || '', cn = d.client || '', cdr = d.cid ? db.settings['drive_' + d.cid] : null;
        openForm(d.cut ? 'رفع النتيجة النهائية للمشروع' : itm ? 'رفع مواد: ' + itm : 'رفع ملف للمشروع', (d.cut ? [] : [
          { k: 'name', label: 'اسم الملف (اختياري)', wide: true, value: itm, ph: itm ? '' : 'بيتعبّى تلقائياً من الملف' },
          { k: 'kind', label: 'النوع', type: 'select', options: [['raw', 'خام'], ['final', 'نهائي'], ['other', 'أخرى']] }
        ]).concat([
          { k: 'file', label: 'اختر الملفات من جهازك (تقدر تختار أكتر من ملف)', type: 'file', accept: d.cut ? 'video/*' : 'video/*,image/*', multiple: true, wide: true },
          { k: 'note', label: d.cut ? 'ملاحظة (اختياري)' : 'ملاحظة', type: 'area' }
        ]), function (v) {
          if (d.cut) v.kind = 'cut';
          var fi = document.getElementById('m_file'), tried = 'm_file' in fpicked, files = (fpicked['m_file'] && fpicked['m_file'].length) ? fpicked['m_file'] : (fi && fi.files ? Array.prototype.slice.call(fi.files) : []), file = files[0];
          var kl = v.kind === 'cut' ? 'مونتاج' : v.kind === 'final' ? 'نهائي' : v.kind === 'other' ? 'أخرى' : 'خام', base = (v.name || '').trim() || itm || (file ? file.name.replace(/\.[^.]+$/, '') : '') || ((pr.name || 'ملف') + ' - ' + kl + ' - ' + today());
          if (!file) return { err: tried ? 'المنتقي ما سلّم ولا ملف — الآيفون بيعلّق بالدفعات الكبيرة. قسّم الاختيار: 4-5 ملفات كل مرة، أو جرّب «استعراض».' : 'اختر ملفاً من جهازك.' };
          delete fpicked['m_file'];
          if (!window.indexedDB) return { err: 'متصفحك ما بيدعم الرفع بالخلفية. حدّث المتصفح.' };
          var kn = v.kind === 'cut' ? 'المونتاج' : v.kind === 'final' ? 'النهائي' : v.kind === 'other' ? 'أخرى' : 'المواد الخام';
          return SRV.rpc('crew_files_list', { p_project: d.id }).then(function (l) { return l || []; }, function () { return []; }).then(function (l) {
            var used = l.map(function (f) { return f.name; });
            function uniq() { var nm = base, n = 2; while (used.indexOf(nm) >= 0) { nm = base + ' ' + n++; } used.push(nm); return nm; }
            var spath = itm ? (itm && cdr && cdr.folder ? [String(itm).replace(/:/g, ' -'), kn] : (pr.drive_folder ? [] : ['نظام شفق']).concat(['العملاء', cn || pr.client_name || 'بدون عميل', String(itm).replace(/:/g, ' -'), kn])) : null, root = itm && cdr && cdr.folder ? cdr.folder : folderId(pr.drive_folder);
            var jobs = files.map(function (f, idx) {
              return { id: 'u' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 8), project: d.id, name: uniq(), ext: (f.name.match(/\.[^.]+$/) || [''])[0], blob: f, kind: v.kind, note: v.note || null, spath: spath, root: root, status: 'pending', progress: 0, err: '' };
            });
            var lost = 0, big = 0;
            return jobs.reduce(function (p, j) { return p.then(function () { if (j.blob && j.blob.size > 150 * 1024 * 1024) { big++; return; } return uqSave(j).then(function (ok) { if (!ok) lost++; }); }); }, Promise.resolve()).then(function () {
              upq.items = (upq.items || []).concat(jobs);
              delete crewState.files[d.id];
              uqChip(); uqPump();
              var msg = jobs.length === 1 ? 'الملف عم ينرفع بالخلفية، كمّل شغلك عادي ✓' : jobs.length + ' ملفات عم تنرفع بالخلفية، كمّل شغلك عادي ✓';
              if (big || lost) msg += ' — ملفات كبيرة ما بتنحفظ احتياطياً عالجهاز: خلي التطبيق مفتوح ليخلص الرفع.';
              return msg;
            });
          });
        }, d.cut ? 'الاسم: «' + itm + '» (تلقائي من اسم المجلد) · النوع: نهائي. الملف بينرفع وبيروح لمراجعة المدير قبل ما يعتمد.' : itm ? 'الملف بينرفع لمجلد باسم «' + itm + '» بهالترتيب: نظام شفق ← العملاء ← ' + (cn || 'العميل') + ' ← اسم الريل ← المواد الخام (أو النهائي). بتحتاج تسجل دخول بحساب جوجل مرة وحدة.' : pr.drive_folder ? 'الملف بينرفع مباشرة لمجلد المشروع بدرايف. بتحتاج تسجل دخول بحساب جوجل مرة وحدة.' : 'المشروع مو مربوط بمجلد درايف، فالملف بينرفع لدرايفك أنت. اطلب من المدير يربط المجلد.', d.cut ? 'رفع' : null) + (isIOS() ? ' ملاحظة: الآيفون بيعلّق بالدفعات الكبيرة — اختار 4-5 ملفات كل مرة، وإذا ما ظهر العدد جرّب «استعراض» بدل «صور».' : '');
      },
      crewFolder: function (d) {
        if (!isMgr()) return;
        var p = (crewState.projects || []).filter(function (x) { return x.id === d.id; })[0]; if (!p) return;
        openForm('مجلد درايف للمشروع', [{ k: 'f', label: 'رابط المجلد', wide: true, value: p.drive_folder || '', ph: 'https://drive.google.com/drive/folders/...' }], function (v) {
          if (v.f && !folderId(v.f)) return { err: 'الرابط لازم يكون رابط مجلد درايف.' };
          return SRV.rpc('crew_project_save', { p_id: d.id, p_name: p.name, p_client: p.client_id || null, p_folder: v.f || null, p_members: (p.members || []).map(function (m) { return m.id; }) }).then(function () { crewState.projects = null; return 'انربط المجلد'; });
        }, 'اعمل مجلد بدرايفك، وشاركه مع جيميلات الفريق كمحرّر، وبعدين الصق رابطه هون.');
      },
      upqShow: function () { var el = document.getElementById('uqchip'); if (el) { el.classList.toggle('open'); uqChip(); } },
      upqRetry: function (d) { var x = (upq.items || []).filter(function (y) { return y.id === d.id; })[0]; if (!x) return; x.status = 'pending'; x.progress = 0; x.err = ''; uqSave(x); uqChip(); uqPump(); },
      upqDrop: function (d) { var x = (upq.items || []).filter(function (y) { return y.id === d.id; })[0]; if (!x) return; upq.items.splice(upq.items.indexOf(x), 1); uqStore('readwrite', function (st) { return st.delete(d.id); }).catch(function () {}); uqChip(); },
      crewFilePlay: function (d) { crewState.play = crewState.play === d.id ? '' : d.id; render(); },
      cutAdd: function (d) { var pr = (crewState.projects || []).filter(function (x) { return x.id === d.id; })[0] || {}; acts.crewFileAdd({ id: d.id, item: d.item || pr.name || '', client: pr.client_name || '', cid: pr.client_id || '', cut: 1 }); },
      cutOk: function (d) { if (!isMgr()) return; capDraft = ''; capStep1(d); },
      capBack: function (d) { capStep1(d); },
      cutFix: function (d) {
        if (!isMgr()) return;
        openForm('طلب تعديل على المونتاج', [{ k: 'note', label: 'شو لازم يتعدّل؟', type: 'area', wide: true }], function (v) {
          var n = (v.note || '').trim(); if (!n) return { err: 'اكتب الملاحظة للمونتير.' };
          return SRV.rpc('crew_cut_review', { p_id: d.id, p_ok: false, p_note: n }).then(function () { cutNotify(d, false, n); delete crewState.files[d.pid]; crewState.projects = null; return 'انبعت الطلب للمونتير'; });
        }, null, 'إرسال');
      },
      crewFileDel: function (d) { if (!confirm('حذف الملف من القائمة؟ (الملف على درايف ما بينحذف)')) return; SRV.rpc('crew_file_delete', { p_id: d.id }).then(function () { delete crewState.files[d.pid]; render(); toast('انحذف الملف'); }, function (e) { toast(e.message); }); },
      crewToClient: function (d) {
        if (!isMgr() || !confirm('إرسال هذا النهائي للعميل ليوافق عليه؟')) return;
        SRV.rpc('crew_file_to_client', { p_file: d.id }).then(function () { toast('انبعت للعميل، بيظهر عنده بصفحة الموافقات'); }, function (e) { toast(e.message); });
      }
    };
  }
  var pcrew = { data: null, loading: false };
  function crewOutputs() {
    if (!ONLINE || (me() || {}).role !== 'client') return [];
    if (!pcrew.data && !pcrew.loading) { pcrew.loading = true; SRV.rpc('crew_client_outputs').then(function (d) { pcrew.data = d || []; }, function () { pcrew.data = []; }).then(function () { pcrew.loading = false; render(); }); }
    return pcrew.data || [];
  }
  function crewOutputsHtml() {
    var outs = crewOutputs();
    if (!outs.length) return '';
    return '<div class="head"><div><h1 style="font-size:26px">تسليمات المشاريع</h1><p>الشغل النهائي الجاهز من مشاريعك</p></div></div>' + outs.map(function (f) {
      var dl = videoSrc(f.url) || f.url;
      return '<article class="rcard"><div><b>' + h(f.name) + '</b><span class="mu">' + h([f.project || '', f.at || ''].filter(Boolean).join(' · ')) + '</span></div>' + playerHtml({ video: f.url }) + (f.note ? '<p class="rcap">' + h(f.note) + '</p>' : '') + '<div class="racts"><a class="btn" target="_blank" rel="noopener" href="' + h(dl) + '">تنزيل</a></div></article>';
    }).join('');
  }

  var praw = { data: null, loading: false };
  function clientRawFiles() {
    if (!ONLINE || (me() || {}).role !== 'client') return [];
    if (!praw.data && !praw.loading) { praw.loading = true; SRV.rpc('client_raw_files').then(function (d) { praw.data = d || []; }, function () { praw.data = []; }).then(function () { praw.loading = false; render(); }); }
    return praw.data || [];
  }
  function clientRawHtml() {
    var fs = clientRawFiles();
    if (!fs.length) return '';
    return '<section class="sbox"><h2>المواد الخام <small>' + fs.length + '</small></h2><div class="slist">' + fs.map(function (f) {
      var dl = videoSrc(f.url) || f.url, isDrv = !!driveId(f.url);
      return '<div class="sline"><span class="s-main"><b>' + h(f.name) + ' <span class="type">خام</span></b><small>' + h([f.project || '', f.at || '', f.note || ''].filter(Boolean).join(' · ')) + '</small></span><span class="mu">' +
        '<a class="btn sm" target="_blank" rel="noopener" href="' + h(f.url) + '">فتح</a>' +
        (isDrv ? ' <a class="btn sm" target="_blank" rel="noopener" href="' + h(dl) + '">تنزيل</a>' : '') + '</span></div>';
    }).join('') + '</div></section>';
  }

  function render() {
    var app = document.getElementById('app'), r = route(), html;
    if (ONLINE && !state.ready) html = vLoading();
    else if (ONLINE && state.err) html = authCard('<h1>تعذر الاتصال</h1><p>' + h(state.err) + '</p>' + btn('إعادة المحاولة', 'retry', {}, 'pri'));
    else if (ONLINE && !SRV.hasSession()) html = state.needSetup ? vSetup() : fstate.open ? vForgot() : vLogin();
    else if (ONLINE && me() && me().must_change === true) html = authCard('<h1>اختر كلمة سر جديدة</h1><p>هاي أول مرة بتدخل. غيّر كلمة السر المؤقتة قبل ما تكمّل.</p><form class="fld" data-form="mustchange" style="gap:14px"><div class="fld"><label for="f_p1">كلمة سر جديدة</label><input id="f_p1" name="p1" type="password" autocomplete="new-password" required></div><div class="fld"><label for="f_p2">كرّرها</label><input id="f_p2" name="p2" type="password" autocomplete="new-password" required></div><p class="err" id="aerr"></p><button class="btn pri" type="submit">حفظ ومتابعة</button></form>' + btn('تسجيل الخروج', 'logout', {}, 'lnk'));
    else if (ONLINE && !me()) html = authCard('<h1>الحساب غير مفعّل</h1><p>هذا الحساب لا يملك ملفاً في النظام أو تم إيقافه. راجع المدير.</p>' + btn('تسجيل الخروج', 'logout'));
    else if (!ONLINE && !db.users.length) html = vSetup();
    else if (!ONLINE && !me()) html = vLogin();
    else if (r === '#/notes') html = vNotes();
    else if (r.indexOf('#/inbox') === 0) { html = vInbox(r); if (html === '') return; }
    else if (me().role === 'client') html = vPortal();
    else if (!isMgr()) { if (isEditor() && (r === '#/team-plans' || r.indexOf('#/team-plan/') === 0)) { location.hash = '#/'; return; } if (r === '#/team-plans') html = vTeamPlans(); else if (/^#\/team-plan\/[a-z0-9-]+$/i.test(r)) html = vTeamPlan(r.slice(12)); else if (r === '#/profile') html = vProfile(); else if (r === '#/tasks') html = vMemberTasks(); else if (r === '#/clients') html = vMemberClients(); else if (r === '#/money') html = vMemberMoney(); else if (r.indexOf('#/crew') === 0) { if (faceOnly()) { location.hash = '#/team-plans'; return; } html = vCrew(r); } else if (r.indexOf('#/mc/') === 0) html = vMemberClient(decodeURIComponent(r.slice(5))); else if (r === '#/' || r === '') html = vMemberHome(); else { location.hash = '#/'; return; } }
    else if (/^#\/preview-plan\/[a-z0-9-]+$/i.test(r)) {
      var planId = r.slice(15);
      html = shell(head('معاينة الخطة', '', '<a class="btn" href="#/client/' + encodeURIComponent(planId) + '/plan">رجوع</a>') + privatePlanFrame(planId));
    }
    else if (r.indexOf('#/crew') === 0) html = vCrew(r);
    else if (r === '#/clients') html = vClients();
    else if (/^#\/client\/[^/]+\/plan$/.test(r)) html = vClientPlan(r.slice(9, -5));
    else if (r.indexOf('#/client/') === 0) html = vClient(r.slice(9));
    else if (r === '#/team') html = vTeam();
    else if (r === '#/tasks') html = vTasks();
    else if (r === '#/finance') html = vFinance();
    else if (r === '#/my-accounts') html = vMyAccounts();
    else if (r === '#/work' && isMgr()) html = vDebts('work');
    else if (r === '#/profile') html = vProfile();
    else if (r.indexOf('#/m/') === 0 && MODS[r.slice(4)]) html = vMod(r.slice(4));
    else if (r === '#/calendar') html = vCalendar();
    else if (r === '#/reports') html = vReports();
    else if (r === '#/reporter') html = vReporter();
    else if (r.indexOf('#/soon/') === 0) html = vSoon(decodeURIComponent(r.slice(7)));
    else if (r === '#/full') html = vDash();
    else html = isPhone() ? vDashSimple() : vDash();
    if (me() && me().role !== 'client' && (r === '#/' || r === '')) html = html.replace(/<div class="(head|hello)[^"]*"/, function (m) { return pushBanner() + m; });
    if (ONLINE && SRV.hasSession() && me() && state.ready) pushSync();
    var openTiles = Array.prototype.map.call(app.querySelectorAll('details.tile'), function (d) { return d.open; }), same = app.getAttribute('data-r') === r;
    var ds0 = document.getElementById('dslide'), dsx = ds0 && same ? ds0.scrollLeft : 0;
    app.innerHTML = html; app.setAttribute('data-r', r); if (same) app.classList.remove('enter'); if (me()) updateBadge();
    var ds = document.getElementById('dslide');
    if (ds && dsx) { ds.style.scrollBehavior = 'auto'; ds.scrollLeft = dsx; }
    if (ds) ds.addEventListener('scroll', function () {
      var dd = document.getElementById('ddots'); if (!dd) return;
      var on = Math.round(Math.abs(ds.scrollLeft) / Math.max(1, ds.clientWidth)) > 0;
      var is = dd.querySelectorAll('i'); is[0].classList.toggle('on', !on); is[1].classList.toggle('on', on);
      var hint = document.getElementById('dhint'); if (hint) hint.textContent = on ? 'اسحب للملخص' : 'اسحب للمهام'; gsbAlign();
    });
    if (same) Array.prototype.forEach.call(app.querySelectorAll('details.tile'), function (d, i) { if (openTiles[i] != null) d.open = openTiles[i]; });
    gsbAlign();
    tick();
  }
  function gsbAlign() {
    try {
      var rail = document.querySelector('.gsb-rail'), rate = document.querySelector('.gsb-rate');
      var h1 = document.querySelector('.dh h1');
      if (h1) { var w = h1.parentNode.clientWidth, n = (h1.textContent || '').length || 1, f = Math.max(13, Math.min(20, Math.floor(w / (n * 0.55) * 2) / 2)); if (h1.style.fontSize !== f + 'px') h1.style.fontSize = f + 'px'; }
      if (!rail) return;
      var ds = document.getElementById('dslide');
      if (isPhone() && document.body.classList.contains('gsb-on') && ds) {
        var pgs = ds.querySelectorAll('.dpage'), ix = Math.round(Math.abs(ds.scrollLeft) / Math.max(1, ds.clientWidth)), pg = pgs[ix] || pgs[0];
        var kids = pg && pg.children;
        if (kids && kids.length) {
          var t0 = kids[0].getBoundingClientRect().top, b0 = kids[kids.length - 1].getBoundingClientRect().bottom;
          var rh = rail.offsetHeight, ph = rate ? rate.offsetHeight : 0, tot = rh + (ph ? 8 + ph : 0);
          var fc = pg.querySelector('.dcell') || kids[1] || kids[0]; var rt = Math.max(8, Math.round(fc.getBoundingClientRect().top));
          document.body.classList.add('gsb-fix');
          rail.style.top = rt + 'px';
          if (rate) rate.style.top = (rt + rh + 8) + 'px';
        }
      } else { document.body.classList.remove('gsb-fix'); rail.style.top = ''; if (rate) rate.style.top = ''; }
    } catch (e) { }
  }
  window.addEventListener('resize', function () { gsbAlign(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { gsbAlign(); });
  function enter() { var a = document.getElementById('app'); if (!a) return; a.classList.remove('enter'); void a.offsetWidth; a.classList.add('enter'); clearTimeout(enter.t); enter.t = setTimeout(function () { a.classList.remove('enter'); }, 900); }
  function themeMeta() { var c = document.body.classList.contains('t-light') ? '#F6F5F0' : '#141414'; var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', c); }
  function tick() { var c = document.getElementById('clock'); if (c) { var d = new Date(), t = pad(d.getHours()) + ':' + pad(d.getMinutes()); if (c.textContent !== t) c.textContent = t; } }
  function start() {
    if (localStorage.getItem(TKEY) === 'dark') { document.body.classList.remove('t-light'); document.body.classList.add('t-dark'); } themeMeta();
    load(); if (ONLINE) boot(); else render(); setInterval(tick, 5000);
    if (ONLINE) {
      var soft = function () { var a = document.activeElement, typing = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); if (SRV.hasSession() && state.ready && document.getElementById('modal').hidden && !typing) SRV.idle().then(resync); uqResume();
      if (fpickTry) { var fi2 = document.getElementById(fpickTry.id), got = (fpicked[fpickTry.id] && fpicked[fpickTry.id].length) || (fi2 && fi2.files && fi2.files.length); if (!got && Date.now() - fpickTry.at > 1500) { var nn2 = document.getElementById(fpickTry.id + '_n'); if (nn2) nn2.textContent = 'ما وصل الاختيار. افتح المنتقي مرة تانية واختار «استعراض» بدل «صور».'; } fpickTry = null; }
      if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (rg) { if (rg) rg.update(); }); };
      window.addEventListener('focus', soft); setInterval(soft, 120000);
    }
    if (window.matchMedia) { var mq = window.matchMedia('(max-width:900px)'); var onMq = function () { if (route() === '#/' && isMgr && me() && isMgr()) render(); }; if (mq.addEventListener) mq.addEventListener('change', onMq); }
    document.addEventListener('input', function (e) { var q = e.target; if (!q || !q.classList || !q.classList.contains('gsb-q')) return; var v = normAr(q.value || ''); var more = document.querySelector('.gsb-more'); if (more && v) { if (more.dataset.searchOpen == null) more.dataset.searchOpen = more.open ? '1' : '0'; more.open = true; } else if (more && more.dataset.searchOpen != null) { more.open = more.dataset.searchOpen === '1'; delete more.dataset.searchOpen; } document.querySelectorAll('.gsb-g').forEach(function (g) { var any = false; g.querySelectorAll('.gsb-it').forEach(function (a) { var ok = !v || normAr(a.textContent).indexOf(v) >= 0; a.style.display = ok ? '' : 'none'; if (ok) any = true; }); g.style.display = any ? '' : 'none'; }); });
    window.addEventListener('hashchange', function () { window.__navd = 1; document.body.classList.remove('navopen'); if (isPhone() && gsbOpen) gsbSet(false); if (route() === '#/notes') nstate.list = null; if (route().indexOf('#/team-plan/') === 0) resetTeamPlans(); enter(); render(); window.scrollTo(0, 0); });
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.type === 'nav' && e.data.url) { var nh = hashOf(e.data.url); if (location.hash !== nh) location.hash = nh; else render(); return; } if (e.data && e.data.type === 'note') { if (route() === '#/notes') nstate.list = null; updateBadge(); if (route() === '#/notes') render(); } });
    enter();
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(function () {});
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('controllerchange', function () { if (window.__swr) return; window.__swr = 1; location.reload(); });
  }
  /* مشغّل الفيديو (هوية شفق) */
  (function () {
    function fmt(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
    function box(el) { return el && el.closest ? el.closest('.vp') : null; }
    function sync(vp) {
      var v = vp.querySelector('video'), seek = vp.querySelector('.vp-seek'), t = vp.querySelector('.vp-t'), pp = vp.querySelector('.vp-pp');
      if (v.duration && isFinite(v.duration) && !seek.dataset.drag) seek.value = String(Math.round(v.currentTime / v.duration * 1000));
      t.textContent = fmt(v.currentTime) + ' / ' + fmt(v.duration);
      vp.dataset.state = v.error ? 'err' : v.paused ? (v.currentTime > 0 && !v.ended ? 'paused' : 'idle') : 'playing';
      pp.innerHTML = v.paused ? VPI.play : VPI.pause;
    }
    function vpFall(vp) {
      var id = vp.dataset.did, st = vp.querySelector('.vp-stage');
      if (!id || !st || st.querySelector('.vp-ifr')) { var er = vp.querySelector('.vp-err'); if (er) er.hidden = false; return; }
      ['.vp-v', '.vp-big', '.vp-load', '.vp-bar', '.vp-err'].forEach(function (q) { var n = st.querySelector(q); if (n) n.style.display = 'none'; });
      var f = document.createElement('iframe'); f.className = 'vp-ifr'; f.allow = 'autoplay; fullscreen'; f.setAttribute('allowfullscreen', ''); f.src = 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/preview'; st.appendChild(f);
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-vp]'); if (!b) return; var vp = box(b); if (!vp) return; var v = vp.querySelector('video');
      if (b.dataset.vp === 'toggle') { if (v.paused) { vp.classList.add('busy'); var r = v.play(); if (r && r.catch) r.catch(function () { vp.classList.remove('busy'); vpFall(vp); }); } else v.pause(); }
      else if (b.dataset.vp === 'full') { var st = vp.querySelector('.vp-stage'), rq = st.requestFullscreen || st.webkitRequestFullscreen; if (v.webkitEnterFullscreen && !rq) v.webkitEnterFullscreen(); else if (rq) rq.call(st); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); }
    });
    document.addEventListener('input', function (e) { var sk = e.target; if (!sk.classList || !sk.classList.contains('vp-seek')) return; var vp = box(sk), v = vp.querySelector('video'); sk.dataset.drag = '1'; if (v.duration) v.currentTime = v.duration * (+sk.value) / 1000; });
    document.addEventListener('change', function (e) { var sk = e.target; if (sk.classList && sk.classList.contains('vp-seek')) delete sk.dataset.drag; });
    ['timeupdate', 'play', 'pause', 'ended', 'loadedmetadata', 'durationchange'].forEach(function (ev) { document.addEventListener(ev, function (e) { var vp = e.target && e.target.classList && e.target.classList.contains('vp-v') ? box(e.target) : null; if (vp) { vp.classList.remove('busy'); sync(vp); } }, true); });
    document.addEventListener('waiting', function (e) { var vp = e.target.classList && e.target.classList.contains('vp-v') ? box(e.target) : null; if (vp) vp.classList.add('busy'); }, true);
    document.addEventListener('playing', function (e) { var vp = e.target.classList && e.target.classList.contains('vp-v') ? box(e.target) : null; if (vp) vp.classList.remove('busy'); }, true);
    document.addEventListener('error', function (e) { var vp = e.target.classList && e.target.classList.contains('vp-v') ? box(e.target) : null; if (vp) { vp.classList.remove('busy'); vpFall(vp); sync(vp); } }, true);
  })();
  window.SHAFQ = { privatePlanForFrame: privatePlanForFrame, render: render, db: function () { return db; }, save: function () { save(); render(); } };
  start();
})();
