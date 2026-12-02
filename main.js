/* =========================================================
   GNXYZ — Elite Bodies
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WA = "528712205298";

  /* ---------------------------------------------------------
     Catálogo
     --------------------------------------------------------- */
  const LINES = { gh: "Liberación de GH", glp: "GLP", metabolico: "Metabólico", health: "Health" };
  const PRODUCTS = [
    { name: "Somatropin",   sub: "Human Growth Hormone",            line: "gh",         img: "somatropin" },
    { name: "HGH Frag",     sub: "HGH Frag 176-191",                line: "gh",         img: "hgh-frag" },
    { name: "Ipamorelin",   sub: "Péptido secretagogo",             line: "gh",         img: "ipamorelin" },
    { name: "Tesamorelin",  sub: "GHRH (1-44)",                     line: "gh",         img: "tesamorelin" },
    { name: "IGF-1",        sub: "Insulin-like Growth Factor 1",    line: "gh",         img: "igf1" },
    { name: "Retatrutide",  sub: "GLP-1 · GIP · Glucagón",          line: "glp",        img: "reta" },
    { name: "Tirzepatide",  sub: "GIP · GLP-1",                     line: "glp",        img: "tirzepatide" },
    { name: "Semaglutide",  sub: "GLP-1",                           line: "glp",        img: "semaglutide" },
    { name: "MOTS-C",       sub: "Péptido mitocondrial",            line: "metabolico", img: "mots-c" },
    { name: "NAD+",         sub: "Nicotinamide Adenine Dinucleotide", line: "metabolico", img: "nad" },
    { name: "HCG 5000 UI",  sub: "Human Chorionic Gonadotropin",    line: "metabolico", img: "hcg" },
    { name: "SS-31",        sub: "Elamipretide 5 mg",               line: "metabolico", img: "ss31" },
    { name: "BPC 157",      sub: "Pentadecapéptido · 15 aminoácidos", line: "health",   img: "bpc-157" },
    { name: "TB 500",       sub: "Thymosin Beta-4",                 line: "health",     img: "tb-500" },
    { name: "BPC 157 + TB 500", sub: "Blend de recuperación",       line: "health",     img: "bpc-tb" },
    { name: "GHK-Cu",       sub: "Copper Glycyl-Histidyl-Lysine",   line: "health",     img: "ghk-cu" },
    { name: "GLOW",         sub: "GHK-Cu · TB 500 · BPC 157",       line: "health",     img: "glow" },
    { name: "KLOW",         sub: "GHK-Cu · TB 500 · BPC 157 · KPV", line: "health",     img: "klow" },
  ];

  const grid = $("#grid");
  grid.innerHTML = PRODUCTS.map((p, i) => {
    const msg = encodeURIComponent(`Hola, me interesa ${p.name}.`);
    return `
      <article class="card" data-line="${p.line}">
        <div class="card__media">
          <span class="card__tag">${LINES[p.line]}</span>
          <span class="card__num">${String(i + 1).padStart(2, "0")}</span>
          <div class="card__vial"><img src="assets/web/${p.img}.webp" alt="${p.name}" loading="lazy" width="560" height="934"></div>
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
     Loader
     --------------------------------------------------------- */
  const loader = $("#loader");
  const fill = $(".loader__mark--fill");
  const bar = $("#loaderBar");
  const pct = $("#loaderPct");

  const MIN_TIME = reduced ? 300 : 2300;
  const critical = [
    "assets/web/logo-mark.png",
    "assets/web/adn.webp",
    "assets/web/ghk-cu.webp",
    "assets/web/bpc-157.webp",
    "assets/web/tb-500.webp",
  ];
  let loaded = 0;
  const total = critical.length + 1; // + fuentes
  const tick = () => { loaded++; };
  critical.forEach((src) => {
    const img = new Image();
    img.onload = img.onerror = tick;
    img.src = src;
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(tick, tick);

  const start = performance.now();
  let shown = 0;
  let last = start;
  let finished = false;

  function loop(now) {
    const dt = Math.min(1000, now - last);
    last = now;
    const real = loaded / total;
    const timed = Math.min(1, (now - start) / MIN_TIME);
    const forced = now - start > 9000; // nunca bloquear más de 9 s
    const target = forced ? 1 : Math.min(real, timed);
    const gap = target - shown;
    // suavizado independiente de los FPS, con avance mínimo para no "colgarse" cerca del 100
    shown += Math.max(gap * (1 - Math.exp(-dt / 140)), Math.min(gap, dt / 1800));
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
      document.body.classList.remove("is-loading");
      document.body.classList.add("is-ready");
      setTimeout(() => { loader.style.display = "none"; }, 1200);
    }, reduced ? 0 : 650);
  }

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
     Frase con palabras que se encienden al hacer scroll
     --------------------------------------------------------- */
  const statement = $("[data-words]");
  statement.innerHTML = statement.textContent.trim().split(/\s+/)
    .map((w) => `<span class="w">${w}</span>`).join(" ");
  const words = $$(".w", statement);

  /* ---------------------------------------------------------
     Video cápsula
     --------------------------------------------------------- */
  const capsule = $("#capsula");
  const frame = $("#capsuleFrame");
  const video = $("#capsuleVideo");
  const sources = $$("source", video);
  const btnPlay = $("#capsulePlay");
  const btnSound = $("#capsuleSound");
  const time = $("#capsuleTime");
  let videoOk = true;
  const videoReady = () => capsule.classList.remove("no-video");
  const videoFail = () => { videoOk = false; capsule.classList.add("no-video"); };
  ["loadeddata", "canplay", "playing"].forEach((ev) => video.addEventListener(ev, videoReady));
  sources[sources.length - 1].addEventListener("error", videoFail);
  video.addEventListener("error", videoFail);
  if (video.readyState >= 2) videoReady();

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  video.addEventListener("timeupdate", () => { time.textContent = fmt(video.currentTime); });
  video.addEventListener("play", () => frame.classList.remove("is-paused"));
  video.addEventListener("pause", () => frame.classList.add("is-paused"));

  let userPaused = false;
  btnPlay.addEventListener("click", () => {
    if (video.paused) { userPaused = false; video.play().catch(() => {}); }
    else { userPaused = true; video.pause(); }
  });
  btnSound.addEventListener("click", () => {
    video.muted = !video.muted;
    btnSound.textContent = `Sonido: ${video.muted ? "off" : "on"}`;
  });

  new IntersectionObserver(([e]) => {
    if (!videoOk) return;
    if (e.isIntersecting && !userPaused) video.play().catch(() => frame.classList.add("is-paused"));
    else if (!e.isIntersecting) video.pause();
  }, { threshold: 0.35 }).observe(frame);

  /* ---------------------------------------------------------
     Scroll: nav, palabras, escala del video, parallax
     --------------------------------------------------------- */
  const heroBg = $(".hero__bg");
  const heroVials = $(".hero__vials");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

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
    nav.classList.toggle("is-hidden", y > lastY && y > vh * 0.8 && !menu.classList.contains("is-open"));
    lastY = y;

    if (!reduced && y < vh * 1.2) {
      heroBg.style.transform = `translate3d(0, ${(y * 0.22).toFixed(1)}px, 0)`;
      heroVials.style.translate = `0 ${(y * -0.12).toFixed(1)}px`;
    }

    // palabras
    const r = statement.getBoundingClientRect();
    const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35));
    const lit = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("is-on", i < lit));

    // video: se abre a todo lo ancho al entrar
    const fr = frame.getBoundingClientRect();
    const s = clamp((vh - fr.top) / (vh * 0.75));
    frame.style.setProperty("--c", (7 * (1 - s)).toFixed(2));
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
  $$(".reveal, .reveal-img").forEach((el) => io.observe(el));

  // tarjetas: el vial entra desde el costado (izq. o der. según su columna)
  const cards = $$(".card");
  function setDirs() {
    const mid = grid.getBoundingClientRect().left + grid.clientWidth / 2;
    cards.forEach((c) => {
      if (c.classList.contains("is-hidden")) return;
      const r = c.getBoundingClientRect();
      c.dataset.dir = r.left + r.width / 2 < mid ? "l" : "r";
    });
  }
  const cardIO = new IntersectionObserver((entries) => {
    const visible = entries.filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
    visible.forEach((e, i) => {
      $(".card__vial", e.target).style.transitionDelay = `${i * 90}ms`;
      $(".card__body", e.target).style.transitionDelay = `${i * 90 + 250}ms`;
      e.target.classList.add("is-in");
      cardIO.unobserve(e.target);
    });
  }, { threshold: 0.3 });
  setDirs();
  cards.forEach((c) => cardIO.observe(c));
  let rT;
  addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(setDirs, 150); });

  /* ---------------------------------------------------------
     Filtros
     --------------------------------------------------------- */
  const filterBtns = $$("#filters button");
  function applyFilter(key) {
    filterBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.filter === key));
    cards.forEach((c) => {
      const show = key === "all" || c.dataset.line === key;
      c.classList.toggle("is-hidden", !show);
      c.classList.remove("is-in");
      cardIO.unobserve(c);
    });
    setDirs();
    // reinicia la entrada lateral de las tarjetas visibles
    requestAnimationFrame(() => cards.forEach((c) => { if (!c.classList.contains("is-hidden")) cardIO.observe(c); }));
  }
  filterBtns.forEach((b) => b.addEventListener("click", () => applyFilter(b.dataset.filter)));

  /* ---------------------------------------------------------
     Líneas: vista previa que sigue al cursor + filtro al click
     --------------------------------------------------------- */
  const preview = $("#linesPreview");
  const previewImg = $("img", preview);
  let px = 0, py = 0, tx = 0, ty = 0, raf = null;
  const follow = () => {
    px += (tx - px) * 0.14;
    py += (ty - py) * 0.14;
    preview.style.left = px + "px";
    preview.style.top = py + "px";
    raf = Math.abs(tx - px) + Math.abs(ty - py) > 0.3 ? requestAnimationFrame(follow) : null;
  };

  $$(".line-row").forEach((row) => {
    row.addEventListener("mouseenter", (e) => {
      if (!matchMedia("(hover: hover)").matches) return;
      previewImg.src = row.dataset.img;
      px = tx = e.clientX; py = ty = e.clientY;
      preview.classList.add("is-on");
    });
    row.addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(follow);
    });
    row.addEventListener("mouseleave", () => preview.classList.remove("is-on"));
    row.addEventListener("click", () => {
      preview.classList.remove("is-on");
      applyFilter(row.dataset.filter);
      $("#catalogo").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
  });
})();
