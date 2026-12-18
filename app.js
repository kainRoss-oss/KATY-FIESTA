/* =========================================================
   CONFIGURACIÓN — cambia aquí los datos de la invitación
   ========================================================= */
const CONFIG = {
  nombre: "Katya Hiromi",
  nombreCorto: "Katya",
  edad: "4",
  frase: "¡Ven a celebrar conmigo un cumpleaños muy especial! Habrá juegos, pastel y mucha diversión.",

  // Fecha y hora de inicio (zona horaria de México, -06:00)
  fechaEvento: "2026-12-27T15:00:00-06:00",
  fechaTexto: "Domingo 27 de diciembre · 3:00 PM",
  fechaLimiteConfirmacion: "27 de diciembre",

  lugar: {
    titulo: "Casa de mis abuelitos",
    direccion: "Calle Morelos en San José de Tapia, Córdoba, Veracruz",
    hora: "3:00 PM",
    mapsUrl: "https://maps.app.goo.gl/pku4c8Q1X1tsRJVe6",
  },

  // Confirmación por WhatsApp
  whatsapp: "522711787521",   // 52 + 10 dígitos, sin espacios
  maxInvitados: 10,

  // Música: nombre EXACTO del archivo en el repo (respeta mayúsculas)
  musica: "musica.mp3",
};

/* =========================================================
   Lógica (no es necesario modificar)
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const get = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), CONFIG);

function render() {
  document.querySelectorAll("[data-c]").forEach((el) => {
    const v = get(el.dataset.c);
    if (v != null) el.textContent = v;
  });
  document.querySelectorAll("[data-map]").forEach((a) => { a.href = CONFIG.lugar.mapsUrl; });
  document.title = `${CONFIG.nombre} cumple ${CONFIG.edad} años`;
}

function countdown() {
  const target = new Date(CONFIG.fechaEvento).getTime();
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    let diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    $("#cd-d").textContent = d;
    $("#cd-h").textContent = pad(h);
    $("#cd-m").textContent = pad(m);
    $("#cd-s").textContent = pad(s);
  }
  tick();
  setInterval(tick, 1000);
}

function setupCover() {
  const audio = $("#bgm");
  audio.src = CONFIG.musica;
  const btn = $("#music-toggle");
  const setIcon = (playing) => {
    btn.classList.toggle("is-playing", playing);
    btn.setAttribute("aria-label", playing ? "Pausar música" : "Reproducir música");
  };
  $("#open-invitation").addEventListener("click", () => {
    document.body.classList.add("opened");
    window.scrollTo(0, 0);
    audio.play().then(() => setIcon(true)).catch(() => setIcon(false));
  });
  btn.addEventListener("click", () => {
    if (audio.paused) audio.play().then(() => setIcon(true)).catch(() => {});
    else { audio.pause(); setIcon(false); }
  });
}

function setupReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  els.forEach((e) => io.observe(e));
}

/* ---------- Confirmación por WhatsApp ---------- */
function mensajeWhatsApp(asiste, nombre, personas) {
  if (!asiste) {
    return `Hola, soy ${nombre}. Lamentablemente no podremos asistir. ¡Muchas felicidades a ${CONFIG.nombre} en su cumpleaños!`;
  }
  const cuantos = personas === 1 ? "asistiré 1 persona" : `asistiremos ${personas} personas`;
  return `Hola, soy ${nombre}. Nos alegra mucho acompañarlos en este día tan especial. Te confirmo que ${cuantos}.`;
}

function setupRSVP() {
  const modal = $("#rsvp-modal");
  const form = $("#rsvp-form");
  const nombre = $("#rsvp-nombre");
  const personasWrap = $("#rsvp-personas-wrap");
  const personas = $("#rsvp-personas");
  const titulo = $("#rsvp-title");
  const enviar = $("#rsvp-enviar");
  const error = $("#rsvp-error");
  let asiste = true;

  for (let i = 1; i <= CONFIG.maxInvitados; i++) {
    const o = document.createElement("option");
    o.value = i;
    o.textContent = i === 1 ? "1 persona" : `${i} personas`;
    personas.appendChild(o);
  }

  function abrir(si) {
    asiste = si;
    titulo.textContent = si ? "¡Qué alegría que vengas!" : "¡Te vamos a extrañar!";
    personasWrap.hidden = !si;
    enviar.textContent = si ? "Confirmar por WhatsApp" : "Avisar por WhatsApp";
    error.hidden = true;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    setTimeout(() => nombre.focus(), 50);
  }
  function cerrar() {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
  }

  document.querySelectorAll("[data-rsvp]").forEach((b) => b.addEventListener("click", () => abrir(b.dataset.rsvp === "si")));
  modal.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", cerrar));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) cerrar(); });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const n = nombre.value.trim();
    if (!n) { error.hidden = false; nombre.focus(); return; }
    const texto = mensajeWhatsApp(asiste, n, Number(personas.value));
    cerrar();
    window.location.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  render();
  countdown();
  setupCover();
  setupReveal();
  setupRSVP();
});
