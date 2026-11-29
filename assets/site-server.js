/* جلسة الموقع العام وخدمة الدفع عبر Supabase */
(function () {
  'use strict';
  var CFG = window.SHAFQ_CONFIG || {};
  var URL_ = (CFG.serverUrl || '').replace(/\/+$/, ''), KEY = CFG.serverKey || '';
  var SKEY = 'shafq.srv.session';
  var sess = null;
  try { sess = JSON.parse(localStorage.getItem(SKEY)); } catch (e) { sess = null; }

  function setSess(r) {
    if (r && r.access_token) { sess = { access_token: r.access_token, refresh_token: r.refresh_token, user_id: r.user && r.user.id, exp: Date.now() + (r.expires_in || 3600) * 1000 }; localStorage.setItem(SKEY, JSON.stringify(sess)); }
    else { sess = null; localStorage.removeItem(SKEY); }
  }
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

  window.SHAFQ_SERVER = {
    enabled: CFG.mode === 'server',
    hasSession: function () { return !!sess; },
    signInWithEmail: function (address, password) {
      return raw('POST', '/auth/v1/token?grant_type=password', { email: address, password: password }, { anon: true }).then(setSess);
    },
    signUpWithEmail: function (address, password, profile) {
      return raw('POST', '/auth/v1/signup', { email: address, password: password, data: profile }, { anon: true }).then(function (result) {
        if (result && result.access_token) {
          setSess(result);
          return true;
        }
        return false;
      });
    },
    verifiedSiteUser: function () {
      if (!sess || !sess.user_id) return Promise.resolve(null);
      return call('GET', '/auth/v1/user').then(function (user) {
        return sess && user && !user.is_anonymous && user.id === sess.user_id &&
          user.email && user.email_confirmed_at ? user : null;
      });
    },
    currentAccessToken: function () {
      return this.verifiedSiteUser().then(function (user) {
        return user && sess && user.id === sess.user_id ? sess.access_token : null;
      });
    },
    payRequest: async function (method, form) {
      var token = await this.currentAccessToken();
      if (!token) {
        var error = new Error('سجّل الدخول لإكمال الطلب.');
        error.status = 401;
        throw error;
      }
      var response = await fetch(URL_ + '/functions/v1/pay' + (method === 'GET' ? '?details=1' : ''), {
        method: method,
        headers: { apikey: KEY, Authorization: 'Bearer ' + token },
        body: form,
        cache: 'no-store'
      });
      var result = await response.json().catch(function () { return {}; });
      if (!response.ok || !result.ok) {
        var failure = new Error(result.error || 'تعذّر إكمال الطلب. جرّب مرة ثانية.');
        failure.status = response.status;
        throw failure;
      }
      return result;
    },
    requestEmailCode: function (address, createAccount) {
      return raw('POST', '/auth/v1/otp', { email: address, create_user: createAccount === true }, { anon: true });
    },
    verifyEmailCode: function (address, token, type) {
      return raw('POST', '/auth/v1/verify', { email: address, token: token, type: type || 'email' }, { anon: true }).then(function (r) {
        if (!r || !r.access_token || !r.user || !r.user.id) throw new Error('Invalid session');
        setSess(r);
      });
    },
    setPassword: function (p) { return call('PUT', '/auth/v1/user', { password: p }); },
    signOut: function () { var p = sess ? raw('POST', '/auth/v1/logout', {}, {}).catch(function () {}) : Promise.resolve(); return p.then(function () { setSess(null); }); },
    clear: function () { setSess(null); }
  };
})();
