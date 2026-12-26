/* Datos INVENTADOS. Nadie de aquí existe y los productos no son de Sheló.
   Todo lo que muestra la herramienta se calcula de estas listas. */
window.DATOS = (() => {
  const HOY = "2026-12-26";
  const productos = [
    { id: "avena", clave: "101", nombre: "Crema de avena", precio: 189 }, { id: "arroz", clave: "102", nombre: "Jabón de arroz", precio: 89 },
    { id: "romero", clave: "103", nombre: "Shampoo romero", precio: 215 }, { id: "pepino", clave: "104", nombre: "Suero de pepino", precio: 320 },
    { id: "menta", clave: "105", nombre: "Gel de menta", precio: 165 }, { id: "miel", clave: "106", nombre: "Bálsamo de miel", precio: 95 },
    { id: "rosas", clave: "107", nombre: "Bruma de rosas", precio: 178 }, { id: "coco", clave: "108", nombre: "Aceite de coco", precio: 240 }];
  const clientas = ["Carmen Solís", "Rosa Elena Paz", "Marta Quintero", "Silvia Arriaga", "Patricia Lomas", "Norma Villa", "Alicia Bernal", "Teresa Ocampo", "Gloria Nájera", "Irma Cárdenas"];
  const dia = (iso, n) => { const d = new Date(iso + "T12:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  // Azar con semilla: siempre salen los mismos pedidos
  let s = 20261226; const azar = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648), entre = (a, b) => a + Math.floor(azar() * (b - a + 1));
  const pedidos = [], gastos = []; let n = 101;
  [["2026-07", 9], ["2026-08", 11], ["2026-09", 10], ["2026-10", 13], ["2026-11", 14], ["2026-12", 17]].forEach(([mes, cuantos], m) => {
    const tope = mes === "2026-12" ? 25 : 28;
    const fechas = Array.from({ length: cuantos }, (_, i) => Math.min(tope, 1 + Math.floor((i + azar() * .8) * tope / cuantos))).sort((a, b) => a - b);
    fechas.forEach((d) => {
      const items = {}; const k = entre(2, 4); for (let i = 0; i < k; i++) { const p = productos[Math.floor(azar() ** 1.25 * 8)]; items[p.id] = (items[p.id] || 0) + entre(1, 3); }
      pedidos.push({ id: "P-" + n++, clienta: clientas[Math.floor(azar() * clientas.length)], fecha: `${mes}-${String(d).padStart(2, "0")}`, nivel: 45, descuento: [0, 0, 0, 5, 10][entre(0, 4)], items, abonos: [] });
    });
    gastos.push({ fecha: `${mes}-05`, concepto: "Bolsas y etiquetas", monto: entre(16, 32) * 10 }, { fecha: `${mes}-18`, concepto: "Envíos", monto: entre(22, 46) * 10 });
  });
  const precio = Object.fromEntries(productos.map((p) => [p.id, p.precio]));
  const cuenta = (p) => { const lista = Object.entries(p.items).reduce((t, [id, c]) => t + precio[id] * c, 0); const total = Math.round(lista * (1 - p.descuento / 100)), costo = Math.round(lista * (1 - p.nivel / 100)); return { lista, total, costo, ganancia: total - costo }; };
  // Los pedidos viejos ya están pagados; los de las últimas semanas, no todos
  pedidos.forEach((p, i) => { const t = cuenta(p).total, falta = pedidos.length - i;
    if (falta > 15 || falta % 3 === 1) p.abonos.push({ fecha: dia(p.fecha, 4) > HOY ? HOY : dia(p.fecha, 4), monto: t });
    else if (falta % 3 === 2) p.abonos.push({ fecha: dia(p.fecha, 2) > HOY ? HOY : dia(p.fecha, 2), monto: Math.round(t / 2 / 10) * 10 }); });
  return { HOY, productos, clientas, pedidos, gastos, cuenta, dia, PLAZO: 15 };
})();
