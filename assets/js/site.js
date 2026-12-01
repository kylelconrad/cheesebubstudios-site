(function () {
  document.documentElement.classList.add('js');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  }

  // Mobile menu
  var nav = $('.nav'), toggle = $('.nav__toggle');
  if (nav && toggle) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('nav--open');
      toggle.setAttribute('aria-expanded', open);
    });
  }

  // Links that don't exist yet (Steam page, Discord invite)
  $$('[data-soon]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); toast(a.dataset.soon); });
  });
  $$('form.signup').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); toast('Email sign-ups open soon. Until then, the Discord is the place.'); });
  });

  // ---------- The file Atlas keeps on you ----------
  var file = $('#the-file');
  if (file) {
    var tabs = $$('[role="tab"]', file);
    var panels = $$('[role="tabpanel"]', file);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
        if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });

    var titles = { he: 'Mr.', she: 'Ms.', they: 'Mx.' };
    var subj = { he: 'he', she: 'she', they: 'they' };

    // You: name + pronouns feed the Suit's line; look switches the photo
    var nameIn = $('#mc-name'), line = $('#suit-line');
    function mcLine() {
      var p = ($('input[name="mc-pronouns"]:checked', file) || {}).value || 'they';
      var n = (nameIn.value || '').trim();
      line.textContent = '“Atlas knows a lot about you, ' + titles[p] + ' ' + (n || '—') + '.”';
    }
    nameIn.addEventListener('input', mcLine);
    $$('input[name="mc-pronouns"]', file).forEach(function (r) { r.addEventListener('change', mcLine); });
    mcLine();
    var photo = $('#mc-photo');
    $$('input[name="mc-look"]', file).forEach(function (r) {
      r.addEventListener('change', function () {
        photo.src = r.dataset.src; photo.alt = r.dataset.alt;
      });
    });

    // Victor / Victoria, August / Augusta
    $$('[data-person]', file).forEach(function (panel) {
      var forms = JSON.parse(panel.dataset.forms);
      function update() {
        var g = ($('input[data-role="form"]:checked', panel) || {}).value || 'm';
        var p = ($('input[data-role="pronouns"]:checked', panel) || {}).value || 'he';
        $$('[data-name]', panel).forEach(function (el) { el.textContent = forms[g]; });
        var tab = $('[aria-controls="' + panel.id + '"]', file);
        if (tab) tab.textContent = forms[g];
        $$('[data-pro]', panel).forEach(function (el) { el.textContent = subj[p]; });
        $$('[data-pro-verb]', panel).forEach(function (el) {
          var v = el.dataset.proVerb.split('|'); el.textContent = p === 'they' ? v[1] : v[0];
        });
      }
      $$('input', panel).forEach(function (r) { r.addEventListener('change', update); });
      update();
    });
  }

  // ---------- Gallery lightbox ----------
  var box = $('#lightbox');
  if (box) {
    var items = $$('.g-item');
    var cur = 0;
    var img = $('#lb-img'), title = $('#lb-title'), note = $('#lb-note'), count = $('#lb-count'), dl = $('#lb-download');
    function show(i) {
      cur = (i + items.length) % items.length;
      var it = items[cur];
      img.src = it.dataset.full; img.alt = it.dataset.title;
      title.textContent = it.dataset.title; note.textContent = it.dataset.note;
      count.textContent = it.dataset.group + ', ' + (cur + 1) + ' of ' + items.length;
      dl.href = it.dataset.full;
    }
    items.forEach(function (it, i) {
      it.addEventListener('click', function () { show(i); box.showModal(); });
    });
    $('#lb-prev').addEventListener('click', function () { show(cur - 1); });
    $('#lb-next').addEventListener('click', function () { show(cur + 1); });
    $('#lb-close').addEventListener('click', function () { box.close(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('lightbox__stage')) box.close(); });
    box.addEventListener('close', function () { items[cur].focus(); });
  }

  // ---------- Dev diary filter ----------
  var filter = $('#diary-filter');
  if (filter) {
    var rows = $$('[data-topic]', $('#diary-list'));
    $$('button', filter).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', filter).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        var t = b.dataset.filter;
        rows.forEach(function (r) { r.hidden = !(t === 'All' || r.dataset.topic === t); });
      });
    });
  }

  // ---------- Copy link ----------
  var cp = $('#copy-link');
  if (cp) cp.addEventListener('click', function () {
    var done = function () { toast('Link copied'); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done();
  });
})();
