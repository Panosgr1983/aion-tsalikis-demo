/* ΤΟΥΝΤΑΣ – ΨΩΦΙΜΗΣ · demo interactions
   slider (auto 6.5s, pause on hover/focus, swipe, reduced-motion),
   mobile nav, gallery lightbox με keyboard */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= MOBILE NAV ================= */
  var burger = document.querySelector('.menu');
  var nav = document.getElementById('mainnav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      burger.textContent = open ? '×' : '☰';
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        burger.textContent = '☰';
      }
    });
  }

  /* ================= HERO SLIDER ================= */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.dots button'));
  var prevBtn = document.querySelector('.slider-nav.prev');
  var nextBtn = document.querySelector('.slider-nav.next');
  var heroEl = document.querySelector('.hero');
  var idx = 0;
  var timer = null;
  var INTERVAL = 6500;
  var paused = false;

  function show(n, userAction) {
    if (!slides.length) return;
    idx = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) {
      s.classList.toggle('is-active', i === idx);
      s.setAttribute('aria-hidden', i === idx ? 'false' : 'true');
    });
    dots.forEach(function (d, i) {
      d.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });
    if (userAction) restart();
  }

  function next() { show(idx + 1); }
  function prev() { show(idx - 1); }

  function start() {
    if (reduceMotion || paused) return;
    stop();
    timer = setInterval(next, INTERVAL);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  function restart() { stop(); start(); }

  if (prevBtn) prevBtn.addEventListener('click', function () { prev(); restart(); });
  if (nextBtn) nextBtn.addEventListener('click', function () { next(); restart(); });
  dots.forEach(function (d, i) {
    d.addEventListener('click', function () { show(i, true); });
  });

  // pause on hover / focus (accessibility)
  if (heroEl) {
    heroEl.addEventListener('mouseenter', function () { paused = true; stop(); });
    heroEl.addEventListener('mouseleave', function () { paused = false; start(); });
    heroEl.addEventListener('focusin', function () { paused = true; stop(); });
    heroEl.addEventListener('focusout', function () { paused = false; start(); });
  }

  // keyboard
  document.addEventListener('keydown', function (e) {
    if (lightbox && !lightbox.hidden) return; // το lightbox χειρίζεται δικά του
    if (!heroEl) return;
    var r = heroEl.getBoundingClientRect();
    var visible = r.bottom > 80 && r.top < window.innerHeight * 0.7;
    if (!visible) return;
    if (e.key === 'ArrowRight') { next(); restart(); }
    if (e.key === 'ArrowLeft') { prev(); restart(); }
  });

  // swipe
  var startX = 0, startY = 0, tracking = false;
  if (heroEl) {
    heroEl.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });
    heroEl.addEventListener('touchend', function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) next(); else prev();
        restart();
      }
    }, { passive: true });
  }

  show(0);
  start();

  /* ================= LIGHTBOX ================= */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbClose = document.querySelector('.lb-close');
  var lbPrev = document.querySelector('.lb-prev');
  var lbNext = document.querySelector('.lb-next');
  var galFigures = Array.prototype.slice.call(document.querySelectorAll('.gallery figure'));
  var lbIndex = 0;

  function openLb(i) {
    if (!lightbox || !lbImg || !galFigures.length) return;
    lbIndex = (i + galFigures.length) % galFigures.length;
    var img = galFigures[lbIndex].querySelector('img');
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }
  function closeLb() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (galFigures[lbIndex]) {
      var img = galFigures[lbIndex].querySelector('img');
      img.setAttribute('tabindex', '-1');
      galFigures[lbIndex].focus && galFigures[lbIndex].querySelector('img').focus();
    }
  }
  function lbStep(d) { openLb(lbIndex + d); }

  galFigures.forEach(function (fig, i) {
    fig.setAttribute('tabindex', '0');
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label', 'Μεγέθυνση: ' + (fig.querySelector('figcaption') || {}).textContent);
    fig.addEventListener('click', function () { openLb(i); });
    fig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); }
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLb);
  if (lbPrev) lbPrev.addEventListener('click', function () { lbStep(-1); });
  if (lbNext) lbNext.addEventListener('click', function () { lbStep(1); });
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') lbStep(1);
      if (e.key === 'ArrowLeft') lbStep(-1);
    });
  }

  /* ================= MOBILE CALL BAR (inject) ================= */
  if (!document.querySelector('.callbar')) {
    var bar = document.createElement('a');
    bar.className = 'callbar';
    bar.href = 'tel:+302106616250';
    bar.textContent = '📞 Καλέστε 210 661 6250';
    document.body.appendChild(bar);
  }
})();
