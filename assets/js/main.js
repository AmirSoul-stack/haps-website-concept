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
  // Links like .../arrival/?src=instagram fill the hidden "src" field (blank if absent).
  document.querySelectorAll('input[name="src"]').forEach(function (el) {
    el.value = params.get('src') || '';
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
    // Pages with their own hidden "page" field (arrival, new-owner) keep that value.
    if (!data.get('page')) data.set('page', window.location.pathname);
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

// ---------- Motion layer ----------
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero video: only on larger screens and when motion is welcome; fades in once it is actually playing.
  document.querySelectorAll('video.hero-video').forEach(function (v) {
    if (reduce || window.innerWidth <= 760) { v.remove(); return; }
    v.querySelectorAll('source[data-src]').forEach(function (s) {
      if (!s.media || window.matchMedia(s.media).matches) s.src = s.dataset.src;
    });
    v.load();
    v.addEventListener('playing', function () { v.classList.add('playing'); });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  });

  // Scroll reveals: content is visible by default; hidden only after we know the observer works.
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('main .section h2, main .section .lead, main .pillar, main .step, main .card, main .season, main .area, main .pain, main .vcard, main .report, main .split-media, main .founder, main .service-block, main .quotes, main .lead-card');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; // already on screen: never hide it
      el.classList.add('reveal');
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      if (sib > 0 && sib < 4) el.classList.add('reveal-d' + sib);
      io.observe(el);
    });
    document.documentElement.classList.add('motion');
  }

  // Rotating testimonials
  document.querySelectorAll('.quotes').forEach(function (box) {
    var quotes = box.querySelectorAll('.quote');
    var dots = box.parentElement.querySelectorAll('.quote-dots button');
    var i = 0, timer;
    function show(n) {
      i = (n + quotes.length) % quotes.length;
      quotes.forEach(function (q, k) { q.classList.toggle('active', k === i); q.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    }
    function start() { if (!reduce) timer = setInterval(function () { show(i + 1); }, 7000); }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { clearInterval(timer); show(k); start(); }); });
    box.addEventListener('mouseenter', function () { clearInterval(timer); });
    box.addEventListener('mouseleave', function () { clearInterval(timer); start(); });
    show(0); start();
  });

  // Tap-to-play YouTube: nothing loads from YouTube until the visitor asks for it.
  document.querySelectorAll('[data-yt]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.classList.contains('loaded')) return;
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + btn.dataset.yt + '?autoplay=1&playsinline=1&rel=0&modestbranding=1';
      f.title = btn.getAttribute('aria-label') || 'Video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      var holder = document.createElement('div');
      holder.className = btn.className + ' loaded';
      holder.appendChild(f);
      btn.replaceWith(holder);
    });
  });
})();
