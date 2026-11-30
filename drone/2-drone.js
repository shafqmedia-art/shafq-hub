(function () {
  'use strict';
  var CFG = window.SHAFQ_CONFIG || {}, server = window.SHAFQ_SERVER;
  var WA = '966563079286', DRAFT = 'shafq.drone.draft';
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function did(v) { v = String(v || ''); return /^[\w-]{10,80}$/.test(v) ? v : ''; }
  function thumb(id, w) { return 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + w; }

  // ---- لقطات من مجلد «التصوير الجوي» على Drive (نفس مجلد بطاقة التصوير الجوي بالموقع) ----
  fetch('../content.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) {
    var api = d && typeof d.drive === 'string' && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(d.drive) ? d.drive : '';
    var key = d && typeof d.driveKey === 'string' && /^[\w-]{20,60}$/.test(d.driveKey) ? d.driveKey : '';
    if (!api) return;
    return fetch(api).then(function (r) { return r.ok ? r.json() : {}; }).then(function (x) {
      var list = (x && Array.isArray(x.works) ? x.works : []).filter(function (w) { return w && w.service === 'aerial' && did(w.id) && (w.kind === 'image' || w.kind === 'video'); }).slice(0, 30);
      if (!list.length) return;
      var items = list.map(function (w) {
        return { title: String(w.title || '').slice(0, 80), kind: w.kind, thumb: thumb(w.id, 400), full: thumb(w.id, 2000),
          preview: 'https://drive.google.com/file/d/' + w.id + '/preview',
          video: w.kind === 'video' && key ? 'https://www.googleapis.com/drive/v3/files/' + w.id + '?alt=media&key=' + encodeURIComponent(key) : '' };
      });
      $('#dr-rl').innerHTML = items.map(function (it, i) {
        return '<button type="button" class="rc" data-i="' + i + '" aria-label="' + esc(it.title || 'لقطة') + '"><img src="' + esc(thumb(list[i].id, 500)) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' +
          (it.kind === 'video' ? '<span class="pl"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></span>' : '') + (it.title ? '<span class="t">' + esc(it.title) + '</span>' : '') + '</button>';
      }).join('');
      $('#dr-reels').hidden = false;
      var rl = $('#dr-rl'), pv = $('#dr-prev'), nx = $('#dr-next');
      function step() { var c = rl.querySelector('.rc'); return c ? c.offsetWidth + 12 : 220; }
      function upd() { var m = rl.scrollWidth - rl.clientWidth - 2; pv.disabled = rl.scrollLeft <= 2; nx.disabled = rl.scrollLeft >= m; }
      pv.addEventListener('click', function () { rl.scrollBy({ left: -step() * 2, behavior: 'smooth' }); });
      nx.addEventListener('click', function () { rl.scrollBy({ left: step() * 2, behavior: 'smooth' }); });
      rl.addEventListener('scroll', upd); window.addEventListener('resize', upd); setTimeout(upd, 100); setTimeout(upd, 800);
      $('#dr-rl').addEventListener('click', function (e) { var b = e.target.closest('.rc'); if (b && window.ShafqGallery) window.ShafqGallery.open(items, +b.getAttribute('data-i')); });
    });
  }).catch(function () {});

  // ---- النموذج: نفس مسار الطلبات المجرّب (pay → items kind=request) ----
  var form = $('#dr-form');
  var F = { n: '#dn', p: '#dp', l: '#dl', d: '#dd', t: '#dt' };
  try { var dr = JSON.parse(sessionStorage.getItem(DRAFT) || 'null'); if (dr) { Object.keys(F).forEach(function (k) { if (dr[k]) $(F[k]).value = dr[k]; }); } } catch (e) {}
  function val() { return { n: $('#dn').value.trim(), p: $('#dp').value.replace(/[^\d+]/g, ''), l: $('#dl').value.trim(), d: $('#dd').value.trim(), t: $('#dt').value.trim(), h: $('#dh').value }; }
  function signIn(v) {
    try { sessionStorage.setItem(DRAFT, JSON.stringify(v)); } catch (e) {}
    location.href = '../?next=drone';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('#dr-err'), btn = $('#dr-send'), v = val();
    function bad(m, sel) { err.textContent = m; if (sel) $(sel).focus(); }
    if (v.n.length < 2) return bad('اكتب اسمك.', '#dn');
    if (v.p.replace(/\D/g, '').length < 8) return bad('اكتب رقم واتساب صحيحاً.', '#dp');
    if (v.l.length < 2) return bad('اكتب مكان التصوير.', '#dl');
    err.textContent = ''; btn.disabled = true; btn.textContent = 'جارٍ الإرسال';
    var fd = new FormData();
    fd.append('type', 'req'); fd.append('service', 'aerial'); fd.append('company', v.n); fd.append('contact', v.n); fd.append('phone', v.p);
    fd.append('when', v.d); fd.append('purpose', 'تصوير درون · ' + v.l); fd.append('details', ('المكان: ' + v.l + (v.t ? '\nملاحظات: ' + v.t : '')).slice(0, 1500)); fd.append('website', v.h);
    server.payRequest('POST', fd).then(function (r) {
      try { sessionStorage.removeItem(DRAFT); } catch (e) {}
      var msg = 'مرحباً شفق ميديا، أرسلت طلب درون من الموقع.\nرقم الطلب: ' + r.sub + '\nالاسم: ' + v.n;
      $('#dr-box').innerHTML = '<div class="dr-done"><h2>وصلنا طلبك</h2><p style="margin-top:0">نراجع التفاصيل ونرد عليك بالسعر والموعد على واتساب <bdi dir="ltr">' + esc(v.p) + '</bdi>.</p>' +
        '<div class="msg"><small>رقم طلبك، احتفظ به</small>' + esc(r.sub) + '</div>' +
        '<a class="btn btn-p" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(msg) + '">أرسل لنا على واتساب</a></div>';
      $('#order').scrollIntoView({ behavior: 'smooth' });
    }, function (x) {
      btn.disabled = false; btn.textContent = 'أرسل الطلب';
      if (x && (x.status === 401 || x.status === 403)) return signIn(v);
      err.textContent = (x && x.message) || 'تعذّر الإرسال. جرّب مرة ثانية.';
    });
  });
})();
