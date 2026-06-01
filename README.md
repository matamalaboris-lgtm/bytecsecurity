# BYTEC SECURITY SPA — Sitio Web Corporativo

Sitio web corporativo de **BYTEC SECURITY SPA**, empresa de seguridad electrónica, videovigilancia, alarmas, control de acceso, redes y telecomunicaciones con base en Puerto Montt, Chile.

🌐 **bytecsecurity.cl**

---

## 📁 Estructura del proyecto

```
bytec-website/
├── index.html              # Inicio (3 variantes de Hero)
├── quienes-somos.html      # Quiénes Somos
├── servicios.html          # Servicios
├── proyectos.html          # Proyectos ejecutados
├── galeria.html            # Galería (filtros + lightbox)
├── contacto.html           # Contacto (formulario → WhatsApp + mapa)
│
├── styles/
│   ├── main.css            # Sistema visual y componentes
│   └── admin.css           # Estilos del panel de administración
│
├── scripts/
│   ├── app.js              # Interacciones: nav, reveals, parallax, contadores, lightbox, WhatsApp
│   ├── admin.js            # Panel de administración (editor de contenido, demo lado-cliente)
│   └── hero-tweaks.jsx     # Conmutador de variantes de Hero (panel de Tweaks)
│
├── assets/
│   ├── bytec-logo-color.png   # Logo (fondos claros)
│   └── bytec-logo-white.png   # Logo (fondos oscuros)
│
├── image-slot.js           # Componente de imágenes editables (placeholder)
└── tweaks-panel.jsx        # Panel de Tweaks (variantes de diseño)
```

---

## 🚀 Cómo publicar

### Opción A — GitHub Pages (gratis)
1. Sube el contenido de `bytec-website/` a un repositorio de GitHub.
2. Ve a **Settings → Pages**.
3. En **Source**, elige la rama `main` y la carpeta `/ (root)`.
4. Guarda. Tu sitio quedará en `https://<usuario>.github.io/<repo>/`.

### Opción B — Hosting propio
Sube todos los archivos a la raíz de tu hosting (`public_html/` o equivalente).
No requiere servidor especial: es HTML, CSS y JavaScript estáticos.

> El sitio usa rutas **relativas**, así que funciona tanto en la raíz del dominio como en un subdirectorio.

---

## ✏️ Panel de administración

Editor de contenido integrado para cambiar textos e imágenes desde el navegador.

- **Acceso:** enlace "Administración" en el pie de página, o atajo `Ctrl/Cmd + Shift + A`.
- **Clave por defecto:** `bytec2026` — cámbiala en `scripts/admin.js` (variable `PASSWORD`).

> ⚠️ **Importante:** es un editor **del lado del cliente (demo)**. La clave y los cambios se guardan en el navegador (`localStorage`), **no** en un servidor. Sirve para previsualizar y maquetar contenido, pero **no es seguridad real** y los cambios **no se publican** para todos los visitantes ni se sincronizan entre dispositivos. Para un CMS real con login seguro y publicación, se requiere un backend.

---

## 🖼️ Imágenes

Cada espacio de imagen muestra un **póster temático** (degradado de marca + ícono del área). Son **editables**: arrastra una foto sobre cualquier espacio para reemplazarlo (la imagen se guarda en el navegador). Para imágenes permanentes y visibles para todos, reemplaza los archivos en el código.

---

## 📞 Contacto

- **Empresa:** BYTEC SECURITY SPA
- **Ubicación:** Puerto Montt, Chile
- **WhatsApp:** +56 9 9294 7511
- **Correo:** contacto@bytecsecurity.cl · ventas@bytecsecurity.cl

---

## 🛠️ Tecnologías

HTML5 · CSS3 · JavaScript (vanilla) · React (solo para el panel de Tweaks) · diseño responsive · SEO básico por página.

---

© 2026 BYTEC SECURITY SPA. Todos los derechos reservados.
