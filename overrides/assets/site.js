/* YR Watches — new design, from Younes's Muse prototype */
(function () {
  var head = document.querySelector('.site-head');
  function onScrollHead() {
    if (!head) return;
    if (window.scrollY > 40) head.classList.add('scrolled');
    else head.classList.remove('scrolled');
  }
  onScrollHead();
  window.addEventListener('scroll', onScrollHead, { passive: true });

  /* ---------- hero scroll sequence ---------- */
  var hero = document.querySelector('.hero');
  if (hero) {
    var plates = [].slice.call(document.querySelectorAll('.plate'));
    var stages = [].slice.call(document.querySelectorAll('.stage'));
    var dots = [].slice.call(document.querySelectorAll('.rail button'));
    var hint = document.querySelector('.hint');
    var curF = -1, curS = -1;

    plates.forEach(function (p) { p.style.opacity = 0; var i = new Image(); i.src = p.dataset.src; });

    var stack = document.querySelector('.plates');
    var has3d = !!document.querySelector('.stage3d canvas, .stage3d');
    // continuous blend: every plate's opacity falls off linearly from the playhead,
    // so adjacent stills dissolve into each other instead of stepping.
    function frame(p) {
      if (has3d) return;
      var pos = p * (plates.length - 1);
      if (Math.abs(pos - curF) < 0.004) return;
      curF = pos;
      for (var i = 0; i < plates.length; i++) {
        var d = Math.abs(i - pos);
        var o = d >= 1 ? 0 : 1 - d;
        plates[i].style.opacity = o.toFixed(3);
        plates[i].classList.toggle('on', o > 0.5);
      }
      if (stack) {
        // continuous camera drift on top of the dissolve
        var s = 1.07 + p * 0.15;
        var r = -3.5 + p * 7;
        var ty = -p * 2.2;
        stack.style.transform = 'scale(' + s.toFixed(4) + ') rotate(' + r.toFixed(2) + 'deg) translateY(' + ty.toFixed(2) + '%)';
      }
    }
    function stage(p) {
      var idx = Math.min(stages.length - 1, Math.round(p * (stages.length - 1)));
      if (idx === curS) return;
      curS = idx;
      stages.forEach(function (s, i) { s.classList.toggle('on', i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle('on', i === idx); });
    }
    var ticking = false;
    function update() {
      ticking = false;
      var total = hero.offsetHeight - window.innerHeight;
      var p = total > 0 ? (window.scrollY - hero.offsetTop) / total : 0;
      p = Math.min(1, Math.max(0, p));
      frame(p);
      stage(p);
      if (hint) hint.classList.toggle('off', p > 0.02);
    }
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () {
        var total = hero.offsetHeight - window.innerHeight;
        var p = stages.length > 1 ? i / (stages.length - 1) : 0;
        window.scrollTo({ top: hero.offsetTop + total * p, behavior: 'smooth' });
      });
    });
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- news filters ---------- */
  var filters = document.querySelector('.filters');
  if (filters) {
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      filters.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      var cat = b.dataset.cat;
      document.querySelectorAll('.list .row').forEach(function (r) {
        r.style.display = (cat === '*' || r.dataset.cat === cat) ? '' : 'none';
      });
    });
  }

  /* ---------- cookie bar ---------- */
  var bar = document.querySelector('.cookie');
  if (bar) {
    try {
      if (!localStorage.getItem('yr-cookie')) setTimeout(function () { bar.classList.add('show'); }, 1200);
    } catch (e) { }
    bar.addEventListener('click', function (e) {
      if (e.target.tagName !== 'BUTTON') return;
      try { localStorage.setItem('yr-cookie', '1'); } catch (err) { }
      bar.classList.remove('show');
    });
  }

  /* ---------- copy link ---------- */
  var copyBtn = document.querySelector('[data-copy]');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var t = copyBtn.dataset.copy;
      if (navigator.clipboard) navigator.clipboard.writeText(t);
      copyBtn.textContent = copyBtn.dataset.done || 'Copied';
    });
  }
})();
