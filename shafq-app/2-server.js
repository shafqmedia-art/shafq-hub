/* نظام شفق — الاتصال بقاعدة البيانات (Supabase) بدون مكتبات خارجية */
(function () {
  'use strict';
  var CFG = window.SHAFQ_CONFIG || {};
  var URL_ = (CFG.serverUrl || '').replace(/\/+$/, ''), KEY = CFG.serverKey || '';
  var SKEY = 'shafq.srv.team-session', DOMAIN = CFG.loginDomain || 'shafq.art';
  var TABLES = { users: 'profiles', clients: 'clients', tasks: 'tasks', moves: 'moves', debts: 'debts', items: 'items' };
  var noItems = false;
  var LOCAL_ONLY = ['pass', 'salt', 'created_at'];
  var sess = null, shadow = null, chain = Promise.resolve();
  try { sess = JSON.parse(localStorage.getItem(SKEY)); } catch (e) { sess = null; }

  function setSess(r) {
    if (r && r.access_token) { sess = { access_token: r.access_token, refresh_token: r.refresh_token, user_id: r.user && r.user.id, exp: Date.now() + (r.expires_in || 3600) * 1000 }; localStorage.setItem(SKEY, JSON.stringify(sess)); }
    else { sess = null; localStorage.removeItem(SKEY); }
  }
  function digits(p) { return String(p || '').replace(/[^\d]/g, ''); }
  function email(phone) { return digits(phone) + '@' + DOMAIN; }
  function msgOf(j, status) {
    var m = j && (j.msg || j.message || j.error_description || j.error) || ('HTTP ' + status);
    if (/already registered|already been registered/i.test(m)) return 'هذا الرقم مسجل من قبل.';
    if (/invalid login credentials/i.test(m)) return 'الرقم أو كلمة السر غير صحيحة.';
    if (/row-level security|permission denied/i.test(m)) return 'لا تملك صلاحية هذا الإجراء.';
    if (/manager already exists/i.test(m)) return 'يوجد مدير للنظام من قبل.';
    if (/password/i.test(m) && /6|short|weak/i.test(m)) return 'كلمة السر ضعيفة أو قصيرة.';
    return m;
  }
  function raw(method, path, body, opts) {
    opts = opts || {};
    var hd = { apikey: KEY, 'Content-Type': 'application/json' };
    if (sess && !opts.anon) hd.Authorization = 'Bearer ' + sess.access_token;
    if (opts.anonBearer) hd.Authorization = 'Bearer ' + KEY;
    if (opts.prefer) hd.Prefer = opts.prefer;
    return fetch(URL_ + path, { method: method, headers: hd, body: body == null ? undefined : JSON.stringify(body) }).then(function (res) {
      return res.text().then(function (t) {
        var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; }
        if (!res.ok) { var er = new Error(msgOf(j, res.status)); er.status = res.status; throw er; }
        return j;
      });
    }, function () { var er = new Error('تعذر الاتصال بالسيرفر. تحقق من الإنترنت.'); er.offline = true; throw er; });
  }
  var refreshing = null; // طلب تجديد واحد مشترك حتى لو انتهت الجلسة أثناء عدة طلبات معاً
  function refresh() {
    if (refreshing) return refreshing;
    if (!sess || !sess.refresh_token) return Promise.reject(new Error('انتهت الجلسة. سجّل الدخول من جديد.'));
    refreshing = raw('POST', '/auth/v1/token?grant_type=refresh_token', { refresh_token: sess.refresh_token }, { anon: true }).then(function (r) { refreshing = null; setSess(r); }, function (e) { refreshing = null; if (!e.offline) setSess(null); throw e; });
    return refreshing;
  }
  function call(method, path, body, opts) {
    var pre = (sess && sess.exp - Date.now() < 60000) ? refresh() : Promise.resolve();
    return pre.then(function () { return raw(method, path, body, opts); }).catch(function (e) {
      if (e.status === 401 && sess && !(opts && opts.retried)) return refresh().then(function () { return raw(method, path, body, Object.assign({}, opts, { retried: true })); });
      throw e;
    });
  }

  /* تحويل الصفوف بين التطبيق والسيرفر */
  function toSrv(row, t) {
    var o = {};
    if (t === 'items') { o = { id: row.id, kind: row.kind, status: row.status || null, data: {} }; Object.keys(row).forEach(function (k) { if (k !== 'id' && k !== 'kind' && k !== 'status') o.data[k] = row[k]; }); return o; }
    Object.keys(row).forEach(function (k) { if (LOCAL_ONLY.indexOf(k) < 0 && !(noItems && k === 'item_id')) o[k] = row[k] === '' ? null : row[k]; }); return o;
  }
  function fromSrv(row, t) {
    var o = {};
    if (t === 'items') { o = Object.assign({}, row.data || {}); o.id = row.id; o.kind = row.kind; o.status = row.status || ''; return o; }
    Object.keys(row).forEach(function (k) { o[k] = row[k] === null ? '' : row[k]; }); delete o.created_at; return o;
  }
  function snap(db) {
    var s = { rates: Object.assign({}, db.rates), settings: JSON.parse(JSON.stringify(db.settings)) };
    Object.keys(TABLES).forEach(function (t) { s[t] = {}; (db[t] || []).forEach(function (r) { s[t][r.id] = JSON.stringify(toSrv(r, t)); }); });
    return s;
  }
  function pull() {
    var names = Object.keys(TABLES);
    return Promise.all(names.map(function (t) { var q = call('GET', '/rest/v1/' + TABLES[t] + '?select=*&order=created_at.asc'); return t === 'items' ? q.then(function (r) { noItems = false; return r; }, function (e) { if (e.offline || e.status === 401) throw e; noItems = true; return []; }) : q; }).concat([call('GET', '/rest/v1/rates?select=*'), call('GET', '/rest/v1/settings?select=*')])).then(function (res) {
      var db = { rates: {}, settings: { goal: 0 } };
      names.forEach(function (t, i) { db[t] = (res[i] || []).map(function (r) { return fromSrv(r, t); }); });
      (res[names.length] || []).forEach(function (r) { db.rates[r.day] = Number(r.rate); });
      (res[names.length + 1] || []).forEach(function (r) { db.settings[r.key] = r.value; });
      db.clients.forEach(function (c) { if (!c.roles || typeof c.roles !== 'object') c.roles = {}; });
      shadow = snap(db); return db;
    });
  }
  function ops(db) {
    var now = snap(db), list = [];
    Object.keys(TABLES).forEach(function (t) {
      if (t === 'items' && noItems) return;
      var path = '/rest/v1/' + TABLES[t];
      Object.keys(now[t]).forEach(function (id) {
        if (!(id in shadow[t])) list.push(['POST', path, JSON.parse(now[t][id]), 'return=minimal']);
        else if (shadow[t][id] !== now[t][id]) list.push(['PATCH', path + '?id=eq.' + encodeURIComponent(id), JSON.parse(now[t][id]), 'return=minimal']);
      });
      Object.keys(shadow[t]).forEach(function (id) { if (!(id in now[t])) list.push(['DELETE', path + '?id=eq.' + encodeURIComponent(id), null, 'return=minimal']); });
    });
    Object.keys(now.rates).forEach(function (d) { if (shadow.rates[d] !== now.rates[d]) list.push(['POST', '/rest/v1/rates?on_conflict=day', { day: d, rate: now.rates[d] }, 'resolution=merge-duplicates,return=minimal']); });
    Object.keys(shadow.rates).forEach(function (d) { if (!(d in now.rates)) list.push(['DELETE', '/rest/v1/rates?day=eq.' + d, null, 'return=minimal']); });
    Object.keys(now.settings).forEach(function (k) { if (JSON.stringify(shadow.settings[k]) !== JSON.stringify(now.settings[k])) list.push(['POST', '/rest/v1/settings?on_conflict=key', { key: k, value: now.settings[k] }, 'resolution=merge-duplicates,return=minimal']); });
    return { list: list, now: now };
  }
  function push(db) {
    chain = chain.catch(function () {}).then(function () {
      if (!shadow) return;
      var o = ops(db), i = 0;
      function next() { if (i >= o.list.length) { shadow = o.now; return; } var x = o.list[i++]; return call(x[0], x[1], x[2], { prefer: x[3] }).then(next); }
      return next();
    });
    return chain;
  }

  window.SHAFQ_SERVER = {
    enabled: CFG.mode === 'server',
    hasSession: function () { return !!sess; },
    uid: function () { return sess && sess.user_id; },
    digits: digits,
    hasManager: function () { return raw('POST', '/rest/v1/rpc/has_manager', {}, { anon: true }); },
    signIn: function (who, pass) { var w = String(who || '').trim(), em = w.indexOf('@') > 0 ? w.toLowerCase() : email(w); return raw('POST', '/auth/v1/token?grant_type=password', { email: em, password: pass }, { anon: true }).then(setSess); },
    // حساب لعضو بإيميله الحقيقي (الدخول بالإيميل) دون تبديل جلسة المدير
    emailCode: function (action, body) {
      return raw('POST', '/functions/v1/emailcode', Object.assign({ action: action }, body), { anon: true, anonBearer: true }).then(function (r) { if (r && r.error) throw new Error(r.error); return r; }, function (e) {
        var m = e.message || ''; if (/too_many/.test(m)) e.message = 'طلبات كتير. جرّب بعد ساعة.'; else if (/bad_code|expired/.test(m)) e.message = 'الكود غلط أو انتهت صلاحيته.'; else if (/short/.test(m)) e.message = 'كلمة السر 8 أحرف على الأقل.'; else if (/not configured|unavailable/i.test(m)) e.message = 'خدمة الإيميل غير جاهزة. راجع المدير.'; throw e;
      });
    },
    createUserEmail: function (address, pass) {
      return raw('POST', '/auth/v1/signup', { email: String(address).trim().toLowerCase(), password: pass }, { anon: true }).then(function (r) {
        var id = r && (r.user ? r.user.id : r.id);
        if (!id) throw new Error('تعذر إنشاء الحساب.');
        return id;
      });
    },
    requestEmailCode: function (address) {
      return raw('POST', '/auth/v1/otp', { email: address, create_user: false }, { anon: true });
    },
    verifyEmailCode: function (address, token) {
      return raw('POST', '/auth/v1/verify', { email: address, token: token, type: 'email' }, { anon: true }).then(function (r) {
        if (!r || !r.access_token || !r.user || !r.user.id) throw new Error('Invalid session');
        setSess(r);
      });
    },
    activeProfile: function () {
      if (!sess || !sess.user_id) return Promise.resolve(false);
      return call('GET', '/rest/v1/profiles?select=id,active&id=eq.' + encodeURIComponent(sess.user_id)).then(function (rows) {
        return Array.isArray(rows) && rows.some(function (row) { return row.id === sess.user_id && row.active === true; });
      });
    },
    // keep=false: إنشاء حساب لعضو الفريق دون تبديل جلسة المدير
    signUp: function (phone, pass, keep) {
      return raw('POST', '/auth/v1/signup', { email: email(phone), password: pass }, { anon: true }).then(function (r) {
        var id = r && (r.user ? r.user.id : r.id);
        if (!id) throw new Error('تعذر إنشاء الحساب.');
        if (keep) { if (!r.access_token) throw new Error('عطّل خيار Confirm email في إعدادات Supabase ثم أعد المحاولة.'); setSess(r); }
        return id;
      });
    },
    bootstrap: function (name, phone) { return call('POST', '/rest/v1/rpc/bootstrap_manager', { p_name: name, p_phone: phone }); },
    verifyPass: function (p) { return call('GET', '/auth/v1/user').then(function (u) { return raw('POST', '/auth/v1/token?grant_type=password', { email: u.email, password: p }, { anon: true }); }).then(function () { return true; }, function () { return false; }); },
    setPassword: function (p) { return call('PUT', '/auth/v1/user', { password: p }); },
    signOut: function () { var p = sess ? raw('POST', '/auth/v1/logout', {}, {}).catch(function () {}) : Promise.resolve(); return p.then(function () { setSess(null); shadow = null; }); },
    clear: function () { setSess(null); shadow = null; },
    pull: pull, push: push,
    itemsMissing: function () { return noItems; },
    forgot: function (phone) { return raw('POST', '/functions/v1/push', { action: 'forgot', phone: phone }, { anon: true }).catch(function () { return null; }); },
    createUser: function (phone, pass) {
      var self = this;
      return call('POST', '/functions/v1/push', { action: 'create_user', phone: phone, pass: pass }).then(function (r) { if (!r || !r.id) throw new Error((r && r.error) || 'تعذر إنشاء الحساب.'); return r.id; }, function (e) {
        if (e.status === 400 && /unknown action/.test(e.message)) return self.signUp(phone, pass, false); // نسخة قديمة من الدالة
        throw e;
      });
    },
    auditLog: function () { return call('GET', '/rest/v1/audit_log?select=at,actor_name,tbl,op,summary&order=id.desc&limit=60'); },
    contractTemplate: function(kind) {
      if(!sess||!['FRL','EMP','CLT'].includes(kind))return Promise.reject(new Error('قالب العقد غير متاح.'));
      return call('GET','/storage/v1/object/authenticated/shafq-contract-templates-private/'+kind+'.json');
    },
    contacts: {
      allowed: function(){return call('POST','/rest/v1/rpc/shafq_can_manage_contacts',{});},
      list: function(){return call('GET','/rest/v1/shafq_private_contacts?select=id,phone,name,note,updated_at&order=updated_at.desc');},
      save: function(id,data){
        if(id&&!/^[a-f0-9-]{36}$/i.test(id))return Promise.reject(new Error('Invalid contact ID.'));
        var path='/rest/v1/shafq_private_contacts'+(id?'?id=eq.'+encodeURIComponent(id):'');
        var fields={phone:data.phone,name:data.name,note:data.note};if(id)fields.updated_at=new Date().toISOString();
        return call(id?'PATCH':'POST',path,fields,{prefer:'return=representation'}).then(function(rows){if(!rows||rows.length!==1)throw new Error('Contact not saved.');return rows[0];});
      }
    },
    rpc: function (name, body) { return call('POST', '/rest/v1/rpc/' + name, body || {}); },
    upload: function (bucket, path, blob) {
      var go = function () { return fetch(URL_ + '/storage/v1/object/' + bucket + '/' + String(path).split('/').map(encodeURIComponent).join('/'), { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + sess.access_token, 'Content-Type': blob.type || 'application/octet-stream', 'x-upsert': 'true', 'cache-control': '3600' }, body: blob }).then(function (res) { if (!res.ok) return res.text().then(function (t) { var er = new Error('تعذر رفع الملف (' + res.status + ')' + (/bucket/i.test(t) ? ': شغّل ملف 11-plan-pages.sql أول' : '')); er.status = res.status; throw er; }); return URL_ + '/storage/v1/object/public/' + bucket + '/' + String(path).split('/').map(encodeURIComponent).join('/'); }, function () { throw new Error('تعذر الاتصال بالسيرفر. تحقق من الإنترنت.'); }); };
      return (sess && sess.exp - Date.now() < 60000 ? refresh() : Promise.resolve()).then(go);
    },
    planAssetUrl: function (source) {
      var url = new URL(source, URL_);
      var storage = new URL(URL_);
      var prefix = '/storage/v1/object/public/plan-files/';
      if (url.origin !== storage.origin || url.pathname.indexOf(prefix) !== 0 || url.search || url.hash) {
        return Promise.reject(new Error('مسار مرفق الخطة غير مدعوم.'));
      }
      var path = url.pathname.slice(prefix.length);
      return call('POST', '/storage/v1/object/sign/plan-files/' + path, { expiresIn: 300 }).then(function (r) {
        var signed = new URL('/storage/v1' + r.signedURL, storage);
        if (signed.origin !== storage.origin || signed.pathname.indexOf('/storage/v1/object/sign/plan-files/') !== 0) {
          throw new Error('تعذر تجهيز رابط المرفق.');
        }
        return signed.href;
      });
    },
    receiptUrl: function (path) { return call('POST', '/storage/v1/object/sign/receipts/' + String(path).split('/').map(encodeURIComponent).join('/'), { expiresIn: 300 }).then(function (r) { return URL_ + '/storage/v1' + r.signedURL; }); },
    notify: function (items) { if (!sess) return Promise.resolve(null); return call('POST', '/functions/v1/push', { action: 'notify', items: items }).catch(function () { return null; }); },
    idle: function () { return chain.catch(function () {}); }
  };
})();
