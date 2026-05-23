/* ===== UTILIDADES ===== */
function escHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function hexToRgb(hex) {
  // Para calcular el color de glow desde el color de texto
  const r = parseInt(hex.slice(1,3),16) || 124;
  const g = parseInt(hex.slice(3,5),16) || 109;
  const b = parseInt(hex.slice(5,7),16) || 250;
  return `rgba(${r},${g},${b},0.5)`;
}

/* ===== QR DECORATIVO ===== */
(function buildQR() {
  const canvas = document.getElementById('qrCanvas');
  const ctx    = canvas.getContext('2d');
  const SIZE   = 110;
  const CELLS  = 11;
  const CELL   = SIZE / CELLS;

  // Patrón base con esquinas de alineación
  const pattern = [];
  for (let r = 0; r < CELLS; r++) {
    for (let c = 0; c < CELLS; c++) {
      const cornerTL = r < 3 && c < 3;
      const cornerTR = r < 3 && c >= CELLS-3;
      const cornerBL = r >= CELLS-3 && c < 3;
      if (cornerTL || cornerTR || cornerBL) {
        // Borde encendido, centro apagado
        const isBorder = r===0||r===2||c===0||c===2||(r===1&&c===1);
        pattern.push(isBorder ? 1 : 0);
      } else {
        pattern.push(Math.random() > 0.5 ? 1 : 0);
      }
    }
  }

  ctx.clearRect(0, 0, SIZE, SIZE);
  pattern.forEach((v, i) => {
    if (!v) return;
    const col = i % CELLS;
    const row = Math.floor(i / CELLS);
    ctx.fillStyle = '#7c6dfa';
    ctx.fillRect(col * CELL + 1, row * CELL + 1, CELL - 2, CELL - 2);
  });
})();

// Mostrar URL en el panel QR
document.getElementById('qrUrl').textContent = window.location.host;

/* ===== ESTADO ===== */
const lienzo   = document.getElementById('lienzo');
let   total    = 0;
let   isEmpty  = true;

// Estado vacío
function showEmpty() {
  lienzo.innerHTML = `
    <div class="empty-state">
      <div class="big">🎨</div>
      <div>Escanea el QR y envía el primer mensaje</div>
    </div>`;
  isEmpty = true;
}
showEmpty();

/* ===== AGREGAR MENSAJE AL LIENZO ===== */
function agregarMensaje(msg, esNuevo = false) {
  if (isEmpty) {
    lienzo.innerHTML = '';
    isEmpty = false;
  }

  const card = document.createElement('div');
  card.className = `msg size-${msg.fontSize || 'md'}${esNuevo ? ' nuevo' : ''}`;

  // Posición en el lienzo (porcentajes)
  card.style.left = `${msg.x}%`;
  card.style.top  = `${msg.y}%`;
  card.style.setProperty('--rot', `${msg.rot || 0}deg`);

  // Colores
  card.style.color      = msg.color   || '#ffffff';
  card.style.background = msg.bgColor || 'transparent';

  // Glow del borde al color del texto
  if (msg.color && msg.color !== '#ffffff') {
    card.style.borderColor = msg.color + '44';
    card.style.setProperty('--glow-color', hexToRgb(msg.color));
    card.style.setProperty('--text-glow',  hexToRgb(msg.color));
  }

  // Contenido
  const stickerHTML = msg.sticker
    ? `<span class="msg-sticker">${msg.sticker}</span>` : '';

  card.innerHTML = `
    ${stickerHTML}
    <div class="msg-text">${escHTML(msg.texto)}</div>
    <div class="msg-author">${escHTML(msg.autor || 'Anónimo')}</div>
  `;

  lienzo.appendChild(card);

  // Actualizar contador
  total++;
  document.getElementById('counterNum').textContent = total;

  // Partículas solo en mensajes nuevos
  if (esNuevo) {
    const rect = card.getBoundingClientRect();
    lanzarParticulas(
      rect.left + rect.width / 2,
      rect.top  + rect.height / 2,
      msg.color || '#7c6dfa'
    );
    mostrarToast(`✦ ${msg.autor || 'Anónimo'}`);
  }
}

/* ===== PARTÍCULAS ===== */
function lanzarParticulas(cx, cy, color) {
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left: ${cx}px; top: ${cy}px;
      background: ${color};
      --tx: ${(Math.random() - 0.5) * 100}px;
      --ty: ${-(Math.random() * 90 + 20)}px;
      animation-delay: ${i * 45}ms;
    `;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }
}

/* ===== TOAST ===== */
function mostrarToast(txt) {
  const t = document.getElementById('toast');
  t.textContent = txt;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

/* ===== SOCKET.IO ===== */
const socket = io();

socket.on('historial', (msgs) => {
  msgs.forEach(m => agregarMensaje(m, false));
});

socket.on('mensaje', (msg) => {
  agregarMensaje(msg, true);
});

socket.on('limpiar', () => {
  total = 0;
  document.getElementById('counterNum').textContent = '0';
  lienzo.innerHTML = '';
  showEmpty();
});

/* ===== BOTÓN LIMPIAR ===== */
document.getElementById('btnLimpiar').addEventListener('click', () => {
  if (confirm('¿Limpiar todo el lienzo?')) {
    socket.emit('limpiar');
  }
});

/* ===== PANTALLA COMPLETA ===== */
document.getElementById('btnFullscreen').addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
});

document.addEventListener('fullscreenchange', () => {
  const btn = document.getElementById('btnFullscreen');
  btn.textContent = document.fullscreenElement ? '✕ Salir' : '⛶ Full';
});

/* ===== F11 atajo ===== */
document.addEventListener('keydown', (e) => {
  if (e.key === 'F11') {
    e.preventDefault();
    document.getElementById('btnFullscreen').click();
  }
  // Escape para salir de fullscreen ya lo maneja el navegador
});
