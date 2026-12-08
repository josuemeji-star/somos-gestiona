    // Navbar scroll & mobile menu
    const navbar = document.getElementById("navbar");
    const mobileMenu = document.getElementById("mobileMenu");
    window.addEventListener("scroll", () => navbar.classList.toggle("scrolled", window.scrollY > 36), { passive: true });
    document.getElementById("menuToggle").addEventListener("click", () => {
      mobileMenu.classList.toggle("open");
      navbar.classList.toggle("menu-open");
    });
    mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
      mobileMenu.classList.remove("open"); navbar.classList.remove("menu-open");
    }));

    // Adaptive Hero Video (mobile vs desktop) + Ember Canvas Fallback
    const heroVideo = document.getElementById("heroVideo");
    const emberCanvas = document.getElementById("emberCanvas");
    const mq = window.matchMedia("(max-width: 767px)");
    let emberAnimId = 0;

    function startEmbers() {
      const ctx = emberCanvas.getContext("2d");
      if (!ctx) return;
      emberCanvas.style.display = "block";
      let w = emberCanvas.clientWidth, h = emberCanvas.clientHeight;
      emberCanvas.width = w; emberCanvas.height = h;
      const pts = Array.from({ length: 80 }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.6, vy: -(0.6 + Math.random() * 1.4),
        s: 1.2 + Math.random() * 2.5, a: 0.35 + Math.random() * 0.65,
        d: 0.0015 + Math.random() * 0.002, hue: 8 + Math.random() * 24, w: Math.random() * 6
      }));
      function frame() {
        ctx.clearRect(0, 0, w, h);
        for (const p of pts) {
          p.w += 0.025; p.x += p.vx + Math.sin(p.w) * 0.3; p.y += p.vy; p.a -= p.d;
          if (p.a <= 0.02 || p.y < -10) { p.x = Math.random() * w; p.y = h + 20; p.a = 0.85; }
          ctx.globalAlpha = Math.max(0, p.a);
          ctx.fillStyle = `hsl(${p.hue}, 94%, 58%)`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
        }
        emberAnimId = requestAnimationFrame(frame);
      }
      frame();
    }
    function stopEmbers() { cancelAnimationFrame(emberAnimId); emberCanvas.style.display = "none"; }

    function selectHeroVideo() {
      const saveData = navigator.connection && navigator.connection.saveData;
      const useMobile = mq.matches || Boolean(saveData) || window.self !== window.top;
      const nextSrc = useMobile ? "hero-mobile.mp4" : "hero.mp4";
      if (heroVideo.getAttribute("src") === nextSrc) return;
      heroVideo.classList.remove("ready");
      heroVideo.setAttribute("poster", useMobile ? "hero-poster.jpg" : "");
      heroVideo.setAttribute("src", nextSrc);
      heroVideo.load();
    }
    startEmbers();
    heroVideo.addEventListener("canplay", () => { heroVideo.classList.add("ready"); stopEmbers(); });
    heroVideo.addEventListener("error", () => { heroVideo.classList.remove("ready"); startEmbers(); });
    selectHeroVideo();
    mq.addEventListener("change", selectHeroVideo);

    // Menu data & filtering + cart
    const CATEGORIES = ["Todas","Entradas","Hamburguesas y ensaladas","Cortes premium","Guarniciones","Postres","Cocteles y vinos"];
    const MENU = [
      { id:"carpaccio", name:"Carpaccio de res trufado", desc:"Láminas finas de filete, parmesano añejo, alcaparras crujientes y aceite de trufa.", price:340, cat:"Entradas", img:"images/carpaccio.jpg" },
      { id:"tuetano", name:"Tuétano a las brasas", desc:"Hueso horneado en leña con gremolata de hierbas y pan de masa madre tostado.", price:310, cat:"Entradas", img:"images/tuetano.jpg" },
      { id:"burger", name:"Hamburguesa Wagyu", desc:"Carne wagyu a la parrilla, queso gruyère fundido, cebolla caramelizada y brioche.", price:395, cat:"Hamburguesas y ensaladas", img:"images/burger.jpg" },
      { id:"ensalada", name:"Cogollos a la brasa", desc:"Lechuga sellada al fuego, queso azul, nueces tostadas y reducción balsámica.", price:255, cat:"Hamburguesas y ensaladas", img:"images/ensalada.jpg" },
      { id:"tomahawk", name:"Tomahawk a la leña", desc:"Corte prime de 900 g madurado 35 días con mantequilla de ajo rostizado y romero.", price:1680, cat:"Cortes premium", img:"images/tomahawk.jpg" },
      { id:"ribeye", name:"Ribeye Prime 400 g", desc:"Marmoleo intenso sellado sobre brasas de encino y terminado con sal en escamas.", price:920, cat:"Cortes premium", img:"images/ribeye.jpg" },
      { id:"picanha", name:"Picaña ahumada", desc:"Costra dorada a fuego vivo acompañada de chimichurri artesanal de la casa.", price:780, cat:"Cortes premium", img:"images/picanha.jpg" },
      { id:"filet", name:"Filet Mignon al vino", desc:"Centro de filete tierno glaseado en reducción de cabernet y espárragos tiernos.", price:890, cat:"Cortes premium", img:"images/filet-mignon.jpg" },
      { id:"papas", name:"Papas rústicas a la trufa", desc:"Crujientes al horno de hierro con aceite de trufa negra y parmesano rallado.", price:210, cat:"Guarniciones", img:"images/papas-trufa.jpg" },
      { id:"esparragos", name:"Espárragos y portobello", desc:"Asados al carbón con mantequilla de hierbas frescas y limón amarillo tatemado.", price:225, cat:"Guarniciones", img:"images/esparragos.jpg" },
      { id:"volcan", name:"Volcán de chocolate 70%", desc:"Bizcocho tibio de cacao amargo con centro fundido y helado artesanal de vainilla.", price:245, cat:"Postres", img:"images/volcan-chocolate.jpg" },
      { id:"coctel", name:"Old Fashioned ahumado", desc:"Bourbon reserva infusionado en humo de encino, bitter aromático y piel de naranja.", price:265, cat:"Cocteles y vinos", img:"images/coctel-old-fashioned.jpg" },
      { id:"vino", name:"Copa Cabernet Reserva", desc:"Tinto de cuerpo profundo con notas de frutos negros, cacao y barrica francesa.", price:290, cat:"Cocteles y vinos", img:"images/vino-copa.jpg" }
    ];
    let activeCat = "Todas";
    const cart = [];

    function renderCats() {
      const el = document.getElementById("menuCats");
      el.innerHTML = CATEGORIES.map((c) => `<button type="button" class="cat-btn ${c===activeCat?"active":""}" data-cat="${c}">${c}</button>`).join("");
      el.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { activeCat = b.dataset.cat; renderCats(); renderMenu(); }));
    }
    function renderMenu() {
      const items = activeCat === "Todas" ? MENU : MENU.filter((m) => m.cat === activeCat);
      const grid = document.getElementById("menuGrid");
      grid.innerHTML = items.map((m) => `
        <article class="dish-card">
          <div class="dish-img-wrap"><img src="${m.img}" alt="${m.name}" loading="lazy" /></div>
          <div class="dish-body">
            <div><h3>${m.name}</h3><p>${m.desc}</p></div>
            <div class="dish-footer">
              <span class="dish-price">$${m.price.toLocaleString("es-MX")}</span>
              <button type="button" class="add-btn" data-id="${m.id}" aria-label="Agregar ${m.name}">+</button>
            </div>
          </div>
        </article>`).join("");
      grid.querySelectorAll(".add-btn").forEach((b) => b.addEventListener("click", () => {
        const item = MENU.find((x) => x.id === b.dataset.id);
        const ex = cart.find((x) => x.id === item.id);
        if (ex) ex.qty++; else cart.push({ ...item, qty: 1 });
        b.classList.add("added"); b.textContent = "✓";
        setTimeout(() => { b.classList.remove("added"); b.textContent = "+"; }, 800);
        updateCartUI();
      }));
    }
    function updateCartUI() {
      const totalQty = cart.reduce((s, x) => s + x.qty, 0);
      ["cartCountDesktop", "cartCountMobile"].forEach((id) => {
        const badge = document.getElementById(id);
        badge.textContent = totalQty;
        badge.classList.toggle("has-items", totalQty > 0);
      });
      const body = document.getElementById("cartBody");
      const foot = document.getElementById("cartFoot");
      if (!cart.length) {
        body.innerHTML = '<p style="text-align:center;color:var(--text-muted);margin-top:48px;">Tu carrito está vacío.</p>';
        foot.innerHTML = "";
        return;
      }
      body.innerHTML = cart.map((c) => `
        <div style="display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--border);">
          <img src="${c.img}" alt="${c.name}" style="width:56px;height:56px;object-fit:cover;" />
          <div style="flex:1;"><div style="font-family:var(--font-serif);font-size:15px;">${c.name}</div>
          <div style="font-size:12px;color:var(--crimson);font-weight:600;margin-top:4px;">${c.qty} × $${c.price.toLocaleString("es-MX")}</div></div>
        </div>`).join("");
      const sub = cart.reduce((s, x) => s + x.price * x.qty, 0);
      foot.innerHTML = `<div style="display:flex;justify-content:space-between;margin-bottom:14px;"><span>Subtotal</span><strong>$${sub.toLocaleString("es-MX")}</strong></div><button type="button" class="btn-primary" style="width:100%;" id="checkoutBtn">Confirmar pedido (interfaz)</button>`;
      document.getElementById("checkoutBtn").addEventListener("click", () => {
        cart.length = 0; updateCartUI();
        body.innerHTML = '<p style="text-align:center;color:var(--verified);margin-top:48px;font-weight:500;">Pedido simulado registrado.</p>';
      });
    }
    renderCats(); renderMenu(); updateCartUI();

    // Modals
    const cartOverlay = document.getElementById("cartOverlay");
    const reserveOverlay = document.getElementById("reserveOverlay");
    document.getElementById("openCartDesktop").onclick = () => cartOverlay.classList.add("open");
    document.getElementById("openCartMobile").onclick = () => cartOverlay.classList.add("open");
    document.getElementById("closeCart").onclick = () => cartOverlay.classList.remove("open");
    document.querySelectorAll(".open-reserve").forEach((b) => b.onclick = () => reserveOverlay.classList.add("open"));
    document.getElementById("closeReserve").onclick = () => reserveOverlay.classList.remove("open");
    document.getElementById("reserveForm").addEventListener("submit", (e) => {
      e.preventDefault();
      document.getElementById("reserveMsg").textContent = "Solicitud de reserva registrada (vista previa de interfaz).";
    });
    document.getElementById("newsletterForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = document.getElementById("newsletterEmail").value.trim();
      const msg = document.getElementById("newsletterMsg");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) { msg.style.color = "#B3121F"; msg.textContent = "Ingresa un correo válido."; return; }
      msg.style.color = "#54C48B"; msg.textContent = "Gracias por suscribirte al boletín de BRASERO.";
      document.getElementById("newsletterEmail").value = "";
    });

    // Scroll reveal & gallery curtain
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add(entry.target.id === "galleryStrip" ? "open" : "visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal, #galleryStrip").forEach((el) => io.observe(el));
  