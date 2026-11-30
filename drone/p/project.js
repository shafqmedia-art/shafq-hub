(function () {
  'use strict';
  var CFG = window.SHAFQ_CONFIG || {};
  var URL_ = (CFG.serverUrl || '').replace(/\/+$/, ''), KEY = CFG.serverKey || '';
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var token = decodeURIComponent((location.hash || '').replace(/^#/, ''));
  // أزل الرمز من شريط العنوان والتاريخ بعد قراءته حتى لا يبقى ظاهراً بلقطة شاشة أو مشاركة
  if (token && history.replaceState) history.replaceState(null, '', location.pathname);
  if (!/^[0-9a-f]{48}$/.test(token)) {
    try { token = sessionStorage.getItem('shafq.drone.t') || ''; } catch (e) { token = ''; }
  } else { try { sessionStorage.setItem('shafq.drone.t', token); } catch (e) {} }
  var ST = { new: 'طلب جديد', quoted: 'بانتظار موافقتك على الموعد', permit: 'بانتظار تصريح الطيران', deposit: 'بانتظار الدفعة الأولى', shooting: 'قيد التصوير', delivered: 'بانتظار الدفعة الثانية', review: 'بانتظار موافقتك', approved: 'تمت الموافقة', closed: 'مغلق' };
  function show(msg) { $('#pj-status').textContent = msg; }
  if (!token) { show('هذا الرابط غير صالح أو انتهت صلاحيته. تواصل معنا على واتساب لنرسل لك رابطاً جديداً.'); return; }
  fetch(URL_ + '/rest/v1/rpc/get_drone_project', {
    method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: token })
  }).then(function (r) { return r.ok ? r.json() : null; }).then(function (p) {
    if (!p || !p.name) { show('هذا الرابط غير صالح أو انتهت صلاحيته. تواصل معنا على واتساب لنرسل لك رابطاً جديداً.'); return; }
    var rows = '';
    function row(k, v) { if (v) rows += '<div class="f"><label>' + k + '</label><div style="border-bottom:1px solid var(--ln);padding:7px 0">' + esc(v) + '</div></div>'; }
    row('الحالة', ST[p.status] || p.status);
    row('تاريخ التصوير', p.shoot_date);
    row('موعد التسليم', p.delivery_date);
    if (p.edits_total != null && !p.edits_hidden) row('التعديلات المتاحة', p.edits_left + ' من ' + p.edits_total);
    $('#pj').innerHTML = '<h1 style="font-size:34px;font-weight:700">' + esc(p.name) + '</h1><p class="lead">تصوير درون · مشروع لمرة واحدة</p>' + rows +
      '<p class="more">الموافقة والدفع والتنزيل تُفعَّل في مرحلتها. نبلغك على واتساب عند أي تحديث.</p>';
    $('#pj-status').hidden = true; $('#pj').hidden = false;
  }).catch(function () { show('تعذّر التحميل. جرّب مرة ثانية.'); });
})();
