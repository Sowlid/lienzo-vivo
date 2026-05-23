# ✦ LIENZO VIVO — Instrucciones paso a paso

## Estructura del proyecto
```
lienzo-vivo/
├── server.js              ← Servidor Node.js (tiempo real)
├── package.json           ← Dependencias
└── public/
    ├── index.html         ← Formulario (lo usan los celulares)
    ├── lienzo.html        ← Pantalla grande / proyector
    ├── css/
    │   ├── form.css       ← Estilos del formulario
    │   └── lienzo.css     ← Estilos del lienzo
    └── js/
        ├── form.js        ← Lógica del formulario
        └── lienzo.js      ← Lógica del lienzo
```

---

## PASO 1 — Verificar / instalar Node.js

Abre la terminal en VSCode (Ctrl+` o Ctrl+ñ) y escribe:
```bash
node --version
```
- Si ves v18.x.x o mayor → ✅ listo
- Si da error → descarga desde https://nodejs.org (botón verde LTS)
  Instala y reinicia VSCode.

---

## PASO 2 — Abrir el proyecto en VSCode

1. Archivo → Abrir Carpeta
2. Selecciona la carpeta `lienzo-vivo`
3. Abre la terminal integrada: Ver → Terminal

---

## PASO 3 — Instalar dependencias (solo la primera vez)

```bash
npm install
```
Espera a que termine. Verás que se crea una carpeta `node_modules`.

---

## PASO 4 — Iniciar el servidor

```bash
npm start
```

Verás en la terminal:
```
╔══════════════════════════════════════╗
║       LIENZO VIVO — ACTIVO ✦         ║
╚══════════════════════════════════════╝

  🎨 Lienzo (proyector):  http://localhost:3000/lienzo.html
  📱 Formulario (QR):     http://localhost:3000/
```

---

## PASO 5 — Abrir las páginas

**En tu laptop conectada al proyector:**
→ Abre Chrome/Edge y ve a:
   http://localhost:3000/lienzo.html
→ Haz clic en "⛶ Full" o presiona F11

**Desde celulares (misma red WiFi):**
→ Busca tu IP local:
   - Windows: abre cmd → escribe: ipconfig
     (busca "Dirección IPv4", ej: 192.168.1.105)
   - Mac: abre Terminal → escribe: ifconfig
     (busca "inet", ej: 192.168.1.105)

→ En los celulares abre: http://192.168.1.105:3000/

---

## PASO 6 — Generar QR real

Ve a https://qr.io o https://www.qrcode-monkey.com/
Pega la URL: http://TU-IP-LOCAL:3000/
Descarga el QR e imprímelo o muéstralo junto al lienzo.

---

## SUBIR A INTERNET (gratis con Render)

1. Crea cuenta en https://github.com y sube el proyecto:
   ```bash
   git init
   git add .
   git commit -m "lienzo vivo"
   ```
   Luego crea un repositorio en GitHub y sigue las instrucciones.

2. Ve a https://render.com y crea cuenta gratuita.

3. New → Web Service → conecta tu repositorio de GitHub.

4. Configura:
   - Build Command: npm install
   - Start Command:  node server.js
   - Environment:    Node

5. Render te dará una URL pública tipo:
   https://lienzo-vivo.onrender.com

6. Esa URL la usas para el QR y la gente puede entrar desde cualquier lugar.

---

## Notas importantes
- Los mensajes se guardan en memoria RAM (máx 80)
- Si reinicias el servidor, el lienzo se borra
- El botón 🧹 Limpiar borra el lienzo para todos
- Funciona en la misma red WiFi sin internet
