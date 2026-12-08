/* ====== DATOS A EDITAR ====== */
const CONFIG = {
  whatsapp: "50672720713",              // número con código de país, solo dígitos
  email: "info@somosgestiona.com",
  telefono: "+506 7272 0713",
  instagram: "",                        // enlace completo de tu Instagram; vacío = no se muestra
  facebook: "",                         // enlace completo de tu Facebook; vacío = no se muestra
  demoUrl: "",                          // enlace de tu calendario (Calendly, etc.); vacío = se pide por WhatsApp
  ejemploWeb: "muestra-restaurante/index.html",  // página de muestra, alojada junto a esta
  precios: { esencial: "A cotizar", negocio: "A cotizar", medida: "A cotizar" }  // ej.: "Desde $500"
};
/* ============================ */

const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wa = txt => "https://wa.me/" + CONFIG.whatsapp + (txt ? "?text=" + encodeURIComponent(txt) : "");

// Respaldo: si la animación de entrada no llega a correr, el contenido se muestra igual
setTimeout(() => document.body.classList.add("listo"), 1800);

// Enlaces y textos desde CONFIG
$$("[data-link]").forEach(a => {
  const t = a.dataset.link;
  if (t === "whatsapp") a.href = wa("Hola, vi la página de Somos Gestiona y quiero más información.");
  if (t === "email") a.href = "mailto:" + CONFIG.email;
  if (t === "tel") a.href = "tel:" + CONFIG.telefono.replace(/[^\d+]/g, "");
  if (t === "ejemploWeb") a.href = CONFIG.ejemploWeb;
  if (t === "demo") a.href = CONFIG.demoUrl || wa("Hola, quiero agendar una demo.");
  if ((t === "instagram" || t === "facebook") && CONFIG[t]) { a.href = CONFIG[t]; a.hidden = false; }
});
$$("[data-text]").forEach(e => e.textContent = e.dataset.text === "email" ? CONFIG.email : CONFIG.telefono);
$$("[data-price]").forEach(e => e.textContent = CONFIG.precios[e.dataset.price]);
$("#year").textContent = new Date().getFullYear();

// Menú, cajón móvil y ventana de demo
const hd = $("#hd"), drawer = $("#drawer"), modal = $("#modal");
$("#burger").onclick = () => drawer.classList.toggle("open");
drawer.onclick = () => drawer.classList.remove("open");
const cerrarDemo = () => { modal.classList.remove("open"); demoParar(); };
$("#openDemo").onclick = () => { modal.classList.add("open"); demoIniciar(); };
$("#closeDemo").onclick = cerrarDemo;
$("#demoCta").onclick = cerrarDemo;
modal.onclick = e => { if (e.target === modal) cerrarDemo(); };
document.addEventListener("keydown", e => { if (e.key === "Escape") { cerrarDemo(); drawer.classList.remove("open"); } });

// Espiral 3D de paneles
const helix = $("#helix"), N = 44;
for (let i = 0; i < N; i++) {
  const t = i / (N - 1), s = Math.min(1, Math.sin(Math.PI * t) * 2.4);
  const p = document.createElement("div"); p.className = "panel3d";
  p.style.transform = `translateY(${(t - .5) * 760}px) rotateY(${t * 720}deg) translateZ(150px) rotateX(90deg) rotateZ(${t * 360}deg) scale(${s.toFixed(3)})`;
  helix.appendChild(p);
}

// Titular que se escribe solo
const frases = ["tus clientes.", "tus finanzas.", "tu inventario.", "tus citas.", "tu página web.", "tu negocio."], typeEl = $("#type");
if (quieto) typeEl.textContent = "tu negocio.";
else {
  let f = 0, c = 0, borrando = false;
  (function escribir() {
    const txt = frases[f];
    c += borrando ? -1 : 1; typeEl.textContent = txt.slice(0, c);
    let espera = borrando ? 40 : 80;
    if (!borrando && c === txt.length) { borrando = true; espera = 1700; }
    else if (borrando && c === 0) { borrando = false; f = (f + 1) % frases.length; espera = 350; }
    setTimeout(escribir, espera);
  })();
}

// Marquesinas (contenido duplicado para un bucle continuo)
const llenar = (id, items) => $(id).replaceChildren(...[...items, ...items].map(x => { const e = document.createElement("span"); e.textContent = x; return e; }));
llenar("#m1", ["🦷 CONSULTORIOS DENTALES", "🩺 CLÍNICAS", "🏪 TIENDAS", "🔧 TALLERES", "🍽️ RESTAURANTES", "📦 DISTRIBUIDORAS", "🧪 LABORATORIOS"]);
llenar("#m2", ["Atención de clientes", "—", "Finanzas", "—", "Inventarios", "—", "Páginas web", "—", "Citas", "—", "Reportes", "—"]);

// Fila de una lista: texto + etiqueta de estado, con un destello al cambiar
const fila = (el, txt, chip, cls, destello = true) => {
  const hijos = [txt + " "];
  if (chip) { const c = document.createElement("span"); c.className = "chip" + (cls ? " " + cls : ""); c.textContent = chip; hijos.push(c); }
  el.replaceChildren(...hijos); el.classList.toggle("libre", !chip);
  el.classList.remove("flash");
  if (destello) { void el.offsetWidth; el.classList.add("flash"); }
};
const dinero = n => "$" + String(n).replace(/\B(?=(\d{3})+$)/g, ".");
const marcar = el => { el.classList.add("tick"); setTimeout(() => el.classList.remove("tick"), 700); };

// Lista de soluciones: avanza sola y se detiene mientras alguien la explora
const SVC_SEG = 5;   // segundos que se muestra cada solución
const SVC_TOQUE = 12; // en celular: segundos de pausa después de tocar
const svcs = $$(".svc"), exp = $(".exp"); let svcI = 0, svcT = 0, svcVisible = false, svcMano = false;
exp.style.setProperty("--svct", SVC_SEG + "s");
const svcVer = i => {
  svcI = i;
  svcs.forEach((x, k) => { x.classList.remove("on"); if (k === i) { void x.offsetWidth; x.classList.add("on"); } });
  $$(".view").forEach(v => v.classList.toggle("on", v.id === svcs[i].dataset.v));
};
const svcReloj = () => {
  clearTimeout(svcT); exp.classList.toggle("pausa", svcMano || quieto);
  if (svcVisible && !svcMano && !quieto) svcT = setTimeout(() => { svcVer((svcI + 1) % svcs.length); svcReloj(); }, SVC_SEG * 1000);
};
svcs.forEach((s, i) => {
  s.addEventListener("mouseenter", () => svcVer(i));
  s.addEventListener("click", () => { svcVer(i); svcReloj(); });
});
if (matchMedia("(hover:hover)").matches) {   // con cursor: se detiene mientras está encima
  exp.addEventListener("mouseenter", () => { svcMano = true; svcReloj(); });
  exp.addEventListener("mouseleave", () => { svcMano = false; svcVer(svcI); svcReloj(); });
} else {   // con el dedo: se detiene al tocar y sigue sola tras unos segundos sin tocar
  let svcToque = 0;
  exp.addEventListener("touchstart", () => {
    svcMano = true; svcReloj(); clearTimeout(svcToque);
    svcToque = setTimeout(() => { svcMano = false; svcVer(svcI); svcReloj(); }, SVC_TOQUE * 1000);
  }, { passive: true });
}
new IntersectionObserver(es => es.forEach(e => { svcVisible = e.isIntersecting; if (svcVisible && !svcMano) svcVer(svcI); svcReloj(); }), { threshold: .2 }).observe(exp);

// Agenda viva: las citas se confirman y el espacio libre se ocupa
const agenda = [
  () => { fila($("#a1"), "09:00 · Ana Rojas", "Confirmada", "ok", false); fila($("#a2"), "09:30 · Luis Mora", "Pendiente", "", false); fila($("#a3"), "10:30 · María Fernández", "Confirmada", "ok", false); fila($("#a4"), "11:30 · Espacio libre", "", "", false); },
  () => fila($("#a2"), "09:30 · Luis Mora", "Confirmada", "ok"),
  () => fila($("#a4"), "11:30 · Carlos Vega", "Pendiente"),
  () => fila($("#a1"), "09:00 · Ana Rojas", "En consulta", "info"),
  () => fila($("#a4"), "11:30 · Carlos Vega", "Confirmada", "ok"),
  () => fila($("#a1"), "09:00 · Ana Rojas", "Atendida", "ok"),
  () => {}, () => {}
];
if (!quieto) { let ag = 0; setInterval(() => { if (document.hidden || !$("#v1").classList.contains("on")) return; ag = (ag + 1) % agenda.length; agenda[ag](); }, 2600); }

// Sistema en línea: barras y contadores al entrar en pantalla
new IntersectionObserver((es, o) => es.forEach(e => {
  if (!e.isIntersecting) return; o.disconnect();
  $$("[data-w]").forEach(b => b.style.width = b.dataset.w + "%");
  $$("[data-n]").forEach(el => {
    const fin = +el.dataset.n, t0 = performance.now();
    setTimeout(() => el.textContent = fin, 1900);  // respaldo si la animación no corre
    (function tick(t) { const k = Math.min(1, (t - t0) / 1600); el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
  });
  if (!quieto) setTimeout(enVivo, 3200);
}), { threshold: .35 }).observe($("#hud"));

// Sistema en línea: las cifras siguen cambiando, como en un tablero real
const vivo = [[16, 92, 1240], [17, 92, 1240], [17, 92, 1320], [17, 91, 1320], [18, 91, 1320], [18, 91, 1405], [18, 91, 1405], [18, 91, 1405]];
let vivoI = 0;
function enVivo() {
  setInterval(() => {
    if (document.hidden) return;
    const antes = vivo[vivoI]; vivoI = (vivoI + 1) % vivo.length; const [c, s, caja] = vivo[vivoI];
    if (c !== antes[0]) { $("#hCitas").textContent = c + " / 18"; $("#hCitasBar").style.width = Math.round(c / 18 * 100) + "%"; marcar($("#hCitas")); }
    if (s !== antes[1]) { $("#hStock").textContent = s + "%"; $("#hStockBar").style.width = s + "%"; marcar($("#hStock")); }
    if (caja !== antes[2]) { $("#hCaja").textContent = dinero(caja); marcar($("#hCaja")); }
  }, 2800);
}

// Manifiesto que se enciende + menú de vidrio
const mani = $("#mani");
mani.replaceChildren(...mani.textContent.trim().split(" ").filter(Boolean).flatMap(w => { const e = document.createElement("span"); e.textContent = w; return [e, " "]; }));
const palabras = [...mani.children];
const navs = $$(".links a, .drawer a, .bar .pill");
const tramos = [["soluciones", "soluciones"], ["paginas-web", "paginas-web"], ["en-vivo", "en-vivo"], ["proceso", "proceso"], ["planes", "planes"], ["cierre", "contacto"]].map(([id, a]) => [$("#" + id), "#" + a]);
function alScroll() {
  hd.classList.toggle("s", scrollY > 50);
  let aqui = "";
  tramos.forEach(([s, a]) => { if (s.getBoundingClientRect().top < innerHeight * .45) aqui = a; });
  navs.forEach(a => a.classList.toggle("act", a.getAttribute("href") === aqui));
  const r = mani.getBoundingClientRect(), vh = innerHeight;
  const p = Math.max(0, Math.min(1, (vh * .85 - r.top) / (r.height + vh * .35)));
  palabras.forEach((w, i) => w.classList.toggle("lit", i < p * palabras.length));
}
addEventListener("scroll", alScroll, { passive: true }); alScroll();

// Botón magnético
const mag = $("#mag"), zona = $("#cierre");
zona.addEventListener("mousemove", e => {
  const r = mag.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  mag.style.transform = Math.hypot(dx, dy) < 220 ? `translate(${dx * .3}px,${dy * .3}px)` : "";
});
zona.addEventListener("mouseleave", () => mag.style.transform = "");

// Botones de plan → preseleccionan el plan en el formulario
$$("[data-plan]").forEach(b => b.addEventListener("click", () => $("#planSel").value = b.dataset.plan));

// Formulario → WhatsApp o correo con el mensaje armado
$("#form").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const txt = `Hola, soy ${f.get("nombre")} de ${f.get("negocio")} (${f.get("tipo")}).\nPlan de interés: ${f.get("plan")}.\n\n${f.get("mensaje")}`;
  if (e.submitter && e.submitter.dataset.via === "email")
    location.href = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent("Cotización — " + f.get("negocio")) + "&body=" + encodeURIComponent(txt);
  else window.open(wa(txt), "_blank", "noopener");
});

// Página de muestra: se recorre sola dentro del marco
const shot = $("#shot"), marco = $("#demoWeb");
if (shot && marco && !quieto) {
  let ver = false, lista = false, encima = false, espera = 50, alFinal = false;
  const escalar = () => marco.style.transform = "scale(" + shot.clientWidth / 1280 + ")";
  new ResizeObserver(escalar).observe(shot); escalar();
  new IntersectionObserver(es => es.forEach(e => {
    ver = e.isIntersecting;
    if (ver && !marco.getAttribute("src")) marco.src = CONFIG.ejemploWeb;
  }), { rootMargin: "200px" }).observe(shot);
  marco.addEventListener("load", () => {
    try { const raiz = marco.contentDocument.documentElement; raiz.style.scrollBehavior = "auto"; raiz.style.scrollbarWidth = "none"; lista = true; marco.classList.add("ok"); } catch (e) {}
  });
  shot.parentElement.addEventListener("mouseenter", () => encima = true);
  shot.parentElement.addEventListener("mouseleave", () => encima = false);
  setInterval(() => {
    if (!ver || !lista || encima || document.hidden) return;
    if (espera > 0) { espera--; return; }
    try {
      const w = marco.contentWindow, tope = w.document.documentElement.scrollHeight - w.innerHeight;
      if (w.scrollY >= tope - 2) {
        if (!alFinal) { alFinal = true; espera = 60; } else { alFinal = false; w.scrollTo(0, 0); espera = 60; }
      } else w.scrollBy(0, 3);
    } catch (e) {}
  }, 30);
}

// Demostración guiada dentro de la ventana "Ver una demo"
const demoPane = id => { $$(".app-pane").forEach(p => p.classList.toggle("on", p.id === id)); $$("#demoTabs button").forEach(b => b.classList.toggle("on", b.dataset.p === id)); };
const demoPasos = [
  ["pa", "Así empieza el día: la agenda con las citas de hoy.", () => {}],
  ["pa", "Un paciente pide cita por WhatsApp y entra sola en el espacio libre.", () => fila($("#d4"), "11:30 · Carlos Vega", "Pendiente")],
  ["pa", "El sistema le envía el recordatorio y el paciente confirma.", () => fila($("#d4"), "11:30 · Carlos Vega", "Confirmada", "ok")],
  ["pa", "Ana Rojas termina su control de ortodoncia.", () => fila($("#d1"), "09:00 · Ana Rojas", "Atendida", "ok")],
  ["pc", "Se cobra la consulta y la caja del día se actualiza al instante.", () => { $("#dCobro").hidden = false; $("#dCobro").classList.add("flash"); $("#dCaja").textContent = dinero(1320); marcar($("#dCaja")); }],
  ["pi", "El material usado se descuenta solo del inventario.", () => { $("#dResina").textContent = "13"; $("#dResina").parentElement.classList.add("flash"); }],
  ["pi", "Y si algo está por acabarse, el sistema avisa antes de que falte.", () => { $("#dAviso").hidden = false; $("#dAviso").classList.add("flash"); }],
  ["pi", "Todo conectado, en una sola aplicación hecha a tu medida.", () => {}]
];
let demoT = 0;
function demoParar() { clearTimeout(demoT); }
function demoBase() {
  fila($("#d1"), "09:00 · Ana Rojas", "Confirmada", "ok", false); fila($("#d2"), "09:30 · Luis Mora", "Pendiente", "", false);
  fila($("#d3"), "10:30 · María Fernández", "Confirmada", "ok", false); fila($("#d4"), "11:30 · Espacio libre", "", "", false);
  fila($("#dGuantes"), "Guantes de nitrilo", "Stock bajo · 2", "", false);
  $("#dCaja").textContent = dinero(1240); $("#dResina").textContent = "14"; $("#dCobro").hidden = true; $("#dAviso").hidden = true;
  $$(".app .flash").forEach(e => e.classList.remove("flash"));
}
function demoIniciar() {
  demoParar(); demoBase();
  let i = 0;
  (function paso() {
    const [pane, texto, hacer] = demoPasos[i];
    demoPane(pane); $("#demoCap").textContent = texto; $("#demoBar").style.width = (i + 1) / demoPasos.length * 100 + "%";
    setTimeout(hacer, 500);
    if (++i < demoPasos.length) demoT = setTimeout(paso, 3600);
  })();
}
$("#demoRe").onclick = demoIniciar;
$$("#demoTabs button").forEach(b => b.onclick = () => { demoParar(); demoPane(b.dataset.p); $("#demoCap").textContent = "Recorrido en pausa. Explora las pestañas o pulsa Repetir."; });
