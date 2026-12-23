/* =========================================================
   GNXYZ — Elite Bodies
   ========================================================= */
(() => {
  "use strict";

  // Si alguien mete el sitio dentro de otra página (iframe) para engañar, no se muestra.
  if (window.top !== window.self) { document.documentElement.style.display = "none"; return; }

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WA = "528712267466";
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------------------------------------------------------
     Catálogo: las tarjetas ya vienen en el HTML (las escribe
     _no-subir/web/prerender.js). Aquí: giro con información y carrito.
     --------------------------------------------------------- */
  const hoverMQ = matchMedia("(hover: hover) and (pointer: fine)");

  // Girar la tarjeta: en computadora al pasar el mouse (CSS); en celular al tocar el vial.
  $$(".card__media").forEach((m) => {
    const card = m.closest(".card");
    const toggle = () => {
      const on = !card.classList.contains("is-flipped");
      card.classList.toggle("is-flipped", on);
      m.setAttribute("aria-pressed", on ? "true" : "false");
    };
    m.addEventListener("click", () => { if (!hoverMQ.matches) toggle(); });
    m.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });

  // Carrito: se guarda sólo en este navegador; se paga en pagar.html (o se manda por WhatsApp).
  const CART_KEY = "gnxyz-carrito";
  const known = new Map($$(".card").map((c) => [c.dataset.id, c.dataset.name]));
  const price = new Map($$(".card").map((c) => [c.dataset.id, +c.dataset.price]));
  const pesos = (n) => "$" + n.toLocaleString("es-MX");
  const GRATIS = 5000; // envío gratis desde (igual que en tienda.json)
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch (e) { cart = []; }
  cart = Array.isArray(cart)
    ? cart.filter((it) => it && known.has(it.id)).map((it) => ({ id: it.id, qty: clamp(Math.floor(+it.qty) || 1, 1, 99) }))
    : [];
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* modo privado */ }

  const cartEl = $("#cart"), cartList = $("#cartList"), cartEmpty = $("#cartEmpty"), cartFoot = $("#cartFoot");
  const cartCount = $("#cartCount"), cartBtn = $("#cartBtn"), cartSend = $("#cartSend");
  const save = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* modo privado */ } };
  const cartMessage = () => "Hola, quiero hacer este pedido:\n" + cart.map((it) => `• ${it.qty} × ${known.get(it.id)}`).join("\n");

  function renderCart() {
    const n = cart.reduce((s, it) => s + it.qty, 0);
    cartCount.textContent = n;
    cartCount.hidden = n === 0;
    cartBtn.setAttribute("aria-label", n ? `Abrir carrito (${n})` : "Abrir carrito");
    cartList.replaceChildren(...cart.map((it) => {
      const li = document.createElement("li");
      li.className = "cart__item";
      li.dataset.id = it.id;
      const name = document.createElement("span");
      name.className = "cart__name";
      name.textContent = known.get(it.id);
      const cost = document.createElement("span");
      cost.className = "cart__price";
      cost.textContent = pesos(price.get(it.id) * it.qty);
      const qty = document.createElement("div");
      qty.className = "cart__qty";
      qty.innerHTML = '<button type="button" data-q="-1" aria-label="Quitar uno">−</button><span></span><button type="button" data-q="1" aria-label="Agregar uno">+</button>';
      qty.querySelector("span").textContent = it.qty;
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "cart__rm";
      rm.dataset.rm = "";
      rm.textContent = "Quitar";
      li.append(name, cost, qty, rm);
      return li;
    }));
    const sub = cart.reduce((s, it) => s + price.get(it.id) * it.qty, 0);
    $("#cartTotal").textContent = `${pesos(sub)} MXN`;
    $("#cartNote").textContent = sub >= GRATIS ? "Tu envío es gratis." : `El envío depende de tu zona. Te faltan ${pesos(GRATIS - sub)} para que sea gratis.`;
    cartEmpty.hidden = cart.length > 0;
    cartFoot.hidden = cart.length === 0;
    cartSend.href = `https://wa.me/${WA}?text=${encodeURIComponent(cartMessage())}`;
  }
  function addToCart(id) {
    const it = cart.find((x) => x.id === id);
    if (it) it.qty = Math.min(99, it.qty + 1); else cart.push({ id, qty: 1 });
    save(); renderCart();
  }
  cartList.addEventListener("click", (e) => {
    const li = e.target.closest(".cart__item");
    if (!li) return;
    const i = cart.findIndex((x) => x.id === li.dataset.id);
    if (i < 0) return;
    const q = e.target.closest("[data-q]");
    if (q) {
      cart[i].qty += +q.dataset.q;
      if (cart[i].qty < 1) cart.splice(i, 1); else cart[i].qty = Math.min(99, cart[i].qty);
    } else if (e.target.closest("[data-rm]")) cart.splice(i, 1);
    else return;
    save(); renderCart();
  });
  $("#cartClear").addEventListener("click", () => { cart = []; save(); renderCart(); });

  let lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    cartEl.hidden = false;
    void cartEl.offsetWidth; // para que entre con transición
    cartEl.classList.add("is-open");
    cartBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("cart-open");
    $(".cart__close", cartEl).focus();
  }
  function closeCart() {
    if (cartEl.hidden) return;
    cartEl.classList.remove("is-open");
    cartBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("cart-open");
    setTimeout(() => { if (!cartEl.classList.contains("is-open")) cartEl.hidden = true; }, 450);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  cartBtn.addEventListener("click", openCart);
  $$("[data-close]", cartEl).forEach((b) => b.addEventListener("click", closeCart));
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

  const toast = $("#toast"), toastText = $("#toastText");
  let toastT;
  function showToast(t) {
    toastText.textContent = t;
    toast.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove("is-on"), 2800);
  }
  $("#toastOpen").addEventListener("click", () => { toast.classList.remove("is-on"); openCart(); });

  $("#grid").addEventListener("click", (e) => {
    // Ordenar: lo pone en el carrito (si no estaba) y va directo a finalizar
    const order = e.target.closest("[data-order]");
    if (order) {
      e.preventDefault();
      const { id } = order.closest(".card").dataset;
      if (!cart.some((x) => x.id === id)) addToCart(id);
      location.href = "pagar.html";
      return;
    }
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const card = btn.closest(".card");
    addToCart(card.dataset.id);
    showToast(`${card.dataset.name} añadido al carrito`);
    btn.classList.add("is-added");
    setTimeout(() => btn.classList.remove("is-added"), 1200);
    cartBtn.classList.remove("is-bump");
    void cartBtn.offsetWidth;
    cartBtn.classList.add("is-bump");
  });
  renderCart();
  // al volver con "atrás" desde pagar.html, el carrito se vuelve a leer
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });

  /* ---------------------------------------------------------
     Loader (más corto: sólo espera el logo y los 3 viales de portada)
     --------------------------------------------------------- */
  const loader = $("#loader");
  const fill = $(".loader__mark--fill");
  // ADN que se va formando de izquierda a derecha hasta llegar al 100%
  const dnaCv = $("#loaderDna");
  const dctx = dnaCv.getContext("2d");
  let DW = 0, DH = 0;
  function sizeDna() {
    const r = dnaCv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    DW = r.width; DH = r.height;
    dnaCv.width = Math.round(DW * dpr);
    dnaCv.height = Math.round(DH * dpr);
    dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawDna(p, now) {
    if (!DW) sizeDna();
    if (!DW) return;
    dctx.clearRect(0, 0, DW, DH);
    const pad = 4, len = DW - pad * 2, cy = DH / 2, A = DH * 0.36;
    const turns = DW < 400 ? 3 : 4;                    // vueltas de la hélice
    const k = (Math.PI * 2 * turns) / len;
    const ph = reduced ? 0 : now * 0.0022;             // giro lento de la hélice
    const head = pad + len * p;                        // punto donde se está formando

    // guía tenue de lo que falta por formarse
    dctx.fillStyle = "rgba(255, 255, 255, .09)";
    for (let x = head + 6; x < DW - pad; x += 6) dctx.fillRect(x, cy - 0.5, 1.5, 1);

    // peldaños (pares de bases): crecen desde el centro al formarse
    const step = len / (turns * 10);
    dctx.lineWidth = 1;
    for (let x = pad; x <= head; x += step) {
      const a = k * (x - pad) + ph;
      const off = A * Math.sin(a);
      const grow = clamp((head - x) / 26);
      dctx.strokeStyle = `rgba(165, 145, 255, ${(0.14 + 0.24 * Math.abs(Math.cos(a))) * grow})`;
      dctx.beginPath();
      dctx.moveTo(x, cy + off * grow);
      dctx.lineTo(x, cy - off * grow);
      dctx.stroke();
    }

    // las dos hebras, hechas de puntos (como el ADN del fondo); las de adelante más grandes y blancas
    for (const sgn of [1, -1]) {
      for (let x = pad; x <= head; x += 2.2) {
        const a = k * (x - pad) + ph;
        const d = (sgn * Math.cos(a) + 1) / 2;         // 1 = adelante, 0 = atrás
        dctx.globalAlpha = (0.22 + 0.78 * d) * clamp((head - x) / 14 + 0.3);
        dctx.fillStyle = d > 0.5 ? "#f7f7f5" : "#b4a2ff";
        dctx.beginPath();
        dctx.arc(x, cy + sgn * A * Math.sin(a), 0.7 + 1.1 * d, 0, 6.2832);
        dctx.fill();
      }
    }
    dctx.globalAlpha = 1;

    // destello en la punta mientras se forma
    if (p < 1) {
      const R = A * 1.5;
      const g = dctx.createRadialGradient(head, cy, 0, head, cy, R);
      g.addColorStop(0, "rgba(190, 170, 255, .55)");
      g.addColorStop(1, "rgba(139, 109, 255, 0)");
      dctx.fillStyle = g;
      dctx.fillRect(head - R, cy - R, R * 2, R * 2);
    }
  }
  const pct = $("#loaderPct");

  const MIN_TIME = reduced ? 300 : 2000;
  const critical = ["assets/web/logo-mark.webp", "assets/web/ghk-cu.webp", "assets/web/bpc-157.webp", "assets/web/tb-500.webp"];
  let loaded = 0;
  const total = critical.length + 1;
  const tick = () => { loaded++; };
  critical.forEach((src) => { const img = new Image(); img.onload = img.onerror = tick; img.src = src; });
  // las fuentes cuentan, pero nunca hacen esperar más de 1.2 s (con datos lentos se ve la fuente del sistema y luego cambia)
  let fontDone = false;
  const fontTick = () => { if (!fontDone) { fontDone = true; tick(); } };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fontTick, fontTick);
  setTimeout(fontTick, 1200);

  const start = performance.now();
  let shown = 0, last = start, finished = false;

  function loop(now) {
    const dt = Math.min(1000, now - last);
    last = now;
    const target = now - start > 7000 ? 1 : Math.min(loaded / total, Math.min(1, (now - start) / MIN_TIME));
    const gap = target - shown;
    shown += Math.max(gap * (1 - Math.exp(-dt / 120)), Math.min(gap, dt / 1500));
    if (target === 1 && 1 - shown < 0.005) shown = 1;

    const v = shown * 100;
    fill.style.setProperty("--p", (-10 + v * 1.1).toFixed(2) + "%");
    drawDna(shown, now);
    pct.textContent = String(Math.round(v)).padStart(3, "0");

    if (shown < 1) requestAnimationFrame(loop);
    else if (!finished) finish();
  }
  requestAnimationFrame(loop);

  function finish() {
    finished = true;
    // la hélice completa sigue girando hasta que se va el loader
    const spin = (now) => { if (loader.style.display === "none") return; drawDna(1, now); requestAnimationFrame(spin); };
    if (!reduced) requestAnimationFrame(spin);
    loader.classList.add("is-pulse");
    setTimeout(() => {
      loader.classList.add("is-done");
      setTimeout(() => { loader.style.display = "none"; }, 1200);
      if (ageAccepted()) reveal(); else showGate();
    }, reduced ? 0 : 500);
  }

  function reveal() {
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-ready");
    dna.start();
  }

  /* ---------------------------------------------------------
     Aviso de mayoría de edad (se recuerda en este navegador)
     --------------------------------------------------------- */
  const AGE_KEY = "gnxyz-mayor-de-edad";
  const gate = $("#gate");
  const gateYes = $("#gateYes");
  function ageAccepted() { try { return localStorage.getItem(AGE_KEY) === "si"; } catch { return false; } }
  function showGate() {
    gate.hidden = false;
    setTimeout(() => gateYes.focus(), 50);
  }
  gateYes.addEventListener("click", () => {
    try { localStorage.setItem(AGE_KEY, "si"); } catch {}
    gate.classList.add("is-leaving");
    setTimeout(() => { gate.hidden = true; gate.classList.remove("is-leaving"); }, 450);
    reveal();
  });
  // mantiene el foco dentro del aviso mientras está abierto
  gate.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = $$("a, button", gate);
    const first = f[0], lastEl = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  });

  /* ---------------------------------------------------------
     Nav
     --------------------------------------------------------- */
  const nav = $("#nav");
  const burger = $("#burger");
  const menu = $("#menu");
  let lastY = 0;

  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") !== "true";
    burger.setAttribute("aria-expanded", open);
    menu.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  $$("a", menu).forEach((a) => a.addEventListener("click", () => {
    burger.setAttribute("aria-expanded", "false");
    menu.classList.remove("is-open");
    document.body.style.overflow = "";
  }));

  /* ---------------------------------------------------------
     Frase de Nosotros: las palabras se encienden al hacer scroll
     --------------------------------------------------------- */
  const statement = $("[data-words]");
  statement.innerHTML = statement.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
  const words = $$(".w", statement);

  /* ---------------------------------------------------------
     Scroll: nav, palabras, fondo aurora, parallax de viales
     --------------------------------------------------------- */
  const heroVials = $(".hero__vials");
  const scrollCue = $("#scrollCue");
  const strip = $("#strip");
  const auroraViolet = $("#auroraViolet");
  const auroraMono = $("#auroraMono");

  let scrollQueued = false;
  function requestScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => { scrollQueued = false; onScroll(); });
  }
  function onScroll() {
    const y = window.scrollY;
    const vh = window.innerHeight;

    nav.classList.toggle("is-scrolled", y > 40);
    // se oculta al bajar, o si quedaría encima de los recuadros de líneas
    const cr = scrollCue.getBoundingClientRect(), sr = strip.getBoundingClientRect();
    const tapa = cr.width > 0 && cr.bottom > sr.top && cr.top < sr.bottom + 24;
    scrollCue.classList.toggle("is-gone", y > 60 || tapa);
    nav.classList.toggle("is-hidden", y > lastY && y > vh * 0.8 && !menu.classList.contains("is-open"));
    lastY = y;

    if (!reduced && y < vh * 1.2) heroVials.style.translate = `0 ${(y * -0.12).toFixed(1)}px`;

    const r = statement.getBoundingClientRect();
    const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35));
    const lit = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("is-on", i < lit));

    const a = clamp(y / (vh * 0.9));
    auroraViolet.style.opacity = (1 - a * 0.7).toFixed(3);
    auroraMono.style.opacity = a.toFixed(3);
  }
  addEventListener("scroll", requestScroll, { passive: true });
  addEventListener("resize", requestScroll);
  onScroll();

  /* ---------------------------------------------------------
     Reveals
     --------------------------------------------------------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------------------------------------------------------
     Tarjetas: el vial sólo aparece (sin tambaleo).
     El fondo de ondas se anima sólo mientras la tarjeta está en pantalla.
     --------------------------------------------------------- */
  const cards = $$(".card");
  const cardIO = new IntersectionObserver((entries) => {
    const visible = entries.filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
    visible.forEach((e, i) => {
      const d = i * 90;
      $(".card__vial", e.target).style.transitionDelay = d + "ms";
      $(".card__body", e.target).style.transitionDelay = (d + 200) + "ms";
      e.target.classList.add("is-in");
      cardIO.unobserve(e.target);
    });
  }, { threshold: 0.3 });
  cards.forEach((c) => cardIO.observe(c));
  if (!reduced) {
    const liveIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("is-live", e.isIntersecting));
    });
    cards.forEach((c) => liveIO.observe(c));
  }

  // Lado de cada tarjeta en la cuadrícula: al dar vuelta, el vial pequeño va
  // abajo a la derecha en las de la derecha y abajo a la izquierda en las de la izquierda.
  const gridEl = $("#grid");
  function setSides() {
    const g = gridEl.getBoundingClientRect();
    const mid = g.left + g.width / 2;
    cards.forEach((c) => {
      if (c.classList.contains("is-hidden")) return;
      const r = c.getBoundingClientRect();
      c.dataset.side = r.left + r.width / 2 < mid ? "l" : "r";
    });
  }
  setSides();
  let sideT;
  addEventListener("resize", () => { clearTimeout(sideT); sideT = setTimeout(setSides, 150); });

  /* ---------------------------------------------------------
     Filtros y franja de líneas de la portada
     --------------------------------------------------------- */
  // Los recuadros de líneas son los filtros: tocar uno filtra, tocarlo otra vez muestra todos.
  const stripBtns = $$(".strip__item");
  const showAll = $("#showAll");
  let current = "all";
  function applyFilter(key) {
    current = key;
    stripBtns.forEach((b) => {
      const on = b.dataset.filter === key;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    showAll.hidden = key === "all";
    $$(".group").forEach((g) => g.classList.toggle("is-hidden", key !== "all" && g.dataset.line !== key));
    cards.forEach((c) => {
      const show = key === "all" || c.dataset.line === key;
      c.classList.toggle("is-hidden", !show);
      c.classList.remove("is-in");
      cardIO.unobserve(c);
    });
    setSides();
    requestAnimationFrame(() => cards.forEach((c) => { if (!c.classList.contains("is-hidden")) cardIO.observe(c); }));
  }
  stripBtns.forEach((b) => {
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      applyFilter(current === b.dataset.filter ? "all" : b.dataset.filter);
      // deja "Productos" y los recuadros arriba, con los productos justo debajo
      $("#productos").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
  });
  showAll.addEventListener("click", () => applyFilter("all"));

  /* ---------------------------------------------------------
     ADN de fondo en COMPUTADORA: la foto del ADN en una sola columna
     que baja por la página y ondula como serpiente, dibujada en vivo.
     En el CELULAR no se usa: ahí es una imagen animada por hardware
     (.dna en styles.css) para que no haya lag.
     --------------------------------------------------------- */
  const desktopMQ = matchMedia("(min-width: 641px)");
  const dna = (() => {
    const cv = $("#dna");
    const ctx = cv.getContext("2d");
    const TW = 300, TH = 622; // tamaño de la tira (se repite sin cortes)
    let tile = null, W = 0, H = 0, dpr = 1, running = false, lastW = 0;

    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      tile = document.createElement("canvas");
      tile.width = TW; tile.height = TH * 2;
      const tc = tile.getContext("2d");
      tc.drawImage(img, 0, 0); tc.drawImage(img, 0, TH);
    };

    function size() {
      const w = innerWidth, h = innerHeight;
      if (w === lastW && Math.abs(h - H) < 120 && W) return;
      lastW = w;
      dpr = Math.min(devicePixelRatio || 1, 1.75);
      W = w; H = h;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      if (!tile) return;
      const dw = clamp(W * 0.19, 220, 320);
      const s = dw / TW;
      const cx = W * 0.79;
      const amp = 70;
      const wave = H * 1.35;
      const flow = t * 0.018;
      const sy = scrollY * 0.55;
      const band = 2;
      for (let y = 0; y < H; y += band) {
        const docY = y + sy;
        const off = amp * Math.sin((docY / wave) * Math.PI * 2 + t * 0.00025)
                  + amp * 0.35 * Math.sin((docY / wave) * Math.PI * 5.3 - t * 0.0004);
        let v = ((docY - flow) / s) % TH; if (v < 0) v += TH;
        ctx.drawImage(tile, 0, v, TW, band / s + 0.5, cx - dw / 2 + off, y, dw, band + 0.5);
      }
    }

    function frame(t) {
      if (!running) return;
      requestAnimationFrame(frame);
      if (!document.hidden) draw(t);
    }
    function start() {
      if (!desktopMQ.matches || !document.body.classList.contains("is-ready")) return;
      size();
      if (!img.src) img.src = "assets/web/adn-tira.webp";
      if (reduced) { draw(0); return; }
      if (running) return;
      running = true;
      requestAnimationFrame(frame);
    }
    function stop() { running = false; if (W) ctx.clearRect(0, 0, W, H); }

    addEventListener("resize", () => { if (W && desktopMQ.matches) size(); });
    if (reduced) addEventListener("scroll", () => { if (desktopMQ.matches && W) draw(0); }, { passive: true });
    desktopMQ.addEventListener("change", () => (desktopMQ.matches ? start() : stop()));
    return { start };
  })();
})();
