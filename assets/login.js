(function () {
  'use strict';

  var api = window.SHAFQ_SERVER;
  var dialog = document.getElementById('access');
  var title = document.getElementById('title');
  var message = document.getElementById('auth-message');
  var forms = Array.from(dialog.querySelectorAll('form'));
  var titles = {
    login: 'تسجيل الدخول', signup: 'إنشاء حساب', recover: 'تعيين أو استعادة كلمة المرور',
    confirm: 'تأكيد البريد', reset: 'كلمة مرور جديدة'
  };
  var confirmation = null;
  var busy = false;
  var continuation;

  var countryField = document.getElementById('phone-country');
  var countryCodes = window.SHAFQ_PHONE_COUNTRIES;
  var countryNames = new Intl.DisplayNames(['ar'], { type: 'region' });
  var phoneLibrary;
  var phoneField = document.getElementById('phone');

  var countries = Object.keys(countryCodes).filter(function (code) { return code !== 'SY'; });
  countries.sort(function (a, b) { return countryNames.of(a).localeCompare(countryNames.of(b), 'ar'); });
  countries.forEach(function (code) {
    var flag = Array.from(code, function (letter) {
      return String.fromCodePoint(127397 + letter.charCodeAt(0));
    }).join('');
    countryField.add(new Option(flag + ' ' + countryNames.of(code) + ' (+' + countryCodes[code] + ')', code));
  });

  countryField.addEventListener('change', function () {
    phoneField.placeholder = countryField.value === 'SY' ? '09XXXXXXXX' : '';
  });

  function loadPhoneLibrary() {
    if (!phoneLibrary) {
      phoneLibrary = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = 'assets/phone-validation.min.js';
        script.onload = function () { resolve(window.libphonenumber); };
        script.onerror = function () {
          phoneLibrary = null;
          script.remove();
          reject(new Error('Phone validation unavailable'));
        };
        document.head.appendChild(script);
      });
    }
    return phoneLibrary;
  }

  function inform(text) {
    message.textContent = text;
    message.hidden = !text;
  }

  function show(mode) {
    inform('');
    title.textContent = titles[mode];
    forms.forEach(function (form) { form.hidden = form.id !== mode + '-form'; });
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('form:not([hidden]) input').focus({ preventScroll: true });
  }

  async function finishSignIn() {
    var user = await api.verifiedSiteUser();
    if (!user) throw new Error('Unverified session');
    document.getElementById('close-access').hidden = false;
    dialog.close();
    var next = continuation;
    continuation = null;
    document.dispatchEvent(new CustomEvent('shafq:signin', { detail: user }));
    if (next) next();
  }

  window.SHAFQ_LOGIN = {
    open: function (next, team) {
      if (dialog.open) return;
      continuation = next;
      document.getElementById('legacy-team-login').hidden = !team;
      show('login');
    }
  };

  document.getElementById('close-access').addEventListener('click', function () {
    if (!busy) dialog.close();
  });
  dialog.addEventListener('cancel', function (event) { if (busy || !document.getElementById('reset-form').hidden) event.preventDefault(); });
  dialog.addEventListener('close', function () {
    if (!dialog.open) confirmation = null;
  });

  dialog.addEventListener('click', function (event) {
    var mode = event.target.dataset.mode;
    if (mode && !busy) {
      if (mode === 'signup') document.getElementById('new-email').value = document.getElementById('email').value;
      show(mode);
    }
  });

  var actions = {
    login: async function (values) {
      await api.signInWithEmail(values.email.trim(), values.password);
      await finishSignIn();
    },
    signup: async function (values) {
      if (values.password !== values.confirm) {
        inform('كلمتا المرور غير متطابقتين.');
        return;
      }
      var name = values.name.trim();
      var profession = values.profession.trim();
      var phones = await loadPhoneLibrary();
      var parsed = phones.parsePhoneNumberFromString(values.phone.trim(), { defaultCountry: values.country, extract: false });
      if (!parsed || !parsed.isPossible() || parsed.countryCallingCode !== String(countryCodes[values.country])) {
        inform('تأكد من رقم الموبايل ومفتاح البلد.');
        phoneField.focus();
        return;
      }
      if (!name || !profession) {
        inform('أكمل الاسم والمهنة.');
        return;
      }
      var profile = {
        full_name: name,
        phone: parsed.number,
        country_code: values.country,
        profession: profession,
        contact_handle: values.handle.trim()
      };
      var email = values.email.trim();
      if (await api.signUpWithEmail(email, values.password, profile)) {
        await finishSignIn();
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
      if (confirmation.type === 'signup') await finishSignIn();
      else {
        show('reset');
        document.getElementById('close-access').hidden = true;
      }
    },
    reset: async function (values) {
      await api.setPassword(values.password);
      await finishSignIn();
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

})();
