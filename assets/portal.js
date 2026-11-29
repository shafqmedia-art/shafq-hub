(function () {
  'use strict';

  var server = window.SHAFQ_SERVER;
  var login = window.SHAFQ_LOGIN;
  var user = null;
  var authVersion = 0;
  var signingOut = false;
  var params = new URLSearchParams(location.search);
  var bot = document.getElementById('bot-entry');
  var status = document.getElementById('bot-status');
  var teamStatus = document.getElementById('team-status');

  async function showUser(account) {
    var version = ++authVersion;
    user = account;
    document.querySelectorAll('[data-site-login], [data-sign-out]').forEach(function (action) {
      action.hidden = action.hasAttribute('data-sign-out') ? !account : !!account;
    });
    document.getElementById('contact-login').hidden = !!account;
    document.getElementById('cform').hidden = !account;
    document.getElementById('bot-account').hidden = !account;
    document.getElementById('app-shortcut').hidden = true;
    var name = document.getElementById('bot-name');
    var email = document.getElementById('bot-email');
    var metadata = account && account.user_metadata;
    name.textContent = metadata && typeof metadata.full_name === 'string' ? metadata.full_name.trim().slice(0, 120) : '';
    email.textContent = account ? account.email : '';
    if (!account) return;
    try {
      await server.claimSiteAccess();
      var profile = await server.siteProfile();
      if (version !== authVersion || !profile) return;
      document.getElementById('app-shortcut').hidden = false;
      if (!name.textContent) name.textContent = profile.name || '';
    } catch (_) {
      // Public browsing continues if the private app profile is unavailable.
    }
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
    if (bot.getAttribute('aria-busy') === 'true') return;
    bot.setAttribute('aria-busy', 'true');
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
      bot.removeAttribute('aria-busy');
    }
  }

  async function openTeam() {
    teamStatus.hidden = true;
    try {
      await server.claimSiteAccess();
      var profile = await server.siteProfile();
      if (signingOut) return;
      if (profile && (profile.role === 'manager' || profile.role === 'member')) {
        location.assign('shafq-app/');
        return;
      }
      teamStatus.textContent = 'هذا الحساب ما عنده صلاحية دخول الفريق. تواصل مع مدير شفق لربط إيميلك.';
    } catch (_) {
      if (signingOut) return;
      teamStatus.textContent = 'تعذّر التحقق من صلاحية دخول الفريق. جرّب مرة ثانية.';
    }
    teamStatus.hidden = false;
    teamStatus.focus();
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
    var action = event.target.closest('[data-site-login], [data-open-bot], [data-team-entry], [data-direct-contact], a[href^="request/index.html"]');
    if (!action) return;
    event.preventDefault();
    if (action.hasAttribute('data-open-bot')) requireSession(sendToBot);
    else if (action.hasAttribute('data-team-entry')) requireSession(openTeam);
    else if (action.hasAttribute('data-site-login')) requireSession();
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

  session().then(function (account) {
    if (account && !user && !signingOut) showUser(account);
    var next = params.get('next');
    var service = params.get('s') || '';
    var view = params.get('view') || '';
    var action;
    if (next === 'bot') action = sendToBot;
    if (next === 'team') action = openTeam;
    if (next === 'request') action = function () {
      location.replace('request/index.html' + (service ? '?s=' + encodeURIComponent(service) : ''));
    };
    if (/^#\/[a-z0-9/_%.-]{0,240}$/i.test(view)) action = async function () {
      try {
        await server.claimSiteAccess();
        if (await server.activeProfile()) location.replace('shafq-app/' + view);
      } catch (_) {}
    };
    if (action || params.has('login')) {
      history.replaceState(null, '', location.pathname + location.hash);
      if (account) { if (action) action(); }
      else login.open(action);
    }
  });
})();
