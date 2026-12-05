/* =========================================================
   GNXYZ — Elite Bodies
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover)").matches;
  const WA = "528712267466";
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------------------------------------------------------
     Catálogo
     --------------------------------------------------------- */
  const LINES = { gh: "HGH", glp: "GLP", metabolico: "Metabólico", health: "Health" };
  const PRODUCTS = [
    { name: "Somatropin",   sub: "Human Growth Hormone",              line: "gh",         img: "somatropin" },
    { name: "HGH Frag",     sub: "HGH Frag 176-191",                  line: "gh",         img: "hgh-frag" },
    { name: "Ipamorelin",   sub: "Polvo liofilizado",                 line: "gh",         img: "ipamorelin" },
    { name: "Tesamorelin",  sub: "GHRH (1-44)",                       line: "gh",         img: "tesamorelin" },
    { name: "IGF-1",        sub: "Insulin-like Growth Factor 1",      line: "gh",         img: "igf1" },
    { name: "Retatrutide",  sub: "GLP-1 · GIP · Glucagón",            line: "glp",        img: "reta" },
    { name: "Tirzepatide",  sub: "GIP · GLP-1",                       line: "glp",        img: "tirzepatide" },
    { name: "Semaglutide",  sub: "GLP-1",                             line: "glp",        img: "semaglutide" },
    { name: "MOTS-C",       sub: "Polvo liofilizado",                 line: "metabolico", img: "mots-c" },
    { name: "NAD+",         sub: "Nicotinamide Adenine Dinucleotide", line: "metabolico", img: "nad" },
    { name: "HCG 5000 UI",  sub: "Human Chorionic Gonadotropin",      line: "metabolico", img: "hcg" },
    { name: "SS-31",        sub: "Elamipretide 5 mg",                 line: "metabolico", img: "ss31" },
    { name: "BPC 157",      sub: "Pentadecapéptido · 15 aminoácidos", line: "health",     img: "bpc-157" },
    { name: "TB 500",       sub: "Thymosin Beta-4",                   line: "health",     img: "tb-500" },
    { name: "BPC 157 + TB 500", sub: "Pentadecapéptido · Thymosin Beta-4", line: "health", img: "bpc-tb" },
    { name: "GHK-Cu",       sub: "Copper Glycyl-Histidyl-Lysine",     line: "health",     img: "ghk-cu" },
    { name: "GLOW",         sub: "GHK-Cu · TB 500 · BPC 157",         line: "health",     img: "glow" },
    { name: "KLOW",         sub: "GHK-Cu · TB 500 · BPC 157 · KPV",   line: "health",     img: "klow" },
  ];

  const grid = $("#grid");
  grid.innerHTML = PRODUCTS.map((p) => {
    const msg = encodeURIComponent(`Hola, me interesa ${p.name}.`);
    const src = `assets/web/${p.img}.webp`;
    return `
      <article class="card" data-line="${p.line}">
        <div class="card__media">
          <span class="card__tag">${LINES[p.line]}</span>
          <div class="card__vial"><div class="card__shake">
            <img src="${src}" alt="${p.name}" loading="lazy" decoding="async" width="420" height="700">
            <img class="card__powder" src="${src}" alt="" aria-hidden="true" loading="lazy" decoding="async" width="420" height="700">
          </div></div>
        </div>
        <div class="card__body">
          <div>
            <h3 class="card__name">${p.name}</h3>
            <p class="card__sub">${p.sub}</p>
          </div>
          <a class="card__cta" href="https://wa.me/${WA}?text=${msg}" target="_blank" rel="noopener" aria-label="Pedir ${p.name} por WhatsApp"><span>Pedir<span class="only-sm">&nbsp;por WhatsApp</span></span><span class="arr">→</span></a>
        </div>
      </article>`;
  }).join("");

  /* ---------------------------------------------------------
     Loader (más corto: sólo espera el logo y los 3 viales de portada)
     --------------------------------------------------------- */
  const loader = $("#loader");
  const fill = $(".loader__mark--fill");
  const bar = $("#loaderBar");
  const pct = $("#loaderPct");

  const MIN_TIME = reduced ? 300 : 1500;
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
    bar.style.transform = `scaleX(${shown})`;
    pct.textContent = String(Math.round(v)).padStart(3, "0");

    if (shown < 1) requestAnimationFrame(loop);
    else if (!finished) finish();
  }
  requestAnimationFrame(loop);

  function finish() {
    finished = true;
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
     Tarjetas: el vial entra de lado y luego se agita (el polvo se mueve)
     --------------------------------------------------------- */
  const cards = $$(".card");
  function setDirs() {
    const mid = grid.getBoundingClientRect().left + grid.clientWidth / 2;
    cards.forEach((c) => {
      if (c.classList.contains("is-hidden")) return;
      const r = c.getBoundingClientRect();
      c.dataset.dir = r.left + r.width / 2 < mid ? "l" : "r";
    });
  }
  function shake(card, delayMs) {
    card.style.setProperty("--sd", `${delayMs}ms`);
    card.classList.remove("is-shaking");
    void card.offsetWidth; // reinicia la animación
    card.classList.add("is-shaking");
  }
  const cardIO = new IntersectionObserver((entries) => {
    const visible = entries.filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
    visible.forEach((e, i) => {
      const d = i * 90;
      $(".card__vial", e.target).style.transitionDelay = `${d}ms`;
      $(".card__body", e.target).style.transitionDelay = `${d + 250}ms`;
      e.target.classList.add("is-in");
      shake(e.target, d + 700);
      cardIO.unobserve(e.target);
    });
  }, { threshold: 0.3 });
  setDirs();
  cards.forEach((c) => cardIO.observe(c));
  let rT;
  addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(setDirs, 150); });

  // en computadora, al pasar el mouse se vuelve a agitar
  if (canHover && !reduced) {
    cards.forEach((c) => c.addEventListener("mouseenter", () => {
      if (c.classList.contains("is-in") && !c.dataset.busy) {
        c.dataset.busy = "1";
        shake(c, 0);
        setTimeout(() => { delete c.dataset.busy; }, 1600);
      }
    }));
  }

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
    cards.forEach((c) => {
      const show = key === "all" || c.dataset.line === key;
      c.classList.toggle("is-hidden", !show);
      c.classList.remove("is-in", "is-shaking");
      cardIO.unobserve(c);
    });
    setDirs();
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
