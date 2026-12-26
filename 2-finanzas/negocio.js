/* Mi negocio. Las piezas las mueve Obsidiana; aquí solo van las cuentas y lo que se pinta. */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id), O = window.Obsidiana, D = window.DATOS, { escapar, normalizar, leerNumero } = O.utilidades;
  const { HOY, productos, clientas, cuenta, dia, PLAZO } = D, MES = HOY.slice(0, 7), CLAVE = "mi-negocio";
  const n = (x) => Math.round(x).toLocaleString("es-MX"), pesos = (x) => (x < 0 ? "−$" : "$") + n(Math.abs(x));
  const corta = (iso) => new Date(iso + "T12:00").toLocaleDateString("es-MX", { day: "numeric", month: "short" }).replace(".", "");
  let { pedidos, gastos } = D;
  try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g?.pedidos) ({ pedidos, gastos } = g); } catch {}
  // Un aviso a la vez: en el celular taparía la ventana que se abra después
  let ultimo; const aviso = (op) => { ultimo?.cerrar?.(); ultimo = O.aviso(op); };
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ pedidos, gastos })); } catch {} };

  /* ---- Cuentas ---- */
  const suma = (l, f) => l.reduce((t, x) => t + f(x), 0);
  const abonado = (p) => suma(p.abonos, (a) => a.monto), debe = (p) => cuenta(p).total - abonado(p);
  const vence = (p) => dia(p.fecha, PLAZO), estado = (p) => (vence(p) < HOY ? "vencido" : "pendiente");
  const deben = () => pedidos.filter((p) => debe(p) > 0).sort((a, b) => (vence(a) < vence(b) ? -1 : 1));
  const dias = (p) => Math.round((new Date(HOY) - new Date(vence(p))) / 864e5);
  const cuando = (p) => { const d = dias(p); return d > 0 ? `Venció hace ${d} ${d === 1 ? "día" : "días"}` : d === 0 ? "Vence hoy" : `Vence en ${-d} ${d === -1 ? "día" : "días"}`; };
  const delMes = (m, hasta = "99") => ({ v: pedidos.filter((p) => p.fecha.startsWith(m) && p.fecha.slice(8) <= hasta), g: gastos.filter((x) => x.fecha.startsWith(m) && x.fecha.slice(8) <= hasta) });
  const ganancia = ({ v, g }) => suma(v, (p) => cuenta(p).ganancia) - suma(g, (x) => x.monto), vendido = ({ v }) => suma(v, (p) => cuenta(p).total);

  /* ---- Resumen ---- */
  let medida = "ganancia";
  const poner = (id, html) => { $(id).innerHTML = html; };
  const resumen = () => {
    const h = HOY.slice(8), hoy = delMes(MES), antes = delMes("2026-11", h), gana = ganancia(hoy), dif = gana - ganancia(antes), l = deben(), venc = l.filter((p) => estado(p) === "vencido");
    O.cifra("r-ganancia", gana); O.cifra("r-deben", suma(l, debe)); O.cifra("r-vendido", vendido(hoy));
    poner("r-ganancia-c", `<span class="ob-delta" data-tono="${dif >= 0 ? "verde" : "rojo"}">${dif >= 0 ? "+" : ""}${pesos(dif)}</span>frente al ${+h} de noviembre`);
    poner("r-deben-c", venc.length ? `<span class="ob-delta" data-tono="rojo">${pesos(suma(venc, debe))}</span>ya venció` : "Nada vencido");
    poner("r-vendido-c", `${hoy.v.length} pedidos`);
    const linea = (m, fin) => Array.from({ length: fin }, (_, i) => ganancia(delMes(m, String(i + 1).padStart(2, "0"))));
    poner("r-linea", `<span class="ob-sparkline" data-ob-grafica="sparkline" data-nombre="Diciembre" data-prefijo="$" data-valores="${linea(MES, +h).join()}" data-comparacion-nombre="Noviembre" data-comparacion="${linea("2026-11", 30).join()}" data-etiquetas="${Array.from({ length: 30 }, (_, i) => i + 1).join()}" data-eje="Día" aria-label="Ganancia acumulada día a día, contra noviembre"></span>`);
    meses();
    poner("r-lista", l.slice(0, 5).map(renglon).join("") || nadie);
    const por = productos.map((q) => ({ q, g: suma(hoy.v, (p) => (p.items[q.id] || 0) * q.precio * ((p.nivel - p.descuento) / 100)) })).filter((x) => x.g > 0).sort((a, b) => b.g - a.g).slice(0, 6);
    poner("r-productos", `<div class="ob-grafica" data-ob-grafica="barras" data-horizontal data-nombre="Ganancia" data-prefijo="$" data-valores="${por.map((x) => Math.round(x.g)).join()}" data-etiquetas="${por.map((x) => x.q.nombre).join()}" style="height:${por.length * 40}px" role="img" aria-label="Ganancia de diciembre por producto; primero va ${por[0]?.q.nombre}"></div>`);
  };
  // El mismo renglón sirve en el resumen y, en el celular, en vez de la tabla
  const renglon = (p) => `<button type="button" class="ob-lista__elemento" data-cobrar="${p.id}"><span class="ob-lista__cuerpo"><span class="ob-lista__titulo">${escapar(p.clienta)}</span><span class="ob-lista__subtitulo">${cuando(p)}</span></span><span class="ob-lista__fin"><span class="ob-estado" data-estado="${estado(p)}"><span class="ob-glifo"></span><b>${pesos(debe(p))}</b></span></span></button>`;
  const nadie = `<div class="ob-vacio"><p class="ob-vacio__titulo">Nadie te debe</p></div>`;
  const meses = () => {
    const M = ["07", "08", "09", "10", "11", "12"], f = medida === "ganancia" ? ganancia : vendido, v = M.map((m) => f(delMes("2026-" + m)));
    const datos = { nombre: medida === "ganancia" ? "Ganancia" : "Ventas", prefijo: "$", valores: v, etiquetas: ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic"], resaltar: 5 };
    if ($("g-meses")) return O.graficas.barras("#g-meses", datos);
    poner("r-meses", `<div class="ob-grafica" id="g-meses" data-ob-grafica="barras" data-eje="Mes" data-nombre="${datos.nombre}" data-prefijo="$" data-valores="${v.join()}" data-etiquetas="${datos.etiquetas.join()}" data-resaltar="5" style="height:290px" role="img" aria-label="Por mes, de julio a diciembre"></div>`);
  };
  $("r-medida").addEventListener("ob:cambio", (e) => { medida = e.detail.valor; meses(); });

  /* ---- Por cobrar ---- */
  const enTira = (id, vs) => $(id).querySelectorAll(".ob-tira__numero").forEach((e, i) => (e.textContent = pesos(vs[i])));
  const filaDebe = (p) => `<tr data-fila data-id="${p.id}"><td>${escapar(p.clienta)}</td><td data-codigo>${p.id}</td><td data-valor="${vence(p)}"><span class="ob-estado" data-estado="${estado(p)}"><span class="ob-glifo"></span>${cuando(p)}</span></td><td data-alineacion="derecha" data-tono="secundario">${n(cuenta(p).total)}</td><td data-alineacion="derecha"><b>${n(debe(p))}</b></td><td data-alineacion="derecha"><button type="button" class="ob-boton ob-boton--secundario ob-boton--sm" data-cobrar="${p.id}">Abono</button></td></tr>`;
  let filtro = "";
  const filtrar = (quieta) => { const t = normalizar($("d-buscar").value), va = (p) => p && normalizar(p.clienta + " " + p.id).includes(t) && (!filtro || estado(p) === filtro); O.tabla.filtrar("d-tabla", (f) => va(pedidos.find((x) => x.id === f.dataset.id)), { quieta }); poner("d-lista", deben().filter(va).map(renglon).join("") || nadie); };
  const cobrar = () => {
    const l = deben(), v = l.filter((p) => estado(p) === "vencido"); $("d-tabla").querySelector("tbody").innerHTML = l.map(filaDebe).join(""); O.tabla.actualizar("d-tabla"); filtrar(true);
    enTira("d-tira", [suma(l, debe), suma(v, debe), suma(l, debe) - suma(v, debe)]); $("d-contexto").textContent = `${new Set(l.map((p) => p.clienta)).size} clientas, ${l.length} pedidos`;
  };
  $("d-buscar").addEventListener("input", () => filtrar(true)); $("d-tira").addEventListener("ob:cambio", (e) => { filtro = e.detail.valor || ""; filtrar(); });

  /* ---- Abono ---- */
  let actual;
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-cobrar]"); if (!b) return; ultimo?.cerrar?.(); actual = pedidos.find((p) => p.id === b.dataset.cobrar); $("abono").reset(); $("a-titulo").textContent = `Abono de ${actual.clienta}`; $("a-texto").textContent = `Debe ${pesos(debe(actual))} del pedido ${actual.id}. ${cuando(actual)}.`; O.modal.abrir($("abono"), { disparador: b }); });
  $("a-todo").addEventListener("click", () => ($("a-monto").value = n(debe(actual)))); $("a-mitad").addEventListener("click", () => ($("a-monto").value = n(debe(actual) / 2)));
  const copiar = async (t) => { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement("textarea"); a.value = t; ($("abono").contains(document.activeElement) ? $("abono") : document.body).append(a); a.select(); document.execCommand("copy"); a.remove(); } };
  $("a-recordar").addEventListener("click", async () => { await copiar(`Hola, ${actual.clienta.split(" ")[0]}. Te recuerdo que quedan ${pesos(debe(actual))} de tu pedido del ${corta(actual.fecha)}. ¿Te queda bien esta semana?`); aviso({ titulo: "Recordatorio copiado", descripcion: "Pégalo en su chat de WhatsApp.", tono: "exito" }); });
  $("abono").addEventListener("submit", (e) => {
    e.preventDefault(); if (!O.campo.revisar($("abono"))) return; const p = actual, m = Math.min(leerNumero($("a-monto").value) || 0, debe(p)); if (m <= 0) return;
    const a = { fecha: HOY, monto: Math.round(m) }; p.abonos.push(a); O.modal.cerrar($("abono")); todo();
    aviso({ titulo: `${pesos(a.monto)} de ${p.clienta}`, descripcion: debe(p) ? `Le faltan ${pesos(debe(p))}` : "Pedido pagado", tono: "exito", accion: { texto: "Deshacer", hacer: () => { p.abonos.splice(p.abonos.indexOf(a), 1); todo(); } } });
  });

  /* ---- Cotizador ---- */
  let lleva = { avena: 2, arroz: 1 }, nivel = 45;
  $("c-productos").innerHTML = productos.map((p) => `<article class="ob-tarjeta mn-producto"><img class="mn-producto__foto" src="img/${p.id}.webp" alt="" loading="lazy"><div class="mn-producto__datos"><div class="mn-producto__nombre"><label for="q-${p.id}">${p.nombre}</label><b>${pesos(p.precio)}</b></div><div class="ob-numero" data-ob-numero><input class="ob-entrada" type="number" id="q-${p.id}" data-producto="${p.id}" value="${lleva[p.id] || 0}" min="0" max="99"></div></div></article>`).join("");
  const borrador = () => ({ items: Object.fromEntries(Object.entries(lleva).filter(([, c]) => c > 0)), nivel, descuento: +$("c-descuento").value });
  const cotizar = () => { const c = cuenta(borrador()); O.cifra("c-queda", c.ganancia); $("c-queda-2").textContent = pesos(c.ganancia); $("c-costo").textContent = pesos(c.costo); $("c-total").textContent = pesos(c.total); $("c-barra").style.width = (c.total ? Math.min(100, (c.costo / c.total) * 100) : 0) + "%"; $("c-guardar").disabled = !c.lista; };
  $("c-productos").addEventListener("input", (e) => { const i = e.target.dataset.producto; if (i) { lleva[i] = Math.max(0, Math.min(99, Math.floor(+e.target.value || 0))); cotizar(); } });
  $("c-nivel").addEventListener("ob:cambio", (e) => { nivel = +e.detail.valor; cotizar(); }); $("c-descuento").addEventListener("input", cotizar);
  $("c-bajar").addEventListener("click", () => $("c-cuenta").scrollIntoView({ behavior: "smooth", block: "start" }));
  new IntersectionObserver(([e]) => $("c-bajar").parentElement.toggleAttribute("data-quieta", e.isIntersecting), { rootMargin: "0px 0px -35% 0px" }).observe($("c-cuenta"));
  $("c-guardar").addEventListener("click", () => {
    const p = { id: "P-" + (Math.max(...pedidos.map((x) => +x.id.slice(2))) + 1), clienta: $("c-clienta").value, fecha: HOY, abonos: [], ...borrador() }; pedidos.push(p);
    lleva = {}; $("c-productos").querySelectorAll("input").forEach((i) => (i.value = 0)); todo(); location.hash = "#cobrar";
    aviso({ titulo: `Pedido ${p.id} guardado`, descripcion: `${p.clienta} te debe ${pesos(debe(p))}. Te quedan ${pesos(cuenta(p).ganancia)}.`, tono: "exito", accion: { texto: "Deshacer", hacer: () => { pedidos.splice(pedidos.indexOf(p), 1); todo(); } } });
  });

  /* ---- Movimientos ---- */
  const movimientos = () => {
    const l = [...pedidos.flatMap((p) => [...p.abonos.map((a) => ({ fecha: a.fecha, concepto: `Abono de ${p.clienta}`, tipo: "Abono", monto: a.monto })), { fecha: p.fecha, concepto: `Productos del pedido ${p.id}`, tipo: "Compra", monto: -cuenta(p).costo }]), ...gastos.map((g) => ({ fecha: g.fecha, concepto: g.concepto, tipo: "Gasto", monto: -g.monto }))].filter((m) => m.fecha.startsWith(MES)).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
    const entra = suma(l.filter((m) => m.monto > 0), (m) => m.monto), sale = -suma(l.filter((m) => m.monto < 0), (m) => m.monto);
    $("m-tabla").querySelector("tbody").innerHTML = l.map((m) => `<tr data-fila data-sentido="${m.monto > 0 ? "entra" : "sale"}"><td data-tono="secundario" data-valor="${m.fecha}">${corta(m.fecha)}</td><td>${escapar(m.concepto)}</td><td data-tono="secundario">${m.tipo}</td><td data-alineacion="derecha" data-valor="${m.monto}">${m.monto > 0 ? `<b style="color:var(--verde-texto)">+${n(m.monto)}</b>` : "−" + n(-m.monto)}</td></tr>`).join("");
    poner("m-lista", l.map((m) => `<div class="ob-lista__elemento" data-sentido="${m.monto > 0 ? "entra" : "sale"}"><span class="ob-lista__cuerpo"><span class="ob-lista__titulo">${escapar(m.concepto)}</span><span class="ob-lista__subtitulo">${corta(m.fecha)}</span></span><span class="ob-lista__fin">${m.monto > 0 ? `<b style="color:var(--verde-texto)">+${n(m.monto)}</b>` : "−" + n(-m.monto)}</span></div>`).join(""));
    O.tabla.actualizar("m-tabla"); enTira("m-tira", [entra - sale, entra, sale]); $("m-contexto").textContent = `${l.length} en diciembre`;
  };
  $("m-tira").addEventListener("ob:cambio", (e) => { const va = (f) => !e.detail.valor || f.dataset.sentido === e.detail.valor; O.tabla.filtrar("m-tabla", va); for (const f of $("m-lista").children) f.hidden = !va(f); });
  $("gasto").addEventListener("ob:abrir", () => $("gasto").reset());
  $("gasto").addEventListener("submit", (e) => { e.preventDefault(); if (!O.campo.revisar($("gasto"))) return; const g = { fecha: HOY, concepto: $("g-concepto").value.trim(), monto: Math.round(leerNumero($("g-monto").value) || 0) }; if (g.monto <= 0) return; gastos.push(g); O.modal.cerrar($("gasto")); todo(); aviso({ titulo: `Gasto de ${pesos(g.monto)} anotado`, tono: "exito", accion: { texto: "Deshacer", hacer: () => { gastos.splice(gastos.indexOf(g), 1); todo(); } } }); });

  $("reiniciar").addEventListener("click", () => { try { localStorage.removeItem(CLAVE); } catch {} location.hash = "#resumen"; location.reload(); });
  const todo = () => { guardar(); resumen(); cobrar(); movimientos(); cotizar(); };
  todo();
});
