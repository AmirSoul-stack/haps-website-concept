// HAPS website concept — menu, lead forms, referral capture.
// Concept mode: forms check the required fields and show a thank-you. Nothing is sent.
// To go live, replace the marked line in handleSubmit with a POST to the chosen form service.
(function () {
  // Google Apps Script web app that writes leads to the "HAPS Website Leads" sheet.
  // Empty = concept mode (nothing is sent).
  var FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwyQvNeqIDHYfoHoWhpixxXDyp8ggM2_wRPlEUd_lR4iz44-U_aYyuC8Pgd0I7_mg0SGQ/exec';

  // ---------- Mobile menu ----------
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // ---------- Referral capture ----------
  // Links like .../consultation/?ref=jane-smith or ?utm_source=instagram fill the
  // hidden "source" field, and "ref" also pre-fills "Who referred you?".
  var params = new URLSearchParams(window.location.search);
  var ref = params.get('ref');
  var source = [params.get('utm_source'), params.get('utm_campaign'), ref ? 'ref:' + ref : null]
    .filter(Boolean).join(' | ');
  document.querySelectorAll('input[name="source"]').forEach(function (el) {
    el.value = source || (document.body.dataset.page || 'site');
  });
  if (ref) {
    document.querySelectorAll('input[name="referral"]').forEach(function (el) {
      if (!el.value) el.value = ref.replace(/[-_]+/g, ' ');
    });
  }

  // ---------- Form validation + thank-you ----------
  function mark(el, ok) {
    if (!el) return;
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    el.style.borderColor = ok ? '' : '#B4460F';
  }

  function handleSubmit(box, form, e) {
    e.preventDefault();
    var name = form.querySelector('[name="name"]');
    var email = form.querySelector('[name="email"]');
    var phone = form.querySelector('[name="phone"]');
    var hint = form.querySelector('.form-error');
    var nameOk = name.value.trim() !== '';
    var emailVal = email ? email.value.trim() : '';
    var phoneVal = phone ? phone.value.trim() : '';
    var emailOk = emailVal === '' || /.+@.+\..+/.test(emailVal);
    // Lead forms: a name plus one way to reach the owner. Contact page form: name plus email.
    var needEmail = form.hasAttribute('data-require-email');
    var reachOk = needEmail ? (emailVal !== '' && emailOk) : ((emailVal !== '' || phoneVal !== '') && emailOk);
    mark(name, nameOk);
    mark(email, needEmail ? reachOk : emailOk && reachOk);
    if (!needEmail) mark(phone, reachOk);
    if (!nameOk || !reachOk) {
      if (hint) hint.hidden = false;
      (!nameOk ? name : (email || phone)).focus();
      return;
    }
    if (hint) hint.hidden = true;

    var btn = form.querySelector('button[type="submit"]');
    function done() {
      box.classList.add('sent');
      var thanks = box.querySelector('.thanks');
      if (thanks) { thanks.setAttribute('tabindex', '-1'); thanks.focus(); }
    }
    if (!FORM_ENDPOINT) { done(); return; } // concept mode

    var data = new URLSearchParams(new FormData(form));
    data.set('page', window.location.pathname);
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
    // Apps Script does not return CORS headers, so the response is opaque; a network error is the only failure we can see.
    fetch(FORM_ENDPOINT, { method: 'POST', mode: 'no-cors', body: data })
      .then(done)
      .catch(function () {
        if (btn) { btn.disabled = false; btn.textContent = 'Try again'; }
        if (hint) { hint.hidden = false; hint.textContent = 'Something went wrong. Please call us at (970) 379-1147.'; }
      });
  }

  document.querySelectorAll('.js-lead').forEach(function (box) {
    var form = box.querySelector('form');
    if (form) form.addEventListener('submit', function (e) { handleSubmit(box, form, e); });
  });
})();
