// ---------- 1. BUSCAMOS LOS ELEMENTOS DE LA PANTALLA ----------
const inicio  = document.getElementById("inicio");
const sobre   = document.getElementById("sobre");
const tarjeta = document.getElementById("tarjeta");
const cancion = document.getElementById("cancion");
const aviso   = document.getElementById("aviso");
const globos  = document.getElementById("globos");
const lienzo  = document.getElementById("confeti");
const pincel  = lienzo.getContext("2d");

const COLORES = ["#d9a441", "#b3203f", "#fdf6e6", "#e98a5b", "#7fb3a6"];

// ¿La persona pidió menos movimiento en su celular o computadora?
const pocoMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

let cambioDeFoto;   // reloj del carrusel
let dibujo;         // animación del confeti
let abriendo = false;


// ---------- 2. QUÉ HACE CADA BOTÓN ----------
document.getElementById("abrir").onclick = abrirSobre;
document.getElementById("musica").onclick = reproducirOPausar;
document.getElementById("silencio").onclick = silenciar;
document.getElementById("repetir").onclick = repetir;
document.getElementById("compartir").onclick = compartir;
sobre.onclick = abrirSobre;   // también se abre al tocarlo


// ---------- 3. ABRIR EL SOBRE ----------
function abrirSobre() {
  if (abriendo) return;       // evita que se abra dos veces
  abriendo = true;

  sobre.classList.add("abierto");
  tocarCancion();

  // Esperamos a que el sobre termine de abrirse
  setTimeout(mostrarTarjeta, pocoMovimiento ? 0 : 1500);
}

function mostrarTarjeta() {
  inicio.hidden = true;
  tarjeta.hidden = false;
  scrollTo(0, 0);
  document.getElementById("titulo").focus({ preventScroll: true });

  iniciarFotos();
  if (!pocoMovimiento) {
    lanzarConfeti();
    soltarGlobos();
  }
}

function repetir() {
  clearInterval(cambioDeFoto);
  cancelAnimationFrame(dibujo);
  pincel.clearRect(0, 0, lienzo.width, lienzo.height);
  globos.innerHTML = "";
  aviso.textContent = "";
  cancion.pause();
  cancion.currentTime = 0;

  sobre.classList.remove("abierto");
  tarjeta.hidden = true;
  inicio.hidden = false;
  abriendo = false;
  document.getElementById("abrir").focus();
}


// ---------- 4. LAS FOTOS QUE CAMBIAN SOLAS ----------
// Si una foto no se encuentra, la quitamos y seguimos con las demás
document.querySelectorAll("#fotos img").forEach(function (foto) {
  foto.onerror = function () { quitarFoto(foto); };
  if (foto.complete && foto.naturalWidth === 0) quitarFoto(foto);
});

function quitarFoto(foto) {
  foto.remove();
  const quedan = document.querySelectorAll("#fotos img");
  if (quedan.length === 0) document.getElementById("fotos").hidden = true;
  else if (!document.querySelector("#fotos img.visible")) quedan[0].classList.add("visible");
}

function iniciarFotos() {
  clearInterval(cambioDeFoto);
  let actual = 0;
  mostrarFoto(0);

  cambioDeFoto = setInterval(function () {
    const total = document.querySelectorAll("#fotos img").length;
    if (total === 0) return;
    actual = (actual + 1) % total;   // al llegar a la última, vuelve a la primera
    mostrarFoto(actual);
  }, 4000);                          // 4000 milisegundos = 4 segundos
}

function mostrarFoto(numero) {
  document.querySelectorAll("#fotos img").forEach(function (foto, i) {
    foto.classList.toggle("visible", i === numero);
  });
}


// ---------- 5. LA MÚSICA ----------
function tocarCancion() {
  cancion.play().then(function () {
    aviso.textContent = "";
  }).catch(function (error) {
    if (error.name === "AbortError") return;   // se pausó antes de empezar
    aviso.textContent = error.name === "NotAllowedError"
      ? "Presiona Reproducir para escuchar la canción."
      : "No se encontró la canción. Revisa que venia.mp3 esté junto a index.html.";
  });
}

function reproducirOPausar() {
  if (cancion.paused) tocarCancion();
  else cancion.pause();
}

// Cambia el dibujo y el texto de un botón
function cambiarBoton(id, dibujito, texto) {
  document.getElementById(id).innerHTML = "<span>" + dibujito + "</span>" + texto;
}

function silenciar() {
  cancion.muted = !cancion.muted;
  if (cancion.muted) cambiarBoton("silencio", "🔇", "Activar sonido");
  else cambiarBoton("silencio", "🔊", "Silenciar");
}

// El texto del botón cambia según si la canción suena o no
cancion.onplay  = function () { cambiarBoton("musica", "⏸️", "Pausar"); };
cancion.onpause = function () { cambiarBoton("musica", "▶️", "Reproducir"); };


// ---------- 6. COMPARTIR POR WHATSAPP ----------
function compartir() {
  // Mientras la tarjeta esté solo en la computadora, no hay enlace que enviar
  if (!location.protocol.startsWith("http")) {
    aviso.textContent = "Primero publica la tarjeta en GitHub Pages.";
    return;
  }
  const mensaje = "🎉 Mira esta tarjeta de cumpleaños para el Buki: " + location.href;
  window.open("https://wa.me/?text=" + encodeURIComponent(mensaje), "_blank", "noopener");
}


// ---------- 7. EL CONFETI ----------
function lanzarConfeti() {
  cancelAnimationFrame(dibujo);
  lienzo.width = innerWidth;
  lienzo.height = innerHeight;

  // Creamos 160 papelitos en posiciones al azar
  const papelitos = [];
  for (let i = 0; i < 160; i++) {
    papelitos.push({
      x: Math.random() * lienzo.width,
      y: -Math.random() * lienzo.height,
      ancho: 6 + Math.random() * 6,
      caida: 2 + Math.random() * 3,
      giro: Math.random() * 6,
      color: COLORES[i % COLORES.length]
    });
  }

  function dibujar() {
    pincel.clearRect(0, 0, lienzo.width, lienzo.height);
    let cayendo = false;

    papelitos.forEach(function (p) {
      p.y += p.caida;
      p.x += Math.sin(p.y / 40);
      p.giro += 0.08;
      if (p.y < lienzo.height + 20) cayendo = true;

      pincel.save();
      pincel.translate(p.x, p.y);
      pincel.rotate(p.giro);
      pincel.fillStyle = p.color;
      pincel.fillRect(-p.ancho / 2, -p.ancho / 4, p.ancho, p.ancho / 2);
      pincel.restore();
    });

    if (cayendo) dibujo = requestAnimationFrame(dibujar);
  }
  dibujar();
}


// ---------- 8. LOS GLOBOS ----------
function soltarGlobos() {
  globos.innerHTML = "";
  for (let i = 0; i < 12; i++) {
    const globo = document.createElement("div");
    globo.className = "globo";
    globo.style.left = Math.random() * 92 + "%";
    globo.style.background = COLORES[i % COLORES.length];
    globo.style.animationDuration = 8 + Math.random() * 6 + "s";
    globo.style.animationDelay = Math.random() * 5 + "s";
    globos.appendChild(globo);
  }
}
