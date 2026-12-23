/* GNXYZ — páginas de pago (pagar.html) y rastreo (rastrear.html) */
(async () => {
  "use strict";
  if (window.top !== window.self) { document.documentElement.style.display = "none"; return; }

  const $ = (s, c = document) => c.querySelector(s);
  const WA = "https://wa.me/528712267466";
  const CARRITO = "gnxyz-carrito", ULTIMO = "gnxyz-pedido";
  const pesos = (n) => "$" + n.toLocaleString("es-MX");
  const leer = (k, si) => { try { return JSON.parse(localStorage.getItem(k)) ?? si; } catch (e) { return si; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado */ } };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };

  let T;
  try { T = await (await fetch("catalogo.json", { cache: "no-cache" })).json(); }
  catch (e) { const a = $("#aviso"); a.textContent = "No pudimos cargar la página. Recárgala o escríbenos por WhatsApp."; a.hidden = false; return; }

  async function api(ruta, datos) {
    let r, j;
    try {
      r = await fetch(T.api + ruta, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) });
      j = await r.json();
    } catch (e) { throw new Error("No hay conexión. Inténtalo de nuevo."); }
    if (!r.ok) throw new Error(j.error || "Algo salió mal. Inténtalo de nuevo.");
    return j;
  }

  /* ---------- Pagar ---------- */
  const form = $("#pagar");
  if (form) {
    const crudo = leer(CARRITO, []);
    const items = (Array.isArray(crudo) ? crudo : []).map((it) => ({ p: T.productos.find((x) => x.id === it?.id), qty: Math.min(99, Math.max(1, Math.floor(+it?.qty) || 1)) })).filter((x) => x.p);
    if (!items.length) { $("#vacio").hidden = false; return; }

    const subtotal = items.reduce((s, x) => s + x.p.precio * x.qty, 0);
    // undefined = falta saber a dónde va; null = zona sin precio (se cotiza por WhatsApp)
    const costoEnvio = (estado, cp) => {
      if (subtotal >= T.envio.gratisDesde) return 0;
      const z = T.envio.zonas.filter((x) => x.estados.includes(estado));
      if (!z.length || (z.some((x) => x.cp) && !/^\d{5}$/.test(cp))) return undefined;
      return z.find((x) => !x.cp || x.cp.some((p) => cp.startsWith(p))).costo;
    };
    const pintar = (envio, falta) => {
      $("#resumenEnvio").textContent = envio === undefined ? falta : envio === null ? "Por cotizar" : envio ? pesos(envio) : "Gratis";
      $("#resumenTotal").textContent = pesos(subtotal + (envio || 0)) + " MXN" + (envio == null ? " + envío" : "");
    };
    $("#resumenLista").replaceChildren(...items.map(({ p, qty }) => {
      const li = el("li"), img = el("img"), t = el("div");
      img.src = `assets/web/${p.img}.webp`; img.alt = ""; img.width = 42; img.height = 70;
      t.append(el("b", "", p.nombre), el("span", "", `${qty} × ${pesos(p.precio)}`));
      li.append(img, t, el("strong", "", pesos(p.precio * qty)));
      return li;
    }));
    $("#resumenSub").textContent = pesos(subtotal);
    $("#tienda").hidden = false;

    const porWhats = items.filter((x) => !x.p.online);
    const enlaceWhats = (destino) => { $("#whatsEnviar").href = `${WA}?text=${encodeURIComponent("Hola, quiero hacer este pedido:\n" + items.map((x) => `• ${x.qty} × ${x.p.nombre}`).join("\n") + `\nSubtotal: ${pesos(subtotal)} MXN` + (destino ? `\nEnvío a: ${destino}` : ""))}`; };
    if (!T.api || porWhats.length) {
      pintar(subtotal >= T.envio.gratisDesde ? 0 : null);
      enlaceWhats();
      $("#whats").hidden = false;
      $("#whatsMotivo").textContent = T.api && porWhats.length
        ? `${porWhats.map((x) => x.p.nombre).join(", ")}: se ordena con atención personal. Envíanos el pedido y lo confirmamos contigo.`
        : "Envíanos tu pedido y confirmamos contigo la disponibilidad, el envío y la forma de pago.";
      return;
    }

    form.hidden = false;
    const boton = $("#pagarBtn"), error = $("#pagarError"), rotulo = boton.textContent;
    // el envío cambia según el estado y el código postal
    const actualizar = () => {
      const estado = form.estado.value, cp = form.cp.value.trim(), envio = costoEnvio(estado, cp);
      pintar(envio, estado ? "Escribe tu código postal" : "Según tu estado");
      const cotizar = envio === null;
      $("#whats").hidden = !cotizar; boton.hidden = cotizar; $("#pagarNota").hidden = cotizar;
      if (cotizar) { $("#whatsMotivo").textContent = "El envío a tu zona se cotiza por WhatsApp. Mándanos el pedido y te decimos el costo."; enlaceWhats([estado, cp && `C.P. ${cp}`].filter(Boolean).join(", ")); }
    };
    form.estado.addEventListener("change", actualizar);
    form.cp.addEventListener("input", actualizar);
    actualizar();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (boton.disabled || boton.hidden) return;
      const d = Object.fromEntries(new FormData(form));
      d.acepto = form.acepto.checked;
      d.items = items.map((x) => ({ id: x.p.id, qty: x.qty }));
      error.hidden = true; boton.disabled = true; boton.textContent = "Abriendo pago seguro…";
      try {
        const r = await api("/pagar", d);
        guardar(ULTIMO, { pedido: r.pedido, correo: d.correo.trim().toLowerCase() });
        location.href = r.url;
      } catch (x) {
        error.textContent = x.message; error.hidden = false; boton.disabled = false; boton.textContent = rotulo;
      }
    });
    // al regresar con "atrás" desde Stripe el botón vuelve a servir
    addEventListener("pageshow", () => { boton.disabled = false; boton.textContent = rotulo; actualizar(); });
    return;
  }

  /* ---------- Rastrear ---------- */
  const busca = $("#rastrear");
  if (!busca) return;
  if (!T.api) { $("#sinApi").hidden = false; return; }
  busca.hidden = false;
  const error = $("#rastrearError"), boton = $("#rastrearBtn"), caja = $("#resultado");
  const PASOS = ["Pago confirmado", "Preparando tu pedido", "En camino", "Entregado"];
  const ETAPAS = {
    "pago-pendiente": [0, "Esperando tu pago", "En cuanto se acredite la transferencia o el pago en OXXO, preparamos tu pedido."],
    preparando: [1, "Preparando tu pedido", "Ya recibimos tu pago. Cuando salga el paquete verás aquí la guía."],
    enviado: [2, "Tu pedido va en camino", "Ya lo entregamos a la paquetería."],
    entregado: [4, "Pedido entregado", "Si algo no llegó bien, escríbenos por WhatsApp."],
    cancelado: [-1, "Pedido sin pagar", "El pago no se completó o venció. Puedes volver a hacer el pedido."],
    reembolsado: [-1, "Pedido reembolsado", "Devolvimos el pago al mismo método con el que compraste."],
  };

  function mostrar(r) {
    const [n, titulo, detalle] = ETAPAS[r.etapa] || ETAPAS.preparando;
    $("#resPedido").textContent = r.pedido;
    $("#resTitulo").textContent = titulo;
    $("#resDetalle").textContent = detalle;
    const pasos = $("#resPasos");
    pasos.hidden = n < 0;
    pasos.replaceChildren(...PASOS.map((t, i) => {
      const li = el("li", i < n ? "is-ok" : i === n ? "is-on" : "", r.etapa === "pago-pendiente" && i === 0 ? "Pago pendiente" : t);
      if (i === n) li.setAttribute("aria-current", "step");
      return li;
    }));
    const guia = $("#resGuia");
    guia.hidden = !r.guia;
    if (r.guia) {
      $("#resGuiaTexto").textContent = [r.paqueteria, r.guia].filter(Boolean).join(" · ");
      const a = $("#resGuiaLink"); a.hidden = !r.enlace; if (r.enlace) a.href = r.enlace;
    }
    $("#resLista").replaceChildren(...r.articulos.map((x) => el("li", "", `${x.cantidad} × ${x.nombre}`)));
    $("#resTotal").textContent = pesos(r.total) + " MXN";
    $("#resAyuda").href = `${WA}?text=${encodeURIComponent(`Hola, tengo una duda sobre mi pedido ${r.pedido}.`)}`;
    caja.hidden = false;
  }
  async function consultar(datos) {
    error.hidden = true; boton.disabled = true; caja.hidden = true;
    try {
      const r = await api("/pedido", datos), ult = leer(ULTIMO, null);
      if (r.correo) { busca.correo.value = r.correo; busca.pedido.value = r.pedido; }
      // el pedido que se acaba de hacer desde este navegador ya no se queda en el carrito
      if (ult && ult.pedido === r.pedido && !ult.listo && r.etapa !== "cancelado") { guardar(CARRITO, []); guardar(ULTIMO, { ...ult, listo: true }); }
      mostrar(r);
    } catch (x) { error.textContent = x.message; error.hidden = false; }
    boton.disabled = false;
  }
  busca.addEventListener("submit", (e) => { e.preventDefault(); consultar({ pedido: busca.pedido.value, correo: busca.correo.value }); });

  const sesion = new URLSearchParams(location.search).get("sesion"), ult = leer(ULTIMO, null);
  if (sesion) { history.replaceState(null, "", location.pathname); $("#gracias").hidden = false; await consultar({ sesion }); }
  else if (ult) { busca.pedido.value = ult.pedido || ""; busca.correo.value = ult.correo || ""; }
})();
