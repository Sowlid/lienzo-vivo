const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const path       = require('path');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server);

// Archivos estáticos desde /public
app.use(express.static(path.join(__dirname, 'public')));

// Historial en memoria (máx 80 mensajes)
let mensajes = [];

io.on('connection', (socket) => {
  console.log('🟢 Conectado:', socket.id);

  // Al conectar, enviar historial al nuevo cliente
  socket.emit('historial', mensajes);

  // Recibir mensaje nuevo
  socket.on('nuevo-mensaje', (data) => {
    const msg = {
      id:        Date.now() + Math.random(),
      texto:     (data.texto   || '').slice(0, 100),
      autor:     (data.autor   || 'Anónimo').slice(0, 20),
      color:     data.color    || '#ffffff',
      bgColor:   data.bgColor  || 'transparent',
      fontSize:  data.fontSize || 'md',
      x:         Math.random() * 80 + 2,   // % posición X (2–82%)
      y:         Math.random() * 75 + 5,   // % posición Y (5–80%)
      rot:       (Math.random() - 0.5) * 14, // rotación suave
      hora:      new Date().toLocaleTimeString('es-GT', { hour: '2-digit', minute: '2-digit' })
    };

    if (!msg.texto.trim()) return;

    mensajes.push(msg);
    if (mensajes.length > 80) mensajes.shift();

    // Broadcast a TODOS (incluyendo el lienzo proyectado)
    io.emit('mensaje', msg);
    console.log(`💬 [${msg.autor}]: ${msg.texto}`);
  });

  // Limpiar lienzo (solo desde el lienzo)
  socket.on('limpiar', () => {
    mensajes = [];
    io.emit('limpiar');
    console.log('🧹 Lienzo limpiado');
  });

  socket.on('disconnect', () => {
    console.log('🔴 Desconectado:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║       LIENZO VIVO — ACTIVO ✦         ║');
  console.log('╚══════════════════════════════════════╝');
  console.log(`\n  🎨 Lienzo (proyector):  http://localhost:${PORT}/lienzo.html`);
  console.log(`  📱 Formulario (QR):     http://localhost:${PORT}/`);
  console.log('\n  Para celulares en tu red WiFi:');
  console.log('  → Windows: abre cmd → escribe "ipconfig"');
  console.log('  → Mac:     abre Terminal → escribe "ifconfig"');
  console.log(`  → Comparte: http://TU-IP-LOCAL:${PORT}/\n`);
});
