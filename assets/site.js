(function () {
  var year = document.getElementById('y');
  if (year) year.textContent = new Date().getFullYear();

  var c = document.getElementById('sky');
  if (!c) return;
  var x = c.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var paused = reduce;
  var w, h, dpr, stars = [], shooting = null, frame = null;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    c.width = w * dpr; c.height = h * dpr;
    c.style.width = w + 'px'; c.style.height = h + 'px';
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round((w * h) / 2600);
    stars = [];
    for (var i = 0; i < n; i++) {
      var depth = Math.random();
      stars.push({
        x: Math.random() * w, y: Math.random() * h,
        r: depth * 1.25 + 0.2,
        a: depth * 0.7 + 0.15,
        s: depth * 0.06 + 0.01,
        t: Math.random() * Math.PI * 2,
        tw: Math.random() * 0.02 + 0.005
      });
    }
  }

  function draw() {
    x.clearRect(0, 0, w, h);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      if (!paused) {
        s.x -= s.s; s.t += s.tw;
        if (s.x < -2) { s.x = w + 2; s.y = Math.random() * h; }
      }
      var alpha = s.a * (0.75 + 0.25 * Math.sin(s.t));
      x.beginPath();
      x.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      x.fillStyle = 'rgba(225,232,255,' + alpha + ')';
      x.fill();
    }

    if (!paused) {
      if (!shooting && Math.random() < 0.003) {
        shooting = { x: Math.random() * w * 0.7 + w * 0.3, y: Math.random() * h * 0.4, l: 0, life: 1 };
      }
      if (shooting) {
        shooting.x -= 7; shooting.y += 3; shooting.l = Math.min(shooting.l + 10, 140); shooting.life -= 0.015;
        var g = x.createLinearGradient(shooting.x, shooting.y, shooting.x + shooting.l, shooting.y - shooting.l * 0.43);
        g.addColorStop(0, 'rgba(220,230,255,' + Math.max(shooting.life, 0) + ')');
        g.addColorStop(1, 'rgba(220,230,255,0)');
        x.strokeStyle = g; x.lineWidth = 1.2;
        x.beginPath(); x.moveTo(shooting.x, shooting.y);
        x.lineTo(shooting.x + shooting.l, shooting.y - shooting.l * 0.43); x.stroke();
        if (shooting.life <= 0) shooting = null;
      }
      frame = requestAnimationFrame(draw);
    }
  }

  // WCAG 2.2.2: visible control to pause the moving background
  var toggle = document.getElementById('motion');
  if (toggle) {
    toggle.addEventListener('click', function () {
      paused = !paused;
      shooting = null;
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.textContent = paused ? 'Play motion' : 'Pause motion';
      document.body.classList.toggle('paused', paused);
      if (frame) { cancelAnimationFrame(frame); frame = null; }
      draw();
    });
  }

  window.addEventListener('resize', function () { resize(); if (paused) draw(); });
  resize(); draw();
})();
