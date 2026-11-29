(function () {
  'use strict';
  var server = window.SHAFQ_SERVER;

  function showEntry() {
    var next = new URLSearchParams(window.location.search).get('next') === 'bot' ? '?next=bot' : '';
    window.location.replace('./' + next);
  }

  async function openBot() {
    var link = document.getElementById('bot-entry');
    var status = document.getElementById('bot-status');
    if (link.getAttribute('aria-busy') === 'true') return;
    link.setAttribute('aria-busy', 'true');
    status.hidden = false;
    status.textContent = 'جارٍ فتح شفق بوت…';
    try {
      var token = await server.currentAccessToken();
      if (!token) {
        window.location.replace('./?next=bot');
        return;
      }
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
    } catch (_) {
      link.removeAttribute('aria-busy');
      status.textContent = 'تعذّر فتح شفق بوت. جرّب مرة ثانية.';
    }
  }

  async function showPortal() {
    if (!server || !server.enabled || !server.hasSession()) {
      showEntry();
      return;
    }

    try {
      if (!await server.verifiedEmailSession()) {
        await server.signOut();
        showEntry();
        return;
      }
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        server.clear();
        showEntry();
        return;
      }

      var message = document.createElement('p');
      message.textContent = 'تعذر التحقق من جلسة الدخول. تحقق من اتصالك وأعد تحميل الصفحة.';
      document.body.replaceChildren(message);
      document.body.hidden = false;
      return;
    }

    document.querySelectorAll('[data-sign-out]').forEach(function (link) {
      link.addEventListener('click', async function (event) {
        event.preventDefault();
        document.body.hidden = true;
        await server.signOut();
        showEntry();
      });
    });

    document.getElementById('bot-entry').addEventListener('click', function (event) {
      event.preventDefault();
      openBot();
    });

    document.body.hidden = false;
    if (new URLSearchParams(window.location.search).get('next') === 'bot') {
      window.history.replaceState(null, '', 'portal.html');
      openBot();
    }
    var site = document.createElement('script');
    site.src = 'assets/site.js?v=6';
    document.body.appendChild(site);

    // A profile is only needed for the app shortcut, not for the website.
    try {
      if (await server.activeProfile()) document.getElementById('app-shortcut').hidden = false;
    } catch (error) {
      // Keep the shortcut hidden when the account's permissions cannot be checked.
    }
  }

  window.addEventListener('pageshow', function (event) {
    if (event.persisted) window.location.reload();
  });
  showPortal();
})();
