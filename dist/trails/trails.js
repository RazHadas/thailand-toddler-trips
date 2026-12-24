'use strict';
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var headings = Array.prototype.slice.call(document.querySelectorAll('h2'));
  var state = { region: 'all', doc: 'all', fit: 'all', drive: 'all' };
  var original = cards.map(function (c) { return { el: c, parent: c.parentNode, next: c.nextSibling }; });
  var q = document.getElementById('q');
  var sort = document.getElementById('sort');
  var count = document.getElementById('count');

  function matches(c) {
    if (state.region !== 'all' && c.dataset.region !== state.region) return false;
    if (state.doc !== 'all' && c.dataset.doc !== state.doc) return false;
    if (state.fit !== 'all' && c.dataset.fit !== state.fit) return false;
    var d = parseInt(c.dataset.drive, 10);
    if (state.drive === '15' && !(d <= 15)) return false;
    if (state.drive === '45' && !(d <= 45)) return false;
    if (state.drive === 'far' && !(d > 45 && d < 9999)) return false;
    var term = q.value.trim().toLowerCase();
    if (term && c.dataset.search.indexOf(term) === -1) return false;
    return true;
  }

  function apply() {
    var visible = 0;
    cards.forEach(function (c) {
      var show = matches(c);
      c.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    headings.forEach(function (h) {
      var el = h.nextElementSibling, any = false;
      while (el && el.tagName !== 'H2') {
        if (el.classList.contains('card') && el.style.display !== 'none') any = true;
        el = el.nextElementSibling;
      }
      h.style.display = any ? '' : 'none';
    });
    if (count) count.textContent = count.dataset.template.replace('{n}', visible);
    document.dispatchEvent(new Event('trails-filtered'));
  }

  function resort() {
    if (sort.value === 'default') {
      original.forEach(function (o) { o.parent.insertBefore(o.el, o.next); });
    } else {
      var sorted = cards.slice().sort(function (a, b) {
        if (sort.value === 'distance') return parseInt(a.dataset.drive, 10) - parseInt(b.dataset.drive, 10);
        return a.dataset.name < b.dataset.name ? -1 : 1;
      });
      var host = original[0].parent;
      sorted.forEach(function (c) { host.appendChild(c); });
      headings.forEach(function (h) { h.style.display = 'none'; });
    }
    apply();
    if (sort.value !== 'default') headings.forEach(function (h) { h.style.display = 'none'; });
  }

  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      state[chip.dataset.group] = chip.dataset.value;
      document.querySelectorAll('.chip[data-group="' + chip.dataset.group + '"]').forEach(function (c) {
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      apply();
    });
  });
  q.addEventListener('input', apply);
  sort.addEventListener('change', resort);
  apply();
})();
