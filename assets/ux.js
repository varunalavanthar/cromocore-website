(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Accessible tabs: capability explorer and workflow stepper.
  document.querySelectorAll('[data-tabs]').forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      var i = tabs.indexOf(tab);
      root.style.setProperty('--progress', tabs.length > 1 ? i / (tabs.length - 1) : 0);
      if (focus) tab.focus();
      if (tab.scrollIntoView && root.classList.contains('stepper')) {
        tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') next = tabs[0];
        if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
    var initial = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    if (initial) {
      tabs.forEach(function (t) {
        var on = t === initial;
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      root.style.setProperty('--progress', tabs.indexOf(initial) / Math.max(tabs.length - 1, 1));
    }
  });

  // Copy email fallback.
  var toast = document.querySelector('.toast');
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(say.t);
    say.t = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }
  document.querySelectorAll('.copy-email').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy');
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = value; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        say(ok ? 'Copied ' + value : 'Email us at ' + value);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(function () { say('Copied ' + value); }, fallback);
      } else { fallback(); }
    });
  });

  // Hero run card: step through the illustrative run.
  var steps = Array.prototype.slice.call(document.querySelectorAll('.run-steps li'));
  if (steps.length && !reduce) {
    var labels = [['Connected', 'Connecting'], ['Profiled', 'Profiling'], ['Approved', 'In review'], ['Validated', 'Validating'], ['Loaded', 'Loading'], ['Signed off', 'Awaiting sign-off']];
    var active = 4;
    function paint() {
      steps.forEach(function (li, i) {
        var pill = li.querySelector('.pill');
        li.classList.toggle('is-active', i === active);
        li.classList.toggle('is-pending', i > active);
        pill.className = 'pill ' + (i < active ? 'pill-ok' : i === active ? 'pill-run' : 'pill-wait');
        pill.textContent = i < active ? labels[i][0] : i === active ? labels[i][1] : (i === 5 ? 'Awaiting sign-off' : 'Queued');
      });
    }
    var timer = null;
    function tick() { active = (active + 1) % steps.length; paint(); }
    function start() { if (!timer) timer = setInterval(tick, 2400); }
    function stop() { clearInterval(timer); timer = null; }
    var card = document.querySelector('.run-card');
    card.addEventListener('mouseenter', stop);
    card.addEventListener('mouseleave', start);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    start();
  }

  // Sticky header state and active section in nav.
  var header = document.querySelector('.shift-home header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var links = Array.prototype.slice.call(document.querySelectorAll('.primary a[href^="#"]'));
  if ('IntersectionObserver' in window && links.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            var on = a.getAttribute('href') === '#' + en.target.id;
            a.classList.toggle('current', on);
            if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) io.observe(s); });
  }
})();
