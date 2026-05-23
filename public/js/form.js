/* ===== DATOS ===== */
const TEXT_COLORS = [
  { hex: '#ffffff', label: 'Blanco'   },
  { hex: '#f0e6d3', label: 'Crema'    },
  { hex: '#7c6dfa', label: 'Violeta'  },
  { hex: '#4ade80', label: 'Verde'    },
  { hex: '#fb923c', label: 'Naranja'  },
  { hex: '#f472b6', label: 'Rosa'     },
  { hex: '#38bdf8', label: 'Celeste'  },
  { hex: '#facc15', label: 'Amarillo' },
  { hex: '#f87171', label: 'Rojo'     },
  { hex: '#a3e635', label: 'Lima'     },
];

const BG_COLORS = [
  { hex: 'transparent', label: 'Ninguno', transparent: true },
  { hex: '#1a1230',     label: 'Noche'   },
  { hex: '#0f2318',     label: 'Bosque'  },
  { hex: '#1a0f1f',     label: 'Mora'    },
  { hex: '#1f1200',     label: 'Cacao'   },
  { hex: '#0a1628',     label: 'Marino'  },
  { hex: '#2d1515',     label: 'Rojo oscuro' },
  { hex: '#111827',     label: 'Grafito' },
  { hex: 'rgba(124,109,250,0.2)', label: 'Violeta suave' },
  { hex: 'rgba(74,222,128,0.15)', label: 'Verde suave'   },
];

const STICKERS = [
  '❤️','✨','🔥','😊','🎉','🌟','💫','🎨',
  '🌈','🦋','🌸','🚀','💎','🎵','👑','⚡',
  '🌙','☀️','🍀','🎭',
];

/* ===== ESTADO ===== */
let selTextColor = TEXT_COLORS[0];
let selBgColor   = BG_COLORS[0];
let selSize      = 'sm';
let selSticker   = null;

/* ===== PALETA COLORES TEXTO ===== */
function buildPalette(containerId, colors, onSelect, selectedHex) {
  const container = document.getElementById(containerId);
  colors.forEach((c) => {
    const sw = document.createElement('div');
    sw.className = 'swatch' + (c.hex === selectedHex ? ' selected' : '');
    if (c.transparent) sw.classList.add('transparent-swatch');
    else sw.style.background = c.hex;
    sw.title = c.label;
    sw.addEventListener('click', () => {
      container.querySelectorAll('.swatch').forEach(s => s.classList.remove('selected'));
      sw.classList.add('selected');
      onSelect(c);
    });
    container.appendChild(sw);
  });
}

buildPalette('textColorPicker', TEXT_COLORS, (c) => { selTextColor = c; }, '#ffffff');
buildPalette('bgColorPicker',   BG_COLORS,   (c) => { selBgColor   = c; }, 'transparent');

/* ===== STICKERS ===== */
const stickerContainer = document.getElementById('stickerPicker');
STICKERS.forEach((s) => {
  const btn = document.createElement('button');
  btn.className = 'sticker-btn';
  btn.textContent = s;
  btn.type = 'button';
  btn.addEventListener('click', () => {
    if (selSticker === s) {
      // Deseleccionar
      selSticker = null;
      btn.classList.remove('selected');
    } else {
      stickerContainer.querySelectorAll('.sticker-btn').forEach(b => b.classList.remove('selected'));
      selSticker = s;
      btn.classList.add('selected');
    }
  });
  stickerContainer.appendChild(btn);
});

/* ===== SIZE PICKER ===== */
document.getElementById('sizePicker').addEventListener('click', (e) => {
  const btn = e.target.closest('.size-btn');
  if (!btn) return;
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  selSize = btn.dataset.size;
});

/* ===== CONTADOR CARACTERES ===== */
document.getElementById('inputTexto').addEventListener('input', function () {
  document.getElementById('charCount').textContent = this.value.length;
});

/* ===== SOCKET.IO ===== */
const socket = io();

const statusEl  = document.getElementById('status');
const statusTxt = document.getElementById('statusText');
const btnEnviar = document.getElementById('btnEnviar');

socket.on('connect', () => {
  statusEl.classList.add('connected');
  statusTxt.textContent = 'Conectado al lienzo';
  btnEnviar.disabled = false;
});

socket.on('disconnect', () => {
  statusEl.classList.remove('connected');
  statusTxt.textContent = 'Desconectado…';
  btnEnviar.disabled = true;
});

/* ===== ENVIAR ===== */
btnEnviar.addEventListener('click', () => {
  const texto = document.getElementById('inputTexto').value.trim();
  const autor = document.getElementById('inputNombre').value.trim();

  if (!texto) {
    const ta = document.getElementById('inputTexto');
    ta.classList.add('shake');
    ta.style.borderColor = '#f87171';
    setTimeout(() => { ta.classList.remove('shake'); ta.style.borderColor = ''; }, 600);
    return;
  }

  socket.emit('nuevo-mensaje', {
    texto,
    autor,
    color:    selTextColor.hex,
    bgColor:  selBgColor.hex,
    fontSize: selSize,
    sticker:  selSticker,
  });

  // Mostrar pantalla de éxito
  document.getElementById('screenForm').classList.add('hidden');
  document.getElementById('screenOk').classList.remove('hidden');
});

/* ===== OTRO MENSAJE ===== */
document.getElementById('btnOtro').addEventListener('click', () => {
  document.getElementById('inputTexto').value = '';
  document.getElementById('charCount').textContent = '0';
  document.getElementById('screenOk').classList.add('hidden');
  document.getElementById('screenForm').classList.remove('hidden');
});
