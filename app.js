/* ====== DATOS A EDITAR ====== */
const CONFIG = {
  whatsapp: "50672720713",              // número con código de país, solo dígitos
  email: "info@somosgestiona.com",
  telefono: "+506 7272 0713",
  demoUrl: "",                          // enlace de tu calendario (Calendly, etc.); vacío = se pide por WhatsApp
  ejemploWeb: "muestra-restaurante/index.html",  // página de muestra, alojada junto a esta
  precios: { esencial: "A cotizar", negocio: "A cotizar", medida: "A cotizar" }  // ej.: "Desde $500"
};
/* ============================ */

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
});
$$("[data-text]").forEach(e => e.textContent = e.dataset.text === "email" ? CONFIG.email : CONFIG.telefono);
$$("[data-price]").forEach(e => e.textContent = CONFIG.precios[e.dataset.price]);
$("#year").textContent = new Date().getFullYear();

// Menú, cajón móvil y ventana de demo
const hd = $("#hd"), drawer = $("#drawer"), modal = $("#modal");
$("#burger").onclick = () => drawer.classList.toggle("open");
drawer.onclick = () => drawer.classList.remove("open");
$("#openDemo").onclick = () => modal.classList.add("open");
$("#closeDemo").onclick = () => modal.classList.remove("open");
modal.onclick = e => { if (e.target === modal) modal.classList.remove("open"); };
document.addEventListener("keydown", e => { if (e.key === "Escape") { modal.classList.remove("open"); drawer.classList.remove("open"); } });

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
if (matchMedia("(prefers-reduced-motion:reduce)").matches) typeEl.textContent = "tu negocio.";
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

// Lista interactiva de soluciones
$$(".svc").forEach(s => {
  const act = () => { $$(".svc").forEach(x => x.classList.toggle("on", x === s)); $$(".view").forEach(v => v.classList.toggle("on", v.id === s.dataset.v)); };
  s.addEventListener("mouseenter", act); s.addEventListener("click", act);
});

// Sistema en línea: barras y contadores al entrar en pantalla
new IntersectionObserver((es, o) => es.forEach(e => {
  if (!e.isIntersecting) return; o.disconnect();
  $$("[data-w]").forEach(b => b.style.width = b.dataset.w + "%");
  $$("[data-n]").forEach(el => {
    const fin = +el.dataset.n, t0 = performance.now();
    setTimeout(() => el.textContent = fin, 1900);  // respaldo si la animación no corre
    (function tick(t) { const k = Math.min(1, (t - t0) / 1600); el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
  });
}), { threshold: .35 }).observe($("#hud"));

// Manifiesto que se enciende + menú de vidrio
const mani = $("#mani");
mani.replaceChildren(...mani.textContent.trim().split(" ").filter(Boolean).flatMap(w => { const e = document.createElement("span"); e.textContent = w; return [e, " "]; }));
const palabras = [...mani.children];
function alScroll() {
  hd.classList.toggle("s", scrollY > 50);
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
