/* ============================================================
   BYTEC SECURITY — Interacciones compartidas
   ============================================================ */
(function () {
  'use strict';

  var WA_NUMBER = '56992947511';

  /* ---------- Navbar solidify ---------- */
  var nav = document.querySelector('.nav');
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 28) nav.classList.add('is-solid');
    else nav.classList.remove('is-solid');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  var burger = document.querySelector('.nav-burger');
  var menu = document.querySelector('.mobile-menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      menu.classList.toggle('open');
      burger.classList.toggle('is-x');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { menu.classList.remove('open'); burger.classList.remove('is-x'); });
    });
  }

  /* ---------- Salvaguarda de compositor congelado ----------
     En algunos previsualizadores los timers JS corren pero el compositor CSS
     está congelado: una transición desde opacity:0 quedaría atrapada en 0.
     Detectamos si los frames avanzan; si no, mostramos todo al instante. */
  function snapAllVisible() {
    document.querySelectorAll('.hero-anim, .reveal, .rv-group').forEach(function (el) {
      el.style.transition = 'none';
      el.classList.add('in');
    });
  }
  var framesAdvancing = false;
  requestAnimationFrame(function () { framesAdvancing = true; });
  setTimeout(function () { if (!framesAdvancing) snapAllVisible(); }, 500);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') snapAllVisible(); });

  /* ---------- Scroll reveal ---------- */
  // Si el documento está oculto, mostramos sin transición (evita quedar atrapado en opacity:0)
  function reveal(el) {
    if (document.visibilityState === 'hidden') { el.style.transition = 'none'; }
    el.classList.add('in');
  }
  var reveals = document.querySelectorAll('.reveal, .rv-group');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Contadores ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    var dur = 1600, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = dec ? val.toFixed(dec) : Math.round(val).toLocaleString('es-CL');
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = dec ? target.toFixed(dec) : target.toLocaleString('es-CL');
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- Parallax suavizado (lerp) ---------- */
  var parallaxEls = document.querySelectorAll('[data-parallax]');
  if (parallaxEls.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var states = [];
    parallaxEls.forEach(function (el) { states.push({ el: el, cur: 0, tgt: 0, speed: parseFloat(el.getAttribute('data-parallax')) || 0.15 }); });
    var raf = null;
    function computeTargets() {
      var vh = window.innerHeight;
      states.forEach(function (s) {
        var rect = s.el.getBoundingClientRect();
        var center = rect.top + rect.height / 2;
        s.tgt = -((center - vh / 2) * s.speed);
      });
    }
    function tick() {
      var moving = false;
      states.forEach(function (s) {
        s.cur += (s.tgt - s.cur) * 0.085;             // suavizado
        if (Math.abs(s.tgt - s.cur) > 0.1) moving = true;
        s.el.style.transform = 'translate3d(0,' + s.cur.toFixed(2) + 'px,0)';
      });
      if (moving) { raf = requestAnimationFrame(tick); } else { raf = null; }
    }
    function kick() { computeTargets(); if (!raf) raf = requestAnimationFrame(tick); }
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    computeTargets(); states.forEach(function (s) { s.cur = s.tgt; }); tick();
  }

  /* ---------- WhatsApp form ---------- */
  function buildWa(msg) { return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg); }
  var form = document.querySelector('#contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var msg = '*Nueva solicitud — BYTEC SECURITY*\n\n'
        + '👤 Nombre: ' + (d.get('nombre') || '-') + '\n'
        + '🏢 Empresa: ' + (d.get('empresa') || '-') + '\n'
        + '✉️ Correo: ' + (d.get('correo') || '-') + '\n'
        + '📞 Teléfono: ' + (d.get('telefono') || '-') + '\n'
        + '🔧 Servicio: ' + (d.get('servicio') || '-') + '\n\n'
        + '📝 Mensaje:\n' + (d.get('mensaje') || '-');
      window.open(buildWa(msg), '_blank');
    });
  }
  // Botones genéricos que abren WhatsApp con mensaje predefinido
  document.querySelectorAll('[data-wa]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (b.tagName === 'A') return; // los <a> ya tienen href
      e.preventDefault();
      window.open(buildWa(b.getAttribute('data-wa')), '_blank');
    });
  });

  /* ---------- Galería: filtros + lightbox ---------- */
  var gallery = document.querySelector('.gallery');
  if (gallery) {
    var filters = document.querySelectorAll('.gal-filter');
    var items = gallery.querySelectorAll('.gal-item');
    filters.forEach(function (f) {
      f.addEventListener('click', function () {
        filters.forEach(function (x) { x.classList.remove('active'); });
        f.classList.add('active');
        var cat = f.getAttribute('data-cat');
        items.forEach(function (it) {
          var show = cat === 'all' || it.getAttribute('data-cat') === cat;
          it.style.display = show ? '' : 'none';
        });
      });
    });

    // Lightbox
    var lb = document.querySelector('#lightbox');
    if (lb) {
      var lbCap = lb.querySelector('.lb-cap');
      var lbStage = lb.querySelector('.lb-stage');
      items.forEach(function (it) {
        it.addEventListener('click', function () {
          var clone = it.querySelector('.gal-media').cloneNode(true);
          lbStage.innerHTML = '';
          lbStage.appendChild(clone);
          lbCap.textContent = it.getAttribute('data-title') || '';
          lb.classList.add('open');
          document.body.style.overflow = 'hidden';
        });
      });
      function closeLb() { lb.classList.remove('open'); document.body.style.overflow = ''; }
      lb.querySelector('.lb-close').addEventListener('click', closeLb);
      lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });
    }
  }

  /* ---------- Año footer ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Reloj en vivo de la consola CCTV ---------- */
  var cctvClock = document.getElementById('cctv-clock');
  if (cctvClock) {
    var tickClock = function () {
      var d = new Date();
      var p = function (n) { return (n < 10 ? '0' : '') + n; };
      cctvClock.textContent = 'CAM 01 · ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
    };
    tickClock();
    setInterval(tickClock, 1000);
  }

  /* ---------- Carga de página + barra de progreso + transición ---------- */
  function revealHero() {
    var hidden = document.visibilityState === 'hidden';
    document.querySelectorAll('.hero-anim').forEach(function (el) {
      if (hidden) el.style.transition = 'none';
      el.classList.add('in');
    });
  }
  function markLoaded() { document.body.classList.add('loaded'); revealHero(); }
  if (document.readyState === 'complete') markLoaded();
  else window.addEventListener('load', markLoaded);
  // arranque temprano (no esperar a todas las imágenes) + salvaguarda
  setTimeout(revealHero, 120);
  setTimeout(markLoaded, 1400);

  // Barra de progreso de scroll
  var prog = document.createElement('div');
  prog.className = 'scroll-prog';
  document.body.appendChild(prog);
  // Overlay de transición
  var fade = document.createElement('div');
  fade.className = 'page-fade';
  document.body.appendChild(fade);

  var progTick = false;
  function updateProg() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? (window.scrollY / h) * 100 : 0;
    prog.style.width = p + '%';
    progTick = false;
  }
  window.addEventListener('scroll', function () { if (!progTick) { requestAnimationFrame(updateProg); progTick = true; } }, { passive: true });
  updateProg();

  // Transición suave al navegar entre páginas internas
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      // solo enlaces internos .html del mismo origen
      if (/^[^#?:]+\.html(\?.*)?$/.test(href) && !/^https?:/i.test(href)) {
        var url = a.href;
        if (url === location.href) return;
        e.preventDefault();
        document.body.classList.add('leaving');
        setTimeout(function () { window.location.href = url; }, 380);
      }
    });
    // al volver con el botón atrás, limpiar overlay
    window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });
  }
})();

/* ---------- Cargar panel de administración (todas las páginas) ---------- */
(function () {
  if (document.getElementById('admin-css')) return;
  var l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = 'styles/admin.css'; l.id = 'admin-css';
  document.head.appendChild(l);
  var s = document.createElement('script');
  s.src = 'scripts/admin.js';
  document.body.appendChild(s);
})();
