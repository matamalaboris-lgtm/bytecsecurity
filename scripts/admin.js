/* ============================================================
   BYTEC SECURITY — Panel de administración (demo, lado cliente)
   ------------------------------------------------------------
   Permite, tras ingresar una clave, editar textos e imágenes.
   Los cambios se guardan en localStorage de ESTE navegador.
   NO es seguridad real ni publica para todos los visitantes.
   Para CMS real con backend, solicitar handoff.
   ============================================================ */
(function () {
  'use strict';

  /* === CONFIGURACIÓN === */
  var PASSWORD = 'bytec2026';            // ← cambia esta clave de acceso
  var MAX_IMG_DIM = 1500;                // resolución máx. de imágenes subidas

  var PAGE = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var LS_KEY = 'bytec_edits::' + PAGE;
  var SS_AUTH = 'bytec_admin_session';

  /* Selectores de texto editable (evita nav, footer y UI admin) */
  var EDITABLE = [
    '.page-hero h1', '.page-hero p',
    '.hero h1', '.hero .hero-sub',
    '.eyebrow', '.trust-title',
    '.section-head h2', '.section-head p',
    '.feature-row h2', '.feature-row .lead', '.feature-row p',
    '.svc-card h3', '.svc-card p',
    '.value-card h3', '.value-card p',
    '.proj-card h3', '.proj-row h3', '.proj-row > div > p',
    '.svc-detail h3', '.svc-detail > div > p',
    '.process .step h3', '.process .step p',
    '.cta-band h2', '.cta-band p',
    '.stat__label', '.gal-item .gal-cap',
    '.contact-info h2', '.ci-item p'
  ].join(',');

  /* === ESTADO === */
  var edits = loadEdits();
  var editing = false;
  var keyMap = new WeakMap();
  var saveTimer = null;

  function loadEdits() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch (e) { return {}; } }
  function persist() { localStorage.setItem(LS_KEY, JSON.stringify(edits)); }
  function debouncedPersist() { clearTimeout(saveTimer); saveTimer = setTimeout(persist, 500); }

  function textEls() { return Array.prototype.slice.call(document.querySelectorAll(EDITABLE)); }

  /* === APLICAR EDICIONES GUARDADAS (a todos en este navegador) === */
  function applyEdits() {
    textEls().forEach(function (el, i) {
      var k = 'txt::' + i;
      if (edits[k] != null) el.innerHTML = edits[k];
    });
    document.querySelectorAll('image-slot').forEach(function (sl) {
      var k = 'img::' + sl.id;
      if (edits[k]) sl.setAttribute('src', edits[k]);
    });
  }

  /* === IMAGEN: archivo -> dataURL reescalado === */
  function fileToDataURL(file, cb) {
    if (!file || file.type.indexOf('image/') !== 0) { alert('Selecciona un archivo de imagen.'); return; }
    var img = new Image();
    var url = URL.createObjectURL(file);
    img.onload = function () {
      var scale = Math.min(1, MAX_IMG_DIM / Math.max(img.width, img.height));
      var cw = Math.round(img.width * scale), ch = Math.round(img.height * scale);
      var c = document.createElement('canvas'); c.width = cw; c.height = ch;
      c.getContext('2d').drawImage(img, 0, 0, cw, ch);
      URL.revokeObjectURL(url);
      var out;
      try { out = c.toDataURL('image/webp', 0.85); } catch (e) { out = null; }
      if (!out || out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/jpeg', 0.85);
      cb(out);
    };
    img.onerror = function () { URL.revokeObjectURL(url); alert('No se pudo leer la imagen.'); };
    img.src = url;
  }

  var imgPicker = null, pickerTarget = null;
  function ensurePicker() {
    if (imgPicker) return;
    imgPicker = document.createElement('input');
    imgPicker.type = 'file'; imgPicker.accept = 'image/*'; imgPicker.style.display = 'none';
    imgPicker.addEventListener('change', function () {
      var f = imgPicker.files && imgPicker.files[0];
      if (f && pickerTarget) {
        fileToDataURL(f, function (dataUrl) {
          if (!dataUrl) return;
          pickerTarget.setAttribute('src', dataUrl);
          if (pickerTarget.id) { edits['img::' + pickerTarget.id] = dataUrl; persist(); toast('Imagen actualizada'); }
        });
      }
      imgPicker.value = '';
    });
    document.body.appendChild(imgPicker);
  }

  function onSlotClick(e) {
    if (!editing) return;
    var slot = e.target.closest && e.target.closest('image-slot');
    if (!slot) return;
    e.preventDefault(); e.stopPropagation();
    ensurePicker();
    pickerTarget = slot;
    imgPicker.click();
  }

  /* === MODO EDICIÓN === */
  function setEditing(on) {
    editing = on;
    document.body.toggleAttribute('data-admin-editing', on);
    var els = textEls();
    els.forEach(function (el, i) {
      if (on) {
        keyMap.set(el, 'txt::' + i);
        el.setAttribute('contenteditable', 'true');
        el.setAttribute('data-admin-txt', '');
      } else {
        el.removeAttribute('contenteditable');
        el.removeAttribute('data-admin-txt');
      }
    });
    var btn = document.getElementById('adm-edit');
    if (btn) { btn.classList.toggle('on', on); btn.textContent = on ? '● Editando' : 'Editar contenido'; }
    var hint = document.getElementById('adm-hint');
    if (hint) hint.style.display = on ? 'block' : 'none';
  }

  document.addEventListener('input', function (e) {
    if (!editing) return;
    var k = keyMap.get(e.target);
    if (k) { edits[k] = e.target.innerHTML; debouncedPersist(); }
  });
  document.addEventListener('click', onSlotClick, true);

  /* === UI: construir === */
  function buildUI() {
    // Disparador en el footer
    var links = document.querySelector('.footer-bottom .links');
    if (links && !document.getElementById('adm-trigger')) {
      var a = document.createElement('a');
      a.href = 'javascript:void(0)'; a.id = 'adm-trigger'; a.className = 'adm-trigger';
      a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Administración';
      a.addEventListener('click', openLogin);
      links.appendChild(a);
    }

    // Modal de acceso
    var modal = document.createElement('div');
    modal.className = 'adm-modal'; modal.id = 'adm-modal';
    modal.innerHTML =
      '<div class="adm-card">' +
      '  <button class="adm-close" id="adm-x" aria-label="Cerrar">✕</button>' +
      '  <div class="adm-lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>' +
      '  <h3>Acceso administración</h3>' +
      '  <p>Ingresa la clave para editar el contenido del sitio.</p>' +
      '  <input type="password" id="adm-pass" placeholder="Clave de acceso" autocomplete="off">' +
      '  <div class="adm-err" id="adm-err">Clave incorrecta. Intenta nuevamente.</div>' +
      '  <button class="adm-btn-primary" id="adm-enter">Ingresar</button>' +
      '  <div class="adm-note">Demo: los cambios se guardan solo en este navegador.</div>' +
      '</div>';
    document.body.appendChild(modal);

    // Barra de herramientas
    var bar = document.createElement('div');
    bar.className = 'adm-bar'; bar.id = 'adm-bar';
    bar.innerHTML =
      '<span class="adm-badge"><span class="adm-dot"></span> Administrador</span>' +
      '<button class="adm-tool" id="adm-edit">Editar contenido</button>' +
      '<button class="adm-tool" id="adm-save">Guardar</button>' +
      '<button class="adm-tool ghost" id="adm-reset">Restablecer</button>' +
      '<button class="adm-tool ghost" id="adm-logout">Cerrar sesión</button>' +
      '<div class="adm-hint" id="adm-hint">Haz clic en cualquier <b>texto</b> para editarlo o en cualquier <b>imagen</b> para reemplazarla.</div>';
    document.body.appendChild(bar);

    // Toast
    var t = document.createElement('div'); t.className = 'adm-toast'; t.id = 'adm-toast'; document.body.appendChild(t);

    // Eventos
    document.getElementById('adm-x').addEventListener('click', closeLogin);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeLogin(); });
    document.getElementById('adm-enter').addEventListener('click', tryLogin);
    document.getElementById('adm-pass').addEventListener('keydown', function (e) { if (e.key === 'Enter') tryLogin(); });
    document.getElementById('adm-edit').addEventListener('click', function () { setEditing(!editing); });
    document.getElementById('adm-save').addEventListener('click', function () { if (editing) { textEls().forEach(function (el, i) { var k = 'txt::' + i; if (el.hasAttribute('data-admin-txt')) edits[k] = el.innerHTML; }); } persist(); toast('Cambios guardados'); });
    document.getElementById('adm-reset').addEventListener('click', function () {
      if (confirm('¿Restablecer esta página a su contenido original? Se borrarán los cambios guardados en este navegador.')) {
        localStorage.removeItem(LS_KEY); location.reload();
      }
    });
    document.getElementById('adm-logout').addEventListener('click', logout);

    // Atajo de teclado: Ctrl/Cmd + Shift + A
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) { e.preventDefault(); openLogin(); }
    });
  }

  /* === FLUJO LOGIN === */
  function openLogin() {
    if (sessionStorage.getItem(SS_AUTH) === '1') { enterAdmin(); return; }
    var m = document.getElementById('adm-modal'); m.classList.add('open');
    document.getElementById('adm-err').classList.remove('show');
    var p = document.getElementById('adm-pass'); p.value = ''; setTimeout(function () { p.focus(); }, 60);
  }
  function closeLogin() { document.getElementById('adm-modal').classList.remove('open'); }
  function tryLogin() {
    var v = document.getElementById('adm-pass').value;
    if (v === PASSWORD) { sessionStorage.setItem(SS_AUTH, '1'); closeLogin(); enterAdmin(); toast('Sesión iniciada'); }
    else { var err = document.getElementById('adm-err'); err.classList.add('show'); var c = document.querySelector('.adm-card'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
  }
  function enterAdmin() { document.getElementById('adm-bar').classList.add('show'); }
  function logout() { setEditing(false); sessionStorage.removeItem(SS_AUTH); document.getElementById('adm-bar').classList.remove('show'); toast('Sesión cerrada'); }

  /* === TOAST === */
  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('adm-toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* === INIT === */
  function init() {
    applyEdits();
    buildUI();
    if (sessionStorage.getItem(SS_AUTH) === '1') enterAdmin();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
