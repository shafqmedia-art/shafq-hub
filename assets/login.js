(function () {
  'use strict';

  var api = window.SHAFQ_SERVER;
  var dialog = document.getElementById('access');
  var title = document.getElementById('title');
  var message = document.getElementById('auth-message');
  var params = new URLSearchParams(location.search);
  var forms = Array.from(dialog.querySelectorAll('form'));
  var titles = {
    login: 'تسجيل الدخول', signup: 'إنشاء حساب', recover: 'تعيين أو استعادة كلمة المرور',
    confirm: 'تأكيد البريد', reset: 'كلمة مرور جديدة'
  };
  var confirmation = null;
  var busy = false;

  function inform(text) {
    message.textContent = text;
    message.hidden = !text;
  }

  function show(mode) {
    inform('');
    title.textContent = titles[mode];
    forms.forEach(function (form) { form.hidden = form.id !== mode + '-form'; });
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('form:not([hidden]) input').focus();
  }

  async function continueToSite() {
    if (params.get('next') === 'bot') {
      location.replace('portal.html?next=bot');
      return;
    }
    var view = params.get('view') || '';
    if (/^#\/[a-z0-9/_%.-]{0,240}$/i.test(view) && await api.activeProfile()) {
      location.replace('shafq-app/' + view);
      return;
    }
    location.replace('portal.html');
  }

  async function enter() {
    if (dialog.open || busy) return;
    if (api && api.enabled && api.hasSession()) {
      busy = true;
      try {
        if (await api.verifiedEmailSession()) {
          await continueToSite();
          return;
        }
      } catch (_) {
        // An expired or inaccessible session can be renewed by signing in.
      } finally { busy = false; }
    }
    show('login');
  }

  document.getElementById('continue').addEventListener('click', enter);
  document.getElementById('close-access').addEventListener('click', function () {
    if (!busy) dialog.close();
  });
  dialog.addEventListener('cancel', function (event) { if (busy) event.preventDefault(); });
  window.addEventListener('wheel', function (event) {
    if (event.deltaY > 0 && !event.ctrlKey) enter();
  }, { passive: true });
  var touchY;
  window.addEventListener('touchstart', function (event) {
    touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
  }, { passive: true });
  window.addEventListener('touchend', function (event) {
    if (touchY != null && touchY - event.changedTouches[0].clientY > 35) enter();
  }, { passive: true });
  window.addEventListener('keydown', function (event) {
    if (!dialog.open && !event.defaultPrevented && ['PageDown', 'ArrowDown', 'End'].includes(event.key)) enter();
  });

  dialog.addEventListener('click', function (event) {
    var mode = event.target.dataset.mode;
    if (mode && !busy) show(mode);
  });

  var actions = {
    login: async function (values) {
      await api.signInWithEmail(values.email.trim(), values.password);
      await continueToSite();
    },
    signup: async function (values) {
      if (values.password !== values.confirm) {
        inform('كلمتا المرور غير متطابقتين.');
        return;
      }
      var profile = { full_name: values.name.trim(), phone: values.phone.trim(), nationality: values.nationality.trim() };
      if (!profile.full_name || !profile.phone || !profile.nationality) {
        inform('أكمل معلومات الحساب.');
        return;
      }
      var email = values.email.trim();
      if (await api.signUpWithEmail(email, values.password, profile)) {
        await continueToSite();
        return;
      }
      confirmation = { email: email, type: 'signup' };
      show('confirm');
    },
    recover: async function (values) {
      var email = values.email.trim();
      await api.requestEmailCode(email, false);
      confirmation = { email: email, type: 'email' };
      show('confirm');
    },
    confirm: async function (values) {
      var token = values.code.trim().replace(/[٠-٩۰-۹]/g, function (ch) {
        var digit = ch.charCodeAt(0);
        return String(digit >= 1776 ? digit - 1776 : digit - 1632);
      });
      if (!confirmation || !/^[0-9]{6}$/.test(token)) {
        inform('اكتب رمز التحقق من ٦ أرقام.');
        return;
      }
      await api.verifyEmailCode(confirmation.email, token, confirmation.type);
      if (confirmation.type === 'signup') await continueToSite();
      else show('reset');
    },
    reset: async function (values) {
      await api.setPassword(values.password);
      await continueToSite();
    }
  };

  forms.forEach(function (form) {
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (busy) return;
      if (!api || !api.enabled) { inform('خدمة الدخول غير متاحة حالياً.'); return; }
      var button = form.querySelector('[type=submit]');
      var mode = form.id.slice(0, -5);
      var values = Object.fromEntries(new FormData(form));
      busy = button.disabled = true;
      inform('');
      try {
        await actions[mode](values);
      } catch (error) {
        inform(error.offline ? 'تحقق من اتصالك وحاول مرة ثانية.' :
          mode === 'login' ? 'تعذّر الدخول. تأكد من البريد وكلمة المرور أو عيّن كلمة مرور جديدة.' :
          mode === 'confirm' ? 'الرمز غير صالح أو انتهت صلاحيته.' : 'تعذّر إكمال الطلب. حاول مرة ثانية.');
      } finally {
        busy = button.disabled = false;
      }
    });
  });

  if (params.has('view') || params.get('next') === 'bot') enter();
})();
