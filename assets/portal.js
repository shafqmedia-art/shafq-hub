(function () {
  'use strict';

  var server = window.SHAFQ_SERVER;
  var login = window.SHAFQ_LOGIN;
  var user = null;
  var signingOut = false;
  var params = new URLSearchParams(location.search);
  var openingBot = false;
  var status = document.getElementById('bot-status');

  function showUser(account) {
    user = account;
    document.querySelectorAll('[data-site-login], [data-sign-out]').forEach(function (action) {
      action.hidden = action.hasAttribute('data-sign-out') ? !account : !!account;
    });
    document.getElementById('contact-login').hidden = !!account;
    document.getElementById('cform').hidden = !account;

  }

  async function session() {
    if (!server.enabled || !server.hasSession() || signingOut) return null;
    try {
      return await server.verifiedSiteUser();
    } catch (error) {
      if (error.status === 401 || error.status === 403) server.clear();
      return null;
    }
  }

  async function requireSession(next) {
    var account = await session();
    if (signingOut) return;
    if (account) {
      if (!user || user.id !== account.id) showUser(account);
      if (next) next();
      return;
    }
    if (user) showUser(null);
    login.open(next);
  }

  async function sendToBot() {
    if (openingBot) return;
    openingBot = true;
    status.hidden = false;
    status.textContent = 'جارٍ فتح شفق بوت…';
    try {
      var token = await server.currentAccessToken();
      if (!token) throw new Error('Missing session');
      var form = document.createElement('form');
      var input = document.createElement('input');
      form.method = 'POST';
      form.action = 'https://bot.shafqmedia.com/auth/shafq';
      input.type = 'hidden';
      input.name = 'access_token';
      input.value = token;
      form.appendChild(input);
      document.body.appendChild(form);
      form.submit();
      form.remove();
    } catch (_) {
      status.textContent = 'تعذّر فتح شفق بوت. جرّب مرة ثانية.';
    } finally {
      openingBot = false;
    }
  }

  function signOut(event) {
    event.preventDefault();
    if (signingOut) return;
    signingOut = true;
    showUser(null);
    server.signOut().then(function () { location.reload(); });
  }

  document.addEventListener('shafq:signin', function (event) { showUser(event.detail); });
  document.querySelectorAll('[data-sign-out]').forEach(function (action) { action.addEventListener('click', signOut); });
  document.addEventListener('click', function (event) {
    var action = event.target.closest('[data-site-login], [data-direct-contact], a[href^="request/index.html"]');
    if (!action) return;
    event.preventDefault();
    if (action.hasAttribute('data-site-login')) requireSession();
    else requireSession(function () { location.assign(action.dataset.directContact || action.href); });
  });

  window.SHAFQ_ACCESS = { requireSession: requireSession };
  function storageUser(value) {
    try { return JSON.parse(value)?.user_id || null; } catch (_) { return null; }
  }
  window.addEventListener('storage', function (event) {
    if (event.key === 'shafq.srv.session' && storageUser(event.oldValue) !== storageUser(event.newValue)) location.reload();
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) location.reload();
  });

  var teamView = params.get('view') || '';
  if (params.get('next') === 'team' || /^#\/[a-z0-9/_%.-]{0,240}$/i.test(teamView)) {
    location.replace('shafq-app/' + (/^#\/[a-z0-9/_%.-]{0,240}$/i.test(teamView) ? teamView : ''));
    return;
  }

  session().then(function (account) {
    if (account && !user && !signingOut) showUser(account);
    var next = params.get('next');
    var service = params.get('s') || '';
    var action;
    if (next === 'bot') action = sendToBot;
    if (next === 'request') action = function () {
      location.replace('request/index.html' + (service ? '?s=' + encodeURIComponent(service) : ''));
    };
    if (action || params.has('login')) {
      history.replaceState(null, '', location.pathname + location.hash);
      if (account) { if (action) action(); }
      else login.open(action);
    }
  });
})();
