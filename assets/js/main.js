// HAPS website concept — mobile menu and concept contact form.
(function () {
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Concept form: checks the two required fields, then shows a thank-you. Nothing is sent.
  var box = document.getElementById('consult');
  if (box) {
    var form = box.querySelector('form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['f-name', 'f-email'].forEach(function (id) {
        var el = document.getElementById(id);
        var valid = el.value.trim() !== '' && (id !== 'f-email' || /.+@.+\..+/.test(el.value));
        el.setAttribute('aria-invalid', valid ? 'false' : 'true');
        el.style.borderColor = valid ? '' : '#D45917';
        if (!valid && ok) { el.focus(); ok = false; }
      });
      if (!ok) return;
      box.classList.add('sent');
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
})();
